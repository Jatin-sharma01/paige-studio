// Shorts cut from the finished long video. Nothing is re-rendered: each Short is a
// 1080x1920 ffmpeg cut of the published MP4 with a hook title, word-by-word captions
// (from the aligned voice), a progress bar and an end card that sends viewers to the
// full video. The plan is projects/<name>/shorts.json (agents/shorts/SHORTS.md says
// how to pick the moments); the review page's Shorts view edits and renders it.
//   npm run short <name>                   list the Shorts in the plan
//   npm run short <name> sentences [a] [b] every spoken sentence with its time (minutes a to b)
//   npm run short <name> render [id ...]   render these Shorts (default: every approved one not rendered yet)
//   npm run short <name> upload            write final/shorts/shorts_upload.md again
import {spawn, spawnSync} from 'node:child_process';
import {copyFileSync, existsSync, mkdirSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {projectDir, readJson, ROOT} from './project';
import {exportPath, finalDir, publishedMp4} from './release';
import {captionLines, cutOf, FPS, GOLD, H, layoutOf, sentences, TAIL, W, wordsIn, type Short, type ShortsPlan, type Word} from './shortsCore';

export * from './shortsCore';

const FONT = join(ROOT, 'engine', 'assets', 'fonts', 'PatrickHand-Regular.ttf');

export const planPath = (name: string) => join(projectDir(name), 'shorts.json');
export const readPlan = (name: string): ShortsPlan => (existsSync(planPath(name)) ? readJson<ShortsPlan>(planPath(name)) : {shorts: []});
export const writePlan = (name: string, plan: ShortsPlan) => writeFileSync(planPath(name), JSON.stringify(plan, null, 2) + '\n');
export const shortsDir = (name: string) => {
  const f = finalDir(name);
  return f ? join(f, 'shorts') : join(ROOT, 'out', name, 'shorts');
};
/** The long video the Shorts are cut from: the published MP4, or the export in out/. */
export const sourceMp4 = (name: string): string | undefined => publishedMp4(name) ?? (existsSync(exportPath(name)) ? exportPath(name) : undefined);

export const loadWords = (name: string): Word[] => {
  const dir = projectDir(name);
  const scenes = readJson<{words?: Word[] | string}>(join(dir, 'scenes.json'));
  const w = scenes.words ?? 'audio/voice.tight.words.json';
  return typeof w === 'string' ? (existsSync(join(dir, w)) ? readJson<Word[]>(join(dir, w)) : []) : w;
};
export const videoTitle = (name: string): string => readJson<{title?: string}>(join(projectDir(name), 'scenes.json')).title ?? name;

// ---- the subtitle file (captions, hook, end card) ----
const ts = (t: number) => {
  const c = Math.max(0, Math.round(t * 100));
  const h = Math.floor(c / 360000);
  const m = Math.floor((c % 360000) / 6000);
  const s = Math.floor((c % 6000) / 100);
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(c % 100).padStart(2, '0')}`;
};
const esc = (t: string) => t.replace(/\\/g, '\\\\').replace(/[{}]/g, '').replace(/\n/g, '\\N');

export const buildAss = (short: Short, words: Word[], opts: {fixes?: Record<string, string>; videoTitle: string}) => {
  const L = layoutOf(short.look);
  const {from, dur} = cutOf(short);
  const speechEnd = short.end - from;
  const lines: string[] = [];
  const ev = (start: number, end: number, style: string, text: string, layer = 0) => lines.push(`Dialogue: ${layer},${ts(start)},${ts(end)},${style},,0,0,0,,${text}`);

  // hook: pops in, stays as the title (frame, zoom) or leaves after 4 s (fill)
  const hookEnd = L.hookStays ? speechEnd : Math.min(4, speechEnd);
  ev(0, hookEnd, 'Hook', `{\\an8\\pos(${W / 2},${L.hookY})\\fscx70\\fscy70\\t(0,180,\\fscx106\\fscy106)\\t(180,280,\\fscx100\\fscy100)${L.hookStays ? '' : '\\fad(0,300)'}}${esc(short.hook)}`, 2);

  // captions: the line on screen while it is spoken, the spoken word in gold
  const chunks = short.captions === false ? [] : captionLines(short, words, opts.fixes).map((l) => l.words).filter((c) => c.length);
  chunks.forEach((chunk, ci) => {
    const lineEnd = Math.min(speechEnd, (chunks[ci + 1]?.[0].start ?? chunk[chunk.length - 1].end + 0.4) - from);
    chunk.forEach((w, wi) => {
      const a = w.start - from;
      const b = wi < chunk.length - 1 ? chunk[wi + 1].start - from : lineEnd;
      if (b <= a) return;
      const pop = wi === 0 ? '\\fscx88\\fscy88\\t(0,90,\\fscx100\\fscy100)' : '';
      const text = chunk.map((x, xi) => (xi === wi ? `{\\c${GOLD}}${esc(x.word)}{\\c&HFFFFFF&}` : esc(x.word))).join(' ');
      ev(a, b, 'Cap', `{\\an5\\pos(${W / 2},${L.capY})${pop}}${text}`, 1);
    });
  });

  // end card: darken, then send them to the full video (YouTube shows the related-video link under the title)
  const e0 = speechEnd + 0.05;
  ev(e0, dur, 'Card', `{\\an7\\pos(0,0)\\1c&H000000&\\alpha&HFF&\\t(0,250,\\alpha&H28&)\\p1}m 0 0 l ${W} 0 ${W} ${H} 0 ${H}{\\p0}`, 3);
  ev(e0 + 0.15, dur, 'CardSmall', `{\\an5\\pos(${W / 2},700)\\fad(200,0)}THE FULL STORY`, 4);
  ev(e0 + 0.15, dur, 'CardTitle', `{\\an5\\pos(${W / 2},880)\\fad(200,0)\\fscx80\\fscy80\\t(0,220,\\fscx100\\fscy100)}${esc(opts.videoTitle)}`, 4);
  ev(e0 + 0.45, dur, 'CardSmall', `{\\an5\\pos(${W / 2},1120)\\fad(200,0)\\c${GOLD}}Tap the video link below`, 4);
  // an arrow pointing down at the link, drawn (the font has no arrow)
  ev(e0 + 0.45, dur, 'Card', `{\\an5\\pos(${W / 2},1270)\\1c${GOLD}\\bord0\\fad(200,0)\\p1}m 0 0 l 70 0 70 70 120 70 35 140 -50 70 0 70{\\p0}`, 4);

  return `[Script Info]
ScriptType: v4.00+
PlayResX: ${W}
PlayResY: ${H}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
; libass sizes a font by its full line height (1.354 em for Patrick Hand), so these are the preview's CSS px x 1.354
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Hook,Patrick Hand,125,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,7,4,8,70,70,0,1
Style: Cap,Patrick Hand,141,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,1,0,1,8,4,5,60,60,0,1
Style: Card,Patrick Hand,60,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1
Style: CardSmall,Patrick Hand,84,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,4,0,1,5,0,5,80,80,0,1
Style: CardTitle,Patrick Hand,135,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,7,0,5,80,80,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
${lines.join('\n')}
`;
};

// ---- the ffmpeg cut ----
let encoder: string | null = null;
const pickEncoder = () => {
  if (encoder) return encoder;
  // NVENC when this PC has it (a few seconds a Short), otherwise x264
  const r = spawnSync('ffmpeg', ['-hide_banner', '-v', 'error', '-f', 'lavfi', '-i', 'color=black:s=256x256:d=0.1', '-c:v', 'h264_nvenc', '-f', 'null', '-'], {encoding: 'utf8'});
  encoder = r.status === 0 ? 'h264_nvenc' : 'libx264';
  return encoder;
};

const filterOf = (short: Short, dur: number) => {
  const L = layoutOf(short.look);
  const focus = Math.min(1, Math.max(0, short.focus ?? 0.5));
  const bg = `[0:v]split[a][b];[a]scale=-2:${H},crop=${W}:${H},gblur=sigma=38,eq=brightness=-0.16:saturation=0.75[bg]`;
  const fg =
    short.look === 'zoom' || short.look === 'fill'
      ? `[b]scale=-2:${L.video.h},crop=${W}:${L.video.h}:(iw-${W})*${focus.toFixed(3)}:0[fg]`
      : `[b]scale=${W}:-2[fg]`;
  const shadow = short.look === 'fill' ? '' : `,drawbox=x=0:y=${L.video.y - 6}:w=${W}:h=6:color=black@0.35:t=fill,drawbox=x=0:y=${L.video.y + L.video.h}:w=${W}:h=6:color=black@0.35:t=fill`;
  // the progress bar along the bottom, gold over a faint track
  const bar = `,drawbox=x=0:y=${H - 14}:w=${W}:h=14:color=black@0.45:t=fill,drawbox=x=0:y=${H - 14}:w='${W}*min(1,t/${(dur - TAIL).toFixed(3)})':h=14:color=0xE3B54D@1:t=fill`;
  return `${bg};${fg};[bg][fg]overlay=0:${L.video.y}${shadow}${bar},ass=short.ass:fontsdir=.,format=yuv420p[v]`;
};

export const shortHash = (short: Short, fixes: Record<string, string> | undefined, title: string) => {
  const parts: unknown[] = [short.start, short.end, short.hook, short.look ?? 'frame', short.focus ?? 0.5, fixes ?? {}, title];
  // only when set, so Shorts rendered before these existed don't turn stale
  if (short.captions === false) parts.push('no captions');
  if (short.captionEdits && Object.keys(short.captionEdits).length) parts.push(short.captionEdits);
  return createHash('sha1').update(JSON.stringify(parts)).digest('hex').slice(0, 12);
};
const slug = (t: string) =>
  t
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 40);

/** Render one Short. onProgress gets 0..1. Resolves to the MP4 path relative to final/. */
export const renderShort = (name: string, id: string, onProgress: (p: number) => void = () => {}, onChild?: (kill: () => void) => void): Promise<string> => {
  const plan = readPlan(name);
  const short = plan.shorts.find((s) => s.id === id);
  if (!short) return Promise.reject(new Error(`No Short ${id} in projects/${name}/shorts.json.`));
  const src = sourceMp4(name);
  if (!src) return Promise.reject(new Error(`There is no finished MP4 for ${name} yet. Shorts are cut from the published long video.`));
  if (!(short.end > short.start)) return Promise.reject(new Error(`${id}: end must be after start.`));
  const title = videoTitle(name);
  const work = join(ROOT, 'out', name, 'shorts', id);
  mkdirSync(work, {recursive: true});
  if (!existsSync(join(work, 'PatrickHand-Regular.ttf'))) copyFileSync(FONT, join(work, 'PatrickHand-Regular.ttf'));
  writeFileSync(join(work, 'short.ass'), buildAss(short, loadWords(name), {fixes: plan.fixes, videoTitle: title}));
  const dir = shortsDir(name);
  mkdirSync(dir, {recursive: true});
  // "04_The Title.mp4": the number keeps them in order, remove "04_" after uploading
  const fileName = `${short.id.replace(/\D/g, '').padStart(2, '0')}_${(short.title || short.hook).replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, ' ').trim()}.mp4`;
  const out = join(dir, fileName);
  const {from, dur} = cutOf(short);
  const speech = short.end - from;
  const enc = pickEncoder();
  const vcodec = enc === 'h264_nvenc' ? ['-c:v', 'h264_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', '19', '-b:v', '14M', '-maxrate', '20M'] : ['-c:v', 'libx264', '-preset', 'medium', '-crf', '18'];
  const args = [
    '-hide_banner', '-y', '-v', 'error', '-progress', 'pipe:1',
    '-ss', from.toFixed(3), '-t', dur.toFixed(3), '-i', src,
    '-filter_complex', filterOf(short, dur),
    '-map', '[v]', '-map', '0:a',
    '-af', `afade=t=in:d=0.06,afade=t=out:st=${(speech - 0.05).toFixed(3)}:d=0.35`,
    '-r', String(FPS), ...vcodec, '-profile:v', 'high', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out,
  ];
  return new Promise((ok, fail) => {
    const p = spawn('ffmpeg', args, {cwd: work});
    onChild?.(() => p.kill());
    let err = '';
    p.stdout.on('data', (d: Buffer) => {
      const m = String(d).match(/out_time_us=(\d+)/g);
      if (m) onProgress(Math.min(0.99, Number(m[m.length - 1].split('=')[1]) / 1e6 / dur));
    });
    p.stderr.on('data', (d) => (err += d));
    p.on('error', (e) => fail(new Error(`Could not start ffmpeg: ${e.message}`)));
    p.on('close', (code) => {
      if (code !== 0) return fail(new Error(err.trim().split('\n').slice(-4).join(' ') || `ffmpeg exited with ${code}`));
      // record it in the plan (read again: the page may have edited it meanwhile)
      const now = readPlan(name);
      const s = now.shorts.find((x) => x.id === id);
      if (s) {
        s.file = `shorts/${fileName}`;
        s.renderedHash = shortHash(s, now.fixes, title);
        if (s.status !== 'posted') s.status = 'rendered';
        writePlan(name, now);
        writeUpload(name);
      }
      onProgress(1);
      ok(`shorts/${fileName}`);
    });
  });
};

// ---- the upload sheet: one block per Short, ready to paste into YouTube Studio ----
export const writeUpload = (name: string) => {
  const plan = readPlan(name);
  const title = videoTitle(name);
  const tags = (plan.tags ?? []).map((t) => (t.startsWith('#') ? t : `#${t}`)).join(' ');
  const blocks = plan.shorts
    .filter((s) => s.file)
    .map((s) =>
      [
        `## ${s.id} · ${s.title}`,
        '',
        `- File: \`${s.file}\``,
        `- Related video (Shorts upload → "Related video"): **${title}**${plan.video ? ` (${plan.video})` : ''}`,
        '',
        '```',
        s.title,
        '',
        [s.description, `Full video: ${plan.video ?? '[link to the long video]'}`, tags].filter(Boolean).join('\n\n'),
        '```',
        '',
      ].join('\n'),
    );
  const dir = shortsDir(name);
  mkdirSync(dir, {recursive: true});
  writeFileSync(
    join(dir, 'shorts_upload.md'),
    `# Shorts: ${title}\n\nOne block per rendered Short: the title, then the description. In YouTube Studio set each Short's **Related video** to the full video, so the link shows under the Short. Post them over the days after the long video, not all at once.\n\n${blocks.join('\n')}`,
  );
};

// ---- the command ----
const main = async () => {
  const [name, cmd = 'list', ...rest] = process.argv.slice(2);
  if (!name) {
    console.log('npm run short <name> [list | sentences [fromMin] [toMin] | render [id ...] | upload]');
    process.exit(1);
  }
  projectDir(name); // throws for a missing project
  const plan = readPlan(name);
  if (cmd === 'sentences') {
    const a = Number(rest[0] ?? 0) * 60;
    const b = rest[1] ? Number(rest[1]) * 60 : Infinity;
    for (const s of sentences(loadWords(name))) if (s.start >= a && s.start < b) console.log(`[${s.i}] ${s.start.toFixed(2)}-${s.end.toFixed(2)}  ${s.text}`);
    return;
  }
  if (cmd === 'upload') {
    writeUpload(name);
    console.log(`Wrote ${join(shortsDir(name), 'shorts_upload.md')}`);
    return;
  }
  if (cmd === 'render') {
    const title = videoTitle(name);
    const ids = rest.length ? rest : plan.shorts.filter((s) => s.status === 'approved' || (s.status === 'rendered' && s.renderedHash !== shortHash(s, plan.fixes, title))).map((s) => s.id);
    if (!ids.length) return console.log('Nothing to render: approve Shorts on the review page first, or name them: npm run short <name> render s01 s02');
    for (const id of ids) {
      const t0 = Date.now();
      process.stdout.write(`${id} … `);
      const file = await renderShort(name, id);
      console.log(`${file} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
    }
    return;
  }
  const src = sourceMp4(name);
  console.log(`${plan.shorts.length} Shorts in projects/${name}/shorts.json · source: ${src ?? 'no finished MP4 yet'}`);
  for (const s of plan.shorts) console.log(`${s.id}  ${(s.status ?? 'idea').padEnd(8)} ${s.start.toFixed(1)}-${s.end.toFixed(1)} (${(s.end - s.start).toFixed(0)} s)  ${s.look ?? 'frame'}  ${s.hook}`);
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main().catch((e) => (console.error((e as Error).message), process.exit(1)));
