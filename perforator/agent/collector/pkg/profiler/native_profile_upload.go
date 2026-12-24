package profiler

import (
	"context"
	"errors"
	"slices"

	"github.com/yandex/perforator/perforator/agent/collector/pkg/nativepipeline"
)

// Only Poll appends interval receipts. Retirement hands them to Unregister
// or Drain after the last Poll, before waiting for storage outside both locks.
type nativeProfileWrites struct {
	pending []<-chan error
	err     error
	final   []nativepipeline.CompletedProfile
}

func (p *Profiler) ReserveNativeProfile(id uint64) chan<- error {
	value, ok := p.native.targets.cpo.Load(id)
	if !ok {
		return nil
	}
	w := value.(*nativeProfileWrites)
	w.pending = slices.DeleteFunc(w.pending, func(done <-chan error) bool {
		select {
		case err := <-done:
			if w.err == nil {
				w.err = err
			}
			return true
		default:
			return false
		}
	})
	done := make(chan error, 1)
	w.pending = append(w.pending, done)
	return done
}

func (p *Profiler) EnqueueNativeProfile(profile nativepipeline.CompletedProfile, done chan<- error) error {
	return p.enqueueProfile(profileUpload{profile: nativeLabeledProfile(profile.Profile, profile.Labels), done: done})
}

func (p *Profiler) DrainNativeProfiles(ctx context.Context, profiles []nativepipeline.CompletedProfile) error {
	// FinishTarget may have published a removal just before the reader closed.
	b := p.native.targets
	if err := b.mu.Acquire(ctx, 1); err != nil {
		return context.Cause(ctx)
	}
	all := &nativeProfileWrites{final: profiles}
	b.cpo.Range(func(_, value any) bool {
		w := value.(*nativeProfileWrites)
		all.pending = append(all.pending, w.pending...)
		all.err = errors.Join(all.err, w.err)
		return true
	})
	b.mu.Release(1)
	return p.finishNativeProfiles(ctx, all)
}

func (p *Profiler) finishNativeProfiles(ctx context.Context, w *nativeProfileWrites) error {
	err := w.err
	for _, done := range w.pending {
		select {
		case result := <-done:
			err = errors.Join(err, result)
		case <-ctx.Done():
			return errors.Join(err, context.Cause(ctx))
		}
	}
	for _, profile := range w.final {
		if ctx.Err() != nil {
			return errors.Join(err, context.Cause(ctx))
		}
		err = errors.Join(err, p.storeFinalNativeProfile(ctx, profile))
	}
	return err
}

func (p *Profiler) storeFinalNativeProfile(ctx context.Context, profile nativepipeline.CompletedProfile) error {
	if err := context.Cause(ctx); err != nil {
		return err
	}
	done := make(chan error, 1)
	upload := profileUpload{profile: nativeLabeledProfile(profile.Profile, profile.Labels), ctx: ctx, done: done}
	senderFinished := p.profileUploaderShutdown.Finished()
	select {
	case <-senderFinished:
		return errors.New("profile sender stopped")
	case <-ctx.Done():
		return context.Cause(ctx)
	case p.profileChan <- upload:
	}

	select {
	case err := <-done:
		return err
	case <-ctx.Done():
		return context.Cause(ctx)
	case <-senderFinished:
		select {
		case err := <-done:
			return err
		default:
			return errors.New("profile sender stopped")
		}
	}
}

func (p *Profiler) uploadFinalNativeProfile(ctx context.Context, upload profileUpload) {
	saveCtx, cancel := context.WithCancelCause(upload.ctx)
	defer cancel(nil)
	stop := context.AfterFunc(ctx, func() { cancel(context.Cause(ctx)) })
	defer stop()
	if cause := context.Cause(ctx); cause != nil {
		cancel(cause)
	}
	if cause := context.Cause(saveCtx); cause != nil {
		upload.done <- cause
		return
	}
	upload.done <- p.trySaveProfile(saveCtx, upload.profile)
}
