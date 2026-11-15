// usage: node scripts/stills.mjs <composition> <outPrefix> <frame,frame,...> [scale]
// Bundles once, renders on the graphics card, writes JPEGs. Bundles copy public/ into temp, so they stay on D: (C: is nearly full).
import fs from "node:fs";
import path from "node:path";

const tmp = process.env.REMOTION_TMP || "D:/remotion-tmp";
fs.mkdirSync(tmp, { recursive: true });
process.env.TEMP = process.env.TMP = tmp;
const { bundle } = await import("@remotion/bundler");
const { renderStill, selectComposition } = await import("@remotion/renderer");

const [id, prefix, frames, scale = "0.5"] = process.argv.slice(2);
const PNG = process.env.STILL_FMT === "png"; // STILL_FMT=png for lossless stills (flicker analysis)
const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id, browserExecutable, chromiumOptions });
const onBrowserLog = (l) => { if (l.type === "error" || l.type === "warning") console.log(`[${l.type}]`, l.text.slice(0, 300)); };
fs.mkdirSync(path.dirname(prefix), { recursive: true });
for (const f of frames.split(",").map(Number)) {
  const t0 = Date.now();
  await renderStill({ composition, serveUrl, frame: f, output: `${prefix}${f}.${PNG ? "png" : "jpg"}`, imageFormat: PNG ? "png" : "jpeg", ...(PNG ? {} : { jpegQuality: 88 }), scale: Number(scale),
    browserExecutable, chromiumOptions, timeoutInMilliseconds: 180000, onBrowserLog });
  console.log("still", f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
