import {fit, Reveal} from './Lettering';
import {C, clamp01, easeInOut, easeOut, FACE, FONT, LETTER as K, TYPE} from './theme';

// Documents on screen (T12): a page of real lines from the beat sheet, in a typewriter face so every highlight and
// redaction bar lands on the exact words. Lines never overflow: the type shrinks by up to 25%; past that the
// checker warns (see docFit). Nothing is written by the engine except the page furniture.
export const DOC_TYPES = ['letter', 'treaty', 'decree', 'contract', 'ledger_page', 'court_filing', 'bill', 'memo', 'receipt', 'report_cover'] as const;
export const STAMPS = ['APPROVED', 'DENIED', 'CLASSIFIED', 'RECEIVED', 'PAID', 'VOID'] as const;
export type DocSpec = {
  type: (typeof DOC_TYPES)[number];
  heading?: string;
  meta?: string[]; // small lines under the heading: to, from, date, case number
  lines: string[];
  highlights?: {line: number; from?: number; to?: number; at?: number}[]; // word range on a line (0-based, `to` inclusive); whole line if left out
  redactions?: {line: number; from?: number; to?: number; label?: boolean; at?: number}[];
  stamps?: {text: (typeof STAMPS)[number]; at?: number; x?: number; y?: number; tilt?: number}[];
  signature?: {name: string; at?: number};
  torn?: boolean;
  aged?: boolean;
  at?: number;
};
const ink = {stroke: C.ink, strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const PAGE = {w: 980, h: 960, pad: 86};
const narrow = (type: DocSpec['type']) => type === 'receipt';
const BASE = 42;
const pageH = (type: DocSpec['type']) => (narrow(type) ? 760 : PAGE.h);
// The type size the page will use and whether the longest line still overflows after the 25% shrink.
export const docFit = (doc: DocSpec) => { const w = (narrow(doc.type) ? 520 : PAGE.w) - PAGE.pad * 2, longest = doc.lines.reduce((a, l) => (l.length > a.length ? l : a), ''); const f = fit(longest, w, BASE, 'mono');
  const rows = doc.lines.length, room = pageH(doc.type) - 300 - (doc.meta?.length ?? 0) * 40 - (doc.type === 'report_cover' ? 120 : 0) - (doc.signature ? 150 : 0), lead = Math.min(f.size * 1.55, room / Math.max(1, rows)); return {size: Math.min(f.size, lead / 1.3), lead, over: f.over || lead / 1.3 < TYPE.small * 0.9}; };
const span = (line: string, from: number | undefined, to: number | undefined, size: number): [number, number] => {
  const words = [...line.matchAll(/\S+/g)], a = words[from ?? 0], b = words[Math.min(words.length - 1, to ?? words.length - 1)];
  if (!a || !b) return [0, line.length * size * 0.6];
  return [a.index! * size * 0.6, (b.index! + b[0].length) * size * 0.6];
};
const sigPath = (name: string) => { let x = 0, d = 'M0 0'; for (let i = 0; i < Math.min(14, name.length); i++) { const c = name.charCodeAt(i), up = 18 + (c % 5) * 9, w = 20 + (c % 4) * 5; d += name[i] === ' ' ? `m${w} 0` : `q${w * 0.3} ${-up} ${w * 0.6} ${-up * 0.3}t${w * 0.4} ${up * 0.3}`; x += w; } return {d: d + `M-10 26q${x / 2} 16 ${x + 30} -6`, w: x}; };

export const DocumentArt: React.FC<{doc: DocSpec; t: number; id: string; x?: number; y?: number; scale?: number}> = ({doc, t, id, x = 960, y = 540, scale = 1}) => {
  const at = doc.at ?? 0.3, w = narrow(doc.type) ? 520 : PAGE.w, h = pageH(doc.type), {size, lead} = docFit(doc), paper = doc.aged ? K.paperAged : K.paper, left = -w / 2 + PAGE.pad;
  const serif = ['treaty', 'decree', 'letter', 'report_cover'].includes(doc.type), top = -h / 2 + (doc.heading ? 150 : 90) + (doc.meta?.length ?? 0) * 40 + (doc.type === 'report_cover' ? 190 : 90);
  const edge = doc.torn ? `M${-w / 2} ${-h / 2}H${w / 2}V${h / 2 - 30}${[...Array(14)].map((_, i) => `l${-w / 14 / 2} ${i % 2 ? -22 : 26}l${-w / 14 / 2} ${i % 2 ? 18 : -22}`).join('')}Z` : `M${-w / 2} ${-h / 2}H${w / 2}V${h / 2}H${-w / 2}Z`;
  const rise = 1 - easeOut(t / 0.35), lineY = (i: number) => top + i * lead;
  return <g transform={`translate(${x} ${y + rise * 900}) rotate(${-1.5 + rise * 6}) scale(${scale})`}>
    <path d={edge} fill="#000" opacity={0.25} transform="translate(14 18)" />
    <path d={edge} fill={paper} {...ink} />
    <clipPath id={`${id}-pg`}><path d={edge} /></clipPath>
    <g clipPath={`url(#${id}-pg)`}>
      {doc.aged && <g fill={K.paperEdge} opacity={0.5}><ellipse cx={-w * 0.3} cy={-h * 0.36} rx={150} ry={60} /><ellipse cx={w * 0.3} cy={h * 0.3} rx={190} ry={70} /><ellipse cx={-w * 0.1} cy={h * 0.44} rx={130} ry={40} /><rect x={-w / 2} y={-h / 2} width={w} height={h} fill="none" stroke={K.paperEdge} strokeWidth={50} opacity={0.6} /></g>}
      {doc.type === 'ledger_page' && <g stroke={K.paperLine} strokeWidth={2.5}>{doc.lines.map((_, i) => <path key={i} d={`M${-w / 2} ${lineY(i) + size * 0.4}H${w / 2}`} />)}<path d={`M${w / 2 - 240} ${top - 50}V${h / 2}`} stroke={K.stamp} opacity={0.6} /></g>}
      {doc.type === 'bill' && doc.lines.map((_, i) => <text key={i} x={left - 44} y={lineY(i)} textAnchor="end" fontFamily={FACE.mono} fontSize={size * 0.6} fill={C.ink} opacity={0.5}>{i + 1}</text>)}
      {doc.type === 'receipt' && <path d={`M${left} ${top - 50}H${w / 2 - PAGE.pad}`} stroke={C.ink} strokeWidth={3} strokeDasharray="8 8" />}
      {(doc.type === 'treaty' || doc.type === 'decree') && <g><rect x={-w / 2 + 34} y={-h / 2 + 34} width={w - 68} height={h - 68} fill="none" stroke={K.line} strokeWidth={4} /><rect x={-w / 2 + 46} y={-h / 2 + 46} width={w - 92} height={h - 92} fill="none" stroke={K.line} strokeWidth={1.5} /></g>}
      {doc.type === 'memo' && <path d={`M${left} ${top - 58}H${w / 2 - PAGE.pad}`} stroke={C.ink} strokeWidth={5} />}
      {doc.type === 'court_filing' && <path d={`M${left - 30} ${-h / 2}V${h / 2}M${left - 22} ${-h / 2}V${h / 2}`} stroke={K.stamp} strokeWidth={2} opacity={0.6} />}
      {doc.type === 'contract' && <path d={`M${left} ${h / 2 - 150}h300M${w / 2 - PAGE.pad - 300} ${h / 2 - 150}h300`} stroke={C.ink} strokeWidth={3} />}
      {doc.type === 'report_cover' && <rect x={-w / 2} y={-h / 2} width={w} height={210} fill={K.plate} />}
      {doc.heading && <text x={doc.type === 'memo' || doc.type === 'court_filing' ? left : 0} y={-h / 2 + (doc.type === 'report_cover' ? 136 : 124)} textAnchor={doc.type === 'memo' || doc.type === 'court_filing' ? 'start' : 'middle'} fontFamily={serif ? FACE.headline : FACE.mono} fontWeight={700}
        fontSize={fit(doc.heading, w - PAGE.pad * 2, doc.type === 'report_cover' ? 64 : 52, serif ? 'serif' : 'mono').size} fill={doc.type === 'report_cover' ? C.white : C.ink} letterSpacing={serif ? 2 : 0}>{doc.type === 'treaty' || doc.type === 'decree' ? doc.heading.toUpperCase() : doc.heading}</text>}
      {(doc.meta ?? []).map((m, i) => <text key={i} x={left} y={-h / 2 + (doc.heading ? 196 : 110) + i * 40} fontFamily={FACE.mono} fontSize={fit(m, w - PAGE.pad * 2, 28, 'mono').size} fill={C.ink} opacity={0.75}>{m}</text>)}
      {(doc.highlights ?? []).map((hl, i) => { const line = doc.lines[hl.line]; if (line === undefined) return null; const [a, b] = span(line, hl.from, hl.to, size), k = easeInOut((t - (hl.at ?? at + 0.8 + i * 0.5)) / 0.4);
        return k <= 0 ? null : <rect key={i} x={left + a - 6} y={lineY(hl.line) - size * 0.84} width={(b - a + 12) * k} height={size * 1.16} fill={K.highlight} rx={4} />; })}
      {doc.lines.map((l, i) => <Reveal key={i} text={l} x={left} y={lineY(i)} t={t} at={at + i * 0.12} size={size} anchor="start" face={FACE.mono} rate={90} />)}
      {(doc.redactions ?? []).map((r, i) => { const line = doc.lines[r.line]; if (line === undefined) return null; const [a, b] = span(line, r.from, r.to, size), k = easeOut((t - (r.at ?? at + 0.2 + i * 0.25)) / 0.2);
        return k <= 0 ? null : <g key={i}><rect x={left + a - 4} y={lineY(r.line) - size * 0.86} width={(b - a + 8) * k} height={size * 1.18} fill={K.redact} />{r.label && k >= 1 && b - a > size * 6 && <text x={left + (a + b) / 2} y={lineY(r.line) - size * 0.1} textAnchor="middle" fontFamily={FACE.mono} fontSize={size * 0.6} fill={C.white}>[redacted]</text>}</g>; })}
      {doc.signature && (() => { const s = sigPath(doc.signature.name), sa = doc.signature.at ?? at + doc.lines.length * 0.12 + 0.6, k = clamp01((t - sa) / 1.1), sx = doc.type === 'contract' ? left + 20 : w / 2 - PAGE.pad - 320, sy = h / 2 - (doc.type === 'contract' ? 170 : 150);
        return <g transform={`translate(${sx} ${sy})`}><path d={s.d} fill="none" stroke={K.inkBlue} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${k} 1`} transform={`scale(${Math.min(1.6, 280 / Math.max(60, s.w))})`} />
          {doc.type !== 'contract' && <path d="M-10 44h320" stroke={C.ink} strokeWidth={2.5} />}<text x={0} y={78} fontFamily={FACE.mono} fontSize={26} fill={C.ink} opacity={0.75}>{doc.signature.name}</text></g>; })()}
    </g>
    {(doc.stamps ?? []).map((s, i) => { const sa = s.at ?? at + 1.6 + i * 0.5; if (t < sa) return null; const k = clamp01((t - sa) / 0.14), sw = 80 + s.text.length * 40, blue = s.text === 'RECEIVED' || s.text === 'PAID', col = blue ? K.stampBlue : K.stamp;
      return <g key={i} transform={`translate(${s.x ?? w * 0.16} ${s.y ?? h * 0.16 + i * 150}) rotate(${s.tilt ?? -12 + i * 9}) scale(${1.7 - 0.7 * easeOut(k)})`} opacity={0.3 + 0.55 * k}>
        <rect x={-sw / 2} y={-58} width={sw} height={116} rx={12} fill="none" stroke={col} strokeWidth={10} strokeDasharray="70 3 26 2 100 4" /><rect x={-sw / 2 + 14} y={-44} width={sw - 28} height={88} rx={7} fill="none" stroke={col} strokeWidth={3} />
        <text y={26} textAnchor="middle" fontFamily={FONT} fontSize={74} fill={col} letterSpacing={6}>{s.text}</text></g>; })}
  </g>;
};
