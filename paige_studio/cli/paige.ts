// One entry point for every Paige Studio command:
//   npm run new <name> [title] [--channel <c>|none]  start a project from projects/_template
//   npm run review [name]       review page: your projects, live preview, comments, uploads, Claude chat
//   npm run check <name>        the rules checker (run before every review and render)
//   npm run studio <name>       Remotion Studio for the project
//   npm run still <name> <sec>  one frame as a PNG
//   npm run sheet <name>        one still per scene on a page, for a quick review
//   npm run render <name>       the final MP4 (only after the owner approves)
//   npm run publish <name>      put the export in the episode's final/ folder (render does this by itself)
//   npm run clean <name>        list temporary files (--apply deletes, --assets also the downloaded pictures)
//   npm run catalog             rebuild library/CATALOG.md
import {spawn, spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {guardHistoryFinal} from './historyStillCache';
import {planChunks, renderChunks} from './chunkcache';
import {clean, publish, purge} from './release';
import {guardDelivered, loadProps, newProject, previewApproved, projectDir, readJson, ROOT, writeProps} from './project';

const [cmd, name, ...rest] = process.argv.slice(2);
// delivered videos are not changed by these commands unless the owner asked (--force)
if (name && ['render', 'publish', 'clean', 'clip', 'short', 'thumbs', 'draft'].includes(cmd) && !(cmd === 'clean' && rest.some((a) => a.startsWith('--purge')))) guardDelivered(name, `npm run ${cmd}`, rest.includes('--force'));

if (cmd === 'render' && name) guardHistoryFinal(projectDir(name));

const remotion = (args: string[]) => {
  const browser = process.env.PAIGE_BROWSER ? [`--browser-executable=${process.env.PAIGE_BROWSER}`] : [];
  const r = spawnSync('npx', ['remotion', ...args, ...browser], {cwd: ROOT, stdio: 'inherit', shell: process.platform === 'win32'});
  process.exit(r.status ?? 1);
};

const run = (script: string, args: string[]) => {
  const r = spawnSync('npx', ['tsx', script, ...args], {cwd: ROOT, stdio: 'inherit', shell: process.platform === 'win32'});
  return r.status ?? 1;
};

const check = (n: string) => run('rules/check/index.ts', [n]);

// One Remotion render tops out at about 32 fps however many tabs it gets (every tab shares one browser and one graphics
// process). Several renders at once each get their own, so the video is cut into time ranges that render side by side,
// then the pieces are joined without re-encoding and the soundtrack (rendered on its own) is added. Same settings, same
// quality as a single render; PAIGE_PARALLEL=1 turns it off. PAIGE_FRAMES=jpeg trades a little frame accuracy for speed.
const parallelRender = async (n: string, target: string, parts: number, extraArgs: string[]): Promise<number> => {
  const props = loadProps(n);
  const fps = props.fps ?? 30;
  const total = Math.max(1, Math.ceil(Math.max(1, ...props.scenes.map((s) => s.end)) * fps));
  // --test-frames=900 renders only the first 900 frames, to a file that is not the export (to time the pieces)
  const testArg = extraArgs.find((x) => x.startsWith('--test-frames='));
  const frameCount = testArg ? Math.min(total, Number(testArg.split('=')[1])) : total;
  if (testArg) target = join('out', n, `${n}.test.mp4`);
  const extra = extraArgs.filter((x) => !x.startsWith('--test-frames='));
  const propsFile = writeProps(n);
  const dir = join('out', n);
  const browser = process.env.PAIGE_BROWSER ? [`--browser-executable=${process.env.PAIGE_BROWSER}`] : [];
  const perTab = Math.max(2, Math.floor(Number(process.env.PAIGE_TABS ?? 18) / parts));
  const frames = process.env.PAIGE_FRAMES === 'jpeg' ? ['--image-format=jpeg', '--jpeg-quality=100'] : [];
  const base = ['remotion', 'render', 'Episode'];
  const common = [`--public-dir=projects/${n}`, `--props=${propsFile}`, ...browser, ...extra];
  const done = new Array(parts).fill(0);
  const report = () => console.log(`Rendered ${done.reduce((a, b) => a + b, 0)}/${frameCount}`);
  const go = (args: string[], onLine?: (l: string) => void) =>
    new Promise<number>((resolve) => {
      const c = spawn('npx', args, {cwd: ROOT, shell: process.platform === 'win32'});
      const feed = (b: Buffer) => b.toString().split(/[\r\n]+/).forEach((l) => l.trim() && onLine?.(l.replace(/\x1b\[[0-9;]*[A-Za-z]/g, '').trim()));
      c.stdout?.on('data', feed);
      c.stderr?.on('data', feed);
      c.on('close', (code) => resolve(code ?? 1));
    });
  const size = Math.ceil(frameCount / parts);
  const pieces = Array.from({length: parts}, (_, i) => ({from: i * size, to: Math.min(frameCount - 1, (i + 1) * size - 1), file: join(dir, `.part${i}.mp4`)})).filter((p) => p.from <= p.to);
  console.log(`Rendering ${frameCount} frames as ${pieces.length} pieces at once, then joining them.`);
  // The soundtrack is the voice file (plus any scene sound effects). With no effects the voice is encoded straight to AAC
  // while the pieces render; an audio-only Remotion render of a long video takes longer than the video itself.
  const audio = join(dir, '.audio.aac');
  const voice = typeof props.audio === 'string' ? join(ROOT, 'projects', n, props.audio) : null;
  const hasSfx = props.scenes.some((sc) => (sc.sfx?.length ?? 0) > 0) || !!props.music;
  const soundtrack: Promise<number> =
    voice && existsSync(voice) && !hasSfx
      ? new Promise((resolve) => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-i', voice, '-c:a', 'aac', '-b:a', '256k', join(ROOT, audio)], {stdio: 'inherit'}).on('close', (c) => resolve(c ?? 1)))
      : hasSfx
        ? new Promise((resolve) => {
            // agents/sound/sound.py lays the effects over the voice in seconds; an audio-only Remotion render takes longer than the picture
            const wav = join(ROOT, dir, '.mix.wav');
            const py = spawnSync('python', [join(ROOT, 'agents', 'sound', 'sound.py'), n, 'mix', wav], {stdio: 'inherit'});
            if (py.status !== 0) return resolve(1);
            spawn('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-c:a', 'aac', '-b:a', '256k', join(ROOT, audio)], {stdio: 'inherit'}).on('close', (c) => {
              rmSync(wav, {force: true});
              resolve(c ?? 1);
            });
          })
        : Promise.resolve(1);
  // Chunks of whole scenes are rendered once and kept in out/<name>/cache; an export after a small edit renders only the
  // chunks that changed (cli/chunkcache.ts). PAIGE_CACHE=0, a test export or extra render flags use plain pieces instead.
  const cached = process.env.PAIGE_CACHE !== '0' && !testArg && extra.length === 0;
  let partFiles: string[];
  if (cached) {
    const chunks = planChunks(n, props, frameCount, {fast: process.env.PAIGE_FAST === '1'});
    const got = await renderChunks({name: n, props, propsFile, chunks, parts, perTab, browser: process.env.PAIGE_BROWSER, onProgress: (d) => console.log(`Rendered ${d}/${frameCount}`)});
    if (!got) {
      console.error('A chunk failed to render.');
      return 1;
    }
    partFiles = got;
  } else {
    const timer = setInterval(report, 2000);
    const codes = await Promise.all(
      pieces.map((p, i) =>
        go([...base, p.file, `--frames=${p.from}-${p.to}`, '--muted', `--concurrency=${perTab}`, ...frames, ...common], (l) => {
          const m = l.match(/Rendered\D*(\d+)\s*\/\s*(\d+)/i);
          if (m) done[i] = Number(m[1]);
          else if (/error/i.test(l)) console.error(`[piece ${i + 1}] ${l}`);
        }),
      ),
    );
    clearInterval(timer);
    if (codes.some((c) => c !== 0)) {
      console.error('A piece failed to render.');
      return 1;
    }
    partFiles = pieces.map((p) => p.file);
  }
  const ac = await soundtrack;
  const list = join(ROOT, dir, '.parts.txt');
  writeFileSync(list, partFiles.map((f) => `file '${join(ROOT, f).replace(/\\/g, '/')}'`).join('\n'));
  console.log('Joining the pieces...');
  const ff = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, ...(ac === 0 ? ['-i', join(ROOT, audio)] : []), '-map', '0:v', ...(ac === 0 ? ['-map', '1:a'] : []), '-c', 'copy', '-movflags', '+faststart', join(ROOT, target)], {stdio: 'inherit'});
  if (!cached) for (const p of pieces) rmSync(join(ROOT, p.file), {force: true});
  rmSync(list, {force: true});
  rmSync(join(ROOT, audio), {force: true});
  if (ff.status === 0) console.log(`Encoded ${frameCount}/${frameCount}\n${target}`);
  return ff.status ?? 1;
};


switch (cmd) {
  case 'new': {
    // npm run new <name> ["Title of the video"] [--channel <name>|none]
    const at = rest.indexOf('--channel');
    const channel = at >= 0 ? rest[at + 1] : undefined;
    const title = rest.filter((_, i) => at < 0 || (i !== at && i !== at + 1)).join(' ');
    newProject(name, title, {channel});
    const made = readJson<{channel?: string}>(join(projectDir(name), 'scenes.json')).channel;
    console.log(`Made projects/${name}${made ? ` on the "${made}" channel` : ''}. Next: put the script in script.md, then follow agents/planner/PLANNER.md.`);
    break;
  }
  case 'studio':
    projectDir(name);
    remotion(['studio', `--public-dir=projects/${name}`, `--props=${writeProps(name)}`]);
    break;
  case 'still': {
    projectDir(name);
    const props = loadProps(name);
    const sec = Number(rest[0] ?? 0);
    const out = join('out', name, `still_${sec}s.png`);
    remotion(['still', 'Episode', out, `--public-dir=projects/${name}`, `--props=${writeProps(name)}`, `--frame=${Math.round(sec * (props.fps ?? 30))}`]);
    break;
  }
  case 'render': {
    const dir = projectDir(name);
    const force = rest.includes('--force');
    if (!force && check(name) !== 0) {
      console.error('\nThe checker found errors. Fix them first (or add --force to render anyway).');
      process.exit(1);
    }
    // the owner signs off on the live preview before any MP4 is made
    const ok = previewApproved(dir);
    if (!force && !ok.ok) {
      console.error(`\n${ok.why} Open the review page (npm run review ${name}), check the preview, and approve it on the Sign-off tab. Or add --force.`);
      process.exit(1);
    }
    // The finished file replaces the last export at the very end. When that one is open in a video player Windows
    // refuses, and the export failed at 99% (owner, 24 Oct). So move the old one aside first; if it is locked,
    // write this export under a new name instead.
    let target = join('out', name, `${name}.mp4`);
    if (existsSync(join(ROOT, target))) {
      try {
        renameSync(join(ROOT, target), join(ROOT, 'out', name, `${name}.previous.mp4`));
      } catch {
        target = join('out', name, `${name}.${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.mp4`);
        console.log(`The last export is open in another program, so this one is saved as ${target}`);
      }
    }
    const extra = rest.filter((a) => a !== '--force');
    const parallel = Math.max(1, Number(process.env.PAIGE_PARALLEL ?? 4));
    if (parallel > 1 && !extra.some((a) => a.startsWith('--frames'))) {
      const code = await parallelRender(name, target, parallel, extra);
      if (code === 0 && !extra.some((a) => a.startsWith('--test-frames'))) publish(name);
      process.exit(code);
    }
    remotion(['render', 'Episode', target, `--public-dir=projects/${name}`, `--props=${writeProps(name)}`, ...extra]);
    break;
  }
  case 'draft': {
    // A half-size proxy of the whole video (960x540, JPEG frames, CRF 26): about three times faster than the export and
    // smooth in any player, for judging pacing and timing. Not for upload and not a sign-off. Extra flags pass to remotion.
    projectDir(name);
    mkdirSync(join(ROOT, 'out', name), {recursive: true});
    remotion(['render', 'Episode', join('out', name, `${name}.draft.mp4`), `--public-dir=projects/${name}`, `--props=${writeProps(name)}`,
      '--scale=0.5', '--image-format=jpeg', '--jpeg-quality=85', '--crf=26', '--x264-preset=veryfast', ...rest]);
    break;
  }
  case 'publish':
    projectDir(name);
    process.exit(publish(name) ? 0 : 1);
  case 'clean':
    if (rest.includes('--purge') || rest.includes('--purge-all')) {
      // delivered projects only: clears renders, audio and pictures (--purge) or the whole project folder (--purge-all); final/ is kept
      const r = purge(name, rest.includes('--purge-all') ? 'all' : 'files', rest.includes('--apply'));
      r.items.forEach((i) => console.log(i));
      console.log(r.message + (rest.includes('--apply') || !r.ok ? '' : ' Dry run: add --apply.'));
      process.exit(r.ok ? 0 : 1);
    }
    process.exit(clean(name, rest));
  case 'sheet':
    process.exit(run('cli/sheet.ts', [name]));
  case 'check':
    process.exit(check(name));
  case 'review':
    // no name (or only options): the page opens on the projects list
    process.exit(run('review/server/index.ts', [name, ...rest].filter((a) => a !== undefined)));
  case 'catalog':
    process.exit(run('library/build_catalog.ts', []));
  default:
    console.log('Commands: new, review, check, studio, still, sheet, draft, render, publish, clean, catalog. See README.md.');
}
