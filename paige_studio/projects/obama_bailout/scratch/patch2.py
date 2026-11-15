import os
os.chdir('engine/src/history')
def rd(p): return open(p, encoding='utf8').read()
def wr(p, s): open(p, 'w', encoding='utf8').write(s)

p = 'autoLayout.ts'; s = rd(p)
a = s.index("export const PILL_ROWS"); b = s.index("// A `word` exhibit")
s = s[:a] + r"""export const PILL_H = 62;
export const pillW = (text: string) => 48 + text.length * 19.5;

export const wrapLabel = (text: string, maxW: number, size: number) => {
  for (let sz = size; sz >= 32; sz *= 0.92) {
    const maxChars = Math.max(4, Math.floor(maxW / (sz * 0.5)));
    const lines: string[] = [];
    let cur = '';
    for (const w of text.split(/\s+/)) {
      if (cur && (cur + ' ' + w).length > maxChars) {
        lines.push(cur);
        cur = w;
      } else cur = cur ? cur + ' ' + w : w;
    }
    if (cur) lines.push(cur);
    if (lines.length <= 2 && lines.every((l) => l.length <= maxChars)) return {lines, size: sz};
  }
  return {lines: [text], size: 32};
};
export const ICON_SCALE = (n: number) => (n <= 2 ? 1 : n === 3 ? 0.85 : 0.7);
export const iconColumn = (n: number) => Math.min(520, ZONE.w / Math.max(1, n));
// Where each exhibit's art ends (absolute y), so the pill stack can sit directly under it.
export const exhibitBottom = (e: Any): number => {
  const C = STUDIO_CY;
  switch (e.kind) {
    case 'tv': return C - 40 + 250 + 122 + 6;
    case 'prop': return e.label ? C + 322 : C + 290;
    case 'chart': return e.unit ? C + 415 : C + 360;
    case 'count': return C + 130;
    case 'document': return C + 375;
    case 'newspaper': return e.caption ? C + 360 : C + 314;
    case 'phone': return C + 330;
    case 'diagram': return C + 262;
    case 'poll': return C + 245;
    case 'board': return C + 245;
    case 'icons': return C + 30 + 210 + 56 + 14;
    case 'compare': return C + (e.panels?.some((x: Any) => x.lines?.length) ? 270 : 110) * exhibitFit(e) + 14;
    case 'mascots': return C + 290;
    case 'word': return wordBox(e, 0, 1).y1 + 6;
    case 'guest': return C + 180;
    default: return C + 320;
  }
};

// Pill positions from the whole list, never from time, so a pill stays where it first appeared. The stack sits
// directly under the lowest exhibit (22 px gap), centred on the exhibit zone.
export const pillPositions = (pills: {text: string}[], exhibits: Any[] = []): {x: number; y: number; s: number}[] => {
  const rowsPer = 2;
  const cols: number[][] = [];
  pills.forEach((_, i) => {
    const c = Math.floor(i / rowsPer);
    (cols[c] ??= []).push(i);
  });
  const widths = cols.map((c) => Math.max(...c.map((i) => pillW(pills[i].text))));
  const gap = 30;
  const total = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, cols.length - 1);
  const s = Math.min(1, ZONE.w / Math.max(1, total));
  const bottom = exhibits.length ? Math.max(...exhibits.map(exhibitBottom)) : 780;
  const nRows = Math.min(rowsPer, pills.length);
  const step = PILL_H + 10;
  const y0 = Math.min(bottom + 22 + PILL_H / 2, 1056 - PILL_H / 2 - Math.max(0, nRows - 1) * step);
  const out: {x: number; y: number; s: number}[] = [];
  let x = ZONE.cx - (total * s) / 2;
  cols.forEach((c, ci) => {
    c.forEach((i, r) => out[i] = {x: x + (widths[ci] * s) / 2, y: y0 + r * step, s});
    x += (widths[ci] + gap) * s;
  });
  return out;
};
export const pillBox = (text: string, p: {x: number; y: number; s: number}, from: number, to: number): Box => ({name: `pill "${text}"`, x0: p.x - (pillW(text) * p.s) / 2, x1: p.x + (pillW(text) * p.s) / 2, y0: p.y - (PILL_H / 2) * p.s, y1: p.y + (PILL_H / 2) * p.s, from, to});

""" + s[b:]
s = s.replace("const subSize = Math.min(48, size * 0.5);", "const subSize = 40;")
s = s.replace("if (e.kind === 'icons') return Math.min(380, 1020 / Math.max(1, n)) * Math.max(0, n - 1) + 320;", "if (e.kind === 'icons') return iconColumn(n) * n;")
a = s.index("const ROWS ="); b = s.index("const CAPTION")
c = s.index("const STACK_X")
s = s[:a] + """// One stack: line 2 and 3 directly under line 1 (gap 1.25 x the font size). Stack top about y 130 in rooms (below the
// ceiling trim) and y 90 outdoors. Busy walls behind it are fine: the outline keeps the letters readable.
const CAPTION = 50, SUBLINE = 42, HEADLINE = 100;
const ROWS = (interior: boolean, headline: boolean) => {
  const top = interior ? 130 : 90;
  const s0 = headline ? HEADLINE : CAPTION;
  const y0 = top + 0.85 * s0;
  const y1 = y0 + 1.25 * SUBLINE + (headline ? 6 : 0);
  return [y0, y1, y1 + 1.25 * SUBLINE];
};
""" + s[c:]
old = "      let size = wantCaps ? Math.min(l.size ?? HEADLINE, g.interior ? 84 : 112) : tied || k === 0 ? Math.min(l.size ?? CAPTION, 48) : SUBLINE;"
assert old in s
s = s.replace(old, "      // letter sizes are fixed by the engine (caption 50, lines under it 42, headline 100); only a too-wide line shrinks\n      let size = wantCaps ? HEADLINE : tied || k === 0 ? CAPTION : SUBLINE;")
wr(p, s)

p = 'devices.tsx'; s = rd(p)
old = """  const w = 44 + p.text.length * 18;
  return (
    <Pop x={p.x ?? 0} y={p.y ?? 0} t={t} at={p.at}>
      <rect x={-w / 2} y={-27} width={w} height={54} rx={27} fill={C.tagBg} />
      <text x={0} y={12} fontFamily={FONT} fontSize={36}"""
assert old in s
s = s.replace(old, """  const w = 48 + p.text.length * 19.5;
  return (
    <Pop x={p.x ?? 0} y={p.y ?? 0} t={t} at={p.at}>
      <rect x={-w / 2} y={-31} width={w} height={62} rx={31} fill={C.tagBg} />
      <text x={0} y={13} fontFamily={FONT} fontSize={38}""")
s = s.replace("export const StampMark: React.FC<{s: Stamp; t: number}> = ({s, t}) => {", "export const StampMark: React.FC<{s: Stamp; t: number; k0?: number}> = ({s, t, k0 = 1}) => {")
s = s.replace("rotate(${s.tilt ?? -9}) scale(${scale})`}", "rotate(${s.tilt ?? -9}) scale(${scale * k0})`}")
wr(p, s)

p = 'layout.ts'; s = rd(p)
s = s.replace("pillPositions(s.pills ?? [])", "pillPositions(s.pills ?? [], s.exhibits ?? [])")
wr(p, s)

p = 'Studio.tsx'; s = rd(p)
s = s.replace("import {exhibitFit, pillPositions, wrapWord, ZONE} from './autoLayout';", "import {exhibitFit, ICON_SCALE, iconColumn, pillPositions, wrapLabel, wrapWord, ZONE} from './autoLayout';")
s = s.replace("const pillAt = pillPositions(shot.pills ?? []);", "const pillAt = pillPositions(shot.pills ?? [], exhibits);")
s = s.replace("<Label x={CX} y={CY + 110} text={e.label} t={t} at={at + 0.5} size={52} />", "<Label x={CX} y={CY + 110} text={e.label} t={t} at={at + 0.5} size={40} />")
a = s.index("    case 'icons': {"); b = s.index("    case 'word': {")
s = s[:a] + """    case 'icons': {
      const n = e.items.length, cw = iconColumn(n), sc = ICON_SCALE(n);
      const x0 = CX - (cw * (n - 1)) / 2;
      return (
        <g key={i}>
          {e.items.map((it, j) => {
            const a = at + j * 0.45;
            const lab = it.label ? wrapLabel(it.label, cw - 40, 50) : null;
            return (
              <g key={j}>
                <Pop x={x0 + j * cw} y={CY - 30} t={t} at={a}>
                  <g transform={`scale(${sc})`}>
                    <Prop name={it.prop} />
                  </g>
                </Pop>
                {it.crossed ? (
                  <g transform={`translate(${x0 + j * cw} ${CY - 30})`}>
                    <RedX size={250 * sc} t={t} at={a + 0.5} />
                  </g>
                ) : null}
                {lab ? lab.lines.map((ln, m) => <Label key={m} x={x0 + j * cw} y={CY + 210 + m * lab.size * 1.1} text={ln} t={t} at={a + 0.2 + m * 0.4} size={lab.size} />) : null}
              </g>
            );
          })}
        </g>
      );
    }
""" + s[b:]
a = s.index("    case 'tv': {"); b = s.index("    case 'phone': {")
s = s[:a] + """    case 'tv': {
      const w = 820;
      const h = 500;
      const tape = /tape|reel|vhs/i.test(e.caption ?? '');
      return (
        <Pop key={i} x={CX} y={CY - 40} t={t} at={at}>
          <rect x={-w / 2 - 28} y={-h / 2 - 28} width={w + 56} height={h + 150} rx={18} fill="#1c1a18" stroke={C.ink} strokeWidth={6} />
          <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#0c0c0c" />
          {e.file ? (
            <foreignObject x={-w / 2} y={-h / 2} width={w} height={h}>
              <Img src={asset(e.file)} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}} />
            </foreignObject>
          ) : (
            <g>
              <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#3a4d5c" />
              {[...Array(Math.floor(h / 14))].map((_, j) => <rect key={j} x={-w / 2} y={-h / 2 + j * 14} width={w} height={4} fill="#000" opacity={0.14} />)}
              {tape ? (
                <g transform="translate(0 -40)">
                  <rect x={-210} y={-110} width={420} height={230} rx={22} fill="#1f2a31" stroke="#cfd8dc" strokeWidth={6} />
                  {[-100, 100].map((rx) => <g key={rx} transform={`translate(${rx} 0) rotate(${t * 90})`}><circle r={62} fill="#0c0c0c" stroke="#cfd8dc" strokeWidth={6} />{[0, 60, 120].map((a) => <rect key={a} x={-4} y={-52} width={8} height={26} fill="#cfd8dc" transform={`rotate(${a})`} />)}</g>)}
                  <rect x={-150} y={70} width={300} height={34} rx={6} fill="#cfd8dc" opacity={0.85} />
                </g>
              ) : (
                <g transform="translate(0 -40)">
                  <circle r={96} fill="none" stroke="#e6eef2" strokeWidth={8} opacity={0.9} />
                  <path d="M-30 -52 L66 0 L-30 52 Z" fill="#e6eef2" opacity={0.95} />
                </g>
              )}
            </g>
          )}
          <rect x={-w / 2} y={h / 2 - 84} width={w} height={84} fill={C.red} opacity={0.92} />
          <Label x={-w / 2 + 28} y={h / 2 - 28} text={e.caption} t={t} at={at + 0.4} size={40} colour={C.white} anchor="start" caps />
          {e.label ? <Label x={0} y={h / 2 + 76} text={e.label} t={t} at={at + 0.2} size={40} colour="#cfcac0" /> : null}
        </Pop>
      );
    }
""" + s[b:]
old = "<StampMark key={i} s={s} t={t} />"
assert old in s
s = s.replace(old, "<StampMark key={i} s={{...s, x: s.x ?? ZONE.cx, y: s.y ?? 118}} t={t} k0={s.x === undefined && s.y === undefined ? 80 / 66 : 1} />", 1)
wr(p, s)

os.chdir('../../..')
p = 'cli/historyBeats.ts'; s = rd(p)
old = "  if(shapeIssues.length){ruleErrors.forEach(e=>console.error('ERROR '+e));shapeIssues.forEach(issue=>console.error(formatIssue(issue,sheet)));process.exit(1);}"
assert old in s
s = s.replace(old, "  if(shapeIssues.length){ruleErrors.forEach(e=>console.error('ERROR '+e));shapeIssues.forEach(issue=>console.error(formatIssue(issue,sheet)));if(!args.includes('--draft'))process.exit(1);console.log('DRAFT: the sheet has shape errors and is NOT renderable.');}")
old = "    process.exit(1);\n  }\n  const outDir"
assert old in s
s = s.replace(old, "    if(!args.includes('--draft'))process.exit(1);\n    console.log('\\nDRAFT: history_props.json is written so review stills can be drawn, but the sheet is NOT renderable until these errors are fixed.');\n  }\n  const outDir")
wr(p, s)
