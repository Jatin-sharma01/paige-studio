import {exteriorWarnings} from './exteriorRecipes';
import {isFlag} from './flags';
import {roomWarnings} from './roomRecipes';
import {actionWarnings} from './actions';
import {resolveStandins, type StandinLibrary} from './standins';
import {propPackWarnings} from './propPackChecks';
import {castPackWarnings} from './castPackChecks';
import type {SetSpec} from './Sets';
import type {Shot} from './types';
import {mapWarnings} from './mapChecks';
import {chartWarnings} from './chartChecks';
import {tagWarnings, textCardWarnings, docWarnings, mediaWarnings} from './textChecks';
import {COUNTRIES} from './geo';
import {roomLoops, exteriorLoops, loopsDrawn, MIN_LOOPS} from './Ambient';
import {ROOMS, type RoomName} from './roomRecipes';
import {EXTERIORS, type ExteriorName} from './exteriorRecipes';
import {layoutWarnings} from './layout';
import {treatmentWarnings} from './treatmentChecks';
import {TRANSITION_CUE, TRANSITION_CUE_KINDS, transitionWarnings} from './transitions';
import {WORLD_VIEW} from './theme';

// Beat sheet -> timed shots. A beat sheet is the file station 5 fills in (ZIRO_STYLE_BIBLE.md, section 12):
// one row per shot, each starting on a phrase of the narration. Nothing in a row is in seconds unless the writer
// wants it to be: a row starts at `from` (the first words spoken over it), and any `at` / `until` inside it can be
// "@some words" (optionally "@some words+0.3"), which becomes the moment those words are spoken. That is how a
// label, pin or stamp lands on the word that names it.

export type Word = {word: string; start: number; end: number};
export type BeatRow = {from: string; gag?: boolean; note?: string} & Record<string, unknown>;
export type BeatSheet = {
  standins?: StandinLibrary;
  audio?: string;
  words: string;
  levels?: string;
  terrains?: Record<string, {file: string; bounds: [number, number, number, number]}>;
  sets?: Record<string, SetSpec>;
  reveal?: 'word' | 'early'; // 'early': first item by 0.3 s, the rest by 45% of the shot, studio, scene, explain and card shots; 'word' turns the early-reveal rule off (items then arrive exactly on their spoken word)
  until?: string; // stop after these words (to build only part of a narration)
  shots: BeatRow[];
};
export type Cue = {t: number; kind: string; shot: number};
export type Compiled = {shots: Shot[]; starts: number[]; cues: Cue[]; errors: string[]; warnings: string[]; summary: Record<string, number | string>};

const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const tokens = (s: string) => s.split(/\s+/).map(norm).filter(Boolean);

const find = (words: string[], phrase: string, fromIndex: number, toIndex = words.length) => {
  const p = tokens(phrase);
  if (!p.length) return -1;
  for (let i = fromIndex; i <= toIndex - p.length; i++) {
    let ok = true;
    for (let j = 0; j < p.length; j++) {
      if (words[i + j] !== p[j]) {
        ok = false;
        break;
      }
    }
    if (ok) return i;
  }
  return -1;
};

const CUE_KIND: Record<string, string> = {exhibits: 'pop', stamps: 'stamp', pills: 'pop', pins: 'pop', labels: 'type', says: 'type', events: 'event', regions: 'reveal', routes: 'route', props: 'pop', holds: 'pop', give: 'act', insets: 'pop', actors: 'act', crowd: 'act', focus: 'spotlight', aside: 'act', grey: 'reveal', poses: '', brows: '', keys: '', moods: '', talk: ''};

// Mouth shapes from the aligned words: each word's time is shared out over the shapes its letters make.
// 0 closed (m, b, p), 1 neutral, 2 open (a), 3 wide (e, i, y), 4 round (o, u, w). Returned as two flat lists.
export const visemes = (all: Word[]): {t: number[]; v: number[]} => {
  const t: number[] = [];
  const v: number[] = [];
  for (const w of all) {
    const shapes: number[] = [];
    for (const ch of w.word.toLowerCase()) {
      const s = 'mbp'.includes(ch) ? 0 : ch === 'a' ? 2 : 'eiy'.includes(ch) ? 3 : 'ouw'.includes(ch) ? 4 : /[a-z0-9]/.test(ch) ? 1 : -1;
      if (s >= 0 && shapes[shapes.length - 1] !== s) shapes.push(s);
    }
    if (!shapes.length) continue;
    const step = (w.end - w.start) / shapes.length;
    shapes.forEach((s, j) => {
      t.push(Math.round((w.start + j * step) * 1000) / 1000);
      v.push(s);
    });
    t.push(Math.round(w.end * 1000) / 1000);
    v.push(1);
  }
  return {t, v};
};

export const compileBeats = (sheet: BeatSheet, all: Word[]): Compiled => {
  const errors: string[] = [];
  const warnings: string[] = [];
  const w = all.map((x) => norm(x.word));
  // split hyphenated or empty tokens are kept aligned by index, so empty strings simply never match
  let endIndex = all.length;
  if (sheet.until) {
    const i = find(w, sheet.until, 0);
    if (i < 0) errors.push(`until: the words "${sheet.until}" are not in the narration`);
    else endIndex = i + tokens(sheet.until).length;
  }
  const endTime = endIndex >= all.length ? all[all.length - 1].end + 0.6 : all[endIndex].start;

  // 1. where each row starts
  const startIdx: number[] = [];
  let cursor = 0;
  sheet.shots.forEach((row, i) => {
    const at = i === 0 && !row.from ? 0 : find(w, row.from ?? '', cursor, endIndex);
    if (at < 0) {
      errors.push(`shot ${i + 1}: the words "${row.from}" were not found after shot ${i}'s start. Use the exact spoken words.`);
      startIdx.push(cursor);
    } else {
      startIdx.push(at);
      cursor = at + 1;
    }
  });
  // a cut lands just before its first word (0.12 s lead), never earlier than the end of the word before it
  const starts = startIdx.map((ix, i) => (i === 0 ? 0 : Math.max(all[ix - 1]?.end ?? 0, all[ix].start - 0.12)));

  // 2. resolve every "@words" inside a row, and collect the cues
  const cues: Cue[] = [];
  const shots: Shot[] = sheet.shots.map((row, i) => {
    const start = starts[i];
    const end = i + 1 < starts.length ? starts[i + 1] : endTime;
    const lastIdx = i + 1 < startIdx.length ? startIdx[i + 1] : endIndex;
    const resolve = (v: unknown, where: string): unknown => {
      if (typeof v !== 'string' || !v.startsWith('@')) return v;
      const m = /^@(.*?)([+-]\d+(\.\d+)?)?$/.exec(v)!;
      const ix = find(w, m[1], startIdx[i], lastIdx);
      if (ix < 0) {
        errors.push(`shot ${i + 1} (${where}): "${m[1]}" is not spoken during this shot ("${all.slice(startIdx[i], Math.min(lastIdx, startIdx[i] + 14)).map((x) => x.word).join(' ')}...")`);
        return 0;
      }
      return Math.max(0, Math.round((all[ix].start - start + Number(m[2] ?? 0)) * 100) / 100);
    };
    const walk = (node: unknown, path: string, group: string): unknown => {
      if (Array.isArray(node)) return node.map((x, j) => walk(x, `${path}[${j}]`, group));
      if (node && typeof node === 'object') {
        const out: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(node)) {
          if (k === 'at' || k === 'until' || k === 'pulseAt') {
            const r = resolve(v, `${path}.${k}`);
            out[k] = r;
            // Text-only cards and words do not physically pop. A tick here used to
            // sound before the lettering had appeared, even though type-on is silent.
            const item=node as Record<string,unknown>;
            const kind = group==='spotlight' ? 'spotlight'
              : group==='exhibits' && item.kind==='word' ? 'type'
              : path==='' && row.template==='card' ? 'type'
              : CUE_KIND[group] ?? '';
            if (k === 'at' && typeof r === 'number' && kind) cues.push({t: Math.round((start + r) * 100) / 100, kind, shot: i + 1});
          } else out[k] = walk(v, `${path}.${k}`, path === '' || k==='give' || k==='move' ? k : group);
        }
        return out;
      }
      return resolve(node, path);
    };
    const {from: _from, gag: _gag, note: _note, ...rest} = row;
    const before = cues.length;
    const body = walk(rest, '', '') as Record<string, unknown>;
    // a spoken line or a stamp placed on a map is lettering, not an explosion: give its cue the quiet kind
    for (const ev of (body.events as {kind: string; at: number}[] | undefined) ?? []) {
      if (ev.kind !== 'say' && ev.kind !== 'stamp') continue;
      const c = cues.slice(before).find((x) => x.kind === 'event' && Math.abs(x.t - (start + ev.at)) < 0.02);
      if (c) c.kind = ev.kind === 'say' ? 'type' : 'stamp';
    }
    if (typeof body.set === 'string') {
      const named = sheet.sets?.[body.set];
      if (!named) errors.push(`shot ${i + 1}: set "${body.set}" is not defined under "sets"`);
      body.set = named;
    }
    if (typeof body.terrain === 'string') {
      const named = sheet.terrains?.[body.terrain];
      if (!named) errors.push(`shot ${i + 1}: terrain "${body.terrain}" is not defined under "terrains"`);
      body.terrain = named;
    }
    const split = body.split as {terrain?: unknown} | undefined;
    if (body.template === 'map' && split && typeof split.terrain === 'string') {
      const name = split.terrain;
      const terrain = Object.hasOwn(sheet.terrains ?? {}, name) ? sheet.terrains?.[name] : undefined;
      if (terrain) split.terrain = terrain;
      else {
        warnings.push(`shot ${i + 1}: split.terrain "${name}" is not defined under "terrains"`);
        delete split.terrain;
      }
    }
    if (body.view === 'world') body.view = WORLD_VIEW;
    cues.push({t: Math.round(start * 100) / 100, kind: body.template === 'chapter' ? 'scroll' : i > 0 ? TRANSITION_CUE[sheet.shots[i - 1].out as keyof typeof TRANSITION_CUE] ?? 'cut' : 'cut', shot: i + 1});
    const resolved=resolveStandins({...body,dur:Math.round((end-start)*1000)/1000},sheet.standins??{},i+1);
    warnings.push(...resolved.warnings);
    return resolved.shot as Shot;
  });
  // 2b. early reveal: what is talked about must be on screen early (owner, 15 Nov 2026). Anchored items whose word comes late
  // are pulled forward: the first studio exhibit by 0.4 s, everything else by 60% of the shot and 1.5 s before its end.
  let pulled = 0;
  const early = sheet.reveal === 'early';
  if (sheet.reveal !== 'word') {
    shots.forEach((shot, i) => {
      const s = shot as unknown as Record<string, any>;
      const dur: number = s.dur;
      type It = {o: Record<string, any>; at: number; type: number; first: boolean; says: boolean};
      const items: It[] = [];
      const typing = (n: number, cps: number) => n / cps;
      if (s.template === 'studio') {
        const ex: Record<string, any>[] = s.exhibits ?? [];
        ex.forEach((o, j) => {
          let type = 0;
          if (o.kind === 'word') type = typing(o.text.length, 22) + (o.sub ? 0.2 + typing(o.sub.length, 30) : 0);
          items.push({o, at: o.at ?? 0.45, type, first: j === 0, says: false});
        });
        for (const o of s.pills ?? []) items.push({o, at: o.at ?? 0, type: 0, first: false, says: false});
        if (early) for (const o of s.stamps ?? []) items.push({o, at: o.at ?? 0, type: 0, first: false, says: false});
      }
      if (early && (s.template === 'explain' || s.template === 'card' || s.template === 'map')) {
        for (const o of s.pills ?? []) items.push({o, at: o.at ?? 0, type: 0, first: false, says: false});
        for (const o of s.labels ?? []) items.push({o, at: o.at ?? 0, type: typing(o.text.length, o.caps ? 20 : 30), first: false, says: false});
        for (const o of s.stamps ?? []) items.push({o, at: o.at ?? 0, type: 0, first: false, says: false});
      }
      if (s.template === 'scene') {
        for (const o of s.labels ?? []) items.push({o, at: o.at ?? 0, type: typing(o.text.length, o.caps ? 20 : 30), first: false, says: false});
        for (const o of s.props ?? []) if (o.at !== undefined) items.push({o, at: o.at, type: 0, first: false, says: false});
        for (const o of s.says ?? []) items.push({o, at: o.at ?? 0, type: typing(o.text.length, 30), first: false, says: true});
        if (early) for (const o of s.stamps ?? []) items.push({o, at: o.at ?? 0, type: 0, first: false, says: false});
      }
      if (!items.length) return;
      items.sort((a, b) => a.at - b.at);
      if (early) {
        // every shot: first item by 0.3 s, later ones by 45% of the shot and 0.35 s apart, never after dur - 1.2
        const limit = Math.max(0, dur - 1.2);
        const cap = Math.min(0.45 * dur, limit);
        const ub: number[] = items.map(() => cap);
        for (let j = items.length - 2; j >= 1; j--) ub[j] = Math.min(ub[j], Math.max(0.3, ub[j + 1] - 0.35));
        ub[0] = Math.min(0.3, limit);
        const now = items.map((it, j) => Math.min(it.at, ub[j]));
        items.forEach((it, j) => {
          const v = Math.round(Math.max(0, now[j]) * 100) / 100;
          const until = it.o.until;
          if (v >= it.at - 0.005 && !(it.first && it.o.at === undefined)) return;
          if (until !== undefined && until < v + 0.3) return;
          const cue = cues.find((c) => c.shot === i + 1 && Math.abs(c.t - Math.round((starts[i] + it.at) * 100) / 100) < 0.011 && c.kind !== 'cut');
          if (cue) cue.t = Math.round((starts[i] + v) * 100) / 100;
          it.o.at = v;
          if (v < it.at - 0.005) pulled++;
        });
        return;
      }
      const cap = (it: It) => Math.max(0, Math.min(it.says ? Infinity : Math.min(0.6 * dur, dur - 1.5), dur - 0.8 - it.type, it.first ? 0.4 : Infinity));
      items.sort((a, b) => a.at - b.at);
      const now = items.map((it) => Math.min(it.at, cap(it)));
      const moved = now.map((v, j) => v < items[j].at - 0.005);
      for (let j = items.length - 2; j >= 0; j--) if (moved[j + 1] && !items[j].says) now[j] = Math.min(now[j], now[j + 1] - 0.35);
      items.forEach((it, j) => {
        const v = Math.round(Math.max(0, now[j]) * 100) / 100;
        const until = it.o.until;
        if (v >= it.at - 0.005 && !(it.first && it.o.at === undefined)) return;
        if (until !== undefined && until < v + 0.3) return;
        const cue = cues.find((c) => c.shot === i + 1 && Math.abs(c.t - Math.round((starts[i] + it.at) * 100) / 100) < 0.011 && c.kind !== 'cut');
        if (cue) cue.t = Math.round((starts[i] + v) * 100) / 100;
        it.o.at = v;
        if (v < it.at - 0.005) pulled++;
      });
    });
    if (pulled) console.log(`reveal: ${pulled} items pulled forward`);
    // owner 15 Nov 2026: in a short board shot the text was still typing when the cut came. Under 4 s, a studio, explain
    // or card shot opens with everything already on screen: every item time becomes -3 s (drawn complete at frame 0).
    if (early) {
      const SKIP = new Set(['poses', 'brows', 'faces', 'talk', 'spotlight', 'keys', 'actions', 'moves', 'turn', 'jam']);
      const settle = (node: unknown): void => {
        if (Array.isArray(node)) { node.forEach(settle); return; }
        if (!node || typeof node !== 'object') return;
        const o = node as Record<string, unknown>;
        for (const [k, v] of Object.entries(o)) {
          if ((k === 'at' || k === 'start' || k === 'fallAt') && typeof v === 'number') o[k] = -3;
          else if (!SKIP.has(k)) settle(v);
        }
      };
      let settled = 0;
      shots.forEach((shot, i) => {
        if (shot.dur >= 4 || !['studio', 'explain', 'card'].includes(shot.template)) return;
        const {spotlight, ...rest} = shot as unknown as Record<string, unknown>;
        settle(rest);
        if (shot.template === 'card') (shot as unknown as Record<string, unknown>).at = -3;
        for (const c of cues) if (c.shot === i + 1 && c.kind !== 'cut' && c.kind !== 'scroll' && c.kind !== 'whip' && c.kind !== 'spotlight') c.t = Math.round(starts[i] * 100) / 100;
        settled++;
        void spotlight;
      });
      if (settled) console.log(`reveal: ${settled} short shots open complete`);
    }
  }
  const penciled = shots.some((x) => x.template === 'studio' && (x.pills ?? []).some((p) => p.x !== undefined || p.y !== undefined));
  if (penciled) warnings.push('pill x/y are ignored (the engine places pills in the pill area)');
  cues.sort((a, b) => a.t - b.t);
  warnings.push(...layoutWarnings(shots), ...castPackWarnings(shots), ...propPackWarnings(shots.map(s => s.template === 'studio' && s.holds ? {...s, holds: [s.holds]} : s)), ...actionWarnings(shots), ...roomWarnings(shots), ...exteriorWarnings(shots, isFlag), ...treatmentWarnings(shots), ...transitionWarnings(shots));

  shots.forEach((shot, i) => {
    const where = `shot ${i + 1}`;
    warnings.push(...tagWarnings(shot.tags, shot.marks, shot.dur, where));
    if (shot.template === 'map') warnings.push(...mapWarnings(shot, where));
    if (shot.template === 'explain' && shot.kind === 'chart') warnings.push(...chartWarnings(shot.chart, where + ': chart'));
    if (shot.template === 'card') {
      if (shot.kind === 'text') warnings.push(...textCardWarnings(shot.card, where + ': card'));
      if (shot.kind === 'document') warnings.push(...docWarnings(shot.doc, where + ': doc'));
      if (shot.kind === 'media') warnings.push(...mediaWarnings(shot.media, where + ': media'));
    }
    if (shot.template === 'studio') shot.exhibits?.forEach((e,j) => {
      const field = `${where}: exhibits[${j}]`;
      if (e.kind === 'diagram') warnings.push(...chartWarnings(e.chart, field + '.chart'));
      if (e.kind === 'mascots') e.items = e.items.filter((item,k) => {
        if (COUNTRIES.some(c => c.iso === item.iso)) return true;
        warnings.push(`${field}.items[${k}].iso "${item.iso}" is unknown; valid codes: ${COUNTRIES.map(c => c.iso).join(', ')}`);
        return false;
      });
    });
    if ('set' in shot && shot.set) {
      const {kind} = shot.set;
      const loops = Object.hasOwn(ROOMS,kind) ? roomLoops(kind as RoomName)
        : Object.hasOwn(EXTERIORS,kind) ? exteriorLoops(kind as ExteriorName) : undefined;
      const mode = 'ambient' in shot.set ? shot.set.ambient : undefined;
      if (loops && mode !== 'off' && loopsDrawn(loops,mode).length < MIN_LOOPS)
        warnings.push(`${where}: set.ambient supplies fewer than ${MIN_LOOPS} loops for ${kind}`);
    }
  });

  // 3. pacing checks against the measured targets (ZIRO_STYLE_BIBLE.md, section 2)
  const durs = shots.map((s) => s.dur);
  const total = durs.reduce((a, b) => a + b, 0);
  const sorted = [...durs].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)] ?? 0;
  shots.forEach((s, i) => {
    const inside = cues.filter((c) => c.shot === i + 1 && c.kind !== 'cut' && c.kind !== 'whip' && c.kind !== 'scroll' && !TRANSITION_CUE_KINDS.has(c.kind)).length;
    if (s.dur > 25) errors.push(`shot ${i + 1}: ${s.dur.toFixed(1)} s is over the 25 s limit; split it`);
    else if (s.dur > 12 && inside < 2) warnings.push(`shot ${i + 1}: ${s.dur.toFixed(1)} s with ${inside} change inside; add cues or split it`);
    if (s.dur < 0.5) warnings.push(`shot ${i + 1}: only ${s.dur.toFixed(2)} s; its anchor is almost on the next shot's`);
    if (i >= 2 && shots[i - 1].template === s.template && shots[i - 2].template === s.template && s.template !== 'scene') {
      const kind = (x: Shot) => (x.template === 'studio' ? (x.exhibits?.[0]?.kind ?? 'none') : x.template);
      if (kind(s) === kind(shots[i - 1]) && kind(s) === kind(shots[i - 2])) warnings.push(`shots ${i - 1} to ${i + 1}: the same ${s.template} layout three times running`);
    }
  });
  if (shots.length >= 8 && (median < 3.5 || median > 6.5)) warnings.push(`median shot length is ${median.toFixed(1)} s; the target is 4.5 to 5.5`);
  let gap = 0;
  let since = 0;
  cues.forEach((c) => {
    gap = Math.max(gap, c.t - since);
    since = c.t;
  });
  gap = Math.max(gap, total - since);
  if (gap > 6) warnings.push(`longest stretch with nothing new on screen is ${gap.toFixed(1)} s; aim for 3 s or less, never over 6`);
  let run = 0;
  shots.forEach((s, i) => {
    run = s.template === 'studio' ? 0 : run + s.dur;
    if (run > 45 && run - s.dur <= 45) warnings.push(`around shot ${i + 1}: ${run.toFixed(0)} s without returning to the studio; the reference rarely goes past 30`);
  });
  const gags = sheet.shots.filter((r) => r.gag).length;
  if (total > 90 && gags < Math.floor(total / 90)) warnings.push(`${gags} gag rows in ${(total / 60).toFixed(1)} minutes; the target is one every 60 to 90 s`);
  const share = (tpl: string) => Math.round((shots.filter((s) => s.template === tpl).reduce((a, s) => a + s.dur, 0) / (total || 1)) * 100);
  return {
    shots,
    starts,
    cues,
    errors,
    warnings,
    summary: {
      seconds: Math.round(total * 10) / 10,
      shots: shots.length,
      shots_per_minute: Math.round((shots.length / (total / 60)) * 10) / 10,
      median_shot_s: Math.round(median * 10) / 10,
      longest_shot_s: Math.round(Math.max(0, ...durs) * 10) / 10,
      seconds_between_changes: Math.round((total / Math.max(1, cues.length)) * 10) / 10,
      longest_quiet_stretch_s: Math.round(gap * 10) / 10,
      studio_share_pct: share('studio'),
      map_share_pct: share('map'),
      scene_share_pct: share('scene'),
      gags,
      reveal_pulled_forward: pulled,
    },
  };
};


// Diagnostic only: never modifies shots or compiled props. Mixed exhibits are a picture
// when any real picture is present, text-only only when every exhibit is text.
export const shotMix = (shots: readonly {template: string; dur: number; kind?: string; exhibits?: readonly {kind: string; lines?: readonly string[]}[]; set?: unknown}[], rows?: readonly {set?: unknown}[]) => {
  const names = ['text-only', 'real picture', 'drawn scene', 'map', 'chapter', 'other'];
  const groups = names.map((name) => ({name, shots: [] as number[], seconds: 0}));
  const warnings: string[] = [];
  const sets = new Map<string, number[]>();
  shots.forEach((s, i) => {
    const exhibits = s.exhibits ?? [];
    const text = ['word', 'count', 'document'];
    const picture = ['image', 'images', 'newspaper', 'tv', 'phone'];
    const category = s.template === 'card' && ['photo', 'dated'].includes(s.kind ?? '') || s.template === 'studio' && exhibits.some(e => picture.includes(e.kind)) ? 1
      : s.template === 'card' && s.kind === 'fact' || s.template === 'studio' && exhibits.length > 0 && exhibits.every(e => text.includes(e.kind)) ? 0
      : ['scene', 'explain'].includes(s.template) ? 2 : s.template === 'map' ? 3 : s.template === 'chapter' ? 4 : 5;
    groups[category].shots.push(i + 1);
    groups[category].seconds += s.dur;
    exhibits.forEach(e => {
      if (e.kind === 'document' && !(e.lines ?? []).some(line => line.trim())) warnings.push(`shot ${i + 1}: studio document has no nonblank lines`);
    });
    if (s.template === 'scene') {
      const raw = rows?.[i]?.set;
      const set = s.set as {kind?: string; accent?: string; room?: string} | undefined;
      const key = typeof raw === 'string' ? `named set "${raw}"` : `inline set ${JSON.stringify([set?.kind, set?.accent ?? null, set?.room ?? null])}`;
      sets.set(key, [...(sets.get(key) ?? []), i + 1]);
    }
  });
  const text = groups[0].shots, real = groups[1].shots;
  if (shots.length && text.length / shots.length > .25) warnings.push(`shots ${text.join(', ')}: text-only share ${(100 * text.length / shots.length).toFixed(1)}% exceeds 25%`);
  for (let i = 0; i < text.length;) {
    let end = i;
    while (end + 1 < text.length && text[end + 1] === text[end] + 1) end++;
    if (end > i) warnings.push(`shots ${text.slice(i, end + 1).join(', ')}: consecutive text-only run`);
    i = end + 1;
  }
  if (shots.length && real.length / shots.length < .15) warnings.push(`shots ${real.join(', ') || 'none'}: real-picture share ${(100 * real.length / shots.length).toFixed(1)}% is under 15%`);
  for (const [key, used] of sets) if (used.length > 6) warnings.push(`shots ${used.join(', ')}: ${key} used ${used.length} times (limit 6)`);
  const seconds = shots.reduce((sum, s) => sum + s.dur, 0);
  const table = ['picture type | shots | shot share | seconds | time share', ...groups.map(g => `${g.name} | ${g.shots.length} | ${(100 * g.shots.length / (shots.length || 1)).toFixed(1)}% | ${g.seconds.toFixed(2)} | ${(100 * g.seconds / (seconds || 1)).toFixed(1)}%`)];
  return {groups, warnings, table};
};
