// People named in a script, found from the script itself: a known first name plus capitalised words, or a title
// plus a name. Later short mentions ("Palin") resolve to the full name seen earlier. Nothing is looked up elsewhere.
import {FIRST_NAMES, FEMALE_FIRST, NOT_PERSON_FIRST, NOT_PERSON_LAST, NOT_PERSON_FULL} from './lexicon';
import type {StandinLibrary} from '../standins';
import examples from '../standinExamples.json';

export type Person = {full: string; first: string; last: string; female: boolean; office?: string; standin?: string; suffix?: string};
const TITLES = ['Vice President', 'President', 'Senator', 'Sen.', 'Governor', 'Gov.', 'Treasury Secretary', 'Secretary', 'Speaker', 'Rep.', 'Representative', 'Congressman', 'Congresswoman', 'Reverend', 'Justice', 'Judge', 'General', 'Chairman', 'Chairwoman', 'Mayor', 'Chair', 'Attorney General', 'Majority Leader', 'Minority Leader', 'Mrs.', 'Ms.', 'Mr.', 'Dr.', 'First Lady'];
// A name word starts with a capital and ends in a letter, so a full stop that ends the sentence is never taken into it.
// Mc/Mac, O', hyphenated and accented names are single words; "W." is an initial; "van", "de" and friends are particles.
const WORD = String.raw`[A-Z][\p{L}’'-]*[\p{L}]`;
const INITIAL = String.raw`[A-Z]\.`;
const PARTICLE = String.raw`(?:de|del|della|di|da|du|la|le|van|von|der|den|bin|ibn|al|el)`;
const SUFFIX = String.raw`(?:Jr\.|Sr\.|II|III|IV)`;
const LIB = examples as unknown as StandinLibrary;
const PARTICLES = new RegExp(`^${PARTICLE}$`);
const SUFFIXES = new RegExp(`^${SUFFIX}$`);

// Split a written name into its parts. "Sen. John McCain Jr." -> title "Sen.", first "John", last "McCain", suffix "Jr.".
export function parseName(raw: string): {title?: string; first: string; middle: string[]; last: string; suffix?: string; full: string} | undefined {
  let s = raw.trim().replace(/\s+/g, ' ').replace(/[’']s$/, '').replace(/[,;:]+$/, '');
  let title: string | undefined;
  for (const t of [...TITLES].sort((a, b) => b.length - a.length)) if (s.startsWith(t + ' ')) { title = t; s = s.slice(t.length + 1); break; }
  let w = s.split(' ').filter(Boolean);
  let suffix: string | undefined;
  if (w.length && SUFFIXES.test(w.at(-1)!.replace(/,$/, ''))) suffix = w.pop()!.replace(/,$/, '');
  w = w.map((x) => x.replace(/,$/, ''));
  if (w.length < 2) return undefined;
  let li = w.length - 1;
  while (li > 1 && PARTICLES.test(w[li - 1])) li--;      // "van Buren", "de la Cruz" keep their particles in the surname
  const last = w.slice(li).join(' ');
  const first = w[0];
  const middle = w.slice(1, li);
  return {title, first, middle, last, suffix, full: [first, ...middle, last, ...(suffix ? [suffix] : [])].join(' ')};
}
// What a name tag says: the name exactly as the script writes it, title removed. Never shortened, never cut by length, so a
// surname such as McCain, MacArthur, O'Brien or van Buren stays whole.
export const tagName = (p: Pick<Person, 'full'>): string => p.full;

export function findPeople(script: string): Person[] {
  const text = script.replace(/\[S\d+\]/g, ' ');
  const found = new Map<string, Person>();
  const add = (raw: string, office?: string) => {
    const n = parseName(raw);
    if (!n) return;
    const {first, last} = n;
    const surname = last.split(' ').at(-1)!;
    if (NOT_PERSON_FULL.test(`${first} ${last}`) || NOT_PERSON_LAST.test(surname) || NOT_PERSON_FIRST.test(first) && !FIRST_NAMES.has(first.toLowerCase())) return;
    if (!FIRST_NAMES.has(first.toLowerCase()) && !office) return;
    const full = n.full;
    const key = last.toLowerCase();
    const prev = found.get(key);
    if (prev && prev.full.length >= full.length) { if (office && !prev.office) prev.office = office; return; }
    found.set(key, {full, first: FIRST_NAMES.has(first.toLowerCase()) ? first : '', last, suffix: n.suffix, female: FEMALE_FIRST.has(first.toLowerCase()) || /^(Mrs\.|Ms\.|First Lady|Congresswoman|Chairwoman)$/.test(office ?? ''), office: office ?? prev?.office});
  };
  // title + name
  const titled = new RegExp(String.raw`\b(${TITLES.join('|').replace(/\./g, '\.')})\s+((?:${WORD}\s+){0,2}${WORD})`, 'gu');
  for (const m of text.matchAll(titled)) add(m[2].split(/\s+/).filter((x) => !/^(said|told|and|who|was|is)$/i.test(x)).join(' '), m[1]);
  // first name + (initials, particles) + last name (+ one more name word, + suffix)
  // (a lookahead, so a title word ahead of the name, as in "President George W. Bush", does not swallow the first name)
  const plain = new RegExp(String.raw`\b(?=(${WORD})((?:\s+(?:${INITIAL}|${PARTICLE}))*)\s+(${WORD})(?:\s+(?!(?:Jr|Sr|II|III|IV)\b)(${WORD}))?(?:,?\s+(${SUFFIX}))?)`, 'gu');
  for (const m of text.matchAll(plain)) {
    if (!FIRST_NAMES.has(m[1].toLowerCase())) continue;
    const third = m[4] && !m[2].trim() && !NOT_PERSON_LAST.test(m[4]) && !FIRST_NAMES.has(m[4].toLowerCase()) && !/^(and|but|who|was|said|had|has|is)$/i.test(m[4]) ? [m[3], m[4]] : [m[3]];
    add([m[1], m[2].trim(), ...third, m[5] ?? ''].filter(Boolean).join(' '));
  }
  // library stand-ins attach by full name
  for (const p of found.values()) {
    const id = Object.entries(LIB).find(([, s]) => s.name.replace(/\./g, '').toLowerCase().endsWith(p.last.toLowerCase()) && s.name.toLowerCase().includes(p.first.toLowerCase().slice(0, 3)))?.[0];
    if (id) p.standin = id;
  }
  return [...found.values()];
}

export type Mention = {person: Person; at: number; spoken: string};
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// every person named in a sentence, in order, by full name or surname
export function mentions(sentence: string, people: Person[]): Mention[] {
  const out: Mention[] = [];
  for (const p of people) {
    const re = new RegExp(String.raw`(?<![\p{L}’'])(${esc(p.full)}|${esc(p.last)})(?![\p{L}])`, 'u');
    const m = re.exec(sentence);
    if (m) out.push({person: p, at: m.index, spoken: m[1]});
  }
  return out.sort((a, b) => a.at - b.at);
}
export const standinFor = (p: Person): {id: string; entry: StandinLibrary[string]} | undefined => p.standin ? {id: p.standin, entry: LIB[p.standin]} : undefined;
