// People named in a script, found from the script itself: a known first name plus capitalised words, or a title
// plus a name. Later short mentions ("Palin") resolve to the full name seen earlier. Nothing is looked up elsewhere.
import {FIRST_NAMES, FEMALE_FIRST, NOT_PERSON_FIRST, NOT_PERSON_LAST} from './lexicon';
import type {StandinLibrary} from '../standins';
import examples from '../standinExamples.json';

export type Person = {full: string; first: string; last: string; female: boolean; office?: string; standin?: string};
const TITLES = ['Vice President', 'President', 'Senator', 'Sen.', 'Governor', 'Gov.', 'Treasury Secretary', 'Secretary', 'Speaker', 'Rep.', 'Representative', 'Congressman', 'Congresswoman', 'Reverend', 'Justice', 'Judge', 'General', 'Chairman', 'Chairwoman', 'Mayor', 'Chair', 'Attorney General', 'Majority Leader', 'Minority Leader', 'Mrs.', 'Ms.', 'Mr.', 'Dr.', 'First Lady'];
const NAME = String.raw`[A-Z][\p{L}’'.-]+`;
const LIB = examples as unknown as StandinLibrary;

export function findPeople(script: string): Person[] {
  const text = script.replace(/\[S\d+\]/g, ' ');
  const found = new Map<string, Person>();
  const add = (words: string[], office?: string) => {
    const w = words.filter(Boolean).map((x) => x.replace(/[’']s$/, ''));
    if (w.length < 2) return;
    if (NOT_PERSON_LAST.test(w.at(-1)!) || NOT_PERSON_FIRST.test(w[0]) && !FIRST_NAMES.has(w[0].toLowerCase())) return;
    const first = w[0], last = w.at(-1)!.replace(/[.,]$/, '');
    if (!FIRST_NAMES.has(first.toLowerCase()) && !office) return;
    const full = w.join(' ').replace(/[.,]$/, '');
    const key = last.toLowerCase();
    const prev = found.get(key);
    if (prev && prev.full.length >= full.length) { if (office && !prev.office) prev.office = office; return; }
    found.set(key, {full, first: FIRST_NAMES.has(first.toLowerCase()) ? first : '', last, female: FEMALE_FIRST.has(first.toLowerCase()) || /^(Mrs\.|Ms\.|First Lady|Congresswoman|Chairwoman)$/.test(office ?? ''), office: office ?? prev?.office});
  };
  // title + name
  const titled = new RegExp(String.raw`\b(${TITLES.join('|').replace(/\./g, '\\.')})\s+((?:${NAME}\s+){0,2}${NAME})`, 'gu');
  for (const m of text.matchAll(titled)) add(m[2].split(/\s+/).filter((x) => !/^(said|told|and|who|was|is)$/i.test(x)), m[1]);
  // first name + last name (+ middle)
  const plain = new RegExp(String.raw`\b(${NAME})\s+((?:[A-Z]\.\s+)?${NAME})(?:\s+(${NAME}))?`, 'gu');
  for (const m of text.matchAll(plain)) {
    const parts = [m[1], m[2], ...(m[3] && FIRST_NAMES.has(m[1].toLowerCase()) && !NOT_PERSON_LAST.test(m[3]) && !FIRST_NAMES.has(m[3].toLowerCase()) ? [m[3]] : [])];
    if (FIRST_NAMES.has(parts[0].toLowerCase())) add(parts);
  }
  // library stand-ins attach by full name
  for (const p of found.values()) {
    const id = Object.entries(LIB).find(([, s]) => s.name.replace(/\./g, '').toLowerCase().endsWith(p.last.toLowerCase()) && s.name.toLowerCase().includes(p.first.toLowerCase().slice(0, 3)) )?.[0];
    if (id) p.standin = id;
  }
  return [...found.values()];
}

export type Mention = {person: Person; at: number; spoken: string};
// every person named in a sentence, in order, by full name or surname
export function mentions(sentence: string, people: Person[]): Mention[] {
  const out: Mention[] = [];
  for (const p of people) {
    const re = new RegExp(String.raw`(?<![\p{L}’'])(${p.full.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}|${p.last.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?![\p{L}])`, 'u');
    const m = re.exec(sentence);
    if (m) out.push({person: p, at: m.index, spoken: m[1]});
  }
  return out.sort((a, b) => a.at - b.at);
}
export const standinFor = (p: Person): {id: string; entry: StandinLibrary[string]} | undefined => p.standin ? {id: p.standin, entry: LIB[p.standin]} : undefined;
