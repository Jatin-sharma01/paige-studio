// T24 coverage check. Lists every name in ENGINE_MENU.md (and a few engine constants) that projects/_showcase/beats.json does not use.
// Run: npx tsx --test engine/previews/history_showcase.test.ts   (prints the count and the leftover list; fails if any name is unused and unexplained)
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import test from 'node:test';

const menu = readFileSync('ENGINE_MENU.md', 'utf8').split('\n');
const beatsPath = 'projects/_showcase/beats.json';
const sectionNames = (h: string) => { const i = menu.indexOf(h), out: string[] = []; for (let j = i + 1; j < menu.length && !menu[j].startsWith('## '); j++) { const m = /^- `([^`]+)`/.exec(menu[j]); if (m) out.push(m[1]); } return out; };
const typeNames = (h: string) => { const i = menu.indexOf(h), out: string[] = []; for (let j = i + 1; j < menu.length && !menu[j].startsWith('#'); j++) { const m = /^- `'([^']+)'`$/.exec(menu[j]); if (m) out.push(m[1]); } return out; };
const commaLine = (h: string) => { const i = menu.indexOf(h); return menu.slice(i + 1).find((l) => l.trim())!.split(',').map((s) => s.trim()); };
const kv = (prefix: string) => { const l = menu.find((x) => x.startsWith(prefix)); return l ? l.slice(prefix.length).split(',').map((s) => s.trim()) : []; };
const src = (f: string) => readFileSync('engine/src/history/' + f, 'utf8');
const listIn = (file: string, re: RegExp) => { const m = re.exec(src(file)); return m ? [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]) : []; };

export const universe = () => {
  const u: Record<string, string[]> = {};
  u['template'] = ['studio', 'chapter', 'map', 'scene', 'card', 'explain'];
  u['PoseName'] = typeNames('### PoseName'); u['Brows'] = typeNames('### Brows'); u['PaigeFace'] = typeNames('### PaigeFace'); u['Outfit'] = typeNames('### Outfit');
  u['PictureLook'] = typeNames('### PictureLook'); u['Transition'] = typeNames('### Transition');
  u['Duotone'] = typeNames('### Duotone').filter((x) => x !== 'none');
  u['Camera move'] = ['push', 'pull', 'hold']; u['Mood'] = typeNames('### Mood');
  u['picture marks'] = ['arrow', 'circle', 'highlight', 'blur', 'magnifier', 'pin'];
  u['exhibit kinds'] = ['image', 'images', 'picture', 'clip', 'prop', 'chart', 'count', 'document', 'icons', 'word', 'compare', 'board', 'newspaper', 'tv', 'phone', 'diagram', 'poll', 'mascots', 'guest'];
  u['exhibit enter'] = ['pop', 'slide', 'flip', 'swap', 'wipe'];
  u['card kinds'] = ['photo', 'fact', 'text', 'document', 'media', 'dated', 'book', 'cutaway', 'title'];
  u['explain kinds'] = ['chart', 'scale', 'flow', 'stack', 'versus', 'lineup'];
  u['chart types'] = [...src('Charts.tsx').matchAll(/\| \{type: ((?:'[a-z_]+'(?: \| )?)+)/g)].flatMap((m) => [...m[1].matchAll(/'([a-z_]+)'/g)].map((x) => x[1]));
  u['text cards'] = [...src('TextCards.tsx').matchAll(/\| \{type: '([a-z_]+)'/g)].map((m) => m[1]);
  u['fact motifs'] = listIn('TextCards.tsx', /MOTIFS = \[([^\]]+)\]/).filter((x) => x !== 'none');
  u['document types'] = listIn('Documents.tsx', /DOC_TYPES = \[([^\]]+)\]/); u['stamps'] = listIn('Documents.tsx', /STAMPS = \[([^\]]+)\]/);
  u['media types'] = [...src('MediaMocks.tsx').matchAll(/\{type: '([a-z_]+)'/g)].map((m) => m[1]).concat(['phone_post', 'post']);
  u['tag kinds'] = ['lower_third', 'speech', 'thought', 'shout', 'sticky', 'location', 'number', 'source'];
  u['mark kinds'] = ['underline', 'circle', 'arrow', 'strike'];
  u['dress'] = ['clean', 'desk', 'board', 'chalk', 'screen'];
  u['map layers'] = ['regions', 'pins', 'routes', 'labels', 'events', 'insets', 'grey', 'host', 'election', 'split', 'borders', 'flows', 'markers', 'sequence', 'lettering', 'chips', 'plan'];
  u['map border styles'] = ['solid', 'disputed', 'historic']; u['map flow kinds'] = ['trade', 'money', 'people', 'migration', 'troops', 'sanction', 'supply'];
  u['map marker kinds'] = ['capital', 'battle', 'explosion', 'factory', 'bank', 'ballot', 'tower', 'number']; u['map event kinds'] = ['fight', 'fire', 'stamp', 'say']; u['map tokens'] = ['soldiers', 'ship']; u['map flow icons'] = ['ship', 'plane', 'train', 'truck'];
  u['map lettering styles'] = ['sea', 'region', 'city'];
  u['CAST'] = sectionNames('## CAST'); u['CAST_PACK'] = sectionNames('## CAST_PACK'); u['PROPS'] = sectionNames('## PROPS');
  u['actions'] = commaLine('## Named actor actions'); u['movers'] = commaLine('## Scene movers'); u['interiors'] = commaLine('## Named interiors'); u['exteriors'] = commaLine('## Named exteriors');
  u['weather'] = kv('Weather: '); u['time of day'] = kv('Time: '); u['room light'] = ['day', 'dawn', 'golden', 'evening', 'overcast', 'lamplit', 'night']; u['room state'] = ['doorOpen', 'lightsOff', 'papers', 'banner']; u['exterior state'] = ['green', 'dry', 'open', 'closed'];
  u['ambient mode'] = ['full', 'off']; u['crowd layouts'] = ['arc', 'rows', 'queue', 'march', 'ring', 'stands', 'blob'];
  u['legacy sets'] = menu.filter((l) => /^- sets: `(item|foreground|interior)\./.test(l)).map((l) => /`([^`]+)`/.exec(l)![1].split('.')[1]).concat(['sea']);
  u['RigGarment'] = typeNames('### RigGarment');
  u['flags (ok)'] = [...src('flags.tsx').matchAll(/^  ([A-Z]{2,3}): \{name:'[^']*', ratio:'[^']*', status:'ok'/gm)].map((m) => m[1]);
  return u;
};
export const missing = (text: string) => {
  const out: Record<string, string[]> = {};
  for (const [group, names] of Object.entries(universe())) {
    const miss = [...new Set(names)].filter((n) => !new RegExp(`(^|[^A-Za-z0-9_])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^A-Za-z0-9_]|$)`).test(text));
    if (miss.length) out[group] = miss;
  }
  return out;
};
test('showcase uses every menu name', () => {
  assert.ok(existsSync(beatsPath), 'run node projects/_showcase/scratch/build_showcase.mjs first');
  const text = readFileSync(beatsPath, 'utf8');
  const miss = missing(text);
  const total = Object.values(universe()).reduce((s, l) => s + new Set(l).size, 0), lacking = Object.values(miss).reduce((s, l) => s + l.length, 0);
  console.log(`menu names covered ${total - lacking} / ${total}`);
  for (const [g, l] of Object.entries(miss)) console.log(`  not used (${g}): ${l.join(', ')}`);
  assert.deepEqual(miss, {}, 'names the showcase does not use');
});
test('showcase follows the house rules', () => {
  const sheet = JSON.parse(readFileSync(beatsPath, 'utf8')) as {shots: Record<string, unknown>[]};
  const files: string[] = [];
  const walk = (v: unknown) => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (k === 'file' && typeof x === 'string') files.push(x); else walk(x); } };
  sheet.shots.forEach(walk);
  assert.equal(new Set(files).size, files.length, 'a picture is used twice');
  assert.ok(sheet.shots.every((s) => !('parallax' in s)), 'parallax is dropped');
  const text = sheet.shots.filter((s) => s.template === 'card' && s.kind === 'fact').length;
  assert.ok(text / sheet.shots.length < 0.15, 'text-only share is 15% or more');
});
