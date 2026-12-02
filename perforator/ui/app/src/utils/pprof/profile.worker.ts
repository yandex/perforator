import { installPprofWorker } from '#flamegraph/pprof/worker';


installPprofWorker(new URL('../../generated/wasm/profile.wasm', import.meta.url).href);
