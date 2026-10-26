#!/usr/bin/env node
// Deterministic HTML canvas -> MP4 renderer (from the asset-download-and-render skill; used for the globe shots).
// Headless Chrome seeks each frame, screenshots it, and pipes the PNG bytes
// straight into FFmpeg (no temp PNGs). Frame ranges are split across workers,
// each worker encodes one segment, and the segments are joined without re-encoding.
//
//   node render.mjs <index.html> --out shot_074.mp4 [--frames 243] [--fps 24]
//        [--workers 4] [--shot 59] [--stills 24,100] [--crf 16] [--preset slow]
//        [--chrome "C:\Program Files\Google\Chrome\Application\chrome.exe"]
//
// Page contracts (either one):
//   1. window.__film = { ready, frames? or n?, seek(t), frame(i)? }   t = frame / fps; frame(i) is used when present
//   2. papercut-motion player pages (SH list + pick()): pass --shot <id>
// With --shot the page is opened as <file>?capture=1&shot=<id>, so Ep 03-style players that only set
// window.__film in capture mode work too. A query string on the html path is kept.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

// Find Puppeteer next to this script, in the current folder, or in the global npm folder.
async function loadPuppeteer() {
  const roots = [import.meta.url, path.join(process.cwd(), 'x.js')];
  const g = spawnSync('npm root -g', { encoding: 'utf8', shell: true }).stdout?.trim();
  if (g) roots.push(path.join(g, 'x.js'));
  for (const root of roots) {
    for (const name of ['puppeteer', 'puppeteer-core']) {
      try { return (await import(pathToFileURL(createRequire(root).resolve(name)).href)).default; } catch {}
    }
  }
  throw new Error('Puppeteer not found. Run: npm i -g puppeteer');
}
const puppeteer = await loadPuppeteer();

const W = 1920, H = 1080;
const GL = process.env.PAIGE_GL || process.env.NOESIS_GL;

function parseArgs(argv) {
  const a = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k.startsWith('--')) a[k.slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
    else a._.push(k);
  }
  return a;
}

const args = parseArgs(process.argv.slice(2));
if (!args._[0] || !args.out) {
  console.error('usage: node render.mjs <index.html> --out <shot.mp4> [--frames N] [--fps 24] [--workers N] [--shot ID] [--stills 24,100]');
  process.exit(1);
}
const [htmlFile, htmlQuery = ''] = args._[0].split('?');
const htmlPath = path.resolve(htmlFile);
const outPath = path.resolve(args.out);
const fps = Number(args.fps || 24);
const crf = String(args.crf || 16);
const preset = String(args.preset || 'slow');
const ffmpegBin = args.ffmpeg || 'ffmpeg';
const shotId = args.shot != null ? Number(args.shot) : null;
const stills = args.stills ? String(args.stills).split(',').map(Number) : [];
// the installed Chrome when no other is named (puppeteer-core brings none of its own)
const chrome = args.chrome || process.env.CHROME_PATH || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find((p) => fs.existsSync(p));
const workerCount = Math.max(1, Number(args.workers || Math.min(8, Math.floor(os.cpus().length / 2) || 1)));
const useNvenc = process.env.PAIGE_NVENC !== '0' && spawnSync(args.ffmpeg || 'ffmpeg', ['-hide_banner', '-encoders'], { encoding: 'utf8' }).stdout?.includes('h264_nvenc');
const query = new URLSearchParams(htmlQuery);
if (!query.has('capture')) query.set('capture', '1');
if (shotId != null && !query.has('shot')) query.set('shot', String(shotId));
const url = pathToFileURL(htmlPath).href + '?' + query.toString();

// Each worker keeps its own Chrome profile between runs, so map tiles downloaded for one shot are on disk for the next
// (the globe shots fly over the same places again and again). PAIGE_RENDER_CACHE moves it.
const CACHE = process.env.PAIGE_RENDER_CACHE || path.join(os.tmpdir(), 'paige-render-cache');
async function openPage(worker = 0) {
  const browser = await puppeteer.launch({
    userDataDir: path.join(CACHE, `worker-${worker}`),
    headless: true,
    executablePath: chrome,
    args: ['--force-device-scale-factor=1', '--hide-scrollbars', '--mute-audio',
           '--allow-file-access-from-files', '--disable-background-timer-throttling',
           '--disable-renderer-backgrounding',
           // PAIGE_GL=angle: draw WebGL (the globe maps) on the graphics card instead of the CPU
           ...(GL ? [`--use-gl=${GL}`, '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'] : [])],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('  [page error]', e.message));
  await page.goto(url, { waitUntil: 'load' });

  await page.waitForFunction(shotId == null ? 'window.__film && window.__film.ready'
    : '(window.__film && window.__film.ready) || (typeof SH !== "undefined" && typeof pick === "function")', { timeout: 240000 });  // slow tile servers can take minutes to deliver the first view
  const mode = await page.evaluate(() => window.__film ? (typeof window.__film.frame === 'function' ? 'frame' : 'seek') : 'sh');
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
  });

  // Pin the canvas to the top-left at 1:1 over any player UI, so the clip below is the canvas.
  const info = await page.evaluate(({ W, H }) => {
    const c = document.querySelector('#c') || document.querySelector('canvas');
    if (!c) return { error: 'no <canvas> found' };
    c.setAttribute('data-cap', '1');
    const s = document.createElement('style');
    s.textContent = `html,body{margin:0!important;overflow:hidden!important}
      canvas[data-cap="1"]{position:fixed!important;left:0!important;top:0!important;width:${W}px!important;height:${H}px!important;
      max-width:none!important;max-height:none!important;transform:none!important;z-index:2147483647!important}`;
    document.head.appendChild(s);
    const film = window.__film;
    return { w: c.width, h: c.height, frames: film && (film.frames || film.n), built: film ? film.built !== false : true };
  }, { W, H });
  if (info.error) throw new Error(info.error);
  if (info.w !== W || info.h !== H) throw new Error(`canvas is ${info.w}x${info.h}, expected ${W}x${H}`);
  if (!info.built) throw new Error('this shot is not built yet (page draws only a placeholder)');
  return { browser, page, info, mode };
}

async function totalFrames() {
  if (args.frames) return Number(args.frames);
  const { browser, page, info, mode } = await openPage();
  let n = info.frames;
  if (mode === 'sh') n = await page.evaluate(id => (SH.find(s => s.id === id) || {}).n, shotId);
  await browser.close();
  if (!n) throw new Error('frame count unknown: pass --frames (seconds x 24 from the storyboard)');
  return n;
}

function startEncoder(file) {
  // The graphics card encodes (NVENC) unless PAIGE_NVENC=0: x264 'slow' on the CPU shared the cores with the Chrome
  // workers and was the slowest part. cq 16 on NVENC p7 is visually the same as x264 crf 16 for these shots.
  const codec = useNvenc ? ['-c:v', 'h264_nvenc', '-preset', 'p7', '-tune', 'hq', '-rc', 'vbr', '-cq', crf, '-b:v', '0']
                         : ['-c:v', 'libx264', '-preset', preset, '-crf', crf];
  const enc = spawn(ffmpegBin, ['-y', '-loglevel', 'error',
    '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-',
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
    ...codec, '-r', String(fps),
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
    '-movflags', '+faststart', file], { stdio: ['pipe', 'ignore', 'inherit'] });
  const done = new Promise((res, rej) => enc.on('close', c => c === 0 ? res() : rej(new Error(`ffmpeg exited ${c}`))));
  return { enc, done };
}

let rendered = 0;
async function renderRange(from, to, segFile, total, worker = 0) {
  const { browser, page, mode } = await openPage(worker);
  const { enc, done } = startEncoder(segFile);
  const shotIndex = mode === 'sh' ? await page.evaluate(id => SH.findIndex(s => s.id === id), shotId) : -1;
  if (mode === 'sh' && shotIndex < 0) throw new Error(`shot ${shotId} not in this page's SH list`);
  for (let f = from; f < to; f++) {
    if (mode === 'frame') await page.evaluate(i => window.__film.frame(i), f);
    else if (mode === 'seek') await page.evaluate(t => window.__film.seek(t), f / fps);
    else await page.evaluate((i, fr) => pick(i, fr), shotIndex, f);
    const png = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: W, height: H }, optimizeForSpeed: true });
    if (stills.includes(f)) fs.writeFileSync(outPath.replace(/\.mp4$/i, `_still_f${f}.png`), png);
    if (!enc.stdin.write(png)) await new Promise(r => enc.stdin.once('drain', r));
    rendered++;
    if (rendered % 48 === 0 || rendered === total) process.stdout.write(`  ${rendered}/${total} frames\r`);
  }
  enc.stdin.end();
  await done;
  await browser.close();
}

function probeFrames(file) {
  const r = spawnSync(ffmpegBin.replace(/ffmpeg(\.exe)?$/i, 'ffprobe$1'), ['-v', 'error', '-select_streams', 'v:0',
    '-count_packets', '-show_entries', 'stream=nb_read_packets,r_frame_rate,width,height', '-of', 'json', file], { encoding: 'utf8' });
  try { return JSON.parse(r.stdout).streams[0]; } catch { return null; }
}

const t0 = Date.now();
const n = await totalFrames();
const workers = Math.min(workerCount, Math.max(1, Math.floor(n / 24)));
console.log(`Rendering ${path.basename(htmlPath)}${shotId != null ? ` shot ${shotId}` : ''}: ${n} frames @ ${fps} fps, ${workers} worker(s)`);
fs.mkdirSync(path.dirname(outPath), { recursive: true });

if (workers === 1) {
  await renderRange(0, n, outPath, n);
} else {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'render-'));
  const per = Math.ceil(n / workers);
  const segs = [];
  for (let k = 0; k < workers; k++) {
    const from = k * per, to = Math.min(n, from + per);
    if (from < to) segs.push({ from, to, file: path.join(tmp, `seg_${k}.mp4`) });
  }
  await Promise.all(segs.map((s, k) => renderRange(s.from, s.to, s.file, n, k)));
  const list = path.join(tmp, 'list.txt');
  fs.writeFileSync(list, segs.map(s => `file '${s.file.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`).join('\n'));
  const r = spawnSync(ffmpegBin, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list,
    '-c', 'copy', '-movflags', '+faststart', outPath], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error('segment concat failed');
  fs.rmSync(tmp, { recursive: true, force: true });
}

const p = probeFrames(outPath);
const secs = ((Date.now() - t0) / 1000).toFixed(1);
if (p) {
  const ok = Number(p.nb_read_packets) === n && p.r_frame_rate === `${fps}/1` && p.width === W && p.height === H;
  console.log(`\n${ok ? 'OK' : 'CHECK FAILED'}: ${outPath} | ${p.nb_read_packets}/${n} frames, ${p.r_frame_rate} fps, ${p.width}x${p.height} | ${secs}s`);
  if (!ok) process.exit(2);
} else {
  console.log(`\nDone in ${secs}s (ffprobe not found, frame count not verified): ${outPath}`);
}
