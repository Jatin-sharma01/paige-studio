import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {compileBeats, type BeatSheet} from '../src/history/beats';
import {validateAuthoring} from '../src/history/authoring';
import {blocks} from '../src/history/rhythm';
import {ScriptText, clean} from '../src/history/scaffold/text';
import {parseQuantities} from '../src/history/scaffold/numbers';

// Builds the draft for obama_bailout (into out/history_format/scaffold/, never into projects/) and judges it.
execFileSync('npx', ['tsx', 'cli/historyScaffold.ts', 'obama_bailout'], {stdio: 'ignore', shell: true});
const json = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const sheet: BeatSheet = json('out/history_format/scaffold/obama_bailout/beats_draft.json');
const words = json('projects/obama_bailout/' + sheet.words);
const scriptRaw = readFileSync('projects/obama_bailout/script.md', 'utf8');
const script = new ScriptText(scriptRaw);
const compiled = compileBeats(sheet, words);
const shots = compiled.shots as any[];
const scenes = shots.filter((s) => s.template === 'scene');

// stricter than the first scaffolder: Paige alone, a sticky of fragments, or lettering only all count as text
const textOnly = (s: any) =>
  (s.template === 'card' && ['fact', 'text', 'document'].includes(s.kind)) ||
  (s.template === 'studio' && (!s.exhibits?.length || s.exhibits.every((e: any) => ['word', 'document', 'count', 'board'].includes(e.kind)))) ||
  (s.tags ?? []).some((t: any) => t.kind === 'sticky');

test('draft compiles and passes the authoring validator with no errors', () => {
  assert.deepEqual(compiled.errors, []);
  assert.deepEqual(validateAuthoring(sheet, compiled, words).filter((i) => i.severity === 'error'), []);
  for (const r of sheet.shots as any[]) assert.ok(r.verify && r.why, 'every row stays flagged for review');
});
test('stricter text-only share is under 15%, no bare counters, no empty studio shot or scene', () => {
  assert.ok(shots.filter(textOnly).length / shots.length < 0.15);
  for (const s of shots) {
    assert.ok(!(s.exhibits ?? []).some((e: any) => e.kind === 'count'), 'no count exhibit');
    const charts = [s.chart, ...(s.exhibits ?? []).map((e: any) => e.chart)].filter(Boolean);
    for (const c of charts) assert.ok(!(c.type === 'block_scale' && c.items.length < 2), 'no single cube');
    if (s.template === 'studio') assert.ok(s.exhibits?.length, 'studio shot has an exhibit');
    if (s.template === 'scene') assert.ok(s.actors?.length || s.crowd, 'scene has someone in it');
  }
  assert.ok(shots.some((s) => s.template === 'studio' && (s.exhibits ?? []).some((e: any) => e.kind === 'diagram')), 'numbers are pictured');
  assert.ok(shots.some((s) => s.template === 'studio' && (s.exhibits ?? []).some((e: any) => e.kind === 'icons')), 'counts are pictured');
});
test('sets are chosen from the words and none takes more than 20% of scenes', () => {
  const count = new Map<string, number>();
  for (const s of scenes) count.set(s.set.kind, (count.get(s.set.kind) ?? 0) + 1);
  assert.ok(!count.has('tv_studio'));
  assert.ok(Math.max(...count.values()) / scenes.length <= 0.2);
  assert.ok(count.size >= 12);
});
test('maps use more than a single pin', () => {
  const maps = shots.filter((s) => s.template === 'map');
  const rich = maps.filter((m) => m.pins?.length > 1 || m.flows || m.election || m.regions || m.routes || m.markers || m.chips || m.lettering || m.labels);
  assert.ok(maps.length > 10 && rich.length / maps.length >= 0.8, `${rich.length}/${maps.length}`);
  assert.ok(maps.some((m) => m.flows || m.election));
});
test('studio blocks, plain cuts, chapter-only transitions and a visible change at least every 3 s', () => {
  const studio = blocks(shots).studio.sort((a, b) => a - b);
  const median = studio[Math.floor(studio.length / 2)];
  assert.ok(median >= 5 && median <= 9, String(median));
  const chapters = (scriptRaw.match(/^#{1,3} /gm) ?? []).length;
  const outs = shots.filter((s) => s.out && s.out !== 'cut');
  assert.ok(outs.length <= chapters && outs.every((s) => s.out === 'whip'), `${outs.length} transitions for ${chapters} headings`);
  for (const s of shots) if (s.camera) assert.ok(['map', 'scene'].includes(s.template) && s.dur >= 2.5);
  for (const [i, s] of shots.entries()) {
    const t0 = compiled.starts[i];
    const at = [0, s.dur, ...compiled.cues.filter((c) => c.shot === i + 1).map((c) => c.t - t0), ...(s.poses ?? []).map((p: any) => p.at), ...(s.tags ?? []).map((t: any) => t.at),
      ...['markers', 'flows', 'chips', 'marks'].flatMap((k) => (s[k] ?? []).map((x: any) => x.at)), ...(s.election ? [s.election.at] : [])].sort((a, b) => a - b);
    assert.ok(at.every((t, j) => !j || t - at[j - 1] <= 3.00001), 'shot ' + (i + 1) + ' ' + JSON.stringify(at));
  }
});
test("lettering is the script's own words, whole; no picture is used or requested twice", () => {
  const texts: string[] = [];
  for (const r of sheet.shots as any[]) {
    for (const l of [...(r.labels ?? []), ...(r.pills ?? []), ...(r.says ?? [])]) texts.push(l.text);
    for (const e of r.exhibits ?? []) {
      if (e.kind === 'document') texts.push(...e.lines);
      if (e.kind === 'tv') texts.push(e.caption);
      if (e.kind === 'newspaper') texts.push(e.headline);
      if (e.kind === 'phone') texts.push(...e.lines);
      if (e.kind === 'icons') texts.push(...e.items.map((i: any) => i.label).filter(Boolean));
      if (e.kind === 'compare') texts.push(...e.panels.flatMap((p: any) => p.lines));
    }
    if (r.card?.type === 'quote') texts.push(r.card.text);
  }
  for (const t of texts) // a bare figure may differ in spelling from the script (the voice file writes digits); anything longer must be a script run
    assert.ok(script.has(t) || (parseQuantities(t).length === 1 && parseQuantities(t)[0].raw === t), 'not in the script: ' + t);
  for (const t of texts) assert.ok(!/^(and|but|or|so|yet|which|who|that) /i.test(t) && !/^[a-z]/.test(t.replace(/^(a|an|nearly|about) /, '')) || parseQuantities(t).length > 0, 'loose fragment: ' + t);
  const files = shots.flatMap((s) => (s.exhibits ?? []).flatMap((e: any) => (e.kind === 'picture' && e.file ? [e.file] : [])));
  assert.equal(new Set(files).size, files.length);
  const subjects = (sheet.shots as any[]).flatMap((r) => (r.pictureRequest ? [clean(r.pictureRequest.subject)] : []));
  assert.ok(subjects.length >= 20);
  assert.equal(new Set(subjects).size, subjects.length, 'a subject is asked for once');
  for (const r of sheet.shots as any[]) if (r.pictureRequest && !r.pictureRequest.file) assert.ok(r.pictureRequest.ask.length > r.pictureRequest.subject.length + 8);
});
