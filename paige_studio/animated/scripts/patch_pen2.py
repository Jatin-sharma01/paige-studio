"""One-off: re-point the pen intro's stage and world to the new cold open (run once from paige_studio/animated)."""
import re
B = 'src/videos/pen/'
t = open(B + 'stage.ts', encoding='utf8').read()
a = t.index('const CAST: Record<number, Role[]> = {'); b = t.index('// ---------------- effect cards ----------------')
cast = r'''const member = (id: number, o: keyof typeof O, x: number, y: number, z: number, from: number): Role => ({ id, o, at: [x, y, z], from, beats: [{ f: from, expr: id % 3 ? "neutral" : "smile_closed", facing: id % 2 ? 1 : -1 }] });
const CAST: Record<number, Role[]> = {
  1: [{ id: 1, o: "pres", at: [0.05, 0.1, 0.05], beats: [{ f: 0, expr: "smile_closed", write: true, head: 3 }, { f: W("221"), expr: "grin", write: true, head: -4 }] }],
  2: [{ id: 1, o: "pres", at: [0.05, 0.1, 0.05], beats: [{ f: S[1].a, expr: "smile_closed", write: true, head: 3 }, { f: W("term"), expr: "neutral", write: true, head: -3 }] }],
  3: [
    aide(2, "clerk", 4, -1, W("writes") - 10), aide(3, "woman", 7, 1, W("writes") + 12), aide(4, "man", 10, -1, W("signs") + 8), aide(5, "woman2", 13, 1, W("agencies") - 8),
    aide(6, "man2", 16, -1, W("start") - 6), aide(7, "clerk", 19, 1, W("following") - 2),
  ],
  4: [
    { id: 2, o: "man2", at: [-2.6, 0, -1.6], beats: [{ f: S[3].a, expr: "neutral", facing: 1 }, { f: W("tariffs", 1), expr: "stern", facing: 1 }] },
    { id: 3, o: "clerk", at: [2.7, 0, -2.2], beats: [{ f: S[3].a, expr: "neutral", prop: held("note"), facing: -1 }, { f: W("emergency"), expr: "nervous", prop: held("note"), facing: -1 }] },
  ],
  5: [
    { id: 2, o: "woman", at: [1.5, 0, 8], beats: [{ f: S[4].a, expr: "neutral", facing: -1 }, { f: W("ruled"), expr: "smile", facing: -1, head: 4 }] },
    { id: 3, o: "man", at: [-2.4, 0, 11], beats: [{ f: S[4].a, expr: "neutral", facing: 1 }] },
    { id: 4, o: "woman2", at: [-4.6, 0, 14], beats: [{ f: S[4].a, expr: "smile_closed" }] },
    { id: 5, o: "man2", at: [3.8, 0, 12], beats: [{ f: S[4].a, expr: "neutral", facing: -1 }] },
  ],
  6: [],
  7: [member(2, "clerk", -3.2, 0.25, 4.6, S[6].a), member(3, "man", -4.6, 0.5, 6.1, S[6].a), member(4, "woman", -2.4, 0.75, 7.6, S[6].a), member(5, "man2", 3.2, 0.25, 4.6, S[6].a),
    member(6, "woman2", 4.7, 0.5, 6.1, S[6].a), member(7, "man", 2.6, 0.75, 7.6, S[6].a), member(8, "clerk", -5.6, 1.0, 9.1, S[6].a), member(9, "woman2", 5.5, 1.0, 9.1, S[6].a)],
  8: [member(2, "man2", -3.2, 0.25, 4.6, S[7].a), member(3, "woman", -4.6, 0.5, 6.1, S[7].a), member(4, "clerk", -2.4, 0.75, 7.6, S[7].a), member(5, "woman2", 3.2, 0.25, 4.6, S[7].a),
    member(6, "man", 4.7, 0.5, 6.1, S[7].a), member(7, "man2", 2.6, 0.75, 7.6, S[7].a), member(8, "woman", -5.6, 1.0, 9.1, S[7].a), member(9, "clerk", 5.5, 1.0, 9.1, S[7].a)],
  9: [{ id: 1, o: "pres", at: [0.05, 0.1, 0.05], beats: [{ f: S[8].a, expr: "neutral", write: true, head: 4 }, { f: W("fast"), expr: "stern", write: true, head: -3 }] }],
  10: [],
  11: [
    { id: 2, o: "man", at: [-2.6, 0, 6], beats: [{ f: S[10].a, expr: "smile_closed" }, { f: W("voters"), expr: "smile", facing: 1 }] },
    { id: 3, o: "woman", at: [-1.3, 0, 8.5], beats: [{ f: S[10].a, expr: "neutral" }, { f: W("pick"), expr: "smile", facing: -1 }] },
    { id: 4, o: "woman2", at: [0.9, 0, 6.5], beats: [{ f: S[10].a, expr: "smile_closed", facing: -1 }] },
    { id: 5, o: "man2", at: [2.2, 0, 9], beats: [{ f: S[10].a, expr: "neutral", facing: 1 }, { f: W("budget", 2), expr: "smile" }] },
    { id: 6, o: "clerk", at: [3.4, 0, 6.4], beats: [{ f: S[10].a, expr: "smile_closed", facing: -1 }] },
  ],
};

'''
t = t[:a] + cast + t[b:]
a = t.index('const addFx = (id: number'); b = t.index('// ---------------- one frame ----------------')
fx = r'''const boardCard = (lines: [string, number, string][], bg: string, w: number, h: number) => (p: Pen) => {
  const g = p.g;
  p.poly([[8, 8], [w - 8, 8], [w - 8, h - 8], [8, h - 8]], bg, 12);
  g.textAlign = "center"; g.textBaseline = "middle";
  const total = lines.reduce((s, l) => s + l[1] * 1.15, 0);
  let y = h / 2 - total / 2;
  for (const [s, size, col] of lines) { y += (size * 1.15) / 2; g.fillStyle = col; g.font = `900 ${size}px Arial, sans-serif`; g.fillText(s, w / 2, y); y += (size * 1.15) / 2; }
};
const tagBox = (p: Pen) => {
  const g = p.g;
  p.poly([[20, 120], [280, 120], [280, 280], [20, 280]], "#27365e", 8); p.poly([[80, 120], [220, 120], [220, 140], [80, 140]], "#0e1424", 4); p.poly([[100, 60], [200, 60], [200, 124], [100, 124]], "#f7f0dc", 5);
  p.poly([[300, 150], [440, 150], [440, 230], [300, 230]], "#b5302a", 7);
  g.fillStyle = "#f7f0dc"; g.font = "900 44px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("3 NOV", 370, 190);
};

/** height of the two towers in metres (world.ts and the page cards agree on it) */
export const heightA = (f: number) => 3.1 * countA(f) / 221;
export const heightB = (f: number) => 3.05 * countB(f) / 220;

const addFx = (id: number, f: number, out: Stage) => {
  const push = (key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, extra: Partial<Stage["fx"][number]> = {}) =>
    out.fx.push({ key, cw, ch, draw, x, y, z, w, h, ...extra });
  const pop = (a: number, n = 6) => smooth((f - a) / n);
  const gone = (b: number, n = 4) => 1 - smooth((f - (b - n)) / n);
  if (id === 1 || id === 2) {
    const n = 7;
    for (let i = 0; i < n; i++) {
      const per = 17, ph = ((f + i * per / n) % per) / per;
      const x0 = 0.55, y0 = 1.02, z0 = -0.8, tx = id === 1 ? -1.5 : 2.8, ty = id === 1 ? heightA(f) + 0.1 : heightB(f) + 0.1;
      const running = id === 1 ? f < W("221") + 4 : f < W("term") + 4 && f > S[1].a + 2;
      if (!running) continue;
      push("page", 60, 80, page, x0 + (tx - x0) * ph, y0 + (ty - y0) * ph + Math.sin(ph * 3.14) * 0.7, z0 + (-0.9 - z0) * ph, 0.28, 0.36, { rot: ph * 2.4 });
    }
    if (id === 1 && f >= W("221")) push("plateA", 520, 150, label("2025: 221", "#fff0b0", "#241726", 520, 150, 80), -1.5, Math.max(0.6, heightA(f) * 0.6), -1.6, 1.6 * pop(W("221"), 6), 0.46 * pop(W("221"), 6));
    if (id === 2 && f >= W("term")) push("plateB", 640, 150, label("FIRST TERM: 220", "#fff0b0", "#241726", 640, 150, 62), 2.8, Math.max(0.6, heightB(f) * 0.6), -1.6, 1.9 * pop(W("term"), 6), 0.46 * pop(W("term"), 6));
  }
  if (id === 3 && f >= W("vote") - 2) { const k = pop(W("vote") - 2, 6) * gone(W("congress", 1) + 40); push("noVote", 640, 160, label("NO VOTE NEEDED", "#fff0b0", "#241726", 640, 160, 66), 0, 2.3, 18, 2.4 * k, 0.6 * k); }
  if (id === 5 && f >= W("ruled") - 2) {
    const k = pop(W("ruled") - 2, 7);
    push("paper", 360, 280, boardCard([["6 TO 3", 78, "#241726"], ["LAW DOES NOT", 34, "#241726"], ["ALLOW TARIFFS", 34, "#b5302a"]], "#f7f0dc", 360, 280), 1.3, 1.75, 7.4, 1.5 * k, 1.17 * k, { rot: -0.06 });
  }
  if (id === 7) {
    if (f >= W("override") - 3) { const k = pop(W("override") - 3, 7); push("hboard", 700, 300, boardCard([["OVERRIDE VOTE", 40, "#f7f0dc"], ["248 FOR   177 AGAINST", 52, "#ffe27a"], ["285 NEEDED", 56, "#f7f0dc"]], "#162447", 700, 300), 0, 4.9, 16.6, 6.2 * k, 2.65 * k, { wall: true }); }
    if (f >= W("short") - 8) { const k = pop(W("short") - 8, 6); push("short", 520, 140, label("37 VOTES SHORT", "#b5302a", "#f7f0dc", 520, 140, 62), 0, 3.0, 16.4, 3.4 * k, 0.92 * k, { wall: true }); }
  }
  if (id === 8) {
    if (f >= W("50") - 3) { const k = pop(W("50") - 3, 7); push("sboard", 700, 300, boardCard([["SENATE · JUNE", 38, "#f7f0dc"], ["50  TO  48", 100, "#ffe27a"]], "#162447", 700, 300), 0, 4.9, 16.6, 6.2 * k, 2.65 * k, { wall: true }); }
    if (f >= W("bind") - 12) { const k = pop(W("bind") - 12, 6); push("note", 360, 200, label("NOT BINDING", "#f7f0dc", "#b5302a", 360, 200, 50), 0, 1.62, 12.7, 1.15 * k, 0.64 * k, { rot: 0.04 }); }
  }
  if (id === 10) {
    const doorX = [3.6, 1.2, -1.2, -3.6], words = [W("courts"), W("budget"), W("veto", 1), W("firing", 2)];
    words.forEach((w, i) => {
      const u = clamp01((f - (w - 8)) / 12);
      if (u > 0 && u < 1) push("page", 60, 80, page, doorX[i] * u * 0.9, 1.5, -2.5 + 10.5 * u, 0.42, 0.55, { rot: u * 3 });
    });
    if (f >= W("veto", 1) + 4 && f < W("firing", 2) + 30) push("vetoWord", 520, 150, label("VETO", "#f7f0dc", "#b5302a", 520, 150, 100), -1.2, 0.97, 11.4, 0.9 * pop(W("veto", 1) + 4, 4), 0.26 * pop(W("veto", 1) + 4, 4));
  }
  if (id === 11) {
    if (f >= W("3rd") - 4) { const k = pop(W("3rd") - 4, 6); push("calendar", 300, 340, calendar, -5.4, 3.2, 5, 2.6 * k, 2.9 * k); }
    if (f >= W("voters") - 4) { const k = pop(W("voters") - 4, 6); push("tagbox", 460, 300, tagBox, 0.2, 1.15, 5.0, 1.55 * k, 1.0 * k); }
  }
};

'''
t = t[:a] + fx + t[b:]
first = t.index('/** height of the two towers in metres')
blk_end = t.index('export const heightB', first); blk_end = t.index('\n', blk_end) + 1
t = t[:first] + t[blk_end:]
t = t.replace('void wordCard;\n', '')
open(B + 'stage.ts', 'w', encoding='utf8').write(t)

w = open(B + 'world.ts', encoding='utf8').read()
w = w.replace('const OUTDOOR = new Set(["dusk"]);', 'const OUTDOOR = new Set(["dusk", "dock", "court"]);')
w = w.replace('{ 6: { az: 100, el: 11 } }', '{ 11: { az: 100, el: 11 } }')
w = w.replace('this.sunDisc.visible = id === 6;', 'this.sunDisc.visible = id === 11;')
a = w.index('    const dw = [at("courts")'); b = w.index('    // ---- cast + effects ----')
new = r'''    const dw = [at("courts"), at("budget"), at("veto", 1), at("firing", 2)];
    P.doors.forEach((d, i) => { d.rotation.y = -smooth(clamp01((f - (dw[i] - 6)) / 14)) * 1.75; });
    const sf = at("veto", 1);
    P.stamp.position.y = 1.62 - 0.66 * smooth(clamp01((f - (sf - 9)) / 8)) + 0.66 * smooth(clamp01((f - (sf + 3)) / 10));
    const pf = clamp01((f - at("firing", 2) + 2) / 20);
    P.plate.position.y = 1.9 - 1.65 * pf * pf; P.plate.rotation.z = 0.6 * pf;
    P.scalesBeam.rotation.z = Math.sin(f / 22) * 0.1 * (1 - smooth(clamp01((f - at("courts")) / 20)) * 0.5);
    // the Governor's plate: unscrewed at "remove", screwed back on "firing go ahead"
    const rf = at("remove"), ff = at("firing", 1);
    P.fedLeaf.rotation.y = -1.0;
    P.govPlate.rotation.z = -0.55 * smooth(clamp01((f - (rf - 2)) / 10)) * (1 - smooth(clamp01((f - (ff - 4)) / 12)));
    const atRight = f >= rf - 14 && f < rf + 6, atLeft = f >= ff - 12 && f < ff + 4;
    P.driver.visible = atRight || atLeft;
    P.driver.position.set(atRight ? 1.45 : 0.55, 1.86, 5.35 - 0.08 * Math.sin(f * 1.4));
    P.driver.rotation.z = f * 0.4;
'''
w = w[:a] + new + w[b:]
open(B + 'world.ts', 'w', encoding='utf8').write(w)
print('patched')
