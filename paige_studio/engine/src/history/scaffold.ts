import type {BeatSheet, Word} from './beats';
import type {StandinLibrary} from './standins';
import {ROOMS} from './roomRecipes';
import {EXTERIORS} from './exteriorRecipes';
import {sentences, ScriptText, clean, norm, round2, wholeClause, wordCount, clauses, type Sentence} from './scaffold/text';
import {findPeople, mentions, type Person} from './scaffold/people';
import {OWN_LOOKS} from './scaffold/dress';
import {isSet, isRoomKind, isPack} from './scaffold/lexicon';
import {parseQuantities} from './scaffold/numbers';
import {
  buildCompare, buildCrowd, buildDoc, buildMap, buildMedia, buildNumber, buildPerson, buildProp, buildQuote, buildScene, buildTime, castFor, chooseSets, newState, orgIn, setCandidates,
  type Ctx, type PictureRequest, type References, type Row, type State, type Unit,
} from './scaffold/plan';

export type {References} from './scaffold/plan';
export type Dressed = {shot: number; name: string; office?: string; look: string};
export type CastNeed = {name: string; office?: string; female: boolean; count: number; shots: number[]};
export {chooseShot} from './scaffold/legacy';
export function menuNames(menu: string) {
  return new Set([...menu.matchAll(/^- \x60([^'{}\x60]+)\x60/gm)].map((m) => m[1]));
}

// ---------- units ----------
const HARD = 4.8, MIN_SPLIT = 1.9, MIN_UNIT = 2.2, MAX_MERGED = 6.2, MAX_SHOT = 6.4, MAX_STUDIO = 5.8;
const CONJ = /^(and|but|which|who|while|as|so|because|when|then|after|before|until|where|yet|though|although|since|with|if)$/i;
function splitSentence(s: Sentence): Word[][] {
  const w = s.words, dur = s.end - s.start;
  if (dur <= HARD || w.length < 9) return [w];
  const mid = (w[0].start + w.at(-1)!.end) / 2;
  const room = (i: number) => i >= 3 && i <= w.length - 5 && w[i].start - w[0].start >= MIN_SPLIT && w.at(-1)!.end - w[i + 1 > w.length - 1 ? i : i].end >= MIN_SPLIT;
  // a cut falls after a comma or semicolon (best if a conjunction follows), never after a figure that belongs to a date, or on a conjunction itself
  const cands: {i: number; score: number}[] = [];
  for (let i = 3; i < w.length - 4; i++) {
    const left = w[i].start - w[0].start, right = w.at(-1)!.end - w[i + 1].start;
    if (left < MIN_SPLIT || right < MIN_SPLIT) continue;
    const punct = /[,;:—]$/.test(w[i].word), conj = CONJ.test(w[i + 1].word);
    if (!punct && !conj) continue;
    if (punct && (/\d$|\d,$/.test(w[i].word) || /^(january|february|march|april|may|june|july|august|september|october|november|december)$/i.test(w[i].word.replace(/[^\w]/g, '')))) continue;
    if (/^(the|a|an|of|in|on|to|for|and|or|at|by)$/i.test(w[i].word.replace(/[^\w]/g, ''))) continue;
    cands.push({i: punct ? i : i, score: Math.abs(w[i].end - mid) - (punct && conj ? 1.2 : punct ? 0.4 : 0)});
  }
  const best = cands.sort((a, b) => a.score - b.score)[0];
  void room;
  if (!best) return [w];
  const a = w.slice(0, best.i + 1), b = w.slice(best.i + 1);
  return [...splitSentence({...s, words: a, end: a.at(-1)!.end}), ...splitSentence({...s, words: b, start: b[0].start})];
}
// The best place to cut a long unit in two: a sentence end first, then a comma or semicolon before a conjunction, then either.
// Never inside a date or on a small word. Returns the index of the last word of the first half, or -1.
function cutPoint(w: Word[], minSide: number): number {
  const mid = (w[0].start + w.at(-1)!.end) / 2;
  const ends = new Set<number>(); let seen = 0;
  for (const sn of sentences(w)) { seen += sn.words.length; ends.add(seen - 1); }   // the aligner drops full stops, so sentence ends are re-found
  let best = -1, bestScore = Infinity;
  for (let i = 1; i < w.length - 1; i++) {
    const left = w[i].end - w[0].start, right = w.at(-1)!.end - w[i + 1].start;
    if (left < minSide || right < minSide) continue;
    const end = ends.has(i), punct = /[,;:—]$/.test(w[i].word), conj = CONJ.test(w[i + 1].word);
    if (!end && !punct && !conj) continue;
    if (punct && (/\d,$/.test(w[i].word) || /^(january|february|march|april|may|june|july|august|september|october|november|december)$/i.test(w[i].word.replace(/[^\w]/g, '')))) continue;
    if (/^(the|a|an|of|in|on|to|for|and|or|at|by)$/i.test(w[i].word.replace(/[^\w]/g, ''))) continue;
    const score = Math.abs(w[i].end - mid) - (end ? 2.5 : punct && conj ? 1.2 : punct ? 0.4 : 0);
    if (score < bestScore) { bestScore = score; best = i; }
  }
  return best;
}
const textOf = (ws: Word[]) => sentences(ws).map((s) => s.text).join(' ');
function toUnit(ws: Word[]): Unit { return {words: ws, text: textOf(ws), start: ws[0].start, end: ws.at(-1)!.end}; }

// the first spoken words of each chapter / section of the script, to mark where a transition may sit
function chapterKeys(script: string): string[] {
  const lines = script.split(/\r?\n/);
  const keys: string[] = [];
  lines.forEach((l, i) => {
    if (!/^#{1,3}\s/.test(l)) return;
    const next = lines.slice(i + 1).find((x) => x.trim() && !/^#/.test(x) && !/^---/.test(x));
    if (next) keys.push(clean(next.replace(/\[S\d+\]/g, '').split(/\s+/).slice(0, 5).join(' ')));
  });
  return keys;
}

// ---------- story scenes ----------
type Scene = {id: number; set: string; pos: Map<string, number>; cast: Map<string, {look: string; variant?: unknown}>; fills: string[]; tagged: Set<string>};
const SLOT_X = [640, 1280, 960];
// One cast per scene: a named person keeps the same look and the same spot for the whole scene, stays on stage when a line
// does not name them, and takes the place of generic extras. Extras, when needed, are the same ones every shot.
function fixCast(r: Row, sc: Scene) {
  const actors = (r.actors as Record<string, unknown>[] | undefined) ?? [];
  const dress = (r._dress as {name: string; look: string}[] | undefined) ?? [];
  const out = actors.slice(0, dress.length).map((a, j) => ({a, key: 'n:' + dress[j].name}));
  const extras = actors.slice(dress.length);
  for (const p of out) if (!sc.cast.has(p.key)) sc.cast.set(p.key, {look: String(p.a.look), variant: p.a.variant});
  const here = new Set(out.map((p) => p.key));
  for (const [key, c] of [...sc.cast.entries()].reverse()) if (out.length < 2 && !here.has(key)) out.push({a: {look: c.look, ...(c.variant ? {variant: c.variant} : {})}, key});
  if (!sc.cast.size) extras.forEach((a, j) => { const look = sc.fills[j] ?? String(a.look); sc.fills[j] ??= look; out.push({a: {...a, look}, key: 'f:' + j}); });
  else if (out.length < 2 && (extras.length || sc.fills.length)) { const look = sc.fills[0] ?? String(extras[0].look); sc.fills[0] ??= look; out.push({a: {...(extras[0] ?? {}), look}, key: 'f:0'}); }
  const taken = new Set<number>();
  for (const p of out.slice(0, 3)) {
    let slot = sc.pos.get(p.key);
    if (slot === undefined || taken.has(slot)) { slot = [0, 1, 2].find((q) => !taken.has(q) && ![...sc.pos.values()].includes(q)) ?? [0, 1, 2].find((q) => !taken.has(q)) ?? 2; if (!sc.pos.has(p.key)) sc.pos.set(p.key, slot); }
    taken.add(slot);
    const x = SLOT_X[slot];
    if (p.a.x === -200) { for (const act of (p.a.actions as {do: string; x?: number}[] | undefined) ?? []) if (act.do === 'walk_to') act.x = x; }
    else p.a.x = x;
    p.a.scale = 1.35;
    if (x > 960) p.a.facing = -1; else delete p.a.facing;
  }
  r.actors = out.slice(0, 3).map((p) => p.a);
  // a name tag once per scene, not on every shot
  const tags = ((r.tags as {kind: string; name?: string}[] | undefined) ?? []).filter((t) => { if (t.kind !== 'lower_third' || !t.name) return true; if (sc.tagged.has(t.name)) return false; sc.tagged.add(t.name); return true; });
  if (tags.length) r.tags = tags; else delete r.tags;
}

// ---------- the pass over the narration ----------
export function scaffold(script: string, words: Word[], allowed: Set<string>, refs: References = {}) {
  if (!words.length) throw new Error('Aligned words are empty');
  const st = newState();
  const ctx: Ctx = {allowed, refs, script: new ScriptText(script), people: findPeople(script), state: st};
  const keys = chapterKeys(script);
  // 1. sentences -> units (split long ones at clauses, join very short ones)
  const raw = sentences(words).flatMap(splitSentence).map(toUnit);
  raw.forEach((u) => { const c = clean(u.text); if (keys.some((k) => k && c.startsWith(k))) u.chapterStart = true; });
  const units: Unit[] = [];
  for (const u of raw) {
    const prev = units.at(-1);
    if (prev && !u.chapterStart && prev.end - prev.start < MIN_UNIT && u.end - prev.start <= MAX_MERGED) {
      const merged = toUnit([...prev.words, ...u.words]); merged.chapterStart = prev.chapterStart; units[units.length - 1] = merged;
    } else units.push(u);
  }
  // 2. plan each unit; null means nothing in the words earns its own shot
  type Planned = {unit: Unit; row: Row | null};
  const planned: Planned[] = [];
  // Scene-first choosing. A story scene is one place with one cast: it starts where the words name a place and lasts until
  // the words name another place or the chapter ends. Inside it every shot keeps the same set, the same light, the same
  // people in the same spots. Figures, quotations, documents and maps are cut-ins: they do not end the scene.
  let cur: Scene | undefined, sceneSeq = 0, replaying = false;
  const timeline: {t: number; sc: Scene | undefined}[] = [];
  const sceneAt = (t: number) => { let sc: Scene | undefined; for (const e of timeline) { if (e.t <= t + 0.01) sc = e.sc; else break; } return sc; };
  const sceneRow = (u: Unit, sc: Scene, soft: boolean, why?: string): Row | null => {
    const r = buildScene(u, sc.set, ctx, why, {sets: [sc.set], strong: true, word: 'the scene'});
    if (!r) return null;
    fixCast(r, sc); r.__scene = sc.id; r.__carried = true; if (soft) r._soft = true;
    return r;
  };
  const plan = (u: Unit, i: number): Row | null => {
    st.index = i;
    if (!replaying && u.chapterStart) cur = undefined;
    let sc = replaying ? sceneAt(u.start) : cur;
    const done = (r: Row | null) => { if (!replaying) timeline.push({t: u.start, sc: cur}); return r; };
    const choice = chooseSets(u.text, ctx);
    const cands = choice.sets;
    const names = mentions(u.text, ctx.people);
    const act =/\b(walked|signed|handed|gave|passed|met|shook|argued|voted|arrived|entered|left|announced|said|told|declared|won|lost|called|asked|refused|rejected|demanded|warned|agreed|struck|attacked|criticized|rallied|counted|sat|spoke)\b/i.test(u.text);
    const quote = /[“"][^”"]{6,}[”"]/.test(u.text);
    const hasNumber = parseQuantities(u.text).length > 0;
    // a place named in the words opens a new scene (only on the first pass; later passes read the scene back by time)
    const strongSet = choice.strong && cands.length ? cands[0] : undefined;
    if (!replaying && strongSet && (!cur || (cur.set !== strongSet && !cands.includes(cur.set)))) { cur = {id: sceneSeq++, set: strongSet, pos: new Map(), cast: new Map(), fills: [], tagged: new Set()}; sc = cur; }
    // cut-ins, in order: the spoken quotation, the figure, the place on the map, the screen or paper, the crowd, the document, the comparison
    if (quote && sc && names.length && st.quotes < 0.05 * (i + 1) + 1) {
      const q = /[“"]([^”"]{8,120})[”"]/.exec(u.text);
      if (q && ctx.script.has(q[1]) && wordCount(q[1]) <= 14) { const r = sceneRow(u, sc, false, 'Check quotation, speaker and staging.'); if (r) { st.quotes++; return done(r); } }
    }
    if (quote && st.quotes < 0.04 * (i + 1) + 1) { const r = buildQuote(u, ctx); if (r) { st.quotes++; return done(r); } }
    if (hasNumber) { const r = buildNumber(u, ctx); if (r) return done(r); }
    if (i - st.lastMap >= 2 && allowed.has('map') && allowed.has('pins')) { const r = buildMap(u, ctx); if (r && (!names.length || r.election || r.flows)) { st.lastMap = i; return done(r); } }
    if (!names.length) { const r = buildMedia(u, ctx, i); if (r && i - (st.counts.get('media') ?? -99) > 6) { st.counts.set('media', i); return done(r); } }
    const crowdSet = cands.find((c) => ['rally_stadium', 'protest_square', 'village_square', 'polling_place'].includes(c));
    if (crowdSet && isSet(crowdSet)) { const r = buildCrowd(u, ctx, crowdSet); if (r) return done(r); }
    if (i - (st.counts.get('doc') ?? -99) > 3) { const r = buildDoc(u, ctx, i); if (r) { st.counts.set('doc', i); return done(r); } }
    const cmp = buildCompare(u, ctx); if (cmp) return done(cmp);
    // the scene itself: stay in it; a line with no person and no action is "soft" and joins the shot before it
    if (sc) { const r = sceneRow(u, sc, !names.length && !act); if (r) return done(r); }
    if (!replaying && cands.length && (names.length || act)) {
      cur = {id: sceneSeq++, set: cands[0], pos: new Map(), cast: new Map(), fills: [], tagged: new Set()};
      const r = sceneRow(u, cur, false); if (r) { if (!choice.strong && !names.length) r._review = `Set chosen from the topic word "${choice.word ?? ''}"; check it shows what the voice says.`; return done(r); }
    }
    if (i - (st.counts.get('prop') ?? -99) > 2) { const r = buildProp(u, ctx, i); if (r) { st.counts.set('prop', i); return done(r); } }
    if (!names.length) { const r = buildTime(u, ctx); if (r) return done(r); }
    // a named person and no setting anywhere near: the person on a clean backdrop with a name tag, not a room guessed for them
    if (names.length) { const r = buildPerson(u, ctx, i, true); if (r) return done(r); }
    return done(null);
  };
  units.forEach((u, i) => planned.push({unit: u, row: plan(u, i)}));
  replaying = true;
  const fallbackScene = (unit: Unit, i: number): Row | null => {
    const ch = chooseSets(unit.text, ctx);
    const set = ch.sets[0] ?? ['village_square', 'main_street_small_town', 'suburb_street', 'skyline_day'][i % 4];
    const r = buildScene(unit, set, ctx, 'Nothing in these words names a person, place, number or object; stand-ins in a plain place.', ch);
    if (r && !mentions(unit.text, ctx.people).length) r._review = `Nothing in these words names a person, place, number or object to show${ch.sets[0] ? `; set taken from "${ch.word}"` : '; neutral stand-ins in a neutral place'}. Replace or cut.`;
    return r;
  };
  // 3. a unit with no exhibit joins its neighbour rather than become an empty shot
  const shots: Planned[] = [];
  let carry: Unit | undefined;
  const stat = {fallback: 0, split: 0, carried: 0};
  for (let i = 0; i < planned.length; i++) {
    let {unit, row} = planned[i];
    if (carry) { const c0 = carry; unit = toUnit([...c0.words, ...unit.words]); unit.chapterStart = c0.chapterStart; carry = undefined; row = row ?? plan(unit, i); if (!row && unit.end - unit.start > MAX_SHOT) { const fb0 = fallbackScene(unit, i); if (fb0) { shots.push({unit, row: fb0}); stat.fallback++; continue; } } }
    if (row) { shots.push({unit, row}); continue; }
    const prev = shots.at(-1), nextOk = i + 1 < planned.length && !planned[i + 1].unit.chapterStart && planned[i + 1].unit.end - unit.start <= MAX_SHOT;
    const t = unit.text.trim();
    const lead = /[,;:]$/.test(t) || /^(on|in|by|after|before|during|at|then|yet)[^.]*(19|20)\d\d,?$/i.test(t);
    if (lead && nextOk) { carry = unit; continue; }
    if (prev && !unit.chapterStart && prev.row!.template !== 'explain' && unit.end - prev.unit.start <= (prev.row!.template === 'studio' ? MAX_STUDIO : MAX_SHOT)) { const ch = prev.unit.chapterStart; prev.unit = toUnit([...prev.unit.words, ...unit.words]); prev.unit.chapterStart = ch; continue; }
    if (nextOk) { carry = unit; continue; }
    // last resort: a quiet civic exterior with the nearest stand-ins, flagged
    const fb = fallbackScene(unit, i);
    if (fb) { shots.push({unit, row: fb}); stat.fallback++; }
  }
  if (carry) { const prev = shots.at(-1); if (prev) prev.unit = toUnit([...prev.unit.words, ...carry.words]); }
  // 3b. a shot over the cap is cut at a sentence or clause boundary, but only when both halves have a picture reason of their own
  for (let k = 0; k < shots.length; k++) {
    const sh = shots[k], w = sh.unit.words;
    if (sh.unit.end - sh.unit.start <= 8.2 || w.length < 8) continue;
    const cut = cutPoint(w, 1.7);
    if (cut < 0) continue;
    const a = toUnit(w.slice(0, cut + 1)), b = toUnit(w.slice(cut + 1));
    a.chapterStart = sh.unit.chapterStart;
    const ra = plan(a, k), rb = plan(b, k + 1);
    if (ra && rb) { shots.splice(k, 1, {unit: a, row: ra}, {unit: b, row: rb}); stat.split++; k--; }
  }
  // 3b2. no shot over 12 s: cut at a clause boundary, else at the word nearest the middle, and give each half its own plan
  for (let k = 0; k < shots.length; k++) {
    const sh = shots[k], w = sh.unit.words;
    if (sh.unit.end - sh.unit.start <= 11.5 || w.length < 8) continue;
    let cut = cutPoint(w, 1.7);
    if (cut < 2 || cut > w.length - 3) { const mid = (sh.unit.start + sh.unit.end) / 2; cut = w.findIndex((x) => x.start >= mid) - 1; }
    if (cut < 2 || cut > w.length - 3) continue;
    const a = toUnit(w.slice(0, cut + 1)), b = toUnit(w.slice(cut + 1));
    a.chapterStart = sh.unit.chapterStart;
    const ra = plan(a, k) ?? fallbackScene(a, k), rb = plan(b, k + 1) ?? fallbackScene(b, k + 1);
    if (ra && rb) { shots.splice(k, 1, {unit: a, row: ra}, {unit: b, row: rb}); stat.split++; k--; }
  }
  // 3b3. similar shots next to each other become one: a soft line of the same scene joins the shot before it
  for (let k = 1; k < shots.length; k++) {
    const a = shots[k - 1], b = shots[k];
    if (!a.row || !b.row || a.row.template !== 'scene' || b.row.template !== 'scene' || !b.row._soft || b.unit.chapterStart) continue;
    if (a.row.__scene === undefined || a.row.__scene !== b.row.__scene || b.unit.end - a.unit.start > 7.5) continue;
    const ch = a.unit.chapterStart; a.unit = toUnit([...a.unit.words, ...b.unit.words]); a.unit.chapterStart = ch;
    shots.splice(k, 1); k--;
  }
  // 3c. scene continuity (as Ziro does): a scene whose own words give no place (nothing showable, or only a loose topic word)
  // stays in the set of the nearest scene within 2 shots in the same chapter, instead of grabbing a set from a topic word.
  // Only the place is carried; the framing, actions and in-shot changes still come from this shot's own words.
  const own = (k: number): string | undefined => { const r = shots[k]?.row; return r && r.template === 'scene' && !r._review && !r.__carried ? (r.set as {kind?: string} | undefined)?.kind : undefined; };
  const sameChapter = (a: number, b: number): boolean => { for (let q = Math.min(a, b) + 1; q <= Math.max(a, b); q++) if (shots[q].unit.chapterStart) return false; return true; };
  const carriedFrom: Record<number, number> = {};
  for (let k = 0; k < shots.length; k++) {
    const r = shots[k].row; if (!r) continue;
    if (r.template !== 'scene' || !r._review || (r.actors as {name?: string}[] | undefined)?.some((a) => a.name)) continue;
    const src = [k - 1, k - 2, k + 1, k + 2, k - 3, k + 3].find((j) => j >= 0 && j < shots.length && (own(j) || (carriedFrom[j] !== undefined && j < k && k - carriedFrom[j] <= 3)) && sameChapter(j, k));
    if (src === undefined) continue;
    const kind = (shots[src].row!.set as {kind: string}).kind;
    if (!isSet(kind)) continue;
    const nr = buildScene(shots[k].unit, kind, ctx, `Same scene as shot ${(carriedFrom[src] ?? src) + 1}: set carried over, framing and action follow these words.`, {sets: [kind], strong: true, word: 'the surrounding shots'});
    if (!nr) continue;
    nr.__carried = true; nr._carried = true;
    shots[k].row = nr; carriedFrom[k] = carriedFrom[src] ?? src; stat.carried++;
  }
  // 4. pictures asked for, one per subject; a request that repeats an earlier one is dropped
  const requests: string[] = [];
  // 5. finish every row: set variety, in-shot changes, camera, transitions
  const finished = finish(shots as {unit: Unit; row: Row}[], ctx, requests);
  // wrong-set measure: a scene whose set has no support in its own words or in the words of the 2 shots either side
  const cand = shots.map((x) => (x.row?.template === 'scene' ? setCandidates(x.unit.text, ctx) : []));
  const wrongSets: number[] = [];
  finished.rows.forEach((r, k) => {
    const kind = r.template === 'scene' ? (r.set as {kind?: string} | undefined)?.kind : undefined;
    if (!kind) return;
    const near = [k - 2, k - 1, k, k + 1, k + 2].filter((j) => j >= 0 && j < shots.length).flatMap((j) => setCandidates(shots[j].unit.text, ctx));
    if (!near.includes(kind)) wrongSets.push(k + 1);
  });
  void cand;
  const sceneCount = finished.rows.filter((r) => r.template === 'scene').length;
  const sheet: BeatSheet = {words: 'words.json', shots: finished.rows as unknown as BeatSheet['shots']};
  return {sheet, sources: finished.sources, requests, standins: st.standins as StandinLibrary, stats: {...finished.stats, ...stat, wrongSets, sceneCount}, dressed: finished.dressed, castNeeded: castNeeded(ctx.people, finished.rows.map((r) => String(r.note ?? '')))};
}

// Named real people who appear in shots and have no look of their own, most shots first. The owner draws them in this order.
export function castNeeded(people: Person[], lines: string[]): CastNeed[] {
  const out: CastNeed[] = [];
  for (const p of people) {
    if (OWN_LOOKS[p.last.toLowerCase()]) continue;
    const shots = lines.flatMap((t, i) => mentions(t, [p]).length ? [i + 1] : []);
    if (shots.length) out.push({name: p.full, office: p.office, female: p.female, count: shots.length, shots});
  }
  return out.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

// ---------- finishing ----------
const POSES = ['present', 'point', 'think', 'shrug', 'hand_to_chin', 'lean_in', 'up', 'idle'];
const NUDGES = ['nod', 'look_at', 'shrug', 'point_at', 'cross_arms', 'hands_on_hips', 'lean_in', 'raise_hand', 'shake_head'];
const LIGHTS = ['day', 'evening', 'golden', 'overcast', 'dawn', 'night', 'lamplit'] as const;
const TIMES = ['day', 'golden', 'dusk', 'dawn', 'night'] as const;
const WEATHER = ['clear', 'overcast', 'fog'] as const;
const CAP = 0.18;   // no set above 18% of scenes (was 14%: it forced swaps that broke scene continuity)

function finish(shots: {unit: Unit; row: Row}[], ctx: Ctx, requests: string[]) {
  const st = ctx.state;
  const swap = (i: number, alt: string) => { const old = (shots[i].row.set as {kind: string}).kind; shots[i].row.set = {kind: alt}; reCast(shots[i], alt, ctx); shots[i].row.__swapped = `Set changed from ${old} to ${alt} for variety; check it still fits what the voice says.`; };
  const sceneIdx = shots.map((s, i) => (s.row.template === 'scene' && (s.row.set as {kind?: string} | undefined)?.kind ? i : -1)).filter((i) => i >= 0);
  // a set used too often gives way, scene by scene, to the next set its words allow
  const share = () => { const m = new Map<string, number[]>(); for (const i of sceneIdx) { const k = (shots[i].row.set as {kind: string}).kind; m.set(k, [...(m.get(k) ?? []), i]); } return m; };
  for (let pass = 0; pass < (sceneIdx.length >= 20 ? 12 : 0); pass++) {
    let changed = false;
    for (const [kind, list] of share()) {
      const limit = Math.max(2, Math.floor(CAP * sceneIdx.length));
      if (list.length <= limit) continue;
      const movable = list.filter((i) => !shots[i].row.__carried).filter((i) => setCandidates(shots[i].unit.text, ctx).filter((c) => c !== kind).length > 0).filter((_, n) => n % 2 === 1 || list.length > limit * 1.6);
      for (const i of movable.slice(0, list.length - limit)) {
        const counts = share();
        const alt = setCandidates(shots[i].unit.text, ctx).filter((c) => c !== kind).sort((a, b) => (counts.get(a)?.length ?? 0) - (counts.get(b)?.length ?? 0))[0];
        if (alt && (counts.get(alt)?.length ?? 0) < limit) { swap(i, alt); changed = true; }
      }
    }
    if (!changed) break;
  }
  // final stragglers: scenes whose words allow no alternative take a neutral civic set, so none exceeds the cap
  for (const [kind, list] of sceneIdx.length >= 20 ? share() : []) {
    const limit = Math.max(2, Math.floor(CAP * sceneIdx.length));
    if (list.length <= limit) continue;
    for (const i of list.filter((x) => !shots[x].row.__carried).slice(limit)) { const counts = share(); const alt = ['village_square', 'main_street_small_town', 'suburb_street', 'skyline_day', 'diner', 'capitol_dome', 'financial_district', 'polling_place'].filter((c) => c !== kind).sort((a, b) => (counts.get(a)?.length ?? 0) - (counts.get(b)?.length ?? 0))[0]; swap(i, alt); }
  }
  // the same set twice in a row only when the words give no other room; otherwise the second one moves
  for (let k = 1; k < sceneIdx.length; k++) {
    const i = sceneIdx[k], j = sceneIdx[k - 1];
    if (i !== j + 1 || shots[i].row.__carried) continue;
    const kind = (shots[i].row.set as {kind: string}).kind;
    if ((shots[j].row.set as {kind: string}).kind !== kind) continue;
    // staying in one place for two lines is the Ziro way; only a third in a row is moved
    const j2 = sceneIdx[k - 2];
    if (k < 2 || j2 !== j - 1 || (shots[j2].row.set as {kind: string}).kind !== kind) continue;
    const counts = share();
    const alt = setCandidates(shots[i].unit.text, ctx).filter((c) => c !== kind && c !== (shots[i + 1]?.row.set as {kind?: string} | undefined)?.kind).sort((a, b) => (counts.get(a)?.length ?? 0) - (counts.get(b)?.length ?? 0))[0];
    if (alt) swap(i, alt); else shots[i].row.__swapped = `Same set (${kind}) as the shot before and the words name no other room; change it or the picture.`;
  }
  // look of each set: lights and weather rotate so the same frame is never repeated more than a few times
  const seen = new Map<string, number>(), lookN = new Map<string, number>();
  for (const i of sceneIdx) {
    const set = shots[i].row.set as Record<string, unknown>;
    const k = String(set.kind), sid = shots[i].row.__scene as number | undefined;
    const key = sid !== undefined ? `${k}#${sid}` : `${k}@${i}`;
    let n = lookN.get(key); if (n === undefined) { n = seen.get(k) ?? 0; seen.set(k, n + 1); lookN.set(key, n); }   // one light for a whole scene
    if (isRoomKind(k)) { set.light = LIGHTS[n % LIGHTS.length]; if (n) set.state = {doorOpen: n % 2 === 1}; }
    else { set.time = TIMES[n % TIMES.length]; set.weather = WEATHER[Math.floor(n / TIMES.length) % WEATHER.length]; }
  }
  const dressed: Dressed[] = [];
  const out: Row[] = [], sources: {sentence: string; start: number; end: number; scriptMatch: boolean}[] = [];
  const stats = {pushes: 0, whips: 0, requests: 0};
  let studioRun = 0, pushCount = 0, eligible = 0;
  shots.forEach(({unit, row}, i) => {
    const start = i ? Math.max(shots[i - 1].unit.end, unit.start - 0.12) : 0;
    const end = i + 1 < shots.length ? Math.max(unit.end, shots[i + 1].unit.start - 0.12) : unit.end + 0.6;
    const dur = round2(end - start);
    const lead = round2(unit.start - start);
    void lead;
    // from: the first clean spoken words of the shot, as the compiler expects
    const anchor = unit.words.slice(0, 10), stop = anchor.findIndex((w) => !clean(w.word));
    // a clock time ("1:45") is not matched by the compiler's word finder: anchor before it, or just after it when it is the opening
    const colon = anchor.findIndex((w) => /\d:\d/.test(w.word));
    const pick = colon >= 0 ? (colon >= 2 ? anchor.slice(0, colon) : anchor.slice(colon + 1)) : anchor;
    const stop2 = pick.findIndex((w) => !clean(w.word));
    const from = i ? (stop2 < 0 ? pick : pick.slice(0, stop2)).map((w) => w.word).join(' ') : '';
    void stop;
    const r = {from, ...row, note: unit.text} as Row;
    const meta = {act: r._act as string | undefined, qraw: r._qraw as string | undefined, doc: r._doc as string | undefined, names: r._names};
    const reviews: string[] = [r._review as string, r._noun && !r.pictureRequest ? '' : ''].filter(Boolean);
    if (dur > 12) reviews.push(`Shot runs ${dur.toFixed(1)} s; no clause boundary gave the second half a picture of its own. Split by hand or add a change.`);
    if (r.__swapped) reviews.push(r.__swapped as string);
    if (reviews.length) { r.needsReview = true; r.reviewReason = reviews.join(' '); }
    for (const d of (r._dress as {name: string; office?: string; look: string}[] | undefined) ?? []) dressed.push({shot: i + 1, ...d});
    delete r._dress; delete r._act; delete r._qraw; delete r._doc; delete r._names; delete r._review; delete r._noun; delete r.__swapped; delete r.__carried; delete r._carried; delete r.__scene; delete r._soft;
    // pictures asked for
    const pr = r.pictureRequest as PictureRequest | undefined;
    if (pr) { requests.push(`- Shot ${i + 1}: ${pr.ask}${pr.file ? ' — ' + pr.file : ' — source and licence needed'}`); stats.requests++; }
    else if (r.template === 'scene' || r.template === 'studio') {
      const nm = (meta.names as string[] | undefined)?.find((n) => n && !st.requested.has(norm(n)));
      if (nm) { st.requested.add(norm(nm)); r.pictureRequest = {subject: nm, treatment: 'polaroid', ask: `polaroid picture of ${nm}${wholeClause(unit.text, Math.max(0, unit.text.indexOf(nm.split(' ').at(-1)!)), 10) ? ', named where the script says: “' + wholeClause(unit.text, Math.max(0, unit.text.indexOf(nm.split(' ').at(-1)!)), 10) + '”' : ''}`}; requests.push(`- Shot ${i + 1}: ${(r.pictureRequest as PictureRequest).ask} — source and licence needed`); stats.requests++; }
      else if (r.template === 'studio') {
        const org = orgIn(unit.text);
        if (org && !st.requested.has(norm(org))) { st.requested.add(norm(org)); r.pictureRequest = {subject: org, treatment: 'framed', ask: `framed picture of ${org}${wholeClause(unit.text, unit.text.indexOf(org), 10) ? ', named where the script says: “' + wholeClause(unit.text, unit.text.indexOf(org), 10) + '”' : ''}`}; requests.push(`- Shot ${i + 1}: ${(r.pictureRequest as PictureRequest).ask} — source and licence needed`); stats.requests++; }
      }
    }
    for (const key of ['exhibits', 'pills', 'stamps', 'labels', 'tags', 'pins', 'markers']) for (const e of (r[key] as {at?: number}[] | undefined) ?? []) if (typeof e.at === 'number' && e.at > dur - 0.4) e.at = round2(Math.max(0.3, dur - 0.9));
    if (r.template === 'studio' && r.dress === 'desk' && studioRun % 3 === 2 && !(r.holds)) r.dress = 'clean';
    if (r.template === 'studio' && r.dress === 'clean' && studioRun % 3 === 1 && (r.exhibits as {kind: string}[])?.every((e) => e.kind === 'prop')) r.dress = 'chalk';
    events(r, unit, dur, i, meta.qraw, (x) => ctx.script.has(x));
    // camera: slow push only on maps and wide scenes
    const wide = r.template === 'map' || (r.template === 'scene' && (r.crowd || (r.set && EXTERIORS && Object.hasOwn(EXTERIORS, String((r.set as {kind: string}).kind)))));
    if (dur >= 2.6) { if (wide) { eligible++; if (pushCount < Math.max(1, Math.round(eligible * 0.22))) { r.camera = {move: 'push'}; pushCount++; stats.pushes++; } } }
    // a transition only where a chapter begins: the shot before it leaves with a whip
    if (shots[i + 1]?.unit.chapterStart && i + 1 < shots.length) { r.out = 'whip'; r.outDir = 'left'; stats.whips++; }
    studioRun = r.template === 'studio' ? studioRun + 1 : 0;
    out.push(r);
    sources.push({sentence: unit.text, start: unit.start, end: unit.end, scriptMatch: ctx.script.has(unit.text)});
    if (!ctx.script.has(unit.text)) r.why += ' Reconcile alignment with script.';
  });
  return {rows: out, sources, stats, dressed};
}

function reCast(s: {unit: Unit; row: Row}, set: string, ctx: Ctx) {
  // the stand-ins were chosen for the first set; keep named people, replace role fill with the new set's cast
  const keep = (s.row.actors as {look: string}[] | undefined) ?? [];
  const named = keep.filter((a) => !a.look.startsWith('pack:') || (a as {name?: string}).name);
  if (keep.length && named.length === keep.length) return;
  const fill = castFor(s.unit, set, ctx, Math.max(2, keep.length));
  const xs = [[860], [640, 1280], [460, 960, 1460]][Math.min(3, fill.length) - 1] ?? [860];
  const acts = fill.slice(0, 3).map((a, i) => ({look: a.look, x: xs[i], ...(i >= fill.length / 2 && fill.length > 1 ? {facing: -1} : {})}));
  const old = keep as unknown as Record<string, unknown>[];
  // carry over the first actor's actions and talking so the verb still happens
  acts.forEach((a, i) => { if (old[i]?.actions) (a as Record<string, unknown>).actions = old[i].actions; if (old[i]?.talk) (a as Record<string, unknown>).talk = old[i].talk; if (old[i]?.variant) (a as Record<string, unknown>).variant = old[i].variant; });
  s.row.actors = acts;
  if (s.row.holds && acts.length < 2) delete s.row.holds;
}

// In-shot changes: something new at least every 2.7 s, from the words themselves.
function events(r: Row, u: Unit, dur: number, i: number, qraw: string | undefined, scriptHas: (s: string) => boolean) {
  const mark = (t: number) => round2(Math.min(Math.max(0.25, t), dur - 0.35));
  const times: number[] = [0, dur];
  const push = (t: number) => { if (typeof t === 'number' && isFinite(t)) times.push(t); };
  const exhibits = (r.exhibits as {at?: number}[] | undefined) ?? [];
  exhibits.forEach((e) => push(e.at ?? 0));
  ((r.pills as {at: number}[] | undefined) ?? []).forEach((p) => push(p.at));
  ((r.stamps as {at: number}[] | undefined) ?? []).forEach((p) => push(p.at));
  if (r.template !== 'scene') ((r.tags as {at: number}[] | undefined) ?? []).forEach((p) => push(p.at));
  ((r.pins as {at: number}[] | undefined) ?? []).forEach((p) => push(p.at));
  ((r.labels as {at: number}[] | undefined) ?? []).forEach((p) => push(p.at));
  ((r.markers as {at: number}[] | undefined) ?? []).forEach((p) => push(p.at));
  ((r.flows as {at: number}[] | undefined) ?? []).forEach((p) => push(p.at));
  ((r.actors as {actions?: {at: number}[]}[] | undefined) ?? []).forEach((a) => (a.actions ?? []).forEach((x) => push(x.at)));
  ((r.holds as {give?: {at: number}[]}[] | undefined) ?? []).forEach((h) => (h.give ?? []).forEach((x) => push(x.at)));
  ((r.says as {at: number}[] | undefined) ?? []).forEach((p) => push(p.at));
  ((r.chips as {at: number}[] | undefined) ?? []).forEach((p) => push(p.at));
  ((r.marks as {at: number}[] | undefined) ?? []).forEach((p) => push(p.at));
  const elec = r.election as {at: number} | undefined; if (elec) push(elec.at);
  const need = (): number | undefined => {
    const ts = [...new Set(times)].sort((a, b) => a - b);
    for (let k = 1; k < ts.length; k++) if (ts[k] - ts[k - 1] > 2.7) return round2(ts[k - 1] + Math.min(2.4, (ts[k] - ts[k - 1]) / 2 + (ts[k] - ts[k - 1] > 5.4 ? 0 : 0)));
    return undefined;
  };
  // words worth a change: the figure, the names, the verbs
  for (let guard = 0; guard < 12; guard++) {
    const t0 = need(); if (t0 === undefined) break;
    const t = mark(t0);
    push(t);
    if (r.template === 'studio') {
      const poses = ((r.poses as {at: number; pose: string}[] | undefined) ?? []);
      poses.push({at: t, pose: POSES[(i + poses.length) % POSES.length]}); r.poses = poses;
    } else if (r.template === 'scene') {
      const actors = (r.actors as Record<string, unknown>[] | undefined) ?? [];
      if (!actors.length) { const labels = (r.labels as unknown[] | undefined) ?? []; r.labels = labels; continue; }
      const k = guard % actors.length, a = actors[k];
      const list = (a.actions as {at: number; do: string}[] | undefined) ?? [];
      // never schedule on top of an action the same actor is still doing
      const free = Math.max(0, ...list.map((x) => x.at + 1.3));
      const other = actors.length > 1 ? actors[(k + 1) % actors.length] : a;
      const target = free > t ? other : a;
      const tl = (target.actions as {at: number; do: string}[] | undefined) ?? [];
      if (Math.max(0, ...tl.map((x) => x.at + 1.3)) > t) { times.pop(); push(t + 0.4); tl.push({at: round2(t + 0.4), do: NUDGES[(i + guard) % NUDGES.length]}); }
      else tl.push({at: t, do: NUDGES[(i + guard) % NUDGES.length]});
      target.actions = tl;
    } else if (r.template === 'map') {
      const pins = (r.pins as {label?: string; place: [number, number]}[] | undefined) ?? [];
      const tags = (r.tags as unknown[] | undefined) ?? [];
      const p = pins[guard % Math.max(1, pins.length)];
      if (p?.label) { tags.push({kind: 'location', at: t, until: round2(Math.min(dur, t + 2.2)), text: p.label}); r.tags = tags; }
      else { times.pop(); }
    } else if (r.template === 'explain') {
      const labels = (r.labels as {text: string}[] | undefined) ?? [];
      const pool = [qraw, ...clauses(u.text).map((c) => c.text.replace(/[.,;:—]+$/, '')).filter((c) => /^[A-Z0-9$“"]/.test(c))].filter((x): x is string => !!x && wordCount(x) <= 9 && (x === qraw || scriptHas(x)) && !labels.some((l) => l.text === x) && x !== (r.chart as {title?: string} | undefined)?.title);
      if (pool.length) { labels.push({at: t, x: 1480, y: 150 + 90 * labels.length, text: pool[0], size: 40} as never); r.labels = labels; }
      else { const marks = (r.marks as unknown[] | undefined) ?? []; marks.push({at: t, kind: 'underline', x: 900, y: 880, w: 520}); r.marks = marks; }
    } else if (r.template === 'card') {
      const marks = (r.marks as unknown[] | undefined) ?? [];
      marks.push({at: t, kind: 'underline', x: 560, y: 760, w: 800}); r.marks = marks;
    }
  }
  if (r.template === 'studio' && !(r.poses as unknown[] | undefined)?.length) r.poses = [{at: 0, pose: 'present'}];
  if (r.template === 'studio' && Array.isArray(r.poses)) (r.poses as {at: number}[]).sort((a, b) => a.at - b.at);
}
