package uprobe

import (
	"errors"
	"fmt"
	"os"
	"sync/atomic"

	"github.com/cilium/ebpf"
	"github.com/cilium/ebpf/link"

	"github.com/yandex/perforator/perforator/pkg/xelf"
)

type preparedBinary struct {
	file      *os.File
	remaining atomic.Int64
}

func (b *preparedBinary) release() error {
	if b.remaining.Add(-1) == 0 {
		return b.file.Close()
	}
	return nil
}

type Prepared struct {
	config     Config
	binaryInfo BinaryInfo
	binary     *preparedBinary
	link       link.Link
	closed     bool
}

// Prepare resolves all symbols in one ELF. Each returned probe retains the ELF
// until it tries to attach or is closed.
func Prepare(config Config, symbols []string) ([]*Prepared, error) {
	if len(symbols) == 0 {
		return nil, nil
	}
	config.fillDefault()
	file, err := os.Open(config.Path)
	if err != nil {
		return nil, err
	}
	buildID, err := xelf.ReadBuildID(file)
	if err != nil {
		return nil, errors.Join(fmt.Errorf("failed to get build ID: %w", err), file.Close())
	}
	offsets, err := xelf.GetSymbolFileOffsets(file, symbols...)
	if err != nil {
		return nil, errors.Join(fmt.Errorf("failed to get symbol offsets: %w", err), file.Close())
	}

	binary := &preparedBinary{file: file}
	binary.remaining.Store(int64(len(symbols)))
	probes := make([]*Prepared, 0, len(symbols))
	for _, symbol := range symbols {
		offset, ok := offsets[symbol]
		if !ok {
			return nil, errors.Join(fmt.Errorf("symbol not found: %s", symbol), file.Close())
		}
		config.Symbol = symbol
		probes = append(probes, &Prepared{
			config:     config,
			binaryInfo: BinaryInfo{BuildID: buildID, Offset: offset + config.LocalOffset},
			binary:     binary,
		})
	}
	return probes, nil
}

func (u *Prepared) Info() UprobeInfo {
	return UprobeInfo{
		BinaryInfo: u.binaryInfo,
		SymbolInfo: SymbolInfo{Name: u.config.Symbol, LocalOffset: u.config.LocalOffset},
		OutputInfo: OutputInfo{ProfileName: u.config.OutputProfileName, SampleKind: u.config.SampleKind},
	}
}

func (u *Prepared) Attach(program *ebpf.Program) error {
	if u.closed {
		return errors.New("uprobe is closed")
	}
	if u.link != nil {
		return nil
	}
	if program == nil {
		return errors.New("generic uprobe program is not loaded")
	}
	var file *os.File
	if binary := u.binary; binary != nil {
		u.binary = nil
		file = binary.file
		defer binary.release()
	} else {
		var err error
		file, err = os.Open(u.config.Path)
		if err != nil {
			return err
		}
		binaryInfo, err := extractUprobeBinaryInfo(file, u.config.Symbol, u.config.LocalOffset)
		if err != nil {
			return errors.Join(err, file.Close())
		}
		if *binaryInfo != u.binaryInfo {
			return errors.Join(fmt.Errorf("uprobe binary changed: %s", u.config.Path), file.Close())
		}
		defer file.Close()
	}

	executable, err := link.OpenExecutable(fmt.Sprintf("/proc/self/fd/%d", file.Fd()))
	if err != nil {
		return err
	}
	u.link, err = executable.Uprobe("", program, &link.UprobeOptions{
		Address: u.binaryInfo.Offset,
		PID:     int(u.config.Pid),
	})
	return err
}

func (u *Prepared) Detach() error {
	if u.link == nil {
		return nil
	}
	err := u.link.Close()
	u.link = nil
	return err
}

func (u *Prepared) Close() error {
	u.closed = true
	if binary := u.binary; binary != nil {
		u.binary = nil
		return binary.release()
	}
	return u.Detach()
}
