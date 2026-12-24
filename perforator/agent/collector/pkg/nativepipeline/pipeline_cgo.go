package nativepipeline

// #include <perforator/agent/collector/nativepipeline/pipeline.h>
import "C"

import (
	"context"
	"errors"
	"fmt"
	"math"
	"runtime/cgo"
	"slices"
	"sync/atomic"
	"time"
	"unsafe"

	"golang.org/x/sync/semaphore"

	"github.com/yandex/perforator/perforator/agent/collector/pkg/profileresult"
	"github.com/yandex/perforator/perforator/internal/unwinder"
	"github.com/yandex/perforator/perforator/pkg/profile/bundle"
)

type PipelineSink interface {
	// Reserve runs under the reader lock before a target can be retired.
	// It must not block or call back into Pipeline. A nil channel skips acknowledgement.
	ReserveNativeProfile(targetID uint64) chan<- error
	// Enqueue runs outside the reader lock. On success the sender reports to done once, if provided.
	EnqueueNativeProfile(profile CompletedProfile, done chan<- error) error
	DrainNativeProfiles(context.Context, []CompletedProfile) error
	// Observe the sample without extending process liveness. A rescan request is
	// subject to the process registry's existing scheduling policy.
	ObserveNativeProcessSample(ctx context.Context, pid uint32, startTime uint64, needsRescan bool)
}

type CompletedProfile struct {
	Profile *profileresult.Result
	Labels  []StringLabel
}

type PipelineConfig struct {
	// SamplesMapFD is borrowed for the pipeline lifetime. The pipeline must
	// be the map's sole reader until Run returns or Close releases it.
	SamplesMapFD         int
	PerfBufferPerCPUSize int
	PerfBufferWatermark  int
	FlushInterval        time.Duration
	// Bounds callbacks during shutdown. Zero leaves them without a deadline.
	DrainTimeout         time.Duration
	TraceWallTime        bool
	TraceLBR             bool
	TraceSignals         bool
	EmitSampleTimestamps bool
}

type PipelineStats struct {
	SampleRecordsParsed              uint64
	SamplesMalformed                 uint64
	SamplesLost                      uint64
	BPFRuntimeNanos                  uint64
	SampleProcessingCount            uint64
	SampleProcessingLatencyMillisSum uint64
	ProfileBuildFailures             uint64
	UnresolvedPerfEvents             uint64
	TLSResolveErrors                 uint64
	TLSValuesFormatted               uint64
	TLSFormattedBytes                uint64
	ClockUpdateErrors                uint64
	MappingHits                      uint64
	MappingMisses                    uint64
	CgroupHits                       uint64
	CgroupMisses                     uint64
}

const (
	pipelineUnused uint32 = iota
	pipelineRunning
	pipelineClosed
)

// Pipeline owns its reader and callback handles and must not be copied.
// Runtime and process callbacks must not call Pipeline methods. Profile enqueue
// runs outside the collection lock and may query Stats.
// Run drains and releases resources before returning; Close releases an unused
// pipeline. The owner must disable event sources before canceling Run.
type Pipeline struct {
	mu                    *semaphore.Weighted
	handle                C.TPerforatorNativePipeline
	state                 *State
	processObserverHandle cgo.Handle
	runtimeResolverHandle cgo.Handle
	callbacks             pipelineCallbacks
	profileExportFailures uint64
	// Arbitrates Run/Close ownership; handles remain protected by mu.
	lifecycle    atomic.Uint32
	stats        PipelineStats
	drainTimeout time.Duration
}

type pipelineCallbacks struct {
	sink PipelineSink
	runtimeCallbacks
}

// NewPipeline attaches to a State that the caller dedicates to this pipeline
// until Run returns or Close releases it.
func NewPipeline(state *State, config PipelineConfig, sink PipelineSink, resolver RuntimeResolver) (*Pipeline, error) {
	return newPipeline(state, config, sink, resolver, func(state C.TPerforatorNativeState, config *C.TPerforatorNativePipelineConfig, result *C.TPerforatorNativePipeline) error {
		return unwrapError(C.PerforatorNativePipelineCreate(state, config, result))
	})
}

func newPipeline(state *State, config PipelineConfig, sink PipelineSink, resolver RuntimeResolver,
	create func(C.TPerforatorNativeState, *C.TPerforatorNativePipelineConfig, *C.TPerforatorNativePipeline) error,
) (*Pipeline, error) {
	if state == nil {
		return nil, errors.New("native pipeline state is nil")
	}
	if sink == nil {
		return nil, errors.New("native pipeline sink is nil")
	}
	if resolver == nil {
		return nil, errors.New("native pipeline runtime resolver is nil")
	}
	if config.SamplesMapFD < 0 || config.SamplesMapFD > math.MaxInt32 {
		return nil, errors.New("native pipeline samples map fd is invalid")
	}
	if config.PerfBufferPerCPUSize <= 0 {
		return nil, errors.New("native pipeline perf buffer size must be positive")
	}
	if config.PerfBufferWatermark < 0 || config.PerfBufferWatermark > config.PerfBufferPerCPUSize ||
		uint64(config.PerfBufferWatermark) > math.MaxUint32 {
		return nil, errors.New("native pipeline perf buffer watermark is invalid")
	}
	if config.FlushInterval <= 0 {
		return nil, errors.New("native pipeline flush interval must be positive")
	}
	if config.DrainTimeout < 0 {
		return nil, errors.New("native pipeline drain timeout must not be negative")
	}
	stateHandle, err := state.acquireHandle()
	if err != nil {
		return nil, err
	}
	pipeline := &Pipeline{
		mu:           semaphore.NewWeighted(1),
		callbacks:    pipelineCallbacks{sink: sink, runtimeCallbacks: runtimeCallbacks{resolver: resolver}},
		state:        state,
		drainTimeout: config.DrainTimeout,
	}
	pipeline.processObserverHandle = cgo.NewHandle(&pipeline.callbacks)
	pipeline.runtimeResolverHandle = cgo.NewHandle(&pipeline.callbacks.runtimeCallbacks)
	cconfig := C.TPerforatorNativePipelineConfig{
		SamplesMapFd:          C.int(config.SamplesMapFD),
		PerfBufferPerCpuSize:  C.size_t(config.PerfBufferPerCPUSize),
		PerfBufferWatermark:   C.uint32_t(config.PerfBufferWatermark),
		FlushIntervalNanos:    C.uint64_t(config.FlushInterval.Nanoseconds()),
		ProcessObserverHandle: C.uint64_t(pipeline.processObserverHandle),
		RuntimeResolverHandle: C.uint64_t(pipeline.runtimeResolverHandle),
		TraceWallTime:         boolByte(config.TraceWallTime),
		TraceLbr:              boolByte(config.TraceLBR),
		TraceSignals:          boolByte(config.TraceSignals),
		EmitSampleTimestamps:  boolByte(config.EmitSampleTimestamps),
		LanguageFrameSizes: [LanguageCount]C.uint16_t{
			LanguagePython: C.uint16_t(unsafe.Sizeof(unwinder.PythonFrame{})),
			LanguagePHP:    C.uint16_t(unsafe.Sizeof(unwinder.PhpFrame{})),
			LanguageJVM:    C.uint16_t(unsafe.Sizeof(unwinder.JvmFrame{})),
			LanguageLua:    C.uint16_t(unsafe.Sizeof(unwinder.LuaFrame{})),
		},
	}
	var handle C.TPerforatorNativePipeline
	if err := create(stateHandle, &cconfig, &handle); err != nil {
		state.releaseHandle()
		pipeline.runtimeResolverHandle.Delete()
		pipeline.processObserverHandle.Delete()
		return nil, err
	}
	pipeline.handle = handle
	return pipeline, nil
}

// ErrStopped requests a graceful drain without reporting cancellation as a failure.
var ErrStopped = errors.New("native pipeline stopped")

// Run may be called once and owns cleanup even if ctx is already canceled.
// The sink owns delivery. Run reports the first enqueue error along with any
// collection and shutdown errors.
func (p *Pipeline) Run(ctx context.Context) (err error) {
	if !p.lifecycle.CompareAndSwap(pipelineUnused, pipelineRunning) {
		return errors.New("native pipeline is closed or already running")
	}
	defer p.lifecycle.Store(pipelineClosed)

	sink := p.callbacks.sink
	var firstEnqueueErr error
	for {
		profiles, nativeErr := p.poll(ctx)
		if _, enqueueErr := profiles.dispatch(sink); firstEnqueueErr == nil {
			firstEnqueueErr = enqueueErr
		}
		if nativeErr != nil {
			err = nativeErr
			break
		}
	}

	_ = p.lock(context.Background())
	if cause := context.Cause(ctx); cause == ErrStopped {
		if err == ErrStopped {
			err = nil
		}
	} else if cause != nil && !errors.Is(err, cause) {
		err = errors.Join(err, cause)
	}
	drainCtx := context.WithoutCancel(ctx)
	if p.drainTimeout > 0 {
		var cancel context.CancelFunc
		drainCtx, cancel = context.WithTimeout(drainCtx, p.drainTimeout)
		defer cancel()
	}
	profiles, drainErr := p.collectLocked(drainCtx, func(output **C.TPerforatorNativeProfiles) C.TPerforatorError {
		return C.PerforatorNativePipelineDrain(p.handle, output)
	})
	p.closeLocked()
	p.unlock()
	final, exportErr := profileBatch{profiles: profiles, draining: true}.dispatch(sink)
	return errors.Join(err, drainErr, exportErr, firstEnqueueErr, sink.DrainNativeProfiles(drainCtx, final))
}

func (p *Pipeline) lock(ctx context.Context) error {
	if err := p.mu.Acquire(ctx, 1); err != nil {
		return context.Cause(ctx)
	}
	if err := context.Cause(ctx); err != nil {
		p.mu.Release(1)
		return err
	}
	return nil
}

func (p *Pipeline) unlock() { p.mu.Release(1) }

type profileBatch struct {
	profiles      *C.TPerforatorNativeProfiles
	finalTargetID uint64
	draining      bool
	receipts      []chan<- error
}

func (p *Pipeline) poll(ctx context.Context) (profileBatch, error) {
	if err := p.lock(ctx); err != nil {
		return profileBatch{}, err
	}
	defer p.unlock()
	if p.handle == nil {
		return profileBatch{}, errors.New("native pipeline is closed")
	}
	return p.pollLocked(ctx, 0)
}

func (p *Pipeline) pollLocked(ctx context.Context, finalTargetID uint64) (profileBatch, error) {
	// Let callbacks finish reading the current batch once Poll has started.
	profiles, err := p.collectLocked(context.WithoutCancel(ctx), func(output **C.TPerforatorNativeProfiles) C.TPerforatorError {
		return C.PerforatorNativePipelinePoll(p.handle, output)
	})
	batch := profileBatch{profiles: profiles, finalTargetID: finalTargetID}
	if profiles == nil {
		return batch, err
	}
	sources := unsafe.Slice(profiles.Profiles, int(profiles.Count))
	for i := range sources {
		id := uint64(sources[i].TargetId)
		if id == finalTargetID {
			continue
		}
		if done := p.callbacks.sink.ReserveNativeProfile(id); done != nil {
			if batch.receipts == nil {
				batch.receipts = make([]chan<- error, len(sources))
			}
			batch.receipts[i] = done
		}
	}
	return batch, err
}

func (p *Pipeline) collectLocked(
	ctx context.Context,
	collect func(**C.TPerforatorNativeProfiles) C.TPerforatorError,
) (*C.TPerforatorNativeProfiles, error) {
	p.callbacks.ctx = ctx
	defer func() { p.callbacks.ctx = nil }()
	var profiles *C.TPerforatorNativeProfiles
	err := unwrapError(collect(&profiles))
	if profiles != nil {
		p.profileExportFailures += uint64(profiles.ProfileExportFailures)
	}
	return profiles, err
}

// ReplaceTargets publishes the full snapshot, including the initial snapshot before Run.
// The caller must serialize snapshot preparation and publication.
// Before removing a target, disable its private events. Buffered profiles are finished
// by the next poll or drain, independently of the source handles.
func (p *Pipeline) ReplaceTargets(ctx context.Context, snapshot *TargetSnapshot) error {
	return p.ReplaceTargetsWithSource(ctx, snapshot, nil)
}

// ReplaceTargetsWithSource rolls back the update if enable fails.
// enable runs under the reader lock and must not reenter the pipeline.
func (p *Pipeline) ReplaceTargetsWithSource(ctx context.Context, snapshot *TargetSnapshot, enable func() error) error {
	if err := p.lock(ctx); err != nil {
		return err
	}
	defer p.unlock()
	if p.handle == nil {
		return errors.New("native pipeline is closed")
	}
	if err := p.replaceTargetsLocked(snapshot, enable != nil); err != nil || enable == nil {
		return err
	}
	commit := false
	defer func() { C.PerforatorNativePipelineFinishTargetUpdate(p.handle, boolByte(commit)) }()
	err := enable()
	commit = err == nil
	return err
}

func (p *Pipeline) replaceTargetsLocked(snapshot *TargetSnapshot, tentative bool) error {
	return withTargetSnapshot(snapshot, func(update *C.TPerforatorTargetSnapshot) error {
		return unwrapError(C.PerforatorNativePipelineReplaceTargets(p.handle, update, boolByte(tentative)))
	})
}

// FinishTarget is only for CPO shutdown. It publishes the removal and drains the
// rings so the caller can confirm storage of the Go-owned final profiles.
// It reports whether removal was published even if collection or serialization fails.
func (p *Pipeline) FinishTarget(ctx context.Context, id uint64, remaining *TargetSnapshot) ([]CompletedProfile, bool, error) {
	if id == 0 || remaining == nil || slices.ContainsFunc(remaining.Targets, func(target Target) bool { return target.ID == id }) {
		return nil, false, errors.New("remaining snapshot must omit the target being finished")
	}
	if err := p.lock(ctx); err != nil {
		return nil, false, err
	}
	if p.handle == nil {
		p.unlock()
		return nil, false, errors.New("native pipeline is closed")
	}
	if err := p.replaceTargetsLocked(remaining, false); err != nil {
		p.unlock()
		return nil, false, err
	}
	profiles, readErr := p.pollLocked(ctx, id)
	sink := p.callbacks.sink
	p.unlock()

	final, dispatchErr := profiles.dispatch(sink)
	return final, true, errors.Join(readErr, dispatchErr)
}

func pipelineStatsFromC(source *C.TPerforatorNativePipelineStats) PipelineStats {
	return PipelineStats{
		SampleRecordsParsed: uint64(source.SampleRecordsParsed), SamplesMalformed: uint64(source.SamplesMalformed),
		SamplesLost: uint64(source.SamplesLost), BPFRuntimeNanos: uint64(source.BpfRuntimeNanos),
		SampleProcessingCount: uint64(source.SampleProcessingCount), SampleProcessingLatencyMillisSum: uint64(source.SampleProcessingLatencyMillisSum),
		ProfileBuildFailures: uint64(source.ProfileBuildFailures),
		UnresolvedPerfEvents: uint64(source.UnresolvedPerfEvents),
		ClockUpdateErrors:    uint64(source.ClockUpdateErrors),
		MappingHits:          uint64(source.MappingHits),
		MappingMisses:        uint64(source.MappingMisses),
		CgroupHits:           uint64(source.CgroupHits),
		CgroupMisses:         uint64(source.CgroupMisses),
		TLSResolveErrors:     uint64(source.SampleLabels.TLSResolveErrors),
		TLSValuesFormatted:   uint64(source.SampleLabels.TLSValuesFormatted), TLSFormattedBytes: uint64(source.SampleLabels.TLSFormattedBytes),
	}
}

func (p *Pipeline) Stats() (PipelineStats, error) {
	if p == nil {
		return PipelineStats{}, nil
	}
	_ = p.lock(context.Background())
	defer p.unlock()
	if p.handle == nil {
		return p.stats, nil
	}
	var source C.TPerforatorNativePipelineStats
	if err := unwrapError(C.PerforatorNativePipelineGetStats(p.handle, &source)); err != nil {
		return PipelineStats{}, err
	}
	stats := pipelineStatsFromC(&source)
	stats.ProfileBuildFailures += p.profileExportFailures
	return stats, nil
}

// Close releases a pipeline that has not entered Run. Once Run starts it owns
// cleanup; its caller must cancel and join Run before closing the shared State.
func (p *Pipeline) Close() error {
	if p == nil {
		return nil
	}
	if p.lifecycle.Load() == pipelineRunning {
		return errors.New("native pipeline Run owns cleanup")
	}
	_ = p.lock(context.Background())
	if p.handle == nil {
		p.unlock()
		return nil
	}
	if !p.lifecycle.CompareAndSwap(pipelineUnused, pipelineClosed) {
		p.unlock()
		return errors.New("native pipeline Run owns cleanup")
	}
	p.closeLocked()
	p.unlock()
	return nil
}

func (p *Pipeline) closeLocked() {
	var source C.TPerforatorNativePipelineStats
	if unwrapError(C.PerforatorNativePipelineGetStats(p.handle, &source)) == nil {
		p.stats = pipelineStatsFromC(&source)
		p.stats.ProfileBuildFailures += p.profileExportFailures
	}
	C.PerforatorNativePipelineDispose(p.handle)
	p.handle = nil
	p.state.releaseHandle()
	p.state = nil
	p.runtimeResolverHandle.Delete()
	p.processObserverHandle.Delete()
	p.callbacks = pipelineCallbacks{}
}

func copyString(view C.TPerforatorStringView) string {
	if view.Size == 0 {
		return ""
	}
	return string(unsafe.Slice((*byte)(unsafe.Pointer(view.Data)), int(view.Size)))
}

func copyStrings(data *C.TPerforatorStringView, count C.size_t) []string {
	values := unsafe.Slice(data, int(count))
	result := make([]string, len(values))
	for i, value := range values {
		result[i] = copyString(value)
	}
	return result
}

func copyBytes(view C.TPerforatorStringView) []byte {
	if view.Size == 0 {
		return nil
	}
	// The sink may retain the profile after the native result is disposed, so its
	// buffer cannot be borrowed. Copy exactly once into Go-owned memory. Avoid
	// C.GoBytes here because its length parameter is only a 32-bit C.int.
	source := unsafe.Slice((*byte)(unsafe.Pointer(view.Data)), int(view.Size))
	return append([]byte(nil), source...)
}

func profileFromC(source *C.TPerforatorNativeProfile) CompletedProfile {
	labels := unsafe.Slice(source.TargetLabels, int(source.TargetLabelCount))
	pidCounts := unsafe.Slice(source.PIDSampleCounts, int(source.PIDCount))
	profile := &profileresult.Result{
		Bundle: bundle.NewYaprofBundle(copyBytes(source.Body)),
		Meta: profileresult.Meta{
			BuildIDs:        copyStrings(source.BuildIds, source.BuildIdCount),
			Envs:            copyStrings(source.Envs, source.EnvCount),
			EventTypes:      copyStrings(source.EventTypes, source.EventTypeCount),
			SignalTypes:     copyStrings(source.SignalTypes, source.SignalTypeCount),
			SampleCount:     int(source.SampleCount),
			PIDSampleCounts: make(map[int64]int, len(pidCounts)),
			StartTimestamp:  time.Unix(0, int64(source.StartTimestampNanos)),
			EndTimestamp:    time.Unix(0, int64(source.EndTimestampNanos)),
		},
	}
	for _, count := range pidCounts {
		profile.Meta.PIDSampleCounts[int64(count.Pid)] = int(count.SampleCount)
	}
	targetLabels := make([]StringLabel, len(labels))
	for i, label := range labels {
		targetLabels[i] = StringLabel{Key: copyString(label.Key), Value: copyString(label.Value)}
	}
	return CompletedProfile{Profile: profile, Labels: targetLabels}
}

func (batch profileBatch) dispatch(sink PipelineSink) ([]CompletedProfile, error) {
	profiles := batch.profiles
	if profiles == nil {
		return nil, nil
	}
	defer C.PerforatorNativeProfilesDispose(profiles)
	var final []CompletedProfile
	var finalExportFailures int
	var firstEnqueueErr error
	for i, source := range unsafe.Slice(profiles.Profiles, int(profiles.Count)) {
		isFinal := batch.draining || (batch.finalTargetID != 0 && uint64(source.TargetId) == batch.finalTargetID)
		var done chan<- error
		if batch.receipts != nil {
			done = batch.receipts[i]
		}
		if source.Body.Data == nil {
			if isFinal {
				finalExportFailures++
			} else if done != nil {
				done <- fmt.Errorf("failed to serialize profile for target %d", source.TargetId)
			}
			continue
		}
		profile := profileFromC(&source)
		if isFinal {
			final = append(final, profile)
			continue
		}
		if err := enqueueNativeProfile(sink, profile, done); err != nil && done != nil {
			done <- err
		} else if firstEnqueueErr == nil {
			firstEnqueueErr = err
		}
	}
	if finalExportFailures != 0 {
		err := fmt.Errorf("failed to serialize %d final profiles", finalExportFailures)
		if !batch.draining {
			err = fmt.Errorf("%w for target %d", err, batch.finalTargetID)
		}
		return final, errors.Join(firstEnqueueErr, err)
	}
	return final, firstEnqueueErr
}

func enqueueNativeProfile(sink PipelineSink, profile CompletedProfile, done chan<- error) (err error) {
	defer func() {
		if value := recover(); value != nil {
			err = fmt.Errorf("profile sink panic: %v", value)
		}
	}()
	return sink.EnqueueNativeProfile(profile, done)
}

//export PerforatorGoObserveNativeProcessSample
func PerforatorGoObserveNativeProcessSample(processObserverHandle C.uint64_t, pid C.uint32_t, startTime C.uint64_t, needsRescan C.uint8_t) (err *C.char) {
	defer func() {
		if value := recover(); value != nil {
			err = C.CString(fmt.Sprintf("process observer panic: %v", value))
		}
	}()
	callbacks := cgo.Handle(processObserverHandle).Value().(*pipelineCallbacks)
	callbacks.sink.ObserveNativeProcessSample(callbacks.ctx, uint32(pid), uint64(startTime), needsRescan != 0)
	return nil
}
