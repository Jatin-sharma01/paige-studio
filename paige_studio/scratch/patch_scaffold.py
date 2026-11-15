import io
p='engine/src/history/scaffold.ts'
s=io.open(p,encoding='utf-8').read()
a=s.index("  const plan = (u: Unit, i: number): Row | null => {")
b=s.index("  units.forEach((u, i) => planned.push({unit: u, row: plan(u, i)}));")
new = r'''  // Scene-first choosing. A story scene is one place with one cast: it starts where the words name a place and lasts until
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
'''
s=s[:a]+new+s[b:]
s=s.replace("  units.forEach((u, i) => planned.push({unit: u, row: plan(u, i)}));","  units.forEach((u, i) => planned.push({unit: u, row: plan(u, i)}));\n  replaying = true;",1)
m="  // 3c. scene continuity (as Ziro does)"
soft='''  // 3b3. similar shots next to each other become one: a soft line of the same scene joins the shot before it
  for (let k = 1; k < shots.length; k++) {
    const a = shots[k - 1], b = shots[k];
    if (!a.row || !b.row || a.row.template !== 'scene' || b.row.template !== 'scene' || !b.row._soft || b.unit.chapterStart) continue;
    if (a.row.__scene === undefined || a.row.__scene !== b.row.__scene || b.unit.end - a.unit.start > 7.5) continue;
    const ch = a.unit.chapterStart; a.unit = toUnit([...a.unit.words, ...b.unit.words]); a.unit.chapterStart = ch;
    shots.splice(k, 1); k--;
  }
'''
assert m in s; s=s.replace(m,soft+m,1)
old='''    const k = String(set.kind), n = seen.get(k) ?? 0; seen.set(k, n + 1);'''
assert old in s
s=s.replace(old,'''    const k = String(set.kind), sid = shots[i].row.__scene as number | undefined;
    const key = sid !== undefined ? `${k}#${sid}` : `${k}@${i}`;
    let n = lookN.get(key); if (n === undefined) { n = seen.get(k) ?? 0; seen.set(k, n + 1); lookN.set(key, n); }   // one light for a whole scene''',1)
old="  const seen = new Map<string, number>();\n"
assert old in s
s=s.replace(old,"  const seen = new Map<string, number>(), lookN = new Map<string, number>();\n",1)
old="(r.exhibits as {kind: string}[])?.every((e) => ['prop', 'guest'].includes(e.kind))) r.dress = 'chalk';"
assert old in s
s=s.replace(old,"(r.exhibits as {kind: string}[])?.every((e) => e.kind === 'prop')) r.dress = 'chalk';",1)
old="delete r.__carried; delete r._carried;"
assert old in s
s=s.replace(old,old+" delete r.__scene; delete r._soft;",1)
m="// ---------- the pass over the narration ----------"
helper=r'''// ---------- story scenes ----------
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

'''
assert m in s; s=s.replace(m,helper+m,1)
io.open(p,'w',encoding='utf-8',newline='').write(s)
print('patched')
