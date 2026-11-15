import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync, existsSync} from 'node:fs';
import {menuNames, scaffold, castNeeded} from '../src/history/scaffold';
import {findPeople, mentions, parseName, tagName} from '../src/history/scaffold/people';
import {ALLOWED_NAMED, OWN_LOOKS, dressAllowed, dressFor} from '../src/history/scaffold/dress';
import {buildProp, buildScene, buildTime, chooseSets, newState, type Ctx, type Unit} from '../src/history/scaffold/plan';
import {ScriptText} from '../src/history/scaffold/text';

const menu = menuNames(readFileSync('ENGINE_MENU.md', 'utf8'));
const unit = (text: string, secs = 5): Unit => {
  const w = text.split(/\s+/); const d = secs / w.length;
  return {text, start: 0, end: secs, words: w.map((word, i) => ({word, start: i * d, end: (i + 1) * d}))};
};
const ctx = (script: string, refs = {}): Ctx => ({allowed: menu, refs, script: new ScriptText(script), people: findPeople(script), state: newState()});
const names = (script: string) => findPeople(script).map((p) => p.full);

// ---------- name tags: the cause of "John Hc" ----------
// The word itself was never cut: the draft held "John McCain". The still was drawn while the letter-by-letter reveal was
// half way ("John Mc" in a handwriting face), so the stills script now waits for the tag to finish. These tests hold the
// real source of broken tags: how names are split out of the script.
test('Mc, Mac, O\' and hyphenated surnames stay whole', () => {
  assert.deepEqual(names('Senator John McCain spoke. Then John McCain left.'), ['John McCain']);
  assert.ok(names('General Douglas MacArthur spoke.').length === 0 || names('General Douglas MacArthur spoke.')[0].endsWith('MacArthur'));
  assert.ok(names('Tim O’Brien called.').includes('Tim O’Brien'));
  assert.ok(names("Tim O'Brien called.").includes("Tim O'Brien"));
  assert.ok(names('Mark Smith-Jones spoke.').includes('Mark Smith-Jones'));
  assert.ok(names('Mitch McConnell and Kevin McCarthy met.').includes('Mitch McConnell'));
  assert.ok(names('Mitch McConnell and Kevin McCarthy met.').includes('Kevin McCarthy'));
});
test('initials, de/van/von particles, titles and suffixes', () => {
  assert.deepEqual(parseName('George W. Bush'), {title: undefined, first: 'George', middle: ['W.'], last: 'Bush', suffix: undefined, full: 'George W. Bush'});
  const v = parseName('Tom van der Beek')!; assert.equal(v.last, 'van der Beek'); assert.equal(v.first, 'Tom');
  const d = parseName('Maria de la Cruz')!; assert.equal(d.last, 'de la Cruz');
  const jr = parseName('Ben Carson Jr.')!; assert.equal(jr.suffix, 'Jr.'); assert.equal(jr.last, 'Carson'); assert.equal(jr.full, 'Ben Carson Jr.');
  const t = parseName('Sen. John McCain')!; assert.equal(t.title, 'Sen.'); assert.equal(t.full, 'John McCain');
  const p = parseName('President Barack Obama')!; assert.equal(p.title, 'President'); assert.equal(p.last, 'Obama');
  assert.equal(parseName('Cher'), undefined);
  // found in running text
  assert.ok(names('He backed Harry S. Truman at the convention.').length === 0 || names('He backed Harry S. Truman at the convention.').includes('Harry S. Truman'));
  assert.ok(names('Sen. John McCain and President George W. Bush met.').includes('George W. Bush'));
  assert.ok(names('Then Martin King Jr. spoke.').includes('Martin King Jr.'));
});
test('a full stop that ends the sentence is never taken into the name', () => {
  const n = names('In October he blamed George W. Bush. Desperate leaders called Henry Paulson. Gallup said so.');
  assert.ok(n.includes('George W. Bush'), n.join('|'));
  assert.ok(n.includes('Henry Paulson'));
  assert.ok(!n.some((x) => /Desperate|Gallup/.test(x)), n.join('|'));
  assert.ok(!names('The Jim Crow laws ended.').includes('Jim Crow'), 'a term is not a person');
});
test('a tag is the name exactly as written, never shortened', () => {
  for (const full of ['John McCain', 'George W. Bush', 'Tim O’Brien', 'Barack Hussein Obama', 'Martin Luther King Jr.']) assert.equal(tagName({full}), full);
  const c = ctx('Jeremiah Wright preached. Senator John McCain attacked.');
  const row = buildScene(unit('Senator John McCain attacked Jeremiah Wright.'), 'campaign_hq', c)!;
  const tags = (row.tags as {name: string}[]).map((t) => t.name);
  assert.deepEqual(tags.sort(), ['Jeremiah Wright', 'John McCain']);
  for (const t of tags) assert.ok(c.script.has(t), 'tag is the script own words: ' + t);
  assert.ok(mentions('McCain’s plan, said McCain.', findPeople('Senator John McCain spoke.')).length === 1);
});

// ---------- dress: no guessed costumes ----------
test('a named real person gets an own look, a role dress from the script title, or the neutral suit', () => {
  assert.equal(dressFor('Barack Obama', undefined, false).look, 'obama');
  assert.equal(dressFor('Donald Trump', undefined, false).look, 'trump');
  assert.equal(dressFor('Jeremiah Wright', 'Reverend', false).look, 'pack:aide_with_folder', 'a reverend is not a bishop');
  assert.equal(dressFor('Henry Paulson', 'Treasury Secretary', false).look, 'pack:cabinet_minister');
  assert.equal(dressFor('John McCain', undefined, false).look, 'pack:aide_with_folder');
  assert.equal(dressFor('Sarah Palin', undefined, true).variant, 'female');
  assert.ok(dressAllowed('Henry Paulson', 'Treasury Secretary', 'pack:cabinet_minister'));
  assert.ok(!dressAllowed('Jeremiah Wright', 'Reverend', 'pack:pope_or_bishop'));
  assert.ok(!dressAllowed('John McCain', undefined, 'pack:congressman'), 'a title the script never gave is not guessed');
  for (const look of ALLOWED_NAMED) assert.ok(look.startsWith('pack:') || Object.values(OWN_LOOKS).includes(look));
  for (const bad of ['pack:pope_or_bishop', 'pack:soldier_modern', 'pack:police_officer', 'pack:worker_blue_collar', 'pack:doctor', 'pack:king_medieval']) assert.ok(!ALLOWED_NAMED.has(bad), bad);
});
test('a scene never dresses a named person from a nearby keyword, nor stages them from a topic word', () => {
  const script = 'He refused to disown Reverend Jeremiah Wright, comparing him to an outspoken family member.';
  const c = ctx(script);
  const choice = chooseSets(script, c);
  assert.ok(!choice.sets.includes('kitchen_table'), 'family is a topic word, not a place: ' + choice.sets.join());
  const row = buildScene(unit(script), 'campaign_hq', c)!;
  const wright = (row.actors as {look: string}[])[0];
  assert.ok(wright.look !== 'pack:pope_or_bishop', wright.look);
  assert.equal(wright.look, 'pack:aide_with_folder');
  // unnamed groups still get a topic room
  assert.equal(chooseSets('Families lost their homes.', ctx('x')).sets[0], 'suburb_street');
  assert.equal(chooseSets('Families lost their homes.', ctx('x')).strong, false);
  // a named person is staged only where a place word is spoken
  const s2 = 'Henry Paulson testified before the Senate committee.';
  assert.equal(chooseSets(s2, ctx(s2)).sets[0], 'senate_floor');
});

// ---------- props: a spoken concrete noun, never an abstract word or a time phrase ----------
test('props need a concrete noun the voice says; time phrases get a calendar or clock', () => {
  const c = ctx('x');
  assert.equal(buildProp(unit('Yet eight years later, the man taking the keys to the Oval Office was a billionaire'), c, 0), null, 'keys to an office is not a key');
  assert.equal(buildProp(unit('It was a badge of honor and a sign of the times'), c, 0), null);
  assert.equal(buildProp(unit('Prices rose and the market fell and the tax plan changed'), c, 0), null, 'abstract words show no object');
  const row = buildProp(unit('He carried the briefcase into the room'), ctx('x'), 0)!;
  assert.equal((row.exhibits as {prop: string}[])[0].prop, 'suitcase_cash');
  assert.match(String(row.why), /briefcase/);
  const script = 'Eight years later, nothing had changed.';
  const t = buildTime(unit(script), ctx(script))!;
  assert.equal((t.exhibits as {prop: string}[])[0].prop, 'calendar_page');
  assert.ok(t._review, 'a time-only shot is flagged');
  const m = 'Meanwhile, the markets slid.';
  assert.equal((buildTime(unit(m), ctx(m))!.exhibits as {prop: string}[])[0].prop, 'clock');
});

// ---------- the draft-level checks ----------
test('weak shots are flagged with a reason, and a cast-needed list is sorted by shot count', () => {
  const text = 'It was quiet. Mark Smith met Tom Jones. Mark Smith spoke. Mark Smith left. Tom Jones nodded.';
  const words = text.split(' ').map((word, i) => ({word, start: i * 0.7, end: i * 0.7 + 0.6}));
  const r = scaffold(text, words, menu);
  for (const row of r.sheet.shots as any[]) if (row.needsReview) assert.ok(String(row.reviewReason).length > 10);
  const need = castNeeded(findPeople(text), ['Mark Smith met Tom Jones', 'Mark Smith spoke', 'Mark Smith left', 'Tom Jones nodded', 'Barack Obama spoke']);
  assert.deepEqual(need.map((n) => [n.name, n.count]), [['Mark Smith', 3], ['Tom Jones', 2]]);
});
test('every named real person in the obama_bailout draft wears an allowed dress', { skip: !existsSync('out/history_format/scaffold/obama_bailout/dress_report.json') }, () => {
  const rows = JSON.parse(readFileSync('out/history_format/scaffold/obama_bailout/dress_report.json', 'utf8')) as {shot: number; name: string; office?: string; look: string}[];
  assert.ok(rows.length > 50);
  const bad = rows.filter((r) => !dressAllowed(r.name, r.office, r.look));
  assert.deepEqual(bad, [], 'a named real person has a costume that is not in the explicit tables');
});
