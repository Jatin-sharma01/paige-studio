import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('png');
Config.setPixelFormat('yuv420p');
Config.setCodec('h264');
Config.setCrf(18);
// Uncomment to use an installed Chrome instead of the one Remotion downloads.
// Config.setBrowserExecutable('C:/Program Files/Google/Chrome/Application/chrome.exe');
