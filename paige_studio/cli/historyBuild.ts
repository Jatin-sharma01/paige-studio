import {createHash, randomUUID} from 'node:crypto';
import {execFileSync, spawnSync} from 'node:child_process';
import {copyFileSync, existsSync, mkdirSync, readFileSync, realpathSync, renameSync, statSync} from 'node:fs';
import {dirname, isAbsolute, join, relative} from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {compileHistoryBlocks, HISTORY_FPS} from '../engine/previews/history_blocks';
import type {EpisodeProps, Word} from '../engine/src/schema';
import {historyChapters, historyRender, historyScene, type HistoryProductionPlan, type HistoryRender} from '../library/historyProduction';
import {reviewFirstCut,type FirstCutBlock} from '../library/historyFirstCut';
import {checkProject} from '../rules/check/check';
import {engineFingerprint} from './chunkcache';
import {assetIndex, guardDelivered, loadProps, projectDir, readJson, ROOT, type AssetEntry} from './project';
import {atomicText, withProjectWrite} from './projectWrite';

const started=performance.now();
const [name, file, mode, ...extra] = process.argv.slice(2);
if (!name || !/^[\w-]+$/.test(name) || !file || extra.length || (mode && !['--plan','--apply'].includes(mode))) {
  throw new Error('Usage: npm run historybuild -- PROJECT PLAN.json [--plan|--apply]');
}
guardDelivered(name, 'historybuild', false);
const dir = projectDir(name);
const manifestPath = join(dir, 'scenes.json');
const original = readFileSync(manifestPath, 'utf8');
const episode = JSON.parse(original) as EpisodeProps;
const loaded = loadProps(name);
const signature = (path: string) => {
  const stat = statSync(path);
  return `${stat.size}:${stat.mtimeMs}`;
};
const plan = readJson<Omit<HistoryProductionPlan,'blocks'> & {blocks:FirstCutBlock[]}>(file);
if (!Array.isArray(plan.blocks) || !plan.blocks.length) throw new Error('The plan needs at least one block.');
const ids = new Set<string>();
for (const block of plan.blocks) {
  if (!/^[a-z][a-z0-9-]*$/.test(block.id) || ids.has(block.id)) throw new Error(`Invalid or duplicate block ID: ${block.id}`);
  ids.add(block.id);
  if (!block.note?.trim() || !Array.isArray(block.sources) || !block.sources.length
    || block.sources.some((source) => !/^https?:\/\//.test(source))) {
    throw new Error(`${block.id}: provide the visual purpose and source links.`);
  }
}
const readNarration=()=>{
  if(loaded.fps!==HISTORY_FPS) throw new Error('History templates use 30 fps.');
  const {audio}=episode;
  if(!audio || !/^audio\/[\w./ -]+$/.test(audio) || audio.split('/').includes('..'))
    throw new Error('Set the project manifest audio to an aligned local audio file first.');
  if(!Array.isArray(loaded.words) || !loaded.words.length) throw new Error('Align the project narration first.');
  const audioPath=join(dir,audio);
  const voiceSignature=signature(audioPath);
  const wordsSignature=typeof episode.words==='string' ? signature(join(dir,episode.words)) : undefined;
  const seconds=Number(execFileSync('ffprobe',[
    '-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',audioPath,
  ],{encoding:'utf8'}));
  return {audio,audioPath,voiceSignature,wordsSignature,timing:compileHistoryBlocks(plan.blocks,{audio,seconds,words:loaded.words as Word[]})};
};
const chapters = historyChapters(plan);
const registered = new Map(assetIndex(dir).map((entry)=>[entry.file,entry]));
if (mode === '--plan') {
  const timing=episode.audio && Array.isArray(loaded.words) && loaded.words.length ? readNarration().timing : undefined;
  const root=realpathSync(dir);
  const licenses=new Set(['public-domain','cc0','us-government','no-known-restrictions','cc-by','cc-by-sa','owner-provided','ai-generated','own-work']);
  const blocks=reviewFirstCut(plan.blocks,timing,HISTORY_FPS,file=>{
    if(!/^assets\/[^\\]+$/.test(file) || file.split('/').some(part=>part==='..' || part==='.') || /placeholder/i.test(file))
      return {ready:false,reason:'Use a real project asset path.'};
    const entry=registered.get(file),target=join(dir,file);
    if(!entry?.source || !licenses.has(entry.license ?? '')) return {ready:false,reason:'Register the source and licence in assets/index.json.'};
    if(!existsSync(target) || !statSync(target).isFile()) return {ready:false,reason:'The registered media file is missing.'};
    const inside=relative(root,realpathSync(target));
    if(isAbsolute(inside) || inside==='..' || inside.startsWith('../') || inside.startsWith('..\\'))
      return {ready:false,reason:'The asset resolves outside the project.'};
    return {ready:true,generated:entry.license==='ai-generated'};
  });
  console.log(JSON.stringify({project:name,timed:Boolean(timing),chapters:[...chapters],blocks},null,2));
  process.exit(0);
}
const {audio,audioPath,voiceSignature,wordsSignature,timing}=readNarration();
const engine = engineFingerprint();
const jobs: (HistoryRender & {file: string})[] = [];
const scenes = plan.blocks.map((draft, i) => {
  if (!draft.visual) throw new Error(`${draft.id}: author a visual before building. Run --plan for suggestions.`);
  const block={...draft,visual:draft.visual};
  const timed = timing[i];
  const render = historyRender(block,timed);
  if (!render) return historyScene(block, timed);
  const hash = createHash('sha256').update(engine).update(render.id).update(JSON.stringify(render.props));
  for (const file of render.inputs) {
    const entry = registered.get(file);
    if (!/^assets\/[\w./ -]+$/.test(file) || file.split('/').includes('..') || !entry?.source
      || !entry.credit || !['public-domain','cc0','us-government','cc-by','cc-by-sa'].includes(entry.license ?? '')) {
      throw new Error(`${block.id}: register the licensed book image ${file} and its credit first.`);
    }
    hash.update(readFileSync(join(dir,file)));
  }
  const key = hash.digest('hex').slice(0,16);
  const asset = `assets/clips/history_${block.visual.kind}_${key}.mp4`;
  const scene = historyScene(block, timed, asset);
  if (!jobs.some((job) => job.file === asset)) jobs.push({file: asset, ...render});
  return scene;
});
const candidate: EpisodeProps = {...episode, hostArt: 'classic', scenes};
const compilationMs=Math.round(performance.now()-started);
const withPlanning = (): EpisodeProps => {
  if (!existsSync(join(dir, 'review/scene_plan.json'))) return candidate;
  const python = process.env.PAIGE_PYTHON ?? (process.platform === 'win32' ? 'python' : 'python3');
  const result = spawnSync(python, ['-X', 'utf8', join(ROOT, 'agents/builder/scene_plan.py'), dir], {
    input: JSON.stringify({candidate, current: episode}), encoding: 'utf8', maxBuffer: 64*1024*1024, windowsHide: true,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr.trim() || 'Could not apply scene planning choices.');
  return JSON.parse(result.stdout) as EpisodeProps;
};
const chapterMarks=(episode:EpisodeProps):EpisodeProps=>({
  ...episode, scenes:episode.scenes.map(({chapterTitle: _previous, ...scene})=>{
    const chapterTitle=chapters.get(scene.id);
    return chapterTitle?{...scene,chapterTitle}:scene;
  }),
});
if (mode !== '--apply') {
  console.log(JSON.stringify({timing, clips: jobs, candidate: chapterMarks(withPlanning())}, null, 2));
  process.exit(0);
}

const out = join(ROOT, 'out', name);
const jobDir = join(out, `history-${randomUUID()}`);
mkdirSync(jobDir, {recursive: true});
const json = (value: unknown) => JSON.stringify(value, null, 2) + '\n';
atomicText(join(jobDir, 'previous.scenes.json'), original);
atomicText(join(jobDir, 'candidate.scenes.json'), json(candidate));
const missing = jobs.filter((job) => !existsSync(join(dir, job.file)));
const renderStarted=performance.now();
if (missing.length) {
  const publicDir = join(jobDir,'public');
  mkdirSync(publicDir,{recursive:true});
  for (const input of new Set(missing.flatMap((job)=>job.inputs))) {
    const destination = join(publicDir,input);
    mkdirSync(dirname(destination),{recursive:true});
    copyFileSync(join(dir,input),destination);
  }
  const serveUrl = await bundle({entryPoint: join(ROOT, 'engine/previews/history_workflow.tsx'), publicDir, outDir: join(jobDir, 'bundle')});
  for (const job of missing) {
    const composition = await selectComposition({serveUrl, id: job.id, inputProps: job.props});
    await renderMedia({serveUrl, composition, inputProps: job.props, codec: 'h264', muted: true,
      outputLocation: join(jobDir, job.file.split('/').at(-1)!), concurrency: 4, chromiumOptions: {gl: 'angle'}});
  }
}
const customRenderMs=missing.length ? Math.round(performance.now()-renderStarted) : 0;

for (const job of jobs) {
  const name = job.file.split('/').at(-1)!;
  const clip = missing.includes(job) ? join(jobDir, name) : join(dir, job.file);
  const {streams} = JSON.parse(execFileSync('ffprobe', [
    '-v', 'error', '-show_entries', 'stream=codec_type,nb_frames,r_frame_rate',
    '-of', 'json', clip,
  ], {encoding: 'utf8'}));
  if (streams.length !== 1 || streams[0].codec_type !== 'video'
    || Number(streams[0].nb_frames) !== job.props.duration || streams[0].r_frame_rate !== '30/1') {
    throw new Error(`Invalid silent history clip: ${clip}. Preserve it separately and rebuild.`);
  }
}

withProjectWrite(dir, () => {
  guardDelivered(name, 'historybuild', false);
  if (readFileSync(manifestPath, 'utf8') !== original || signature(audioPath) !== voiceSignature
    || (typeof episode.words === 'string' && signature(join(dir, episode.words)) !== wordsSignature)) {
    throw new Error('Scenes or aligned narration changed during the build. Retry against the new version.');
  }
  const planned = chapterMarks(withPlanning());
  const indexPath = join(dir, 'assets/index.json');
  const previousIndex = readFileSync(indexPath, 'utf8');
  const index = JSON.parse(previousIndex) as {assets?: AssetEntry[]};
  const entries = assetIndex(dir);
  for (const job of jobs) {
    const target = join(dir, job.file);
    if (!existsSync(target)) {
      mkdirSync(join(dir, 'assets/clips'), {recursive: true});
      const staging = `${target}.${randomUUID()}.tmp`;
      copyFileSync(join(jobDir, job.file.split('/').at(-1)!), staging);
      renameSync(staging, target);
    }
    if (!entries.some((entry) => entry.file === job.file)) entries.push({
      file: job.file, kind: 'video', license: 'own-work', title: job.title,
      source: `Paige Studio · ${job.id}${job.inputs.length ? ' · images and license credits in the project asset index' : ''}`,
    });
  }
  atomicText(join(jobDir, 'previous.assets.json'), previousIndex);
  atomicText(indexPath, json({...index, assets: entries}));
  try {
    const issues = checkProject(name, {episode: planned, dir});
    atomicText(join(jobDir, 'check.json'), json(issues));
    const errors = issues.filter((issue) => issue.level === 'error');
    if (errors.length) throw new Error(errors.map((issue) => `${issue.rule} ${issue.scene ?? ''}: ${issue.msg}`).join('\n'));
    atomicText(join(jobDir, 'candidate.scenes.json'), json(planned));
    atomicText(manifestPath, json(planned));
  } catch (error) {
    atomicText(indexPath, previousIndex);
    throw error;
  }
});
atomicText(join(jobDir, 'build.json'), json({
  plan: file, audio, timing, clips: jobs.map((job) => ({...job, reused: !missing.includes(job)})),
  chapters: scenes.flatMap(scene=>{
    const title=chapters.get(scene.id);
    return title?[{startBlock:scene.id,title,seconds:scene.start}]:[];
  }),
  elapsedMs: {compilation:compilationMs,customRender:customRenderMs,total:Math.round(performance.now()-started)},
}));
console.log(`Installed ${scenes.length} history scenes. Build receipt and backup: ${jobDir}`);
