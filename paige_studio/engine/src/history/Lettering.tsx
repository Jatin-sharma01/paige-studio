import './fonts';
import {C, clamp01, easeInOut, easeOut, FACE, FONT, H, LETTER as K, pop, TYPE, W} from './theme';
import type {Tone} from './types';

// The lettering layer (T12): one type scale, text fitting, reveal mechanics, tags and marks. Tags and marks can
// sit over any shot (`tags`, `marks` on the shot). No reveal makes a sound: the owner removed the slam sound.

// Width of hand-lettered text, the same estimate layout.ts uses; mono is exact at 0.6 em.
export const textWidth = (text: string, size: number, face: 'hand' | 'mono' | 'serif' | 'small' = 'hand') => text.length * size * (face === 'mono' ? 0.6 : face === 'serif' ? 0.56 : face === 'small' ? 0.52 : 0.47);
// Shrinks text to fit a width, by at most 25%. `over` means it still does not fit and the checker should warn.
export const fit = (text: string, max: number, size: number, face: 'hand' | 'mono' | 'serif' | 'small' = 'hand', floor = 0.75) => {
  const need = textWidth(text, size, face);
  if (need <= max) return {size, over: false};
  const k = max / need;
  return {size: size * Math.max(floor, k), over: k < floor};
};
// Breaks text into lines no wider than `max`, never splitting a word.
export const wrap = (text: string, max: number, size: number, face: 'hand' | 'mono' | 'serif' | 'small' = 'hand'): string[] => {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      if (line && textWidth(`${line} ${word}`, size, face) > max) { out.push(line); line = word; } else line = line ? `${line} ${word}` : word;
    }
    out.push(line);
  }
  return out;
};
export const toneColour = (tone?: Tone) => (tone ? {ink: C.ink, red: C.red, green: C.green, yellow: C.yellow, blue: C.blue, purple: C.purple, white: C.white}[tone] : C.ink);
const ink = {stroke: C.ink, strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

// Text that arrives by letter, by word, or all at once with a quick settle ("slam", silent).
export type RevealMode = 'letters' | 'words' | 'slam';
export const Reveal: React.FC<{text: string; x: number; y: number; t: number; at?: number; size?: number; mode?: RevealMode; anchor?: 'start' | 'middle' | 'end'; fill?: string; face?: string; outline?: boolean; rate?: number; weight?: number; spacing?: number}> =
  ({text, x, y, t, at = 0, size = TYPE.body, mode = 'letters', anchor = 'middle', fill = C.ink, face = FONT, outline, rate, weight, spacing}) => {
    if (t < at) return null;
    const words = text.split(' ');
    const n = mode === 'letters' ? Math.floor((t - at) * (rate ?? 30)) : mode === 'words' ? words.slice(0, Math.floor((t - at) * (rate ?? 4)) + 1).join(' ').length : text.length;
    const k = mode === 'slam' ? 1 + (1 - easeOut((t - at) / 0.14)) * 0.5 : 1;
    return <text x={x} y={y} transform={k !== 1 ? `translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})` : undefined} textAnchor={anchor} fontFamily={face} fontSize={size} fontWeight={weight} letterSpacing={spacing} fill={fill}
      stroke={outline ? C.ink : 'none'} strokeWidth={outline ? size * 0.14 : 0} paintOrder="stroke" strokeLinejoin="round" style={{whiteSpace: 'pre'}}>
      <tspan>{text.slice(0, Math.min(text.length, n))}</tspan><tspan fill="none" stroke="none">{text.slice(Math.min(text.length, n))}</tspan>
    </text>;
  };
// A number that rolls up to its value. Keeps any prefix, suffix and thousands commas of the written value.
export const rolled = (value: string, k: number) => { const m = value.match(/^([^\d-]*)(-?[\d,]*\.?\d+)(.*)$/); if (!m) return value; const target = Number(m[2].replace(/,/g, '')), dec = (m[2].split('.')[1] ?? '').length, v = target * clamp01(k);
  return `${m[1]}${m[2].includes(',') ? Number(v.toFixed(dec)).toLocaleString('en-US', {minimumFractionDigits: dec, maximumFractionDigits: dec}) : v.toFixed(dec)}${m[3]}`; };

export type Mark = {at: number; kind: 'underline' | 'circle' | 'arrow' | 'strike'; x: number; y: number; w?: number; h?: number; from?: [number, number]; tone?: Tone};
export const MarkArt: React.FC<{m: Mark; t: number}> = ({m, t}) => {
  if (t < m.at) return null;
  const k = easeInOut((t - m.at) / 0.35), col = toneColour(m.tone ?? 'red'), w = m.w ?? 300, h = m.h ?? 90;
  if (m.kind === 'underline' || m.kind === 'strike') { const y = m.kind === 'strike' ? m.y : m.y + 14; return <path d={`M${m.x - w / 2} ${y}q${w * 0.25} ${m.kind === 'strike' ? -6 : 10} ${w * 0.5} 0t${w * 0.5} 0`} fill="none" stroke={col} strokeWidth={m.kind === 'strike' ? 9 : 10} strokeLinecap="round" pathLength={1} strokeDasharray={`${k} 1`} />; }
  if (m.kind === 'circle') return <ellipse cx={m.x} cy={m.y} rx={w / 2} ry={h / 2} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={`${k} 1`} transform={`rotate(-4 ${m.x} ${m.y})`} />;
  const [fx, fy] = m.from ?? [m.x - 260, m.y - 180], dx = m.x - fx, dy = m.y - fy, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, hx = fx + dx * k, hy = fy + dy * k;
  return <g><path d={`M${fx} ${fy}Q${(fx + m.x) / 2 - uy * 60} ${(fy + m.y) / 2 + ux * 60} ${m.x - ux * 24} ${m.y - uy * 24}`} fill="none" stroke={col} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={`${k} 1`} />
    {k > 0.9 && <path d={`M${hx} ${hy}l${-ux * 40 - uy * 24} ${-uy * 40 + ux * 24}l${uy * 48} ${-ux * 48}Z`} fill={col} stroke={col} strokeWidth={4} strokeLinejoin="round" />}</g>;
};

export type Tag = {at: number; until?: number; x?: number; y?: number} & (
  | {kind: 'lower_third'; name: string; office?: string}
  | {kind: 'speech' | 'thought' | 'shout'; text: string; tail?: 'left' | 'right'}
  | {kind: 'sticky'; text: string}
  | {kind: 'location'; text: string}
  | {kind: 'number'; text: string; label?: string}
  | {kind: 'source'; text: string}
);
const burst = (rx: number, ry: number, n = 16) => [...Array(n * 2)].map((_, i) => { const a = (i / (n * 2)) * Math.PI * 2, q = i % 2 ? 0.8 : 1.06; return `${i ? 'L' : 'M'}${(Math.cos(a) * rx * q).toFixed(1)} ${(Math.sin(a) * ry * q).toFixed(1)}`; }).join('') + 'Z';
export const TagArt: React.FC<{tag: Tag; t: number}> = ({tag, t}) => {
  if (t < tag.at || (tag.until !== undefined && t >= tag.until)) return null;
  const k = pop(t, tag.at), slide = easeOut((t - tag.at) / 0.3);
  switch (tag.kind) {
    case 'lower_third': { const x = tag.x ?? 110, y = tag.y ?? 880, w = Math.max(textWidth(tag.name, TYPE.title), textWidth(tag.office ?? '', TYPE.label)) + 90;
      return <g transform={`translate(${x - (1 - slide) * 700} ${y})`}><rect x={0} y={0} width={w} height={tag.office ? 136 : 92} rx={14} fill={K.plate} {...ink} /><rect x={0} y={0} width={18} height={tag.office ? 136 : 92} fill={K.accent} {...ink} />
        <Reveal text={tag.name} x={44} y={62} t={t} at={tag.at + 0.15} size={TYPE.title} anchor="start" fill={C.white} />{tag.office && <text x={44} y={112} fontFamily={FONT} fontSize={TYPE.label} fill={K.plateSoft}>{tag.office}</text>}</g>; }
    case 'speech': case 'thought': case 'shout': { const x = tag.x ?? W / 2, y = tag.y ?? 240, lines = wrap(tag.text, 560, TYPE.body), w = Math.max(...lines.map((l) => textWidth(l, TYPE.body))) + 90, h = lines.length * 60 + 60, left = tag.tail !== 'right', shout = tag.kind === 'shout';
      return <g transform={`translate(${x} ${y}) scale(${k})`}>
        {shout ? <path d={burst(w / 2 + 30, h / 2 + 26)} fill={K.shout} {...ink} strokeWidth={5} /> : <>
          {tag.kind === 'speech' ? <path d={`M${left ? -w * 0.2 : w * 0.2} ${h / 2 - 4}l${left ? -50 : 50} 70l${left ? 80 : -80} -70Z`} fill={C.white} {...ink} strokeWidth={5} /> : [0, 1, 2].map((i) => <circle key={i} cx={(left ? -1 : 1) * (w * 0.2 + i * 34)} cy={h / 2 + 22 + i * 30} r={20 - i * 6} fill={C.white} {...ink} strokeWidth={5} />)}
          <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={tag.kind === 'thought' ? h / 2 : 26} fill={C.white} {...ink} strokeWidth={5} />
          {tag.kind === 'speech' && <path d={`M${left ? -w * 0.2 + 6 : w * 0.2 - 6} ${h / 2 - 6}h${left ? 60 : -60}`} stroke={C.white} strokeWidth={10} />}</>}
        {lines.map((l, i) => <text key={i} x={0} y={-h / 2 + 68 + i * 60} textAnchor="middle" fontFamily={FONT} fontSize={shout ? TYPE.body * 1.1 : TYPE.body} fill={C.ink}>{shout ? l.toUpperCase() : l}</text>)}</g>; }
    case 'sticky': { const x = tag.x ?? 1560, y = tag.y ?? 300, lines = wrap(tag.text, 250, TYPE.label);
      return <g transform={`translate(${x} ${y}) rotate(${-5 + (1 - k) * -20}) scale(${k})`}><path d="M-150 -150h300v250l-50 50h-250Z" fill={K.sticky} {...ink} /><path d="M100 150v-50h50Z" fill={K.stickyFold} {...ink} /><rect x={-40} y={-168} width={80} height={34} fill={K.tape} opacity={0.8} />
        {lines.slice(0, 5).map((l, i) => <text key={i} x={0} y={-80 + i * 46} textAnchor="middle" fontFamily={FONT} fontSize={TYPE.label} fill={C.ink}>{l}</text>)}</g>; }
    case 'location': { const x = tag.x ?? 1810, y = tag.y ?? 50, w = textWidth(tag.text, TYPE.label) + 96;
      return <g transform={`translate(${x - w + (1 - slide) * 500} ${y - 26})`}><rect width={w} height={56} rx={10} fill={K.plate} opacity={0.94} /><path d="M30 12c-11 0 -17 8 -17 16c0 10 17 22 17 22s17 -12 17 -22c0 -8 -6 -16 -17 -16Z" fill={K.accent} stroke={C.white} strokeWidth={2.5} /><circle cx={30} cy={28} r={5} fill={C.white} />
        <text x={62} y={39} fontFamily={FONT} fontSize={TYPE.label} fill={C.white}>{tag.text}</text></g>; }
    case 'number': { const x = tag.x ?? W / 2, y = tag.y ?? 200, w = Math.max(textWidth(tag.text, TYPE.display), textWidth(tag.label ?? '', TYPE.label)) + 80;
      return <g transform={`translate(${x} ${y}) scale(${k})`}><rect x={-w / 2} y={-80} width={w} height={tag.label ? 176 : 130} rx={22} fill={K.chip} {...ink} strokeWidth={6} /><text y={24} textAnchor="middle" fontFamily={FONT} fontSize={TYPE.display} fill={K.accent}>{rolled(tag.text, (t - tag.at) / 0.9)}</text>
        {tag.label && <text y={76} textAnchor="middle" fontFamily={FONT} fontSize={TYPE.label} fill={C.ink}>{tag.label}</text>}</g>; }
    case 'source': { const s = `Source: ${tag.text}`, x = tag.x ?? 30, y = tag.y ?? H - 30; return <g opacity={easeOut((t - tag.at) / 0.3)}><rect x={x} y={y - 32} width={textWidth(s, TYPE.small, 'small') + 28} height={44} rx={8} fill={K.plate} opacity={0.88} /><text x={x + 14} y={y - 1} fontFamily={FACE.small} fontSize={TYPE.small} fill={C.white}>{s}</text></g>; }
  }
};
export const TagLayer: React.FC<{tags?: Tag[]; marks?: Mark[]; t: number}> = ({tags, marks, t}) => !tags?.length && !marks?.length ? null :
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>{(marks ?? []).map((m, i) => <MarkArt key={`m${i}`} m={m} t={t} />)}{(tags ?? []).map((tag, i) => <TagArt key={i} tag={tag} t={t} />)}</svg>;
