// Text helpers for the scaffolder: aligned words in, tidy sentences, phrases and word times out.
import type {Word} from '../beats';
import {tidy} from './numbers';

export {tidy};
export const clean = (s: string) => (s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).join('');
export const norm = (s: string) => ' ' + (s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).join(' ') + ' ';
export const wordCount = (s: string) => (s.match(/\S+/g) ?? []).length;

export type Tok = {tok: string; w: number};   // lower-case alphanumeric piece, and the index of the aligned word it came from
export const toks = (ws: Word[]): Tok[] => ws.flatMap((w, i) => (w.word.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).map((tok) => ({tok, w: i})));

// the time (seconds from the first word) at which `phrase` is first spoken in `ws`; undefined if it is not
export function timeOf(ws: Word[], phrase: string, from = 0): number | undefined {
  const pt = (phrase.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);
  if (!pt.length) return undefined;
  const ts = toks(ws);
  for (let i = 0; i + pt.length <= ts.length; i++) {
    if (pt.every((p, k) => ts[i + k].tok === p)) { const t = ws[ts[i].w].start - ws[0].start; if (t >= from - 1e-9) return t; }
  }
  return undefined;
}
// same, for the first of several words
export const firstTime = (ws: Word[], phrases: string[]) => {
  const t = phrases.map((p) => timeOf(ws, p)).filter((x): x is number => x !== undefined);
  return t.length ? Math.min(...t) : undefined;
};
export const round2 = (n: number) => Math.round(n * 100) / 100;

// Display text must be the script's own words. A candidate passes only if it is a verbatim run of the script.
export class ScriptText {
  readonly flat: string;
  constructor(readonly raw: string) { this.flat = clean(raw.replace(/\[S\d+\]/g, '').replace(/\[VERIFY\]/g, '')); }
  has(s: string) { return clean(s).length > 0 && this.flat.includes(clean(s)); }
}

// remove the aligner's stutters ("the the") for display; the script check still decides whether the result is shown
export const dedupe = (s: string) => s.replace(/\b(\w+)(\s+\1\b)+/gi, '$1');

// clauses of a sentence with character spans
export function clauses(text: string): {text: string; s: number; e: number}[] {
  const out: {text: string; s: number; e: number}[] = [];
  let s = 0;
  const re = /[,;:—]\s+|\.\s+(?=[A-Z])/g;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m[0][0] === '.' && /(?:^|\s)(?:St|Mr|Mrs|Ms|Dr|Sen|Rep|Gov|Jr|Sr|Gen|Col|Mt|Ft|Inc|Co|Corp|Ltd|vs|Lt|Sgt|Rev|[A-Z])$/.test(text.slice(0, m.index))) continue;
    out.push({text: text.slice(s, m.index + (m[0][0] === '.' ? 1 : 0)).trim(), s, e: m.index}); s = m.index + m[0].length;
  }
  out.push({text: text.slice(s).trim(), s, e: text.length});
  return out.filter((c) => c.text);
}
export const clauseAt = (text: string, idx: number) => clauses(text).find((c) => idx >= c.s && idx <= c.e + 1) ?? {text, s: 0, e: text.length};

// A phrase around a span: the clause if it is short enough, otherwise the span with its qualifiers and one noun group.
export function phraseAround(text: string, s: number, e: number, max = 12): string {
  const c = clauseAt(text, s);
  if (wordCount(c.text) <= max) return c.text.replace(/[.,;:—]+$/, '');
  const head = text.slice(0, s).match(/((?:over|nearly|about|roughly|almost|more than|less than|up to|just|only|an estimated|an|a|the)\s+)*$/i)?.[0] ?? '';
  const tail = text.slice(e).match(/^(\s+(?:in|of|on|from|for|at|by|to|with|and)?\s?[\p{L}\p{N}’'-]+){1,3}/u)?.[0] ?? '';
  return (head + text.slice(s, e) + tail).trim().replace(/[.,;:—]+$/, '');
}
export const shorten = (phrase: string, max: number) => {
  const w = phrase.split(/\s+/);
  if (w.length <= max) return phrase;
  const cut = clauses(phrase).find((c) => wordCount(c.text) <= max && wordCount(c.text) >= 2);
  return cut?.text.replace(/[.,;:—]+$/, '') ?? '';
};

// Sentences from aligned words. The aligner drops full stops after bracketed tags, so a long pause before a capital also ends one.
export type Sentence = {words: Word[]; text: string; start: number; end: number};
const ABBR = /^(mr|mrs|ms|dr|st|sen|rep|gov|jr|sr|u\.s|u|s|no|vs|gen|col|sgt|lt|inc|co|corp|ltd|mt|ft)\.?$/i;
export function sentences(words: Word[]): Sentence[] {
  const out: Sentence[] = [];
  let cur: Word[] = [];
  const flush = () => { if (cur.length) { out.push({words: cur, text: dedupe(tidy(cur.map((w) => w.word).join(' '))), start: cur[0].start, end: cur.at(-1)!.end}); cur = []; } };
  words.forEach((w, i) => {
    cur.push(w);
    const nx = words[i + 1];
    if (!nx) return;
    const ends = /[.?!]["”’']?$/.test(w.word) && !ABBR.test(w.word.replace(/[.?!"”’']+$/, '') + (w.word.endsWith('.') ? '.' : '')) && !/^\d+\.$/.test(w.word) && !/^[A-Z]\.$/.test(w.word);
    const lonelyDot = /^[.]$/.test(nx.word);
    const pause = nx.start - w.end > 0.45 && /^[A-Z“"]/.test(nx.word) && !/[,;:]$/.test(w.word) && cur.length > 4;
    if ((ends && !lonelyDot && /^[A-Z“"‘']|^\d/.test(nx.word)) || pause) flush();
  });
  flush();
  return out;
}

// The clause around a position, only if it is short and whole; otherwise nothing (a loose fragment is never lettered).
export function wholeClause(text: string, idx: number, max = 9): string {
  const c = clauseAt(text, idx);
  const t = c.text.replace(/[.,;:—]+$/, '');
  return wordCount(t) <= max && wordCount(t) >= 2 && /^[A-Z0-9$“"‘']/.test(t) ? t : '';
}
// A figure with its spoken unit and, if the next words are a preposition and a noun, that noun: "$639 billion in assets".
export function figurePhrase(text: string, s: number, e: number): string {
  const head = text.slice(0, s).match(/((?:over|nearly|about|roughly|almost|more than|less than|up to|just|only|an estimated)\s+)?$/i)?.[0] ?? '';
  const tail = /^\s+(?:in|of|for|on|from|at)\s+[\p{L}’'-]+(?=[\s.,;:]|$)|^\s+[\p{L}’'-]+(?=[\s.,;:]|$)/u.exec(text.slice(e))?.[0] ?? '';
  const bad = /\s(?:the|a|an|and|or|to|was|were|is|had|has|that|who|which|from|by|with|for|in|of|on|at)$/i.test(tail);
  return (head + text.slice(s, e) + (bad ? '' : tail)).trim();
}
