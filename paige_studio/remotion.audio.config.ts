import {Config} from '@remotion/cli/config';

// The soundtrack-only render used by the parallel export (cli/paige.ts): the video settings in remotion.config.ts
// (CRF, pixel format) are refused by an audio codec, so this file sets only what an audio render needs.
Config.setEntryPoint('engine/src/index.ts');
