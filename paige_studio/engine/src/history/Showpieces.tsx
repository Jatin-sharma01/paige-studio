import {actorAt, lookOf, Person} from './Cast';
import {Label, Pop} from './devices';
import {Prop} from './props';
import {C, clamp01, easeInOut, easeOut, FONT, H, pop, W} from './theme';
import type {Tone} from './types';
import {toneOf} from './devices';

// Showpieces: full-frame animated explainers first drawn for Video 14 (the health-reform votes). They are explain
// kinds, so a beat sheet writes {"template": "explain", "kind": "rollcall", ...}. Every word and number shown comes
// from the sheet; the piece only arranges and animates it.
//   rollcall  a chamber of seats that fill bloc by bloc while two counters run; a threshold line; seats can flip
//   route     a line map of a bill's journey; the bill (a little rolled paper on legs) walks from stop to stop
//   gears     linked gears, one per named part; when they turn, they all turn
//   race      runners on a track: a short phrase sprints, a thick book plods
//   beam      a dark stage with one spotlight that can only light one thing at a time

// show: legend text used as written (no number put in front); pulseAt: the bloc's seats light up and pulse at this time, but count only from `at`
type Bloc = {label: string; count: number; colour?: string; side?: 'yes' | 'no' | 'other'; at?: number; show?: string; pulseAt?: number};
type Stop = {label: string; sub?: string; state?: 'done' | 'ahead' | 'shut'; at?: number; dim?: boolean};
export type PieceBody =
  | {kind: 'rollcall'; blocs: Bloc[]; sides?: [string, string]; need?: number; needLabel?: string; verdict?: {text: string; at: number; tone?: Tone}; flip?: {bloc: number; count: number; colour: string; at: number; label?: string}; counters?: boolean}
  | {kind: 'route'; stops: Stop[]; token?: {from: number; to?: number; at?: number; line?: 'main' | 'branch'}; branch?: {from: number; label?: string; stops: Stop[]; at?: number}; banner?: {text: string; at: number; tone?: Tone}}
  | {kind: 'gears'; gears: {label: string; at?: number; tone?: Tone}[]; turn?: {at: number}; jam?: {at: number}}
  | {kind: 'race'; runners: {label: string; kind: 'phrase' | 'book'; text?: string; pace: number; at?: number}[]; start?: {at: number}; finish?: string}
  | {kind: 'beam'; items: {label: string; prop?: string; look?: string; at?: number}[]; moves: {at: number; to: number}[]};

export const PIECE_KINDS = ['rollcall', 'route', 'gears', 'race', 'beam'] as const;
const ink = {stroke: C.ink, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const BLUE = '#3f7fc4';
const RED = '#cf4a3c';
const GOLD = '#e8ae2c';
const GREY = '#d9d0bd';
const sideColour = (b: Bloc) => b.colour ?? (b.side === 'no' ? RED : b.side === 'other' ? GOLD : BLUE);

// ---------- rollcall ----------
const seatsFor = (n: number) => {
  const rows = n <= 30 ? 2 : n <= 60 ? 3 : n <= 120 ? 5 : n <= 250 ? 8 : 11;
  const r0 = n <= 30 ? 330 : 250;
  const r1 = 640;
  const radii = [...Array(rows)].map((_, k) => r0 + ((r1 - r0) * k) / Math.max(1, rows - 1));
  const sum = radii.reduce((a, b) => a + b, 0);
  const raw = radii.map((r) => (n * r) / sum);
  const counts = raw.map(Math.floor);
  let left = n - counts.reduce((a, b) => a + b, 0);
  const order = raw.map((v, i) => [v - Math.floor(v), i] as const).sort((a, b) => b[0] - a[0]);
  for (let i = 0; left > 0; i++, left--) counts[order[i % rows][1]]++;
  const seats: {x: number; y: number; a: number; r: number}[] = [];
  radii.forEach((r, k) => {
    for (let j = 0; j < counts[k]; j++) {
      const a = counts[k] === 1 ? Math.PI / 2 : Math.PI - (Math.PI * j) / (counts[k] - 1);
      seats.push({x: 960 + r * Math.cos(a), y: 930 - r * Math.sin(a), a, r});
    }
  });
  seats.sort((p, q) => q.a - p.a || p.r - q.r);
  const size = Math.min(((r1 - r0) / Math.max(1, rows - 1)) * 0.42, ((Math.PI * r0) / Math.max(1, counts[0])) * 0.44, 30);
  return {seats, size};
};

const flipLines = (text: string) => {
  const words = text.split(' ');
  const lines: string[] = [];
  for (const w of words) {
    if (lines.length && (lines[lines.length - 1] + ' ' + w).length <= 19) lines[lines.length - 1] += ' ' + w;
    else lines.push(w);
  }
  return lines;
};

const RollCall: React.FC<{p: Extract<PieceBody, {kind: 'rollcall'}>; t: number}> = ({p, t}) => {
  const n = p.blocs.reduce((s, b) => s + b.count, 0);
  const {seats, size} = seatsFor(n);
  const names = p.sides ?? ['yes', 'no'];
  let cursor = 0;
  const tally = {yes: 0, no: 0, other: 0};
  const dots: React.ReactNode[] = [];
  const legend: React.ReactNode[] = [];
  const legendW = Math.min(420, 1700 / p.blocs.length);
  p.blocs.forEach((b, bi) => {
    const at = b.at ?? 0;
    const fill = Math.min(1.1, 0.25 + b.count * 0.012);
    const shown = t < at ? 0 : Math.min(b.count, Math.ceil(b.count * clamp01((t - at) / fill)));
    const flipped = p.flip && p.flip.bloc === bi && t >= p.flip.at ? p.flip.count : 0;
    const side = b.side ?? 'yes';
    tally[side] += shown - (side === 'yes' ? flipped : 0);
    if (flipped) tally.no += flipped;
    for (let j = 0; j < b.count; j++) {
      const s = seats[cursor + j];
      const pulse = b.pulseAt !== undefined && t >= b.pulseAt && t < at ? 1 + 0.45 * Math.sin(clamp01((t - b.pulseAt) / 0.6) * Math.PI) : 1;
      const lit = j < shown || (b.pulseAt !== undefined && t >= b.pulseAt);
      const isFlip = lit && flipped > 0 && j >= b.count - flipped;
      const k = lit ? pop(t, at + (j / b.count) * fill, 0.2) : 1;
      const kf = isFlip ? 1 + 0.9 * Math.max(0, 1 - (t - p.flip!.at) / 0.5) : 1;
      dots.push(<circle key={`${bi}_${j}`} cx={s.x} cy={s.y} r={size * (lit ? Math.max(0.6, k) : 0.82) * kf * pulse} fill={isFlip ? p.flip!.colour : lit ? sideColour(b) : GREY} strokeWidth={Math.max(2, size * 0.16)} {...ink} opacity={lit ? 1 : 0.55} />);
    }
    cursor += b.count;
    const lx = 960 + (bi - (p.blocs.length - 1) / 2) * legendW;
    const legendAt = Math.min(at, b.pulseAt ?? at);
    if (t >= legendAt && (b.label || b.show))
      legend.push(
        <g key={bi}>
          <circle cx={lx - legendW / 2 + 40} cy={1010} r={16} fill={sideColour(b)} strokeWidth={4} {...ink} />
          <Label x={lx - legendW / 2 + 68} y={1026} text={b.show ?? `${b.count} ${b.label}`} t={t} at={legendAt} size={46} anchor="start" />
        </g>,
      );
  });
  const need = p.need;
  let needLine: React.ReactNode = null;
  if (need && need > 0 && need < n) {
    const a = (seats[need - 1].a + seats[need].a) / 2;
    needLine = (
      <g>
        <line x1={960 + 200 * Math.cos(a)} y1={930 - 200 * Math.sin(a)} x2={960 + 720 * Math.cos(a)} y2={930 - 720 * Math.sin(a)} stroke={C.ink} strokeWidth={7} strokeDasharray="18 14" />
        <Label x={960 + 760 * Math.cos(a)} y={930 - 760 * Math.sin(a)} text={p.needLabel ?? `${need} needed`} t={t} at={0.2} size={48} colour={C.red} />
      </g>
    );
  }
  const big = (x: number, v: number, name: string, colour: string, anchor: 'start' | 'end') => (
    <g>
      <text x={x} y={330} fontFamily={FONT} fontSize={190} textAnchor={anchor} fill={colour} stroke={C.ink} strokeWidth={5} paintOrder="stroke">{v}</text>
      <text x={x} y={392} fontFamily={FONT} fontSize={52} textAnchor={anchor} fill={C.ink}>{name}</text>
    </g>
  );
  const hasNo = p.blocs.some((b) => b.side === 'no');
  return (
    <g>
      <path d="M250 948 A710 710 0 0 1 1670 948 Z" fill="#e4dac4" opacity={0.6} />
      <rect x={830} y={900} width={260} height={56} rx={12} fill="#a8713a" strokeWidth={6} {...ink} />
      {dots}
      {needLine}
      {p.counters === false ? null : big(120, tally.yes, names[0], BLUE, 'start')}
      {p.counters === false || !hasNo ? null : big(1800, tally.no, names[1], RED, 'end')}
      {legend}
      {p.flip?.label && t >= p.flip.at ? flipLines(p.flip.label).map((line, i) => <Label key={i} x={120} y={470 + i * 52} text={line} t={t} at={p.flip!.at + i * 0.3} size={44} colour={C.red} anchor="start" />) : null}
      {p.verdict && t >= p.verdict.at ? (
        <g transform={`translate(960 610) rotate(-7) scale(${pop(t, p.verdict.at, 0.22)})`}>
          <rect x={-290} y={-70} width={580} height={140} rx={16} fill="#fbf3e2" stroke={toneOf(p.verdict.tone ?? 'green')} strokeWidth={12} />
          <text x={0} y={30} fontFamily={FONT} fontSize={96} textAnchor="middle" fill={toneOf(p.verdict.tone ?? 'green')} letterSpacing={8}>{p.verdict.text.toUpperCase()}</text>
        </g>
      ) : null}
    </g>
  );
};

// ---------- route ----------
// The bill: a rolled sheet with a face and two legs. `walk` swings the legs.
const BillToken: React.FC<{t: number; walk: number; sad?: boolean}> = ({t, walk, sad}) => {
  const sw = Math.sin(t * 16) * 16 * walk;
  const bob = Math.abs(Math.sin(t * 16)) * 8 * walk + Math.sin(t * 2.4) * 3;
  return (
    <g transform={`translate(0 ${-bob})`}>
      <line x1={-16} y1={-34} x2={-16 + sw} y2={0} strokeWidth={8} {...ink} />
      <line x1={16} y1={-34} x2={16 - sw} y2={0} strokeWidth={8} {...ink} />
      <rect x={-46} y={-150} width={92} height={120} rx={8} fill="#fffaf0" strokeWidth={6} {...ink} />
      <rect x={-54} y={-160} width={108} height={26} rx={13} fill="#efe0bd" strokeWidth={6} {...ink} />
      {[-112, -100].map((y) => <line key={y} x1={-28} y1={y} x2={28} y2={y} stroke="#b9ab8c" strokeWidth={4} />)}
      <circle cx={-16} cy={-78} r={6} fill={C.ink} />
      <circle cx={16} cy={-78} r={6} fill={C.ink} />
      <path d={sad ? 'M-14 -50 Q0 -62 14 -50' : 'M-14 -58 Q0 -44 14 -58'} fill="none" strokeWidth={5} {...ink} />
      <circle cx={34} cy={-40} r={13} fill={C.red} strokeWidth={4} {...ink} />
    </g>
  );
};

const Route: React.FC<{p: Extract<PieceBody, {kind: 'route'}>; t: number}> = ({p, t}) => {
  const n = p.stops.length;
  const y0 = p.branch ? 500 : 520;
  const xs = (count: number, i: number, a = 230, b = 1690) => (count === 1 ? (a + b) / 2 : a + ((b - a) * i) / (count - 1));
  const main = p.stops.map((_, i) => [xs(n, i), y0] as [number, number]);
  const br = p.branch;
  const bx0 = br ? main[br.from][0] : 0;
  const branchPts = br ? br.stops.map((_, i) => [xs(br.stops.length, i, 620, 1690), 850] as [number, number]) : [];
  const firstAhead = p.stops.findIndex((s) => (s.state ?? 'ahead') === 'ahead');
  const stop = (s: Stop, [x, y]: [number, number], i: number, colour: string, up: boolean, pulse = false, pts = n) => {
    const at = s.at ?? 0;
    const k = t < at || s.dim ? 0 : 1;
    const state = s.state ?? 'ahead';
    const many = n > 5;
    const fs = many ? 40 : 50;
    const ly = up ? y - 310 : y + 104;
    const edge = !many && pts > 1 ? (i === 0 ? 'start' : i === pts - 1 ? 'end' : 'middle') : 'middle';
    const lx = edge === 'start' ? x - 44 : edge === 'end' ? x + 44 : x;
    return (
      <g key={`${colour}${i}`}>
        {pulse ? <circle cx={x} cy={y} r={46 + ((t * 0.9) % 1) * 46} fill="none" stroke={C.red} strokeWidth={7} opacity={1 - ((t * 0.9) % 1)} /> : null}
        <circle cx={x} cy={y} r={34} fill={state === 'done' ? '#4f9d69' : state === 'shut' ? RED : '#fffaf0'} strokeWidth={9} stroke={state === 'ahead' ? colour : C.ink} opacity={0.35 + 0.65 * k} />
        {state === 'done' ? <path d={`M${x - 15} ${y + 1} l11 12 l20 -24`} fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /> : null}
        {state === 'shut' ? <path d={`M${x - 13} ${y - 13} l26 26 M${x + 13} ${y - 13} l-26 26`} stroke="#fff" strokeWidth={8} strokeLinecap="round" /> : null}
        <Label x={lx} y={ly} text={s.label} t={t} at={at} size={fs} anchor={edge as 'start' | 'middle' | 'end'} />
        {s.sub ? <Label x={lx} y={ly + (many ? 44 : 52)} text={s.sub} t={t} at={at + 0.15} size={many ? 34 : 42} anchor={edge as 'start' | 'middle' | 'end'} colour={state === 'shut' ? C.red : C.blue} /> : null}
      </g>
    );
  };
  const tok = p.token;
  let token: React.ReactNode = null;
  if (tok) {
    const pts = tok.line === 'branch' ? branchPts : main;
    const a = pts[Math.min(pts.length - 1, tok.from)];
    const b = pts[Math.min(pts.length - 1, tok.to ?? tok.from)];
    const span = Math.max(0.5, Math.abs(b[0] - a[0]) / 520);
    const k = tok.to === undefined ? 0 : easeInOut((t - (tok.at ?? 0)) / span);
    const walking = k > 0 && k < 1 ? 1 : 0;
    const shut = (tok.line === 'branch' ? br!.stops : p.stops)[tok.to ?? tok.from]?.state === 'shut';
    token = (
      <g transform={`translate(${a[0] + (b[0] - a[0]) * k} ${a[1] - 40})`}>
        <BillToken t={t} walk={walking} sad={shut && k >= 1} />
      </g>
    );
  }
  const brK = br ? easeOut((t - (br.at ?? 0)) / 0.6) : 0;
  return (
    <g>
      <path d={`M${main[0][0] - 90} ${y0} H${main[n - 1][0] + 90}`} stroke={C.ink} strokeWidth={34} strokeLinecap="round" />
      <path d={`M${main[0][0] - 90} ${y0} H${main[n - 1][0] + 90}`} stroke={BLUE} strokeWidth={20} strokeLinecap="round" />
      {br && brK > 0 ? (
        <g>
          {[[C.ink, 34], ['#e08a2c', 20]].map(([c, w]) => (
            <path key={String(w)} d={`M${bx0} ${y0} V850 M520 850 H1780`} fill="none" stroke={String(c)} strokeWidth={Number(w)} strokeLinecap="round" pathLength={1} strokeDasharray={`${brK} 1`} />
          ))}
          {br.label ? <Label x={120} y={1040} text={br.label} anchor="start" t={t} at={br.at ?? 0} size={46} colour="#b5651d" /> : null}
          {brK >= 1 ? br.stops.map((s, i) => stop({...s, at: s.at ?? br.at}, branchPts[i], i, '#e08a2c', false, false, 9)) : null}
        </g>
      ) : null}
      {p.stops.map((s, i) => stop(s, main[i], i, BLUE, Boolean(br), i === firstAhead))}
      {token}
      {p.banner && t >= p.banner.at ? <Label x={br ? 560 : 960} y={br ? 690 : 860} text={p.banner.text} t={t} at={p.banner.at} size={66} colour={toneOf(p.banner.tone ?? 'red')} /> : null}
    </g>
  );
};

// ---------- gears ----------
const gearPath = (r: number, teeth: number, tooth: number) => {
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const step = (Math.PI * 2) / teeth;
    const pt = (ang: number, rad: number) => `${(rad * Math.cos(ang)).toFixed(1)} ${(rad * Math.sin(ang)).toFixed(1)}`;
    d += `${i ? 'L' : 'M'}${pt(a, r)} L${pt(a + step * 0.14, r + tooth)} L${pt(a + step * 0.42, r + tooth)} L${pt(a + step * 0.56, r)} `;
  }
  return d + 'Z';
};
const GEAR_FILL: Record<string, string> = {ink: '#9aa7b4', blue: '#7fa9d6', red: '#dc8377', green: '#86b894', yellow: '#ecc866', purple: '#a98fc9', white: '#f1ead9'};

const Gears: React.FC<{p: Extract<PieceBody, {kind: 'gears'}>; t: number}> = ({p, t}) => {
  const n = p.gears.length;
  const r = n > 4 ? 138 : 158;
  const tooth = 26;
  const pitch = r + tooth * 0.5;
  const dy = 70;
  const dx = Math.sqrt((2 * pitch) ** 2 - (2 * dy) ** 2);
  const x0 = 960 - (dx * (n - 1)) / 2;
  const turn = p.turn?.at ?? 0;
  const jam = p.jam?.at;
  const run = (u: number) => (u <= 0 ? 0 : u < 1 ? (u * u) / 2 : u - 0.5);
  const angle = (run(t - turn) - (jam !== undefined && t > jam ? run(t - jam) - Math.sin(Math.min(1.2, t - jam) * 26) * 0.012 : 0)) * 70;
  const teeth = 12;
  const tones: Tone[] = ['blue', 'yellow', 'green', 'red', 'purple'];
  return (
    <g>
      {p.gears.map((g, i) => {
        const at = g.at ?? 0;
        const k = pop(t, at, 0.3);
        if (k <= 0) return null;
        const x = x0 + i * dx;
        const y = 590 + (i % 2 ? dy : -dy);
        const rot = (i % 2 ? -1 : 1) * angle + (i % 2 ? 360 / teeth / 2 : 0);
        const up = i % 2 === 0;
        return (
          <g key={i}>
            <g transform={`translate(${x} ${y}) scale(${k}) rotate(${rot})`}>
              <path d={gearPath(r, teeth, tooth)} fill={GEAR_FILL[g.tone ?? tones[i % 5]]} strokeWidth={7} {...ink} />
              <circle r={r * 0.62} fill="none" stroke={C.ink} strokeWidth={5} opacity={0.35} />
              {[0, 1, 2, 3].map((s) => <circle key={s} cx={r * 0.4 * Math.cos((s * Math.PI) / 2)} cy={r * 0.4 * Math.sin((s * Math.PI) / 2)} r={r * 0.13} fill="#efe7d6" strokeWidth={5} {...ink} />)}
              <circle r={r * 0.16} fill={C.ink} />
            </g>
            <Label x={x} y={up ? y - r - 64 : y + r + 104} text={g.label} t={t} at={at + 0.1} size={52} />
          </g>
        );
      })}
    </g>
  );
};

// ---------- race ----------
const Legs: React.FC<{t: number; speed: number; len?: number}> = ({t, speed, len = 60}) => {
  const sw = Math.sin(t * speed) * 26;
  return (
    <g>
      <line x1={-18} y1={0} x2={-18 + sw} y2={len} strokeWidth={9} {...ink} />
      <line x1={18} y1={0} x2={18 - sw} y2={len} strokeWidth={9} {...ink} />
    </g>
  );
};

const Race: React.FC<{p: Extract<PieceBody, {kind: 'race'}>; t: number}> = ({p, t}) => {
  const n = p.runners.length;
  const start = p.start?.at ?? 0.4;
  const laneH = Math.min(300, 640 / n);
  const top = 300;
  const x0 = Math.min(760, 240 + Math.max(...p.runners.map((r) => r.label.length)) * 21);
  return (
    <g>
      <rect x={90} y={top - 20} width={1740} height={laneH * n + 40} rx={26} fill="#c9785a" strokeWidth={7} {...ink} />
      {[...Array(n + 1)].map((_, i) => <line key={i} x1={110} y1={top + i * laneH} x2={1810} y2={top + i * laneH} stroke="#fff6e6" strokeWidth={6} strokeDasharray={i === 0 || i === n ? undefined : '34 26'} />)}
      {[...Array(8)].map((_, i) => [0, 1].map((c) => <rect key={`${i}${c}`} x={1660 + c * 30} y={top + (i * laneH * n) / 8} width={30} height={(laneH * n) / 8} fill={(i + c) % 2 ? C.ink : '#fff'} />))}
      {p.finish ? <Label x={1690} y={top - 44} text={p.finish} t={t} at={0} size={50} /> : null}
      {p.runners.map((r, i) => {
        const at = r.at ?? 0;
        if (t < at) return null;
        const going = clamp01(r.pace * Math.max(0, t - Math.max(start, at)));
        const x = x0 + easeInOut(going) * (1570 - x0);
        const moving = going > 0 && going < 1;
        const y = top + i * laneH + laneH - 74;
        const bob = moving ? Math.abs(Math.sin(t * (r.kind === 'phrase' ? 18 : 7))) * (r.kind === 'phrase' ? 14 : 5) : 0;
        const w = Math.max(200, (r.text ?? '').length * 30 + 70);
        return (
          <g key={i}>
            <g transform={`translate(${x} ${y - bob})`}>
              <Legs t={moving ? t : 0} speed={r.kind === 'phrase' ? 18 : 7} />
              {r.kind === 'phrase' ? (
                <g>
                  <path d={`M${-w / 2} -130 h${w} a26 26 0 0 1 26 26 v70 a26 26 0 0 1 -26 26 h${-w} a26 26 0 0 1 -26 -26 v-70 a26 26 0 0 1 26 -26 Z`} fill="#fffaf0" strokeWidth={7} {...ink} />
                  <text x={0} y={-50} fontFamily={FONT} fontSize={66} textAnchor="middle" fill={C.red}>{r.text}</text>
                  {moving ? [0, 1, 2].map((s) => <line key={s} x1={-w / 2 - 50 - s * 40} y1={-110 + s * 36} x2={-w / 2 - 110 - s * 40} y2={-110 + s * 36} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={0.5} />) : null}
                </g>
              ) : (
                <g>
                  <rect x={-110} y={-170} width={220} height={176} rx={10} fill="#7d5a3c" strokeWidth={7} {...ink} />
                  <rect x={-96} y={-160} width={196} height={156} fill="#fffaf0" strokeWidth={4} {...ink} />
                  {[...Array(9)].map((_, s) => <line key={s} x1={-96} y1={-146 + s * 16} x2={100} y2={-146 + s * 16} stroke="#b9ab8c" strokeWidth={3} />)}
                  <rect x={-110} y={-170} width={34} height={176} rx={8} fill="#5f4129" strokeWidth={7} {...ink} />
                  <text x={14} y={-70} fontFamily={FONT} fontSize={Math.min(58, 184 / (Math.max(1, (r.text ?? '').length) * 0.5))} textAnchor="middle" fill={C.ink}>{r.text}</text>
                  {moving ? <path d={`M124 ${-150 + ((t * 60) % 40)} q10 16 0 26 q-10 -10 0 -26`} fill="#8dd5ed" strokeWidth={3} {...ink} /> : null}
                </g>
              )}
            </g>
            <Label x={130} y={top + i * laneH + laneH / 2 + 14} text={r.label} t={t} at={at} size={44} anchor="start" colour="#fff6e6" />
          </g>
        );
      })}
    </g>
  );
};

// ---------- beam ----------
const Beam: React.FC<{p: Extract<PieceBody, {kind: 'beam'}>; t: number; id: string}> = ({p, t, id}) => {
  const n = p.items.length;
  const xs = p.items.map((_, i) => 960 + (i - (n - 1) / 2) * Math.min(520, 1500 / n));
  let x = xs[p.moves[0]?.to ?? 0];
  let lit = p.moves[0]?.to ?? 0;
  p.moves.forEach((m, i) => {
    if (i === 0) return;
    const k = easeInOut((t - m.at) / 0.5);
    x += (xs[m.to] - x) * k;
    if (k > 0.5) lit = m.to;
  });
  const on = t >= (p.moves[0]?.at ?? 0);
  return (
    <g>
      <rect width={W} height={H} fill="#1d2233" />
      <rect x={0} y={860} width={W} height={220} fill="#3b2f2a" />
      <line x1={0} y1={860} x2={W} y2={860} stroke={C.ink} strokeWidth={8} />
      <defs>
        <linearGradient id={`beam${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3c4" stopOpacity={0.75} />
          <stop offset="1" stopColor="#fff3c4" stopOpacity={0.18} />
        </linearGradient>
      </defs>
      {on ? (
        <g>
          <path d={`M${x - 26} 0 L${x - 250} 880 H${x + 250} L${x + 26} 0 Z`} fill={`url(#beam${id})`} />
          <ellipse cx={x} cy={884} rx={250} ry={38} fill="#fff3c4" opacity={0.5} />
        </g>
      ) : null}
      <rect x={x - 60} y={-10} width={120} height={56} rx={12} fill="#555c70" strokeWidth={6} {...ink} />
      {p.items.map((it, i) => {
        const at = it.at ?? 0;
        if (t < at) return null;
        const me = on && lit === i;
        return (
          <g key={i} opacity={me ? 1 : 0.38}>
            <rect x={xs[i] - 120} y={800} width={240} height={70} rx={8} fill="#8a6a4c" strokeWidth={6} {...ink} />
            <Pop x={xs[i]} y={800} t={t} at={at}>
              {it.look ? (
                <Person look={lookOf(it.look)} state={actorAt(t, {x: 0, face: 'neutral'})} ground={0} scale={0.8} t={t} seed={i} />
              ) : (
                <g transform="translate(0 -150) scale(0.85)">
                  <Prop name={it.prop ?? 'treaty_document'} />
                </g>
              )}
            </Pop>
            <Label x={xs[i]} y={960} text={it.label} t={t} at={at} size={54} colour={me ? '#fff3c4' : '#c9c2b5'} />
          </g>
        );
      })}
    </g>
  );
};

export const Showpiece: React.FC<{p: PieceBody; t: number; id: string}> = ({p, t, id}) =>
  p.kind === 'rollcall' ? <RollCall p={p} t={t} /> : p.kind === 'route' ? <Route p={p} t={t} /> : p.kind === 'gears' ? <Gears p={p} t={t} /> : p.kind === 'race' ? <Race p={p} t={t} /> : <Beam p={p} t={t} id={id} />;
