import {Config} from '@remotion/cli/config';

// The engine lives in engine/. Run Remotion through the noesis commands
// (npm run studio / render), which also point the public folder at the project.
Config.setEntryPoint('engine/src/index.ts');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setPixelFormat('yuv420p');
Config.setCodec('h264');
Config.setCrf(18);
// Uncomment to use an installed Chrome instead of the one Remotion downloads.
// Config.setBrowserExecutable('C:/Program Files/Google/Chrome/Application/chrome.exe');
