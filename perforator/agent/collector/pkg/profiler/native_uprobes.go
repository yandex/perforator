package profiler

import (
	"errors"

	"github.com/yandex/perforator/perforator/agent/collector/pkg/uprobe"
)

func (p *Profiler) detachNativeUprobesLocked() error {
	var errs []error
	for probe := range p.nativeUprobes {
		errs = append(errs, probe.prepared.Detach())
	}
	return errors.Join(errs...)
}

func (p *Profiler) attachNativeUprobesLocked() error {
	var errs []error
	for probe := range p.nativeUprobes {
		errs = append(errs, probe.attachLocked())
	}
	return errors.Join(errs...)
}

// NativeUprobe owns a route for a single CPO. Attached probes participate in
// BPF reloads without publishing to the Go sample resolver.
type NativeUprobe struct {
	profiler *Profiler
	prepared *uprobe.Prepared
}

func (p *Profiler) PrepareNativeUprobes(config uprobe.Config, symbols []string) ([]*NativeUprobe, error) {
	prepared, err := uprobe.Prepare(config, symbols)
	if err != nil {
		return nil, err
	}
	probes := make([]*NativeUprobe, 0, len(prepared))
	for _, probe := range prepared {
		probes = append(probes, &NativeUprobe{profiler: p, prepared: probe})
	}
	return probes, nil
}

func (u *NativeUprobe) Info() uprobe.UprobeInfo { return u.prepared.Info() }

func (u *NativeUprobe) Attach() error {
	p := u.profiler
	p.debugmu.Lock()
	defer p.debugmu.Unlock()
	if p.native != nil && p.native.stopping {
		return ErrStopped
	}
	if err := u.attachLocked(); err != nil {
		return err
	}
	if p.nativeUprobes == nil {
		p.nativeUprobes = make(map[*NativeUprobe]struct{})
	}
	p.nativeUprobes[u] = struct{}{}
	return nil
}

func (u *NativeUprobe) attachLocked() error {
	return u.prepared.Attach(u.profiler.bpf.GenericUprobeProgram())
}

func (u *NativeUprobe) Detach() error {
	p := u.profiler
	p.debugmu.Lock()
	defer p.debugmu.Unlock()
	delete(p.nativeUprobes, u)
	return u.prepared.Detach()
}

func (u *NativeUprobe) Close() error {
	p := u.profiler
	p.debugmu.Lock()
	defer p.debugmu.Unlock()
	delete(p.nativeUprobes, u)
	return u.prepared.Close()
}
