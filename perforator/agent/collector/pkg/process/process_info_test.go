package process

import (
	"math"
	"reflect"
	"testing"

	"github.com/stretchr/testify/require"

	"github.com/yandex/perforator/perforator/agent/collector/pkg/dso"
	"github.com/yandex/perforator/perforator/internal/unwinder"
	"github.com/yandex/perforator/perforator/pkg/linux/procfs"
)

func TestNewProcessInfo(t *testing.T) {
	pi := newProcessInfo()

	require.Equal(t, pi.MainBinaryId, unwinder.BinaryId(math.MaxUint64))
	require.Equal(t, pi.UnwindType, unwinder.UnwindTypeMixed)

	v := reflect.ValueOf(pi).Elem()
	typ := v.Type()

	for i := 0; i < v.NumField(); i++ {
		field := v.Field(i)
		fieldType := typ.Field(i)

		if field.Type() == reflect.TypeOf(unwinder.MappedBinary{}) {
			baseAddr := field.FieldByName("BaseAddress")
			if !baseAddr.IsValid() {
				t.Errorf("field %s does not have BaseAddress", fieldType.Name)
				continue
			}

			if baseAddr.Uint() != math.MaxUint64 {
				t.Errorf("field %s BaseAddress = %d, want %d", fieldType.Name, baseAddr.Uint(), uint64(math.MaxUint64))
			}
		}
	}
}

func TestMainPythonMapping(t *testing.T) {
	image := &dso.Mapping{Mapping: procfs.Mapping{Begin: 0x1000, Offset: 0x1000}, DSO: &dso.DSO{ID: 0, BinaryClass: dso.PythonBinaryClass}}
	alias := &dso.Mapping{Mapping: procfs.Mapping{Begin: 0x4000, Offset: 0x2000}, DSO: image.DSO, BaseAddress: 0x2000}
	tie := &dso.Mapping{Mapping: procfs.Mapping{Begin: 0x3000, Offset: 0x1000}, DSO: image.DSO, BaseAddress: 0x2000}
	other := &dso.Mapping{Mapping: procfs.Mapping{Begin: 0x2000}, DSO: &dso.DSO{ID: 8, BinaryClass: dso.PythonBinaryClass}, BaseAddress: 0x2000}
	native := &dso.Mapping{Mapping: procfs.Mapping{Begin: 0x5000}, DSO: &dso.DSO{ID: 9, BinaryClass: dso.PhpBinaryClass}}
	for _, tc := range []struct {
		name     string
		mappings []Mapping
		want     unwinder.MappedBinary
		found    bool
	}{
		{"later callback alias", []Mapping{mappingImpl{alias}, mappingImpl{other}, mappingImpl{image}, mappingImpl{native}}, unwinder.MappedBinary{Id: 0, BaseAddress: 0}, true},
		{"same mappings reordered", []Mapping{mappingImpl{image}, mappingImpl{native}, mappingImpl{alias}, mappingImpl{other}}, unwinder.MappedBinary{Id: 0, BaseAddress: 0}, true},
		{"distinct Python binaries", []Mapping{mappingImpl{other}, mappingImpl{image}}, unwinder.MappedBinary{Id: 8, BaseAddress: 0x2000}, true},
		{"equal offsets", []Mapping{mappingImpl{alias}, mappingImpl{tie}, mappingImpl{image}}, unwinder.MappedBinary{Id: 0, BaseAddress: 0x2000}, true},
		{"no Python", []Mapping{mappingImpl{native}}, unwinder.MappedBinary{}, false},
	} {
		t.Run(tc.name, func(t *testing.T) {
			got, found := MainPythonMapping(tc.mappings)
			require.Equal(t, tc.found, found)
			require.Equal(t, tc.want, got)
		})
	}
}
