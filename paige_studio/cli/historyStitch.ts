import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {basename, dirname, join, resolve} from 'node:path';
import {randomUUID} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {hash, stillKey, treeHash} from './historyStillCache';
import type {HistoryProps} from '../engine/src/history/Player';

export function planSegments(props: HistoryProps, engine: string, project: string, cache: string, previous: string[]) {
  let seconds = 0;
  let previousVisual = '';
  const voice = hash(JSON.stringify([props.levels, props.visemes]));
  return props.shots.map((shot, i) => {
    const start = Math.round(seconds * 30);
    seconds += shot.dur;
    const end = Math.round(seconds * 30);
    const prev = props.shots[i - 1];
    const incoming = prev?.out && prev.out !== 'cut'
      ? [prev.out, prev.outDir, prev.outPoint, prev.outSize, ['scroll','match','pop_in'].includes(prev.out) ? previousVisual : null]
      : null;
    const visual = stillKey(shot, 0, engine, project, 1);
    const key = hash(JSON.stringify(['segment-v1', visual, i, start, end, voice, incoming]));
    previousVisual = visual;
    const file = join(cache, key + '.mkv');
    return {shot: i + 1, start, frames: end - start, key, file, changed: previous[i] !== key,
      render: !existsSync(file) || !statSync(file).isFile() || statSync(file).size === 0};
  });
}

export function stitch(files: string[], output: string) {
  if (!files.length) throw new Error('No segments to stitch');
  const dir = mkdtempSync(join(dirname(resolve(output)), '.stitch-'));
  try {
    const manifest = join(dir, 'segments.txt');
    const lines = files.map(file => {
      if (/[\r\n]/.test(file)) throw new Error('Invalid segment filename');
      return "file '" + resolve(file).split('\\').join('/').replaceAll("'", "'\\''") + "'";
    });
    writeFileSync(manifest, lines.join('\n') + '\n');
    const temporary = join(dir, basename(output));
    execFileSync('ffmpeg', ['-v','error','-nostdin','-f','concat','-safe','0','-i',manifest,'-map','0:v:0','-c','copy',temporary]);
    renameSync(temporary, output);
  } finally { rmSync(dir, {recursive:true, force:true}); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [mode, project, output] = process.argv.slice(2);
  if (!['plan','stitch'].includes(mode) || !project || !/^[\w-]+$/.test(project)) throw new Error('Use plan PROJECT or stitch PROJECT OUTPUT.mkv');
  const root = resolve('out', project);
  const cache = join(root, 'segments');
  mkdirSync(cache, {recursive:true});
  const manifest = join(cache, 'keys.json');
  const props = JSON.parse(readFileSync(join(root,'history_props.json'),'utf8'));
  const rows = planSegments(props, treeHash(resolve('engine')), resolve('projects',project), cache,
    existsSync(manifest) ? JSON.parse(readFileSync(manifest,'utf8')) : []);
  if (mode === 'plan') {
    console.log(JSON.stringify(rows, null, 2));
    const temp = manifest + '.' + randomUUID();
    writeFileSync(temp, JSON.stringify(rows.map(row => row.key)));
    renameSync(temp, manifest);
  } else {
    if (!output || rows.some(row => row.render)) throw new Error('Output path and all planned segments required');
    stitch(rows.map(row => row.file), output);
  }
}
