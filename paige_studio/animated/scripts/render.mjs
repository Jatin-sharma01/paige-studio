// usage: node scripts/render.mjs <composition> <out.mp4> [scale=1] [from] [to]
// MB=2 renders at double frame rate and blends pairs of frames back to 30 fps (shutter blur): it removes the shimmer of fine textures while the camera moves.
// CRF=n sets the quality (default 16). Only compositions that read useStoryFrame (Awake) support MB.
// Renders on the graphics card, with the composition's own audio. Bundles stay on D: (C: is nearly full).
import fs from "node:fs";
import path from "node:path";
const tmp = process.env.REMOTION_TMP || "D:/remotion-tmp";
fs.mkdirSync(tmp, { recursive: true });
process.env.TEMP = process.env.TMP = tmp;
const { bundle } = await import("@remotion/bundler");
const { renderMedia, selectComposition } = await import("@remotion/renderer");
const [id, out, scale = "1", from, to] = process.argv.slice(2);
const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const MB = Number(process.env.MB || 1);
let composition = await selectComposition({ serveUrl, id, browserExecutable, chromiumOptions });
if (MB > 1) composition = { ...composition, fps: composition.fps * MB, durationInFrames: composition.durationInFrames * MB };
fs.mkdirSync(path.dirname(out), { recursive: true });
const target = MB > 1 ? out.replace(/\.mp4$/, ".mb.mp4") : out;
const t0 = Date.now();
await renderMedia({ composition, serveUrl, codec: "h264", outputLocation: target, scale: Number(scale), browserExecutable, chromiumOptions, crf: Number(process.env.CRF || 16), pixelFormat: "yuv420p",
  frameRange: from !== undefined ? [Number(from) * MB, Number(to ?? composition.durationInFrames / MB - 1) * MB + (MB - 1)] : undefined, concurrency: 2, timeoutInMilliseconds: 180000,
  onProgress: ({ renderedFrames }) => { if (renderedFrames % 100 === 0) console.log("frames", renderedFrames, ((Date.now() - t0) / 1000).toFixed(0) + "s"); },
  onBrowserLog: (l) => { if (l.type === "error") console.log("[error]", l.text.slice(0, 300)); } });
if (MB > 1) {
  const { execFileSync } = await import("node:child_process");
  const w = Array(MB).fill(1).join(" ");
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", target, "-vf", `tmix=frames=${MB}:weights='${w}',select=not(mod(n\\,${MB})),setpts=N/(30*TB)`, "-r", "30", "-c:v", "libx264", "-crf", String(process.env.CRF || 14), "-pix_fmt", "yuv420p", "-c:a", "copy", out]);
  fs.unlinkSync(target);
}
console.log("Wrote", out, ((Date.now() - t0) / 1000).toFixed(0) + "s");
