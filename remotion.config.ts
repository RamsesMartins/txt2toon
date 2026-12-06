import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
// PixiJS precisa de WebGL no Chrome headless
Config.setChromiumOpenGlRenderer("angle");
