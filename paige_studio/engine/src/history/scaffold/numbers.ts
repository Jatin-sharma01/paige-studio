// Quantity reader for the beat-sheet scaffolder. It reads digits ("$1.2 trillion", "12,500", "9.5%") and spoken
// forms ("ninety-four percent", "two hundred and forty thousand", "twelve or 13%") and says what each one is:
// money, percent, count, a year (never a quantity) or a range. It reads text only; it never guesses a unit.

export type Quantity = {
  raw: string;                 // the words as spoken, for on-screen text
  kind: 'money' | 'percent' | 'count' | 'year' | 'range';
  value: number;               // money in the base currency, percent as written, count as written; a range holds its first end
  lo?: number; hi?: number;    // range ends, in the order spoken (a may exceed b: "263 to 171")
  unit?: 'money' | 'percent' | 'count';  // what a range measures
  noun?: string;               // the word after a count ("people", "jobs")
  start: number; end: number;  // character span in the text read
};

const ONES: Record<string, number> = {zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19};
const TENS: Record<string, number> = {twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90};
const MAG: Record<string, number> = {thousand: 1e3, million: 1e6, billion: 1e9, trillion: 1e12, k: 1e3, m: 1e6, bn: 1e9};
const MONTHS = /^(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\.?$/i;
const LAW_WORD = /^(law|act|section|no|chapter|article|amendment|title|rule|s|h|hr|number|route|page|pages|proposition|prop)\.?$/i;
const MONEY_WORD = /^(dollars?|bucks|pounds?|euros?|cents?)$/i;
const PEOPLE_NOUN = /^(people|americans|voters|workers|jobs|homes|families|households|men|women|children|citizens|customers|investors|students|troops|soldiers|delegates|votes|counties|states|seats|banks|companies|employees|homeowners|reporters|donors|supporters|members|senators|republicans|democrats|minutes|hours|days|weeks|months|years|miles|acres|points|pages|words|stations)$/i;

// What a joined transcript looks like after the aligner is done with it: "$1 .2 trillion", "158 -year -old".
export const tidy = (s: string) => s
  .replace(/(\d)\s+([.,])(?=\d)/g, '$1$2')
  .replace(/(\w)\s+-(?=\w)/g, '$1-')
  .replace(/(\w)-\s+(?=\w)/g, '$1-')
  .replace(/\s+([.,;:?!])/g, '$1')
  .replace(/\s{2,}/g, ' ')
  .trim();

type Tok = {t: string; s: number; e: number};
const tokens = (text: string): Tok[] => [...text.matchAll(/[$£€]?[\p{L}\p{N}][\p{L}\p{N}.,'’%-]*%?|[%$£€]/gu)].map((m) => ({t: m[0].replace(/[.,;:?!]+$/, ''), s: m.index!, e: m.index! + m[0].replace(/[.,;:?!]+$/, '').length}));

// spoken number from tokens[i...]; returns the value and the index after the last number word, or null
export function spokenNumber(toks: Tok[], i: number): {value: number; next: number; mag: boolean} | null {
  let total = 0, cur = 0, j = i, any = false, mag = false, pending = false;
  while (j < toks.length) {
    const parts = toks[j].t.toLowerCase().split('-');
    const snap: {total: number; cur: number; any: boolean; mag: boolean} = {total, cur, any, mag};
    let ok = true;
    for (const p of parts) {
      if (Object.hasOwn(ONES, p)) { cur += ONES[p]; any = true; }
      else if (Object.hasOwn(TENS, p)) { cur += TENS[p]; any = true; }
      else if (p === 'hundred' && any) { cur = (cur || 1) * 100; }
      else if ((p === 'thousand' || p === 'million' || p === 'billion' || p === 'trillion') && (any || (j > i && false))) { total += (cur || 1) * MAG[p]; cur = 0; mag = true; }
      else { ok = false; break; }
    }
    if (!ok) {
      ({total, cur, any, mag} = snap);
      if (toks[j].t.toLowerCase() === 'and' && any && j + 1 < toks.length && /^(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)/i.test(toks[j + 1].t) && !pending) { pending = true; j++; continue; }
      break;
    }
    pending = false;
    j++;
  }
  if (pending) j--;
  if (!any) return null;
  return {value: total + cur, next: j, mag};
}

export function parseQuantities(input: string): Quantity[] {
  const text = tidy(input);
  const toks = tokens(text);
  type Raw = {value: number; start: number; end: number; digits: boolean; mag: boolean; cur: boolean; pct: boolean; moneyWord: boolean; noun?: string; yearLike: boolean; prev: string; weak?: boolean};
  const raws: Raw[] = [];
  for (let i = 0; i < toks.length; i++) {
    const tk = toks[i], low = tk.t.toLowerCase();
    const prev = i ? toks[i - 1].t : '';
    let value: number | null = null, next = i + 1, digits = false, mag = false, cur = false, yearLike = false;
    const m = /^([$£€])?(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(%)?$/.exec(tk.t);
    if (m) {
      digits = true; cur = !!m[1];
      value = Number(m[2].replace(/,/g, '') + (m[3] ?? ''));
      yearLike = !m[1] && !m[3] && /^\d{4}$/.test(m[2]) && value >= 1000 && value <= 2100;
      if (m[4]) raws.push({value, start: tk.s, end: tk.e, digits, mag: false, cur: false, pct: true, moneyWord: false, yearLike: false, prev});
      else {
        const nx = toks[next]?.t.toLowerCase();
        let end = tk.e;
        if (nx && Object.hasOwn(MAG, nx) && !/^(m|k|bn)$/.test(nx) || (nx && /^(m|bn|k)$/.test(nx) && cur)) { value *= MAG[nx]; mag = true; end = toks[next].e; next++; yearLike = false; }
        const n2 = toks[next]?.t.toLowerCase();
        let pct = false, moneyWord = false, noun: string | undefined;
        if (n2 === 'percent' || n2 === '%' || (n2 === 'per' && toks[next + 1]?.t.toLowerCase() === 'cent')) { pct = true; end = toks[next].e; next += n2 === 'per' ? 2 : 1; if (n2 === 'per') end = toks[next - 1].e; yearLike = false; }
        else if (n2 && MONEY_WORD.test(n2)) { moneyWord = true; end = toks[next].e; next++; yearLike = false; }
        else if (n2 && PEOPLE_NOUN.test(n2)) { noun = n2.toLowerCase(); yearLike = false; }
        raws.push({value, start: tk.s, end, digits, mag, cur, pct, moneyWord, noun, yearLike, prev});
        i = next - 1;
        continue;
      }
      continue;
    }
    // spoken form
    if (low === 'a' && toks[i + 1] && /^(million|billion|trillion|thousand|hundred)$/i.test(toks[i + 1].t)) {
      const s = spokenNumber([{...toks[i], t: 'one'}, ...toks.slice(i + 1)], 0);
      if (s) { value = s.value; next = i + s.next; mag = s.mag; }
    } else {
      const s = spokenNumber(toks, i);
      if (s) { value = s.value; next = s.next; mag = s.mag; }
    }
    if (value === null) continue;
    let end = toks[next - 1].e, pct = false, moneyWord = false, noun: string | undefined;
    const n2 = toks[next]?.t.toLowerCase();
    if (n2 === 'percent' || n2 === '%') { pct = true; end = toks[next].e; next++; }
    else if (n2 === 'per' && toks[next + 1]?.t.toLowerCase() === 'cent') { pct = true; end = toks[next + 1].e; next += 2; }
    else if (n2 && MONEY_WORD.test(n2)) { moneyWord = true; end = toks[next].e; next++; }
    else if (n2 && PEOPLE_NOUN.test(n2)) noun = n2.toLowerCase();
    const weak = !pct && !moneyWord && !mag && value < 100;  // a small spoken number is a figure only inside a range
    raws.push({value, start: tk.s, end, digits: false, mag, cur: false, pct, moneyWord, noun, yearLike: false, prev, weak});
    i = next - 1;
  }
  // drop dates and law numbers
  const keep = raws.filter((r, k) => {
    const before = raws[k - 1];
    const pi = toks.findIndex((t) => t.e === (before ? before.end : -1));
    void pi;
    const idx = toks.findIndex((t) => t.s === r.start);
    const prevTok = idx > 0 ? toks[idx - 1].t : '', nextTok = toks.find((t) => t.s >= r.end)?.t ?? '';
    if (r.digits && (text[r.start - 1] === ':' || /^:\d/.test(text.slice(r.end)))) return false;      // 1:45 is a time
    if (MONTHS.test(prevTok) && !r.cur && !r.pct && !r.moneyWord && !r.mag) return false;     // "January 3"
    if (LAW_WORD.test(prevTok) && !r.cur && !r.pct) return false;                             // "Public Law 111.5"
    if (r.digits && !r.cur && !r.pct && !r.moneyWord && !r.mag && /^\d{1,2}(st|nd|rd|th)$/.test(nextTok)) return false;
    if (r.digits && r.yearLike && !r.cur && !r.pct && !r.moneyWord && !r.mag && !r.noun) return false; // a year is not a quantity
    return true;
  });
  const out: Quantity[] = [];
  const kindOf = (r: Raw): 'money' | 'percent' | 'count' => r.pct ? 'percent' : r.cur || r.moneyWord ? 'money' : 'count';
  for (let k = 0; k < keep.length; k++) {
    const a = keep[k], b = keep[k + 1];
    const gap = b ? text.slice(a.end, b.start).trim().toLowerCase() : '';
    const joined = b && /^(to|or|and|-|–|through|and then)$/.test(gap) && b.start - a.end < 12;
    const between = a.prev.toLowerCase() === 'between';
    if (b && joined && (gap !== 'and' || between)) {
      // a unit written once covers both ends
      const unit = kindOf(b) !== 'count' ? kindOf(b) : kindOf(a) !== 'count' ? kindOf(a) : 'count';
      let av = a.value;
      if (!a.mag && b.mag && a.value < b.value / 100 && unit !== 'percent') av = a.value * (b.value >= 1e6 ? (b.value >= 1e9 && b.value / 1e9 === Math.floor(b.value / 1e9) ? 1e9 : 1e6) : 1);
      out.push({raw: text.slice(a.start, b.end), kind: 'range', value: av, lo: av, hi: b.value, unit, noun: b.noun ?? a.noun, start: a.start, end: b.end});
      k++;
      continue;
    }
    if (a.weak) continue;
    out.push({raw: text.slice(a.start, a.end), kind: kindOf(a), value: a.value, noun: a.noun, start: a.start, end: a.end});
  }
  // years, kept apart: callers can ask for them but they are never a quantity
  return out;
}

export const years = (input: string) => [...tidy(input).matchAll(/(?<![\w$.,])(1[0-9]{3}|20[0-9]{2})(?![\w.,]*\d)(?!\s*(?:dollars|percent|%|million|billion|trillion))/g)].map((m) => Number(m[1]));
