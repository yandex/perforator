package template

import (
	"testing"

	"github.com/stretchr/testify/assert"
)

func TestTemplate_Parse(t *testing.T) {
	type args struct {
		repr string
	}
	tests := []struct {
		name    string
		args    args
		want    Template
		wantErr bool
	}{
		{
			name: "simple",
			args: args{repr: "foo"},
			want: Template{strings: []string{"foo"}, identifiers: []string{}},
		},
		{
			name: "little bit complex",
			args: args{repr: "foo{{bar}}baz"},
			want: Template{strings: []string{"foo", "baz"}, identifiers: []string{"bar"}},
		},
		{
			name: "complex",
			args: args{repr: "fo{}}o{{bar}}b{az{{baz}}"},
			want: Template{strings: []string{"fo{}}o", "b{az", ""}, identifiers: []string{"bar", "baz"}},
		},
		{
			name: "unclosed brace in end of template",
			args: args{repr: "abc{"},
			want: Template{strings: []string{"abc{"}, identifiers: []string{}},
		},
		{
			name:    "empty_identifier",
			args:    args{repr: "{{}}"},
			want:    Template{},
			wantErr: true,
		},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			tr := &Template{}
			if err := tr.Parse(tt.args.repr); (err != nil) != tt.wantErr {
				t.Errorf("Template.Parse() error = %v, wantErr %v", err, tt.wantErr)
			}
			assert.Equal(t, tt.want, *tr)
		})
	}
}
