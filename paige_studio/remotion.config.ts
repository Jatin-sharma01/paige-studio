import {Config} from '@remotion/cli/config';

// The engine lives in engine/. Run Remotion through the paige commands
// (npm run studio / render), which also point the public folder at the project.
Config.setEntryPoint('engine/src/index.ts');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setPixelFormat('yuv420p');
Config.setCodec('h264');
Config.setCrf(18);
// Uncomment to use an installed Chrome instead of the one Remotion downloads.
// Config.setBrowserExecutable('C:/Program Files/Google/Chrome/Application/chrome.exe');
// The graphics card renders when PAIGE_GL is set (angle on this PC, from Noesis after Ep 04); PAIGE_CONCURRENCY
// sets how many frames render in parallel (default: Remotion's, half the CPU threads).
// Defaults (owner, 24 Oct): the graphics card (angle) and 8 frames at once, so Export on the review page uses the
// RTX without any setup. PAIGE_GL=off turns the GPU off.
const GL = process.env.PAIGE_GL ?? process.env.NOESIS_GL ?? 'angle';
const CONCURRENCY = process.env.PAIGE_CONCURRENCY ?? process.env.NOESIS_CONCURRENCY ?? '8';
if (GL !== 'off') Config.setChromiumOpenGlRenderer(GL as 'angle');
Config.setConcurrency(Number(CONCURRENCY));
