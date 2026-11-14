import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {chooseShot, menuNames, scaffold} from '../src/history/scaffold';
import {castFor, buildScene, buildMap, buildNumber, buildDoc, newState, setCandidates, type Ctx, type Unit} from '../src/history/scaffold/plan';
import {ScriptText} from '../src/history/scaffold/text';
import {findPeople} from '../src/history/scaffold/people';

const menu = menuNames(readFileSync('ENGINE_MENU.md', 'utf8'));
const unit = (text: string, secs = 5): Unit => {
  const w = text.split(/\s+/);
  const d = secs / w.length;
  return {text, start: 0, end: secs, words: w.map((word, i) => ({word, start: i * d, end: (i + 1) * d}))};
};
const ctx = (script: string, refs = {}): Ctx => ({allowed: menu, refs, script: new ScriptText(script), people: findPeople(script), state: newState()});

test('first-generation chooser still answers the follow-up cases', () => {
  assert.equal(chooseShot('The truck crossed the bridge.', menu).props?.[0].move?.x, 1100);
  assert.equal(chooseShot('The castle opened.', new Set()).set, undefined);
});
test('the set comes from the words, never the presenter set', () => {
  const c = ctx('x');
  assert.equal(setCandidates('Congress voted on the bill.', c)[0], 'legislature_chamber');
  assert.equal(setCandidates('The bank closed its doors.', c)[0], 'bank_lobby');
  assert.equal(setCandidates('Thousands filled the rally.', c)[0], 'rally_stadium');
  assert.equal(setCandidates('Families lost their homes.', c)[0], 'suburb_street');
  assert.ok(!setCandidates('The anchor read the news on television.', c).includes('tv_studio'));
  assert.deepEqual(setCandidates('Tomorrow.', c), []);
});
test('a scene carries named people with name tags and a verb that fits', () => {
  const script = 'Henry Paulson handed Nancy Pelosi the three-page memo. Treasury Secretary Henry Paulson spoke.';
  const c = ctx(script);
  const row = buildScene(unit('Henry Paulson handed Nancy Pelosi the three-page memo.'), 'cabinet_room', c)!;
  assert.equal((row.actors as unknown[]).length, 2);
  assert.equal((row.holds as unknown[]).length, 1, 'a hand-over holds the thing handed');
  assert.ok((row.tags as {name: string}[]).some((t) => t.name === 'Henry Paulson'));
  assert.ok(castFor(unit('The senators argued.'), undefined, c).length >= 2, 'a group with no names still gets stand-ins');
});
test('a map uses every place the line names, a flow for a journey, colours for states', () => {
  const refs = {terrains: {us: {file: 'x.jpg', bounds: [-128, 22, -64, 52] as [number, number, number, number]}}, pins: []};
  const c = ctx('He flew from Iowa to Ohio.', refs);
  const row = buildMap(unit('He flew from Iowa to Ohio.'), c)!;
  assert.equal((row.pins as unknown[]).length, 2);
  assert.ok(row.flows, 'a travel verb between two places draws a flow');
  assert.deepEqual(Object.keys((row.election as {values: object}).values).sort(), ['US-IA', 'US-OH']);
  assert.equal(buildMap(unit('He flew home.'), c), null);
});
test('numbers become charts with the spoken figure, and a count of things becomes the thing', () => {
  const c = ctx('x');
  const money = buildNumber(unit('Lehman held $1.2 trillion in assets.', 5), c)!;
  const chart = (money.exhibits as {chart: {type: string; items: {value: number; show: string}[]}}[])[0].chart;
  assert.equal(chart.type, 'cash_pile');
  assert.equal(chart.items[0].value, 1.2e12);
  const jobs = buildNumber(unit('Employers cut 800,000 jobs a month.', 5), c)!;
  assert.equal((jobs.exhibits as {kind: string}[])[0].kind, 'icons');
  assert.equal(buildNumber(unit('It happened in 2008.'), c), null);
});
test('a document line is lettered whole; an object joins it only when the voice says one', () => {
  const script = 'Congress passed the Recovery Act in February.';
  const row = buildDoc(unit(script), ctx(script), 0)!;
  const ex = row.exhibits as {kind: string; lines?: string[]}[];
  assert.equal(ex[0].kind, 'document');
  assert.deepEqual(ex[0].lines, [script.replace(/\.$/, '')]);
  assert.ok(!ex.some((e) => e.kind === 'prop'), 'no decorative prop: nothing spoken justifies one');
  const signed = 'The president signed the Recovery Act with a pen.';
  const ex2 = buildDoc(unit(signed), ctx(signed), 0)!.exhibits as {kind: string; prop?: string}[];
  assert.ok(ex2.some((e) => e.kind === 'prop' && e.prop === 'signature_pen'), 'the spoken pen is shown');
});
test('deterministic, and every row is flagged', () => {
  const text = 'Tomorrow it rained. The senators argued about the bill in the Senate chamber for hours.';
  const words = text.split(' ').map((word, i) => ({word, start: i * 0.7, end: i * 0.7 + 0.6}));
  const a = scaffold(text, words, menu);
  assert.deepEqual(a, scaffold(text, words, menu));
  for (const r of a.sheet.shots) assert.ok(r.verify && r.why);
});
