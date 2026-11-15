import {C, clamp01, easeInOut, easeOut, FONT, H, pop, W} from './theme';
import type {Pill, Stamp, Tone} from './types';

export const toneOf = (tone: Tone | undefined) => (tone ? {ink: C.ink, red: C.red, green: C.green, yellow: C.yellow, blue: C.blue, purple: C.purple, white: C.white}[tone] : C.ink);

// Hand lettering that arrives letter by letter. The whole string is laid out from the first frame so nothing shifts.
export const Label: React.FC<{
  x: number;
  y: number;
  text: string;
  t: number;
  at?: number;
  size?: number;
  colour?: string;
  outline?: boolean; // white text with a dark edge, for maps and scenes
  halo?: boolean; // with outline: a white band under the dark edge, so red and blue read on light walls
  anchor?: 'start' | 'middle' | 'end';
  caps?: boolean;
  cps?: number;
}> = ({x, y, text, t, at = 0, size = 48, colour = C.ink, outline = false, halo = false, anchor = 'middle', caps = false, cps = 30}) => {
  const s = caps ? text.toUpperCase() : text;
  const n = Math.max(0, Math.min(s.length, Math.floor((t - at) * cps)));
  if (t < at) return null;
  const common = {x, y, fontFamily: FONT, fontSize: size, textAnchor: anchor, letterSpacing: caps ? size * 0.08 : 0, style: {whiteSpace: 'pre' as const, textRendering: 'geometricPrecision' as const}};
  const layer = (extra: Record<string, unknown>, key: string) => (
    <text key={key} {...common} fill={outline ? (colour === C.ink ? C.white : colour) : colour} stroke={outline ? C.ink : 'none'} strokeWidth={outline ? size * 0.14 : 0} paintOrder="stroke" strokeLinejoin="round" {...extra}>
      <tspan>{s.slice(0, n)}</tspan>
      <tspan fill="none" stroke="none">
        {s.slice(n)}
      </tspan>
    </text>
  );
  return outline && halo ? (
    <g>
      {layer({fill: 'none', stroke: C.white, strokeWidth: size * 0.36}, 'h')}
      {layer({}, 'm')}
    </g>
  ) : (
    layer({}, 'm')
  );
};

// Anything that pops in around its own centre.
export const Pop: React.FC<{x: number; y: number; t: number; at: number; children: React.ReactNode}> = ({x, y, t, at, children}) => {
  const k = pop(t, at);
  if (k <= 0) return null;
  return <g transform={`translate(${x} ${y}) scale(${k})`}>{children}</g>;
};

// Small dark tag in the top-left corner that dates the block.
export const DateTag: React.FC<{text: string; scale?: number}> = ({text, scale = 1}) => {
  const w = 34 + text.length * 17;
  return (
    <g transform={scale === 1 ? undefined : `translate(30 26) scale(${scale}) translate(-30 -26)`}>
      <rect x={30} y={26} width={w} height={48} rx={8} fill={C.tagBg} opacity={0.92} />
      <text x={30 + w / 2} y={60} fontFamily={FONT} fontSize={32} fill={C.white} textAnchor="middle">
        {text}
      </text>
    </g>
  );
};

// Era change: the frame dims while a circle of normal brightness closes onto the date tag, holds, and opens again.
export const SPOT = {close: 0.3, hold: 1.3, open: 0.3};
export const spotlightDate = (t: number, s: {at: number; to: string; from?: string}) => (t >= s.at + SPOT.close + 0.25 ? s.to : s.from);
// during an era change the tag grows so the date being spotlighted can be read
export const dateScale = (t: number, s?: {at: number}) => {
  if (!s) return 1;
  const u = t - s.at;
  const total = SPOT.close + SPOT.hold + SPOT.open;
  if (u < 0 || u > total) return 1;
  const k = u < SPOT.close ? easeInOut(u / SPOT.close) : u < SPOT.close + SPOT.hold ? 1 : 1 - easeInOut((u - SPOT.close - SPOT.hold) / SPOT.open);
  return 1 + 1.3 * k;
};
export const DateSpotlight: React.FC<{t: number; at: number; id: string}> = ({t, at, id}) => {
  const u = t - at;
  if (u < 0 || u > SPOT.close + SPOT.hold + SPOT.open) return null;
  const big = 2300;
  const small = 440;
  const r = u < SPOT.close ? big + (small - big) * easeInOut(u / SPOT.close) : u < SPOT.close + SPOT.hold ? small : small + (big - small) * easeInOut((u - SPOT.close - SPOT.hold) / SPOT.open);
  return (
    <g>
      <mask id={id}>
        <rect width={W} height={H} fill="white" />
        <circle cx={0} cy={0} r={r} fill="black" />
      </mask>
      <rect width={W} height={H} fill="#000" opacity={0.46} mask={`url(#${id})`} />
    </g>
  );
};

// Red rubber stamp: lands a little oversized, then settles.
export const StampMark: React.FC<{s: Stamp; t: number; k0?: number}> = ({s, t, k0 = 1}) => {
  if (t < s.at) return null;
  const k = clamp01((t - s.at) / 0.14);
  const scale = 1.7 - 0.7 * easeOut(k);
  const text = s.text.toUpperCase();
  const w = 70 + text.length * 34;
  return (
    <g transform={`translate(${s.x ?? 1200} ${s.y ?? 520}) rotate(${s.tilt ?? -9}) scale(${scale * k0})`} opacity={0.35 + 0.57 * k}>
      <rect x={-w / 2} y={-52} width={w} height={104} rx={12} fill="none" stroke={C.red} strokeWidth={9} strokeDasharray="60 3 24 2 90 4" />
      <rect x={-w / 2 + 13} y={-39} width={w - 26} height={78} rx={7} fill="none" stroke={C.red} strokeWidth={3} />
      <text x={0} y={22} fontFamily={FONT} fontSize={66} fill={C.red} textAnchor="middle" letterSpacing={5}>
        {text}
      </text>
    </g>
  );
};

// Small pill for hedges beside a number or claim ("around", "roughly", "probably").
export const PillTag: React.FC<{p: Pill; t: number}> = ({p, t}) => {
  const w = 48 + p.text.length * 19.5;
  return (
    <Pop x={p.x ?? 0} y={p.y ?? 0} t={t} at={p.at}>
      <rect x={-w / 2} y={-31} width={w} height={62} rx={31} fill={C.tagBg} />
      <text x={0} y={13} fontFamily={FONT} fontSize={38} fill={C.white} textAnchor="middle">
        {p.text}
      </text>
    </Pop>
  );
};

export const RedX: React.FC<{size?: number; t: number; at: number}> = ({size = 90, t, at}) => {
  const a = clamp01((t - at) / 0.1);
  const b = clamp01((t - at - 0.1) / 0.1);
  if (t < at) return null;
  const h = size / 2;
  return (
    <g stroke={C.red} strokeWidth={13} strokeLinecap="round">
      <line x1={-h} y1={-h} x2={-h + size * a} y2={-h + size * a} />
      {b > 0 ? <line x1={h} y1={-h} x2={h - size * b} y2={-h + size * b} /> : null}
    </g>
  );
};

// Chapter card: a rolled parchment stands for a moment, unrolls sideways, shows one medallion per chapter with the
// current one filled, and types the chapter title. About 3.2 seconds; in a shorter shot (down to about 1.8 s) the
// same moves play faster, so the card fits a short pause in the narration.
export const CHAPTER_SECONDS = 3.2;
export const ChapterScroll: React.FC<{t: number; chapters: string[]; index: number; title: string; dur?: number}> = ({t: real, chapters, index, title, dur = CHAPTER_SECONDS}) => {
  const t = real / Math.max(0.5, Math.min(1, dur / CHAPTER_SECONDS));
  const full = 1640;
  const h = 800;
  const open = easeInOut((t - 0.4) / 0.36);
  const w = 44 + (full - 44) * open;
  const x0 = W / 2 - w / 2;
  const y0 = H / 2 - h / 2;
  const cols = Math.ceil(chapters.length / 2);
  const blots = [
    [0.12, 0.2, 130, 60], [0.32, 0.62, 170, 70], [0.55, 0.28, 150, 55], [0.74, 0.7, 160, 66], [0.88, 0.3, 120, 58], [0.2, 0.84, 140, 50], [0.62, 0.9, 150, 44], [0.45, 0.48, 110, 40],
  ];
  return (
    <g>
      <rect width={W} height={H} fill={C.chapterBg} />
      <clipPath id="scrollClip">
        <rect x={x0} y={y0} width={w} height={h} />
      </clipPath>
      <rect x={x0} y={y0} width={w} height={h} fill={C.parchment} stroke={C.ink} strokeWidth={4} />
      <g clipPath="url(#scrollClip)">
        {blots.map(([bx, by, rx, ry], i) => (
          <ellipse key={i} cx={W / 2 - full / 2 + bx * full} cy={y0 + by * h} rx={rx} ry={ry} fill={C.parchmentBlot} opacity={0.45} />
        ))}
        {open >= 1
          ? chapters.map((name, i) => {
              const cx = W / 2 - full / 2 + ((i % cols) + 0.5) * (full / cols);
              const cy = y0 + (i < cols ? 0.3 : 0.6) * h;
              const active = i === index;
              const fill = active && t > 1.0 ? C.medallion : 'none';
              return (
                <Pop key={i} x={cx} y={cy} t={t} at={0.78 + i * 0.03}>
                  <circle r={86} fill={fill} stroke={C.ink} strokeWidth={4} />
                  <circle r={70} fill="none" stroke={C.ink} strokeWidth={1.5} opacity={0.5} />
                  <text y={11} fontFamily={FONT} fontSize={30} fill={C.ink} textAnchor="middle">
                    {name}
                  </text>
                  {i % cols < cols - 1 ? <line x1={86} y1={0} x2={full / cols - 86} y2={0} stroke={C.ink} strokeWidth={2} strokeDasharray="8 8" opacity={i < index ? 0.8 : 0.25} /> : null}
                </Pop>
              );
            })
          : null}
        <Label x={W / 2} y={y0 + h * 0.9} text={`Chapter ${index + 1}: ${title}`} t={t} at={1.05} size={50} cps={34} />
      </g>
      {/* wooden rods at both edges */}
      {[x0 - 14, x0 + w - 14].map((rx, i) => (
        <rect key={i} x={rx} y={y0 - 16} width={28} height={h + 32} rx={8} fill={C.wood} stroke={C.ink} strokeWidth={4} />
      ))}
    </g>
  );
};
