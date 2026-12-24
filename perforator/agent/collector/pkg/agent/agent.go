package agent

import (
	"context"
	"errors"

	"golang.org/x/sync/errgroup"

	"github.com/yandex/perforator/library/go/core/log"
	"github.com/yandex/perforator/library/go/core/metrics"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/agent/custom_profiling_operation"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/agent/podtracker"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/deploysystem"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/profiler"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/storage/client"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/version"
	agent_gateway_client "github.com/yandex/perforator/perforator/internal/agent_gateway/client"
	"github.com/yandex/perforator/perforator/pkg/linux"
	"github.com/yandex/perforator/perforator/pkg/linux/cpuinfo"
	"github.com/yandex/perforator/perforator/pkg/xlog"
)

type agentOptions struct {
	deploySystem           deploysystem.Source
	debugModeTogglerConfig *DebugModeTogglerConfig
	profilerOpts           []profiler.Option
	agentGatewayConfig     *agent_gateway_client.Config
	cpoServiceConfig       *custom_profiling_operation.ServiceConfig
}

type Option func(*agentOptions)

func WithDebugModeToggler(config *DebugModeTogglerConfig) Option {
	return func(o *agentOptions) {
		o.debugModeTogglerConfig = config
	}
}

func WithProfilerOptions(opts ...profiler.Option) Option {
	return func(o *agentOptions) {
		o.profilerOpts = append(o.profilerOpts, opts...)
	}
}

func WithAgentGateway(config *agent_gateway_client.Config) Option {
	return func(o *agentOptions) {
		o.agentGatewayConfig = config
	}
}

func WithCPOService(config *custom_profiling_operation.ServiceConfig) Option {
	return func(o *agentOptions) {
		o.cpoServiceConfig = config
	}
}

type targetManipulator interface {
	TraceSelf(labels map[string]string) (profiler.Closer, error)
	TraceCgroups(configs []*profiler.CgroupConfig) error
	TracePid(pid linux.CurrentNamespacePID, opts ...profiler.TraceOption) (profiler.Closer, error)
}

type PerforatorAgent struct {
	// TODO: Remove the external target API once perfmanager uses agent-owned discovery.
	targetManipulator
	pods             *podtracker.Tracker
	l                log.Logger
	profiler         *profiler.Profiler
	debugModeToggler *debugModeTogglerWatcher
	options          *agentOptions

	agentGatewayClient *agent_gateway_client.GatewayClient
	cpoService         *custom_profiling_operation.Service
}

func NewPerforatorAgent(
	l log.Logger,
	r metrics.Registry,
	conf *Config,
	opts ...Option,
) (_ *PerforatorAgent, retErr error) {
	options := &agentOptions{
		debugModeTogglerConfig: conf.DebugModeToggler,
		agentGatewayConfig:     conf.AgentGateway,
		cpoServiceConfig:       conf.CPOService,
	}
	for _, opt := range opts {
		opt(options)
	}

	profilerConfigCopy, podsConfig := preparePodDiscovery(conf)
	profilerConfig := &profilerConfigCopy
	agent := &PerforatorAgent{
		l: l,
	}
	defer func() {
		if retErr != nil {
			retErr = errors.Join(retErr, agent.close())
		}
	}()

	xLogger := xlog.Wrap(l)
	source, err := newPodSource(xLogger, podsConfig, options.deploySystem, profilerConfig.Cgroups.CgroupHints)
	if err != nil {
		return nil, err
	}

	clientConfig := options.agentGatewayConfig
	if clientConfig == nil {
		clientConfig = profilerConfig.StorageClientConfigDeprecated
	}
	if clientConfig != nil {
		agentGatewayClient, err := agent_gateway_client.NewGatewayClient(clientConfig, xLogger)
		if err != nil {
			return nil, err
		}
		agent.agentGatewayClient = agentGatewayClient
	}

	if agent.agentGatewayClient != nil {
		remoteStorage := client.NewRemoteStorage(
			xLogger,
			r,
			agent.agentGatewayClient.StorageClient,
			profilerConfig.FeatureFlagsConfig.GetProfileFormat(),
		)
		options.profilerOpts = append(options.profilerOpts, profiler.WithStorage(remoteStorage))
	}
	options.profilerOpts = append(options.profilerOpts, profiler.WithIdentity("agent"))

	agent.profiler, err = profiler.NewProfiler(profilerConfig, l, r, options.profilerOpts...)
	if err != nil {
		return nil, err
	}
	agent.targetManipulator = agent.profiler
	targets := agent.profiler.NativeTargets()
	var containerResolver profiler.ContainerResolver
	if source != nil {
		agent.pods = podtracker.New(l, r, source, agent.profiler, podsConfig, defaultPodProfileLabels(l))
		if targets != nil {
			agent.pods.PublishPods = targets.PublishPods
		} else {
			containerResolver = agent.pods.ContainerResolver()
		}
	}

	if options.debugModeTogglerConfig != nil {
		agent.debugModeToggler = newDebugModeTogglerWatcher(l, options.debugModeTogglerConfig, agent.profiler)
	}

	if options.cpoServiceConfig != nil {
		client := agent.agentGatewayClient.CustomProfilingOperationClient
		if targets != nil {
			agent.cpoService, err = custom_profiling_operation.NewNativeService(
				xLogger, r, options.cpoServiceConfig, client, agent.profiler, targets, nil,
			)
		} else {
			agent.cpoService, err = custom_profiling_operation.NewService(
				xLogger, r, options.cpoServiceConfig, client, agent.profiler, containerResolver,
			)
		}
		if err != nil {
			return nil, err
		}
	}

	return agent, nil
}

func defaultPodProfileLabels(l log.Logger) map[string]string {
	labels := make(map[string]string)
	if cpu, err := cpuinfo.GetCPUModel(); err == nil {
		labels["cpu"] = cpu
	} else {
		l.Warn("Failed to read CPU model", log.Error(err))
	}
	labels["profiler_version"] = version.Release()
	return labels
}

func (a *PerforatorAgent) close() error {
	var err error
	if a.profiler != nil {
		err = a.profiler.Close()
	}
	if a.agentGatewayClient != nil {
		a.agentGatewayClient.Destroy()
	}
	return err
}

func (a *PerforatorAgent) Run(ctx context.Context) error {
	g, ctx := errgroup.WithContext(ctx)
	native := a.profiler.NativeTargets() != nil
	if native {
		// Close stops the native reader and sender after CPO has finished its final writes.
		if err := ctx.Err(); err != nil {
			return errors.Join(err, a.close())
		}
		if err := a.profiler.Start(context.WithoutCancel(ctx)); err != nil {
			return errors.Join(err, a.close())
		}
		var cancel context.CancelFunc
		ctx, cancel = context.WithCancel(ctx)
		go func() {
			_ = a.profiler.Wait() // Close returns the worker error.
			cancel()
		}()
	}
	if a.pods != nil {
		g.Go(func() error { return a.pods.Run(ctx) })
	}

	if a.debugModeToggler != nil {
		g.Go(func() error {
			a.l.Info("Starting debug mode toggle watcher", log.String("path", a.debugModeToggler.conf.TogglerPath))
			err := a.debugModeToggler.run(ctx)
			a.l.Error("Exiting debug mode toggle watcher", log.Error(err))
			return err
		})
	}

	if a.cpoService != nil {
		g.Go(func() error {
			a.l.Info("Starting custom profiling operation service")
			err := a.cpoService.Run(ctx)
			a.l.Error("Exiting custom profiling operation service", log.Error(err))
			return err
		})
	}

	if native {
		<-ctx.Done()
	} else {
		g.Go(func() error { return a.profiler.Run(ctx) })
	}

	runErr := g.Wait()
	closeErr := a.close()
	return errors.Join(runErr, closeErr)
}
