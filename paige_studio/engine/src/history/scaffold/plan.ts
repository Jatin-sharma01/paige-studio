// One unit of narration in, one beat-sheet row out (or null when nothing in the words earns a shot of its own).
// Every picture on screen is chosen from words the script speaks; every piece of lettering is a verbatim run of the script.
import type {Word} from '../beats';
import type {StandinLibrary} from '../standins';
import {CAST} from '../Cast';
import {parseQuantities, type Quantity} from './numbers';
import {ACT_RULES, ROLE_SET, CITIES, DOC_WORDS, FIGURATIVE, VERB_MATCH, MEDIA_RULES, PROP_WORDS, ROLE_RULES, SET_CAST, SET_RULES, STATES, isAction, isPack, isProp, isSet, isRoomKind} from './lexicon';
import {mentions, tagName, type Person} from './people';
import {dressFor} from './dress';
import {ScriptText, clauses, figurePhrase, norm, round2, shorten, timeOf, wholeClause, wordCount} from './text';
import type {LonLat} from '../types';

export type References = {
  settings?: {phrase: string; kind: string}[];
  pins?: {label: string; place: LonLat; terrain?: string}[];
  pictures?: {subject: string; file: string; source: string}[];
  terrains?: Record<string, {file: string; bounds: [number, number, number, number]}>;
};
export type Unit = {words: Word[]; text: string; start: number; end: number; chapterStart?: boolean};
export type Row = {template: string; why: string; verify: true; [k: string]: unknown};
export type PictureRequest = {subject: string; treatment: string; ask: string; file?: string; source?: string};
export type State = {
  requested: Set<string>; usedFiles: Set<string>; introduced: Set<string>; standins: StandinLibrary; lastMap: number; index: number;
  quotes: number; cards: number; lastProp: string; docs: number; counts: Map<string, number>; looks: Map<string, number>;
};
export type Ctx = {allowed: Set<string>; refs: References; script: ScriptText; people: Person[]; state: State};
export const newState = (): State => ({requested: new Set(), usedFiles: new Set(), introduced: new Set(), standins: {}, lastMap: -99, index: 0, quotes: 0, cards: 0, lastProp: '', docs: 0, counts: new Map(), looks: new Map()});

const has = (ctx: Ctx, ...keys: string[]) => keys.every((k) => ctx.allowed.has(k));
const lc = (s: string) => s.toLowerCase();
const rel = (u: Unit, w: Word) => round2(Math.max(0, w.start - (u.start - 0.12)));
const at = (u: Unit, phrase: string | undefined, fallback = 0.4) => {
  const t = phrase ? timeOf(u.words, phrase) : undefined;
  return t === undefined ? fallback : round2(Math.max(0.2, t + 0.12));
};
const early = (t: number) => round2(Math.min(t, 0.9));
const row = (template: string, why: string, fields: Record<string, unknown>): Row => ({template, why, verify: true, ...fields});
const lookOf = (s: State, k: string) => s.looks.set(k, (s.looks.get(k) ?? 0) + 1);

// ---------- people -> stand-ins ----------
const OFFICE_LOOK: [RegExp, string][] = [[/vice president/i, 'pack:vice_president'], [/president/i, 'pack:head_of_state_modern'], [/senator|sen\./i, 'pack:senator'], [/governor|gov\./i, 'pack:governor'],
  [/secretary/i, 'pack:cabinet_minister'], [/speaker|rep\.|representative|congressman|leader/i, 'pack:congressman'], [/congresswoman/i, 'pack:congresswoman'], [/justice/i, 'pack:supreme_court_justice'],
  [/judge/i, 'pack:judge'], [/mayor/i, 'pack:mayor'], [/general/i, 'pack:general_modern'], [/first lady/i, 'pack:first_lady_or_spouse']];
export type Actor = {look: string; name?: string; office?: string; female?: boolean; standin?: boolean; fill?: boolean; x?: number; facing?: 1 | -1; actions?: unknown[]; talk?: unknown; variant?: string; person?: Person};

function roleLooks(text: string, max = 3): string[] {
  const t = ' ' + lc(text) + ' ';
  const out: string[] = [];
  for (const r of ROLE_RULES) if (r.re.test(t) && isPack(r.look.slice(5)) && !out.includes(r.look)) out.push(r.look);
  return out.slice(0, max);
}
// A named real person is dressed by dress.ts only: own look, or the plain-clothes dress of the title the script gives them,
// or the neutral suit. Nothing is guessed from the words near the name.
function actorFor(p: Person, _sentence: string, _set: string | undefined, _ctx: Ctx): Actor {
  const d = dressFor(p.full, p.office, p.female);
  return {look: d.look, name: p.full, office: p.office, female: p.female && !!d.variant, person: p};
}
export function castFor(u: Unit, set: string | undefined, ctx: Ctx, max = 3): Actor[] {
  const ms = mentions(u.text, ctx.people);
  const actors: Actor[] = ms.slice(0, max).map((m) => actorFor(m.person, u.text, set, ctx));
  const roles = roleLooks(u.text.replace(new RegExp(ms.map((m) => m.spoken).join('|') || '$^', 'g'), ' '), max);
  for (const r of roles) if (actors.length < max && !actors.some((a) => a.look === r)) actors.push({look: r});
  const fill = SET_CAST[set ?? ''] ?? [];
  for (const f of fill) if (actors.length < 2 && isPack(f.slice(5)) && !actors.some((a) => a.look === f)) actors.push({look: f, fill: true});
  if (actors.length === 1) { const other = fill.find((f) => f !== actors[0].look && isPack(f.slice(5))); actors.push({look: other ?? actors[0].look, fill: true}); }
  return actors;
}

// ---------- sets ----------
export type SetChoice = {sets: string[]; strong: boolean; word?: string};
// A set comes from a PLACE word the voice says (strong), from a topic word (weak, only for unnamed groups), or from the
// title of a named person (their role's room). A named real person is never staged by a topic word.
const FOREIGN_HOUSE = /\b(parliament\w*|commons|lords|britain|british|london|westminster|ottawa|canad\w+|australia\w*|bundestag|diet)\b/;
export function chooseSets(text: string, ctx: Ctx): SetChoice {
  const t = norm(text).trim();
  const named = mentions(text, ctx.people).length > 0;
  const fromRef = ctx.refs.settings?.find((s) => isSet(s.kind) && norm(text).includes(norm(s.phrase)))?.kind;
  const out: string[] = [];
  let word: string | undefined, strong = false;
  for (const r of SET_RULES) {
    if (named && r.weak) continue;
    const m = r.re.exec(t);
    if (!m || named && VERB_MATCH.test(m[0].trim())) continue;
    // a parliament set stands for Westminster-style houses; it is not a variant of the US Congress
    for (const s of r.sets) if (isSet(s) && !out.includes(s) && (!s.startsWith('parliament') || FOREIGN_HOUSE.test(t))) out.push(s);
    if (!out.length) continue;
    word ??= m[0]; strong = strong || !r.weak;
    if (out.length >= 5) break;
  }
  if (fromRef && !out.includes(fromRef)) { out.unshift(fromRef); strong = true; word ??= fromRef; }
  if (!out.length) {
    const people = mentions(text, ctx.people);
    const looks = [...people.map((m) => m.person.office ? OFFICE_LOOK.find(([re]) => re.test(m.person.office!))?.[1] : undefined), ...(named ? [] : roleLooks(text))].filter((x): x is string => !!x);
    for (const l of looks) for (const sname of ROLE_SET[l] ?? []) if (isSet(sname) && !out.includes(sname)) out.push(sname);
    if (out.length) word = 'the title in the script';
  }
  return {sets: out, strong, word};
}
export const setCandidates = (text: string, ctx: Ctx): string[] => chooseSets(text, ctx).sets;

// ---------- scenes ----------
const X: Record<number, number[]> = {1: [860], 2: [640, 1280], 3: [460, 960, 1460]};
const GIVE_PROPS: [RegExp, string][] = [[/cash|money|billion|million|dollars?|check|payment/, 'envelope_cash'], [/key/, 'golden_key'], [/bill|law|act|treaty|plan|memo|letter|papers?|document/, 'red_folder']];
export function buildScene(u: Unit, set: string, ctx: Ctx, why?: string, choice?: SetChoice): Row | null {
  const actors = castFor(u, set, ctx);
  if (!actors.length) return null;
  const t = lc(u.text);
  const rule = ACT_RULES.map((r) => ({r, m: r.re.exec(t)})).filter((x) => x.m).sort((a, b) => a.m!.index - b.m!.index)[0];
  const n = Math.min(3, actors.length);
  const xs = X[n];
  const verbT = rule ? at(u, rule.m![0].split(' ')[0], 0.5) : 0.5;
  const a: Record<string, unknown>[] = actors.slice(0, n).map((x, i) => ({
    look: x.look, x: xs[i], scale: n === 1 ? 1.5 : n === 2 ? 1.35 : 1.2, ...(i < n / 2 - 0.1 ? {} : n > 1 ? {facing: -1} : {}), ...(x.female && x.look.startsWith('pack:') ? {variant: 'female'} : {}),
  }));
  const fields: Record<string, unknown> = {set: {kind: set}, actors: a};
  const tags: unknown[] = [];
  const named = actors.slice(0, n).filter((x) => x.name && !x.standin);
  named.slice(0, 2).forEach((x) => { const tt = at(u, x.person!.last, 0.3); tags.push({kind: 'lower_third', at: tt, until: round2(tt + 2.6), name: tagName({full: x.name!}), ...(x.office && /^[A-Z]/.test(x.office) ? {office: x.office} : {})}); });
  let action = rule?.r.kind ?? 'speak';
  if (action === 'pair' && n < 2) action = 'speak';
  if (action === 'hand' && n < 2) action = 'speak';
  const acts = (i: number, ...list: Record<string, unknown>[]) => { (a[i].actions = (a[i].actions as unknown[]) ?? []); (a[i].actions as unknown[]).push(...list); };
  let used = 'speaks';
  if (action === 'pair' && isAction(rule!.r.a!)) { acts(0, {at: verbT, do: rule!.r.a, with: 1}); used = rule!.r.a!; }
  else if (action === 'hand') {
    const prop = GIVE_PROPS.find(([re]) => re.test(t))?.[1] ?? 'red_folder';
    if (isProp(prop)) { fields.holds = [{prop, actor: 0, at: 0, give: [{at: verbT, to: 1}]}]; used = 'hands over ' + prop; }
  } else if (action === 'enter') { a[0].x = -200; acts(0, {at: verbT, do: 'walk_to', x: xs[0]}); used = 'walks in'; }
  else if (action === 'exit') { acts(0, {at: verbT, do: 'walk_out'}); used = 'walks out'; }
  else if (action === 'solo' && rule?.r.a && isAction(rule.r.a)) {
    const who = rule.r.a === 'sit' ? 0 : 0;
    acts(who, {at: verbT, do: rule.r.a === 'sit' ? 'lean_in' : rule.r.a}); used = rule.r.a;
  } else {
    // speaking: first actor talks over the sentence, second reacts
    const end = round2(Math.min((u.end - u.start), 3.2));
    a[0].talk = [[0.3, end]];
    const quote = /[“"]([^”"]{8,120})[”"]/.exec(u.text);
    if (quote && ctx.script.has(quote[1]) && wordCount(quote[1]) <= 14) fields.says = [{at: at(u, quote[1].split(' ').slice(0, 2).join(' '), 0.5), actor: 0, text: quote[1]}];
    used = 'speaks';
  }
  if (tags.length) fields.tags = tags;
  const loc = placeIn(u.text, ctx);
  if (loc && !(fields.tags as unknown[] | undefined)?.length) fields.tags = [{kind: 'location', at: at(u, loc, 0.4), until: round2(at(u, loc, 0.4) + 2.6), text: loc}];
  // crowd: "two hundred and forty thousand people packed ..." gets a crowd whose size is capped, with the spoken figure as its label
  const review = !choice ? undefined : !choice.strong && actors.every((x) => x.fill || !x.name) && !actors.some((x) => x.name) ? `Set chosen from the topic word "${choice.word ?? ''}" and the people are generic fill; check it shows what the voice says.` : undefined;
  return row('scene', why ?? 'Check named setting, who stands in, and staging.', {...fields, _act: used, _names: named.map((x) => x.name), _dress: actors.slice(0, n).filter((x) => x.name).map((x) => ({name: x.name, office: x.office, look: x.look})), ...(review ? {_review: review} : {})});
}
function placeIn(text: string, ctx: Ctx): string | undefined {
  const t = norm(text);
  for (const p of ctx.refs.pins ?? []) { const base = p.label.split(',')[0]; if (t.includes(norm(base))) return base; }
  for (const k of Object.keys(STATES)) if (t.includes(norm(k))) return text.match(new RegExp(k, 'i'))?.[0];
  for (const k of Object.keys(CITIES)) if (!/^(the white house|washington)$/.test(k) && t.includes(norm(k))) return text.match(new RegExp(k, 'i'))?.[0];
  return undefined;
}

// ---------- maps ----------
const MOVE = /\b(walked|traveled|travelled|migrated|moved|drove|flew|marched|headed|rode|crossed|spread|sailed|fled|toured|campaigned|swept|raced|rushed)\b/i;
const WON = /\b(won|carried|flipped|swept|lost|took|captured|narrowly)\b/i;
export function buildMap(u: Unit, ctx: Ctx): Row | null {
  if (!has(ctx, 'map', 'pins')) return null;
  const text = u.text, n = norm(text);
  type P = {label: string; place: LonLat; i: number; state?: string; terrain?: string};
  const found: P[] = [];
  const add = (label: string, place: LonLat, extra: Partial<P> = {}) => {
    const spoken = text.match(new RegExp(label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+'), 'i'));
    if (!spoken || found.some((f) => lc(f.label) === lc(spoken[0]) || (Math.abs(f.place[0] - place[0]) < 0.2 && Math.abs(f.place[1] - place[1]) < 0.2))) return;
    found.push({label: spoken[0], place, i: spoken.index!, ...extra});
  };
  for (const p of ctx.refs.pins ?? []) { const base = p.label.split(',')[0]; if (n.includes(norm(base))) add(base, p.place, {terrain: p.terrain}); }
  for (const [k, v] of Object.entries(STATES)) if (n.includes(norm(k)) && !/^(washington)$/.test(k)) add(k, v.at, {state: v.code});
  for (const [k, v] of Object.entries(CITIES)) if (n.includes(norm(k)) && !(k === 'washington' && /\bwashington (establishment|consultants?|insiders?)\b/i.test(text))) add(k, v);
  found.sort((a, b) => a.i - b.i);
  const places = found.slice(0, 5);
  if (!places.length) return null;
  const terrainName = Object.keys(ctx.refs.terrains ?? {})[0];
  const terrain = terrainName ? ctx.refs.terrains![terrainName] : undefined;
  const inside = (p: LonLat) => !terrain || (p[0] >= terrain.bounds[0] && p[0] <= terrain.bounds[2] && p[1] >= terrain.bounds[1] && p[1] <= terrain.bounds[3]);
  const pl = places.filter((p) => inside(p.place));
  if (!pl.length || !terrainName) return null;
  const lons = pl.map((p) => p.place[0]), lats = pl.map((p) => p.place[1]);
  const center: LonLat = [round2((Math.min(...lons) + Math.max(...lons)) / 2), round2((Math.min(...lats) + Math.max(...lats)) / 2)];
  const span = Math.max(Math.max(...lons) - Math.min(...lons), (Math.max(...lats) - Math.min(...lats)) * 1.6, 0);
  const width = pl.length === 1 ? 24 : Math.min(64, Math.max(26, round2(span * 1.9 + 14)));
  const fields: Record<string, unknown> = {terrain: terrainName, view: pl.length === 1 ? {from: {center, width: 44}, to: {center, width}} : {from: {center, width: Math.min(64, width + 10)}, to: {center, width}}};
  fields.pins = pl.map((p, i) => ({at: i ? at(u, p.label.split(/\s+/)[0], 0.3 + i * 0.5) : early(at(u, p.label.split(/\s+/)[0], 0.4)), place: p.place, label: p.label, side: i % 2 ? 'right' : 'left'}));
  const why: string[] = [];
  // two or more places named with a travel verb: a flow between them in the order spoken
  if (pl.length >= 2 && MOVE.test(text) && has(ctx, 'flows')) {
    const kind = /\b(flew|flight|plane)\b/i.test(text) ? 'people' : /\b(drove|rode|bus|tour)\b/i.test(text) ? 'people' : 'people';
    fields.flows = [{at: round2(Math.max(0.6, (fields.pins as {at: number}[])[1].at)), dur: 1.6, points: pl.map((p) => p.place), kind, icon: /\b(flew|plane|flight)\b/i.test(text) ? 'plane' : undefined}];
    why.push('flow in spoken order');
  }
  // states and "won/lost" => election colours on the named states only
  const withStates = pl.filter((p) => p.state);
  if (withStates.length && has(ctx, 'election') !== false) {
    const colour = WON.test(text) ? '#e0a84a' : '#c9a86a';
    fields.election = {at: early(at(u, withStates[0].label.split(/\s+/)[0], 0.4)), values: Object.fromEntries(withStates.map((p) => [p.state, colour])), base: '#d8d2c4', stagger: 0.35};
    why.push('named states shaded');
  } else if (pl.length === 1) {
    const kind = /\b(bank|banks|lender)\b/i.test(text) ? 'bank' : /\b(factory|plant|auto)\b/i.test(text) ? 'factory' : /\b(vote|ballot|voters|polls|election)\b/i.test(text) ? 'ballot' : /\b(capitol|white house|congress|senate|washington)\b/i.test(text) ? 'capital' : /\b(battle|attack|war)\b/i.test(text) ? 'battle' : undefined;
    if (kind) { fields.markers = [{at: at(u, pl[0].label.split(/\s+/)[0], 0.6) + 0.3, place: pl[0].place, kind, label: pl[0].label, pulse: true}]; why.push('marker ' + kind); }
  }
  // a quantity spoken here is lettered on the map as the spoken words
  const q = parseQuantities(text)[0];
  if (q) { const phrase = figurePhrase(text, q.start, q.end); if (ctx.script.has(phrase) && wordCount(phrase) <= 8) { fields.labels = [{at: at(u, q.raw.split(' ')[0], 1), place: [pl[0].place[0], round2(pl[0].place[1] - 3.2)] as LonLat, text: phrase, size: 38}]; why.push('figure lettered'); } }
  if (!fields.flows && !fields.election && !fields.markers && !fields.labels && pl.length === 1) {
    const phrase = wholeClause(text, places[0].i, 9);
    if (phrase && ctx.script.has(phrase) && wordCount(phrase) >= 3) fields.labels = [{at: round2(at(u, places[0].label.split(/\s+/)[0], 0.5) + 0.5), place: [pl[0].place[0], round2(pl[0].place[1] - 3.2)] as LonLat, text: phrase, size: 38}];
  }
  // someone is named in the line: a figure of them stands at the place
  if (!fields.flows && !fields.election && !fields.markers && has(ctx, 'chips')) {
    const who = castFor(u, undefined, ctx, 1).find((a) => a.look && (a.look.startsWith('pack:') || Object.hasOwn(CAST, a.look)) && (a.name || /\b(voters?|workers|people)\b/i.test(text)));
    if (who) { fields.chips = [{at: round2(at(u, pl[0].label.split(/\s+/)[0], 0.5) + 0.3), place: pl[0].place, look: who.look, ...(who.name ? {name: tagName({full: who.name})} : {})}]; why.push('stand-in at the place'); if (who.name) fields._dress = [{name: who.name, office: who.office, look: who.look}]; }
  }
  // nothing else to show: the place is lettered on the map as the spoken name
  if (!fields.flows && !fields.election && !fields.markers && !fields.labels && !fields.chips && pl.length === 1 && has(ctx, 'lettering')) {
    fields.lettering = [{at: round2(at(u, pl[0].label.split(/\s+/)[0], 0.5) + 0.4), text: pl[0].label, place: pl[0].place, style: pl[0].state ? 'region' : 'city', size: 54}]; why.push('place lettered');
  }
  return row('map', 'Verify the place and position from the project map; ' + (why.join(', ') || 'named places pinned on their words') + '.', fields);
}

// ---------- numbers ----------
const nounAfter = (text: string, q: Quantity) => /^\s+(?:in|of|for|on|from|at)?\s*([\p{L}’'-]+(?:\s+[\p{L}’'-]+)?)/u.exec(text.slice(q.end))?.[1]?.replace(/[,.;]$/, '');
const PEOPLE = /^(people|americans|voters|workers|citizens|customers|families|homeowners|supporters|delegates|students|donors|investors|households|men|women|children)$/;
export function buildNumber(u: Unit, ctx: Ctx): Row | null {
  const qs = parseQuantities(u.text);
  if (!qs.length) return null;
  const q = qs[0];
  const sentenceTitle = wholeClause(u.text, q.start, 14), title = sentenceTitle && ctx.script.has(sentenceTitle) ? sentenceTitle : figurePhrase(u.text, q.start, q.end);
  // a long line keeps Paige beside the chart so she can change pose while it stays up; a short one gets the full-frame chart
  const long = u.end - u.start > 3.2;
  const base = (chart: Record<string, unknown>, why: string) => long && has(ctx, 'studio', 'diagram')
    ? row('studio', why, {dress: 'board', exhibits: [{kind: 'diagram', title, chart, at: early(at(u, q.raw.split(' ')[0], 0.5))},
        ...(chart.type === 'cash_pile' && isProp('banknote_stack') ? [{kind: 'prop', prop: 'banknote_stack', slot: 'small', at: at(u, q.raw.split(' ')[0], 0.5) + 1.6}] : [])]})
    : row('explain', why, {kind: 'chart', heading: title, chart, _qraw: q.raw});
  if (q.kind === 'percent') {
    if (!has(ctx, 'chart', 'gauge') || q.value > 100) return null;
    return base({type: 'gauge', value: q.value, min: 0, max: 100, label: figurePhrase(u.text, q.start, q.end)}, 'Check quantity, unit and narrated referent.');
  }
  if (q.kind === 'range') {
    const [lo, hi] = [q.lo!, q.hi!];
    if (q.unit === 'percent') return has(ctx, 'chart', 'bar') ? base({type: 'bar', labels: [String(lo) + '%', String(hi) + '%'], series: [{values: [lo, hi]}], unit: '%', highlight: 1, start: 0.4}, 'Range read from the spoken figures; confirm both ends.') : null;
    if (q.unit === 'money') return has(ctx, 'chart', 'cash_pile') ? base({type: 'cash_pile', items: [{value: lo, label: '', show: q.raw.split(/\s+(?:to|or|and)\s+/)[0]}, {value: hi, label: '', show: q.raw.split(/\s+(?:to|or|and)\s+/)[1] ?? String(hi)}]}, 'Range read from the spoken figures; confirm both ends.') : null;
    if (/\b(vote|voted|passed|senate|house|margin|score|won|lost|defeat\w*)\b/i.test(u.text) && has(ctx, 'chart', 'margin')) return base({type: 'margin', sides: [{label: String(lo), value: lo}, {label: String(hi), value: hi}]}, 'Two tallies spoken together; check which side each belongs to.');
    return has(ctx, 'chart', 'bar') ? base({type: 'bar', labels: [String(lo), String(hi)], series: [{values: [lo, hi]}], highlight: 1, start: 0.4}, 'Range read from the spoken figures; confirm both ends.') : null;
  }
  if (q.kind === 'money') {
    if (!has(ctx, 'chart', 'cash_pile')) return null;
    const items = qs.filter((x) => x.kind === 'money').slice(0, 3).map((x) => ({value: x.value, label: nounAfter(u.text, x) ?? '', show: x.raw}));
    return base({type: 'cash_pile', items}, 'Check quantity, unit and narrated referent.');
  }
  // counts: people become a crowd (buildCrowd); a count of things is shown as that thing, repeated, with the spoken figure on the last
  const noun = (q.noun ?? nounAfter(u.text, q) ?? '').toLowerCase();
  if (PEOPLE.test(noun) && has(ctx, 'scene')) return null;
  const prop = COUNT_PROPS.find(([re]) => re.test(noun))?.[1];
  const phrase = figurePhrase(u.text, q.start, q.end);
  if (prop && isProp(prop) && has(ctx, 'studio', 'icons') && q.value > 0)
    return row('studio', 'Check quantity, unit and narrated referent.', {dress: 'desk', exhibits: [{kind: 'icons', items: [0, 1, 2, 3].map((k) => ({prop, ...(k === 3 ? {label: ctx.script.has(phrase) ? phrase : q.raw} : {})})), at: early(at(u, q.raw.split(' ')[0], 0.5))}]});
  const several = qs.filter((x) => x.kind === 'count').slice(0, 3);
  if (several.length >= 2 && has(ctx, 'chart', 'block_scale')) return base({type: 'block_scale', items: several.map((x) => ({value: x.value, label: x.noun ?? nounAfter(u.text, x) ?? '', show: x.raw}))}, 'Check quantity, unit and narrated referent.');
  return null;
}
const COUNT_PROPS: [RegExp, string][] = [[/^(votes|ballots|delegates|seats)$/, 'ballot_paper'], [/^(jobs|workers|employees|payrolls)$/, 'pay_slip'], [/^(homes|houses|homeowners|households)$/, 'house_for_sale_sign'], [/^(banks|companies|firms)$/, 'vault_door'], [/^(counties|states)$/, 'banner_pole'], [/^(points)$/, 'graph_arrow_down'], [/^(donors|supporters)$/, 'campaign_button'], [/^(pages|words)$/, 'law_book_stack'], [/^(stations)$/, 'microphone_stand']];
export function buildCrowd(u: Unit, ctx: Ctx, set: string): Row | null {
  const q = parseQuantities(u.text).find((x) => x.kind === 'count' && PEOPLE.test((x.noun ?? nounAfter(u.text, x) ?? '').toLowerCase()) && x.value >= 100);
  if (!q) return null;
  const count = Math.min(60, Math.max(24, Math.round(Math.log10(q.value) * 8)));
  const phrase = figurePhrase(u.text, q.start, q.end);
  const actors = castFor(u, set, ctx, 1);
  return row('scene', 'Crowd drawn smaller than the spoken figure; the figure is lettered. Check quantity and referent.', {
    set: {kind: set}, crowd: {look: 'pack:voter_old', count, x0: 120, x1: 1800, pose: 'idle'}, ...(actors.length ? {actors: [{look: actors[0].look, x: 960, scale: 1.1}]} : {}),
    labels: [{at: at(u, q.raw.split(' ')[0], 0.5), x: 960, y: 190, text: ctx.script.has(phrase) ? phrase : q.raw, size: 44}], _act: 'crowd of ' + q.raw,
  });
}

// ---------- documents, media, quotes, objects, people ----------
export function buildQuote(u: Unit, ctx: Ctx): Row | null {
  const m = /[“"]([^”"]{6,200})[”"]/.exec(u.text);
  if (!m || !ctx.script.has(m[1]) || !has(ctx, 'card', 'text', 'quote') || wordCount(m[1]) > 16) return null;
  const who = mentions(u.text, ctx.people)[0]?.person;
  if (!who || u.end - u.start > 5.4) return null;
  return row('card', 'Check quoted words and attribution.', {kind: 'text', card: {type: 'quote', text: m[1], author: who.full, ...(who.office ? {role: who.office} : {})}, tags: [{kind: 'lower_third', at: 2.3, until: 4.6, name: tagName(who), ...(who.office ? {office: who.office} : {})}]});
}
export function buildDoc(u: Unit, ctx: Ctx, idx: number): Row | null {
  const t = lc(u.text);
  const hit = DOC_WORDS.map(([re, doc]) => ({m: re.exec(t), doc})).filter((x) => x.m).sort((a, b) => a.m!.index - b.m!.index)[0];
  if (!hit || !has(ctx, 'studio', 'document')) return null;
  // "law", "plan", "act" alone are weak: need a capitalised name or a signing/passing verb
  if (/^(bill|act|law|plan|order|report|agreement|package|proposal)$/.test(hit.m![0]) && !/\b(signed|passed|drafted|wrote|introduced|text|pages|vetoed|vote|voted|law|act)\b/.test(t) && !/[A-Z][a-z]+ (Act|Bill|Plan|Law)\b/.test(u.text)) return null;
  const heading = /([A-Z][\p{L}’'-]+(?:\s+(?:and|of|the)?\s*[A-Z][\p{L}’'-]+){0,5}\s+(?:Act|Bill|Plan|Law|Order|Resolution|Amendment|Agreement|Report))/u.exec(u.text)?.[1];
  const line = wholeClause(u.text, hit.m!.index, 16);
  if (!line || !ctx.script.has(line)) return null;
  const ex: Record<string, unknown>[] = [{kind: 'document', look: idx % 3 ? 'paper' : 'scroll', heading: (heading ?? hit.m![0]).replace(/^./, (c) => c.toUpperCase()), lines: [line], at: early(at(u, hit.m![0].split(' ')[0], 0.4)), highlight: 0}];
  const obj = propHits(u.text).find((h) => h.p !== 'law_book_stack' || /law books?/.test(t));
  if (obj && has(ctx, 'prop')) ex.push({kind: 'prop', prop: obj.p, slot: 'small', at: round2(at(u, obj.m![0].split(' ')[0], 0.4) + 1.1)});
  return row('studio', 'Illustrative document. Verify original wording before use.', {dress: 'desk', exhibits: ex, _doc: hit.doc, ...(/\b(signed|passed|approved)\b/.test(t) && has(ctx, 'APPROVED') ? {stamps: [{text: 'APPROVED', at: at(u, (/\b(signed|passed|approved)\b/.exec(t) ?? [''])[0], 1.2), x: 1330, y: 360, tilt: -8}]} : {})});
}
export function buildMedia(u: Unit, ctx: Ctx, idx: number): Row | null {
  const t = lc(u.text);
  const hit = MEDIA_RULES.find((r) => r.re.test(t));
  if (!hit || !has(ctx, 'studio')) return null;
  const cl = clauses(u.text).filter((c) => /^[A-Z0-9“"]/.test(c.text)).sort((a, b) => a.text.length - b.text.length).find((c) => wordCount(c.text) >= 3 && wordCount(c.text) <= 11 && ctx.script.has(c.text.replace(/[.,;:—]+$/, '')));
  if (!cl) return null;
  const phrase = cl.text.replace(/[.,;:—]+$/, '');
  if (!ctx.script.has(phrase) || wordCount(phrase) > 14) return null;
  const when = early(at(u, phrase.split(' ')[0], 0.4));
  if (hit.type === 'tv_news') return row('studio', 'Check what was on screen; this is an illustrative TV set.', {dress: 'screen', exhibits: [{kind: 'tv', caption: phrase, label: 'LIVE', at: when}]});
  if (hit.type === 'front_page') return row('studio', 'Check the outlet and headline; this is an illustrative paper.', {dress: 'desk', exhibits: [{kind: 'newspaper', headline: phrase, at: when}]});
  if (hit.type === 'post' || hit.type === 'thread') return has(ctx, 'phone') || true ? row('studio', 'Check who posted this; the phone is illustrative.', {dress: 'desk', exhibits: [{kind: 'phone', lines: [phrase], time: '', at: when}]}) : null;
  if (hit.type === 'video_call') return row('studio', 'Check who was on the call.', {dress: 'screen', exhibits: [{kind: 'prop', prop: isProp('earpiece') ? 'earpiece' : 'microphone_stand', at: when}, {kind: 'word', text: shorten(phrase, 6) || phrase, slot: 'small', at: when + 0.8}]});
  return null;
}
export function propFor(text: string): string | undefined { return propHits(text)[0]?.p; }
// Every concrete object noun the voice says, in spoken order. Idioms ("badge of honor", "cash in") are refused.
function propHits(text: string) {
  const t = lc(text);
  return PROP_WORDS.map(([re, p]) => ({m: re.exec(t), p})).filter((x) => x.m && isProp(x.p) && !FIGURATIVE.test(t.slice(Math.max(0, x.m.index - 12), x.m.index + x.m[0].length + 16))).sort((a, b) => a.m!.index - b.m!.index);
}
export function buildProp(u: Unit, ctx: Ctx, idx: number): Row | null {
  if (!has(ctx, 'studio', 'prop')) return null;
  const hits = propHits(u.text);
  if (!hits.length) return null;
  const main = hits.find((h) => h.p !== ctx.state.lastProp);
  if (!main) return null;
  const second = hits.find((h) => h.p !== main.p);
  ctx.state.lastProp = main.p;
  const phrase = wholeClause(u.text, main.m!.index, 9);
  const ex: Record<string, unknown>[] = [{kind: 'prop', prop: main.p, at: early(at(u, main.m![0].split(' ')[0], 0.4)), enter: (['pop', 'slide', 'flip'] as const)[idx % 3]}];
  if (second) ex.push({kind: 'prop', prop: second.p, slot: 'small', at: at(u, second.m![0].split(' ')[0], 1.4), enter: 'pop'});
  const pills = ctx.script.has(phrase) && wordCount(phrase) >= 2 && wordCount(phrase) <= 9 ? [{text: phrase, at: round2(at(u, main.m![0].split(' ')[0], 0.4) + 0.4), x: 1480, y: 880}] : [];
  return row('studio', `Shown because the voice says "${main.m![0]}". Check the object fits the sentence.`, {dress: 'desk', exhibits: ex, ...(pills.length ? {pills} : {}), _noun: main.m![0]});
}
// A time phrase with nothing concrete to show ("eight years later", "meanwhile", "that night") gets a calendar or a clock
// and the phrase lettered, never an unrelated object.
const TIME_PHRASE = /\b((?:a|an|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|several|few|\d+) (?:years?|months?|weeks?|days?|decades?|hours?) (?:later|earlier|before|after)|meanwhile|that (?:night|evening|morning|afternoon|day|week|year)|the (?:next|following) (?:day|morning|week|month|year)|at the same time|soon after|by then|years later|months later)\b/i;
export function timePhrase(text: string): string | undefined { return TIME_PHRASE.exec(text)?.[1]; }
export function buildTime(u: Unit, ctx: Ctx): Row | null {
  const ph = timePhrase(u.text);
  if (!ph || !has(ctx, 'studio', 'prop')) return null;
  const spoken = u.text.match(new RegExp(ph.replace(/\s+/g, '\\s+'), 'i'))?.[0] ?? ph;
  const clock = /\b(meanwhile|night|evening|morning|afternoon|same time|hours?|soon|by then)\b/i.test(ph);
  const prop = clock ? 'clock' : 'calendar_page';
  if (!isProp(prop)) return null;
  const when = early(at(u, spoken.split(' ')[0], 0.4));
  const ex: Record<string, unknown>[] = [{kind: 'prop', prop, at: when, enter: 'pop'}];
  if (ctx.script.has(spoken) && has(ctx, 'studio', 'word')) ex.push({kind: 'word', text: spoken.replace(/^./, (c) => c.toUpperCase()), slot: 'small', at: round2(when + 0.5)});
  return row('studio', `Time beat for "${spoken}": ${prop === 'clock' ? 'clock' : 'calendar'}, nothing else in the words to show.`, {dress: 'clean', exhibits: ex, _noun: spoken, _review: `Time phrase only ("${spoken}"); check a better picture is not available.`});
}
const LOOKS = ['polaroid', 'framed', 'badge', 'pinned', 'museum', 'passport'] as const;
// A named person is introduced once: a cast stand-in at the desk with a name tag, and a picture request that says what to find.
export function buildPerson(u: Unit, ctx: Ctx, idx: number, again = false): Row | null {
  const ms = mentions(u.text, ctx.people);
  const fresh = ms.find((m) => !ctx.state.introduced.has(m.person.full)) ?? (again ? ms[0] : undefined);
  if (!fresh || !has(ctx, 'studio', 'guest')) return null;
  const p = fresh.person;
  const act = actorFor(p, u.text, undefined, ctx);
  const pic = ctx.refs.pictures?.find((x) => norm(x.subject).includes(norm(p.full)) && !ctx.state.usedFiles.has(x.source));
  const look = LOOKS[idx % LOOKS.length];
  const ex: Record<string, unknown>[] = [];
  const ph = wholeClause(u.text, fresh.at, 10);
  const when = early(at(u, fresh.spoken.split(' ')[0], 0.4));
  if (pic && has(ctx, 'picture')) { ex.push({kind: 'picture', look, file: pic.file, caption: p.full, at: when}); ctx.state.usedFiles.add(pic.source); ctx.state.requested.add(norm(p.full)); }
  else ex.push({kind: 'guest', look: act.look, name: tagName(p), pose: 'idle', at: when, ...(p.female && act.look.startsWith('pack:') ? {variant: 'female'} : {})});
  const req: PictureRequest | undefined = ctx.state.requested.has(norm(p.full)) || pic ? undefined : {subject: p.full, treatment: look, ask: `${look} picture of ${p.full}${p.office ? ', ' + p.office : ''}${ph && ctx.script.has(ph) ? ', named where the script says: “' + ph + '”' : ''}`};
  if (req) ctx.state.requested.add(norm(p.full));
  ctx.state.introduced.add(p.full);
  return row('studio', pic ? 'Verify this credited picture against the passage.' : 'Illustrative stand-in with name tag. Verify identity and staging; picture requested.', {dress: 'clean', exhibits: ex, _dress: [{name: p.full, office: p.office, look: act.look}], ...(req ? {pictureRequest: req} : pic ? {pictureRequest: {subject: p.full, treatment: look, ask: 'placed', file: pic.file, source: pic.source}} : {}), ...(act.standin ? {} : {tags: [{kind: 'lower_third', at: when, until: round2(when + 2.8), name: tagName(p), ...(p.office ? {office: p.office} : {})}]})});
}
// A named organisation or place the script speaks about once: ask for its picture, show a drawn stand-in meanwhile.
const ORG = /\b((?:[A-Z][\p{L}&’'.-]+\s+){1,3}(?:Brothers|Bank|Banks|Corporation|Company|Group|Fund|Mac|Mae|Reserve|Motors|Association|Committee|Institute|Church|Hotel|Building|Center|Centre|Park|Square|Stadium|Hall|Station|Street|Garden|Club|Society|Foundation|House|Bureau|Agency|Department|Office|Exchange|Conference|Convention|Corps))\b/u;
export function orgIn(text: string): string | undefined { return ORG.exec(text)?.[1]; }

export function buildCompare(u: Unit, ctx: Ctx): Row | null {
  if (!has(ctx, 'studio', 'compare')) return null;
  const sides = ['Democrats', 'Republicans', 'Senate', 'House', 'Conservatives', 'Liberals', 'Banks', 'Borrowers', 'Workers', 'Voters'].filter((w) => new RegExp(`\\b${w}\\b`).test(u.text));
  if (sides.length < 2 || !/\b(while|whereas|but|versus|against|and)\b/i.test(u.text)) return null;
  const cs = clauses(u.text).filter((c) => /^[A-Z]/.test(c.text) && ctx.script.has(c.text.replace(/[.,;:—]+$/, '')) && wordCount(c.text) >= 3 && wordCount(c.text) <= 18);
  if (cs.length < 2) return null;
  const pick = (w: string) => cs.find((c) => new RegExp(`\\b${w}\\b`).test(c.text));
  const [a, b] = [pick(sides[0]), pick(sides[1])];
  if (!a || !b || a === b) return null;
  return row('studio', 'Two sides spoken in one sentence; check each clause sits under the right name.', {dress: 'board', exhibits: [{kind: 'compare', panels: [{title: sides[0], lines: [a.text.replace(/[.,;:—]+$/, '')], colour: '#f2d6a2'}, {title: sides[1], lines: [b.text.replace(/[.,;:—]+$/, '')], colour: '#bcd7f0'}], at: early(at(u, sides[0], 0.4))}]});
}
