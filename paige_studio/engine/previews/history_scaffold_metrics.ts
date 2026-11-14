// Scores a scaffold draft on the numbers the owner watches. Reads a draft folder (default: the current obama_bailout draft).
//   npx tsx engine/previews/history_scaffold_metrics.ts [draftDir] [project]
// Prints a table; the same code scores the old draft (pass its folder) and the new one, so the numbers compare.
import {readFileSync} from 'node:fs';
import {compileBeats} from '../src/history/beats';
import {findPeople, tagName} from '../src/history/scaffold/people';
import {dressAllowed} from '../src/history/scaffold/dress';
import {PROP_WORDS, FIGURATIVE} from '../src/history/scaffold/lexicon';
import {timePhrase} from '../src/history/scaffold/plan';
import {ScriptText} from '../src/history/scaffold/text';

const project = process.argv[3] ?? 'obama_bailout';
const dir = process.argv[2] ?? `out/history_format/scaffold/${project}`;
const draft = JSON.parse(readFileSync(`${dir}/beats_draft.json`, 'utf8'));
const words = JSON.parse(readFileSync(`projects/${project}/${draft.words}`, 'utf8'));
const scriptRaw = readFileSync(`projects/${project}/script.md`, 'utf8');
const script = new ScriptText(scriptRaw);
const compiled: any = compileBeats(draft, words);
const shots = draft.shots as any[];

// named people on screen: scene lower thirds pair with the first actors in order, guests and chips carry the name themselves
type Named = {shot: number; name: string; office?: string; look: string};
const named: Named[] = [];
shots.forEach((r, i) => {
  const tags = (r.tags ?? []).filter((t: any) => t.kind === 'lower_third');
  tags.forEach((t: any, k: number) => { const a = r.actors?.[k]; if (a) named.push({shot: i + 1, name: t.name, office: t.office, look: a.look}); });
  for (const e of r.exhibits ?? []) if (e.kind === 'guest' && e.name) named.push({shot: i + 1, name: e.name, office: tags[0]?.office, look: e.look});
  for (const c of r.chips ?? []) if (c.name) named.push({shot: i + 1, name: c.name, look: c.look});
});
const people = findPeople(scriptRaw);
const officeOf = (n: string) => people.find((p) => tagName(p) === n || p.full === n)?.office;
const wrongDress = named.filter((n) => !dressAllowed(n.name, n.office ?? officeOf(n.name), n.look));
const tagNames = [...new Set([...named.map((n) => n.name), ...shots.flatMap((r) => (r.tags ?? []).flatMap((t: any) => t.name ? [t.name] : []))])];
const realNames = new Set(people.map((p) => p.full).concat(people.map(tagName)));
const broken = tagNames.filter((n) => !script.has(n) || /[.,] [A-Z]/.test(n.replace(/\b[A-Z]\./g, '')));   // not the script's own words, or a sentence run into the name
const notPeople = tagNames.filter((n) => /^(jim crow)$/i.test(n));

const exhibits = shots.flatMap((r, i) => (r.exhibits ?? []).map((e: any) => ({e, i, note: String(r.note ?? '')})));
const props = exhibits.filter((x) => x.e.kind === 'prop');
const justified = (x: {e: any; i: number; note: string}) => {
  const t = x.note.toLowerCase();
  const sameShot = shots[x.i].exhibits as any[];
  if (x.e.prop === 'banknote_stack' && sameShot.some((e) => e.chart?.type === 'cash_pile')) return true;   // a spoken sum, pictured as cash
  if (['clock', 'calendar_page'].includes(x.e.prop)) return !!timePhrase(x.note);
  return PROP_WORDS.some(([re, p]) => p === x.e.prop && re.test(t)) && !FIGURATIVE.test(t);
};
const propOnly = shots.filter((r) => r.template === 'studio' && r.exhibits?.length && r.exhibits.every((e: any) => e.kind === 'prop'));
const durs: number[] = compiled.shots.map((s: any) => s.dur);
const minutes = compiled.starts.at(-1) / 60 + durs.at(-1)! / 60;
const pct = (a: number, b: number) => `${((100 * a) / b).toFixed(1)}%`;
const rows: [string, string | number][] = [
  ['shots', shots.length], ['shots per minute', (shots.length / minutes).toFixed(2)], ['shots over 12 s', durs.filter((d) => d > 12).length],
  ['median shot seconds', [...durs].sort((a, b) => a - b)[durs.length >> 1].toFixed(2)],
  ['named people on screen (shot, name)', named.length], ['wrong-dress stand-ins', wrongDress.length],
  ['broken or false name tags', broken.length + notPeople.length],
  ['prop exhibits', `${props.length} of ${exhibits.length} exhibits (${pct(props.length, exhibits.length)})`], ['prop exhibits not justified by a spoken noun', props.filter((x) => !justified(x)).length],
  ['prop-only shots', `${propOnly.length} (${pct(propOnly.length, shots.length)} of shots)`],
  ['shots flagged needsReview', shots.filter((r) => r.needsReview).length],
];
console.log(rows.map(([k, v]) => `${k.padEnd(46)} ${v}`).join('\n'));
if (process.env.DETAIL) {
  console.log('\nwrong dress:\n' + wrongDress.map((n) => `  shot ${n.shot}: ${n.name} (${n.office ?? '-'}) in ${n.look}`).join('\n'));
  console.log('\nbroken tags: ' + JSON.stringify([...broken, ...notPeople]));
  console.log('realNames', realNames.size);
}
