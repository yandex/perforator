#pragma once

#include <stdint.h>

// TLS value processing for nonempty output samples, including LBR.
typedef struct {
    uint64_t TLSResolveErrors;
    uint64_t TLSValuesFormatted;
    uint64_t TLSFormattedBytes;
} TPerforatorSampleLabelStats;
