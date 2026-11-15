import assert from 'node:assert/strict';
import {test} from 'node:test';
import {execFileSync} from 'node:child_process';
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {planSegments} from '../../cli/historyStitch';
import {checkAllowed, groupRows, parseArgs, probeFrames, probeSeconds, select, stitchWithAudio, totalFrames} from '../../cli/renderShots';
import type {HistoryProps} from '../src/history/Player';

const mk = (outs: (string | undefined)[]): HistoryProps => ({shots: outs.map((out, i) => ({template: 'chapter', chapters: ['a'], index: 0, title: 't' + i, dur: 2 + (i % 2) * 0.5, out} as never))});
const setup = (outs: (string | undefined)[]) => {
  const dir = mkdtempSync(join(tmpdir(), 'rs-'));
  const props = mk(outs);
  return {dir, props, groups: groupRows(props, planSegments(props, 'e', dir, dir, []), dir)};
};

test('transition joins stay inside one group; frame maths add up', t => {
  const {dir, props, groups} = setup(['whip', undefined, 'fade_black', 'cut', undefined]);
  t.after(() => rmSync(dir, {recursive: true, force: true}));
  assert.deepEqual(groups.map(g => g.shots), [[1, 2], [3, 4], [5]]);
  assert.equal(groups.reduce((n, g) => n + g.frames, 0), totalFrames(props));
  assert.equal(totalFrames(props), 2 * 30 + 75 + 60 + 75 + 60);
  assert.equal(groups[1].start, groups[0].start + groups[0].frames);
  assert.equal(groups[2].start, groups[1].start + groups[1].frames);
});

test('skip logic: only the edited group renders', t => {
  const {dir, props, groups} = setup([undefined, undefined, undefined]);
  t.after(() => rmSync(dir, {recursive: true, force: true}));
  groups.forEach(g => writeFileSync(g.file, 'x'));
  const keys = groups.map(g => g.key);
  const again = groupRows(props, planSegments(props, 'e', dir, dir, []), dir, keys);
  assert.ok(again.every(g => !g.render && !g.changed));
  props.shots[1] = {...props.shots[1], title: 'edited'} as never;
  const next = groupRows(props, planSegments(props, 'e', dir, dir, []), dir, keys);
  assert.deepEqual(next.filter(g => g.render).map(g => g.shots), [[2]]);
  assert.deepEqual(next.filter(g => g.changed).map(g => g.shots), [[2]]);
});

test('args, selection and refusals', t => {
  const {dir, groups} = setup([undefined, undefined, undefined, undefined]);
  t.after(() => rmSync(dir, {recursive: true, force: true}));
  assert.throws(() => parseArgs(['--preview-clip', '0-121']), /at most 120/);
  assert.throws(() => parseArgs(['--preview-clip', 'abc']), /START-END/);
  assert.throws(() => parseArgs(['--only', 'x']), /shot numbers/);
  assert.deepEqual(parseArgs(['--only', '2,3']).only, [2, 3]);
  assert.deepEqual(select(groups, parseArgs(['--preview-clip', '2-5'])).map(g => g.shots), [[2], [3]]);
  assert.deepEqual(select(groups, parseArgs(['--only', '4'])).map(g => g.shots), [[4]]);
  assert.throws(() => checkAllowed(dir, parseArgs([])), /FINAL_OK/);
  checkAllowed(dir, parseArgs(['--plan']));
  checkAllowed(dir, parseArgs(['--preview-clip', '0-60']));
  writeFileSync(join(dir, 'FINAL_OK'), '');
  checkAllowed(dir, parseArgs([]));
  writeFileSync(join(dir, 'release.json'), JSON.stringify({delivery: {state: 'delivered'}}));
  assert.throws(() => checkAllowed(dir, parseArgs([])), /delivered/);
  assert.throws(() => checkAllowed(dir, parseArgs(['--preview-clip', '0-60'])), /delivered/);
  checkAllowed(dir, parseArgs(['--force']));
  checkAllowed(dir, parseArgs(['--plan']));
});

test('stitch from synthetic lavfi segments: order, exact frames, audio length', t => {
  const dir = mkdtempSync(join(tmpdir(), 'rs-st-'));
  t.after(() => rmSync(dir, {recursive: true, force: true}));
  const colours = ['red', 'green', 'blue'], frames = [45, 60, 30];
  const files = colours.map((c, i) => {
    const f = join(dir, c + '.mkv');
    execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'color=' + c + ':s=160x90:r=30', '-frames:v', String(frames[i]), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-g', '15', f]);
    return f;
  });
  const audio = join(dir, 'a.wav');
  execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=10', audio]);
  const out = join(dir, 'out.mp4');
  assert.throws(() => stitchWithAudio(files, join(dir, 'bad.mp4'), 134, audio), /frames/);
  stitchWithAudio(files, out, 135, audio);
  assert.equal(probeFrames(out), 135);
  assert.ok(Math.abs(probeSeconds(out, 'a') - 4.5) < 0.1);
  const pixel = (frame: number) => [...execFileSync('ffmpeg', ['-v', 'error', '-i', out, '-vf', 'select=eq(n\\,' + frame + '),scale=1:1', '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'])];
  const a = pixel(20), b = pixel(70), c = pixel(120);
  assert.ok(a[0] > 150 && a[1] < 80 && a[2] < 80);
  assert.ok(b[1] > 80 && b[0] < 80 && b[2] < 80);
  assert.ok(c[2] > 150 && c[0] < 80);
});
