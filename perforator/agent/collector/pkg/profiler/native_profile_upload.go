package profiler

import (
	"context"
	"errors"

	"github.com/yandex/perforator/perforator/agent/collector/pkg/nativepipeline"
)

type finalProfileUpload struct {
	ctx  context.Context
	done chan error
}

func (p *Profiler) storeFinalNativeProfile(ctx context.Context, profile nativepipeline.CompletedProfile) error {
	if err := context.Cause(ctx); err != nil {
		return err
	}
	final := &finalProfileUpload{ctx: ctx, done: make(chan error, 1)}
	upload := profileUpload{profile: nativeLabeledProfile(profile.Profile, profile.Labels), final: final}
	senderFinished := p.profileUploaderShutdown.Finished()
	select {
	case <-senderFinished:
		return errors.New("profile sender stopped")
	case <-ctx.Done():
		return context.Cause(ctx)
	case p.profileChan <- upload:
	}

	select {
	case err := <-final.done:
		return err
	case <-ctx.Done():
		return context.Cause(ctx)
	case <-senderFinished:
		select {
		case err := <-final.done:
			return err
		default:
			return errors.New("profile sender stopped")
		}
	}
}

func (p *Profiler) uploadFinalNativeProfile(ctx context.Context, upload profileUpload) {
	saveCtx, cancel := context.WithCancelCause(upload.final.ctx)
	defer cancel(nil)
	stop := context.AfterFunc(ctx, func() { cancel(context.Cause(ctx)) })
	defer stop()
	if cause := context.Cause(ctx); cause != nil {
		cancel(cause)
	}
	if cause := context.Cause(saveCtx); cause != nil {
		upload.final.done <- cause
		return
	}
	upload.final.done <- p.trySaveProfile(saveCtx, upload.profile)
}
