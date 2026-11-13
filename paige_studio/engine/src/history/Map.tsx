import {AbsoluteFill, Img} from 'remotion';
import world from '../../../library/maps/world.json';
import {asset} from '../paint/media';
import {DateSpotlight, DateTag, Label, Pop, spotlightDate, StampMark, toneOf} from './devices';
import {Paige} from './Paige';
import {useMouth} from './voice';
import {C, clamp01, easeInOut, easeOut, FONT, H, pop, W} from './theme';
import type {LonLat, MapShot, MapView, Mood} from './types';

// The map family (M01 to M12 in ZIRO_STYLE_BIBLE.md): satellite terrain with one slow push, a coloured region,
// pins, routes with a marching token, hand lettering, and things that happen on the map. Everything drawn over
// the terrain keeps its screen size while the map moves under it.

type Country = {iso: string; shapes: LonLat[][][]};
const COUNTRIES = (world as unknown as {countries: Country[]}).countries;

const viewAt = (v: MapShot['view'], k: number): MapView => {
  if (!v.to) return v.from;
  const e = easeInOut(k) * 0.35 + k * 0.65; // nearly linear: a steady creep, soft at both ends
  return {
    center: [v.from.center[0] + (v.to.center[0] - v.from.center[0]) * e, v.from.center[1] + (v.to.center[1] - v.from.center[1]) * e],
    width: v.from.width * (v.to.width / v.from.width) ** e,
  };
};
const projector = (v: MapView, stretch = 1) => {
  const s = W / v.width; // pixels per degree (plate carree, like the terrain image); stretch makes a degree of latitude taller
  return (p: LonLat): [number, number] => [W / 2 + (p[0] - v.center[0]) * s, H / 2 - (p[1] - v.center[1]) * s * stretch];
};

// A smooth line through the given places, sampled densely so it can be drawn part-way.
const sample = (pts: LonLat[], per = 18): LonLat[] => {
  if (pts.length < 3) return pts;
  const out: LonLat[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < per; j++) {
      const t = j / per;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
};
const partial = (xy: [number, number][], k: number) => {
  const len = xy.slice(1).map((p, i) => Math.hypot(p[0] - xy[i][0], p[1] - xy[i][1]));
  const total = len.reduce((a, b) => a + b, 0);
  let left = total * clamp01(k);
  const out: [number, number][] = [xy[0]];
  let dir: [number, number] = [1, 0];
  for (let i = 0; i < len.length; i++) {
    const a = xy[i];
    const b = xy[i + 1];
    if (len[i] > 0) dir = [(b[0] - a[0]) / len[i], (b[1] - a[1]) / len[i]];
    if (left >= len[i]) {
      out.push(b);
      left -= len[i];
    } else {
      out.push([a[0] + dir[0] * left, a[1] + dir[1] * left]);
      break;
    }
  }
  return {pts: out, head: out[out.length - 1], dir};
};
const pathOf = (pts: [number, number][]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');

export const Face: React.FC<{mood: Mood; size: number; t: number}> = ({mood, size, t}) => {
  const blink = (t + 1.7) % 4.1 < 0.1;
  const s = size;
  const mouth = mood === 'worried' ? `M${-0.5 * s} ${0.62 * s} q${0.17 * s} ${-0.2 * s} ${0.34 * s} 0 q${0.17 * s} ${0.2 * s} ${0.34 * s} 0 q${0.1 * s} ${-0.12 * s} ${0.16 * s} -0.04` : mood === 'happy' ? `M${-0.45 * s} ${0.45 * s} Q0 ${0.95 * s} ${0.45 * s} ${0.45 * s}` : `M${-0.35 * s} ${0.6 * s} L${0.35 * s} ${0.6 * s}`;
  return (
    <g>
      {[-0.42, 0.42].map((dx, i) => (
        <g key={i} transform={`translate(${dx * s} 0)`}>
          {blink ? <line x1={-0.2 * s} y1={0} x2={0.2 * s} y2={0} stroke={C.ink} strokeWidth={4} strokeLinecap="round" /> : <><ellipse rx={0.26 * s} ry={(mood === 'worried' ? 0.36 : 0.3) * s} fill={C.white} stroke={C.ink} strokeWidth={4} /><circle cx={mood === 'worried' ? 0.06 * s : 0} cy={mood === 'worried' ? 0.08 * s : 0} r={0.11 * s} fill={C.ink} /></>}
          {mood === 'worried' ? <line x1={-0.28 * s} y1={(i ? -0.62 : -0.44) * s} x2={0.28 * s} y2={(i ? -0.44 : -0.62) * s} stroke={C.ink} strokeWidth={5} strokeLinecap="round" /> : null}
        </g>
      ))}
      <path d={mouth} fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      {mood === 'worried' ? <path d={`M${0.95 * s} ${-0.5 * s} q${0.14 * s} ${0.22 * s} 0 ${0.34 * s} q${-0.14 * s} ${-0.12 * s} 0 ${-0.34 * s}`} fill="#9fd4f5" stroke={C.ink} strokeWidth={3} /> : null}
    </g>
  );
};

// A small group standing on a base bar, used as the thing that travels along a route.
const Token: React.FC<{kind: 'soldiers' | 'ship'; flip: boolean; t: number; moving: boolean}> = ({kind, flip, t, moving}) => {
  const bob = moving ? Math.abs(Math.sin(t * 9)) * 3 : 0;
  if (kind === 'ship') {
    return (
      <g transform={`scale(${flip ? -1 : 1} 1) rotate(${moving ? Math.sin(t * 3) * 3 : 0})`}>
        <path d="M-40 0 L40 0 L28 20 L-28 20 Z" fill="#8a5a33" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
        <line x1={0} y1={0} x2={0} y2={-52} stroke={C.ink} strokeWidth={4} />
        <path d="M4 -50 L34 -14 L4 -10 Z" fill="#f4f1ea" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      </g>
    );
  }
  const tunics = ['#b3402f', '#c9772b', '#8c3a2a'];
  return (
    <g transform={`scale(${flip ? -1 : 1} 1)`}>
      <rect x={-52} y={-4} width={104} height={11} rx={5} fill={C.ink} />
      {[-32, 0, 32].map((x, i) => (
        <g key={i} transform={`translate(${x} ${-4 - (i % 2 ? bob : 3 - bob)})`}>
          <line x1={11} y1={-6} x2={15} y2={-58} stroke={C.ink} strokeWidth={3} strokeLinecap="round" />
          <rect x={-11} y={-28} width={22} height={26} rx={7} fill={tunics[i]} stroke={C.ink} strokeWidth={3} />
          <circle cx={0} cy={-40} r={14} fill={C.skin} stroke={C.ink} strokeWidth={3} />
          <path d="M-15 -42 A15 15 0 0 1 15 -42 Z" fill="#9aa3a8" stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
          <circle cx={5} cy={-38} r={2} fill={C.ink} />
        </g>
      ))}
    </g>
  );
};

const FightCloud: React.FC<{t: number}> = ({t}) => {
  const puffs = [[0, 0, 46], [-44, 8, 30], [42, 10, 32], [-18, -30, 30], [24, -28, 28], [0, 26, 30]];
  return (
    <g>
      {puffs.map(([x, y, r], i) => (
        <circle key={i} cx={x + Math.sin(t * 11 + i) * 4} cy={y + Math.cos(t * 9 + i * 2) * 4} r={r + Math.sin(t * 13 + i) * 3} fill="#f4f1ea" stroke={C.ink} strokeWidth={4} />
      ))}
      {puffs.map(([x, y, r], i) => (
        <circle key={`f${i}`} cx={x + Math.sin(t * 11 + i) * 4} cy={y + Math.cos(t * 9 + i * 2) * 4} r={r - 3 + Math.sin(t * 13 + i) * 3} fill="#f4f1ea" />
      ))}
      {[0, 1, 2].map((i) => {
        const a = t * 260 + i * 120;
        return (
          <g key={`s${i}`} transform={`rotate(${a}) translate(0 -62) rotate(${-a * 2})`}>
            <line x1={0} y1={12} x2={0} y2={-26} stroke="#c9d2d8" strokeWidth={7} strokeLinecap="round" />
            <line x1={0} y1={12} x2={0} y2={-26} stroke={C.ink} strokeWidth={2} />
            <line x1={-9} y1={8} x2={9} y2={8} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          </g>
        );
      })}
      {[[-66, -34], [70, -22], [56, 44], [-60, 40]].map(([x, y], i) => (
        <text key={`x${i}`} x={x} y={y} fontSize={30 + ((Math.floor(t * 8) + i) % 2) * 8} fill={C.yellow} stroke={C.ink} strokeWidth={2} textAnchor="middle">
          ★
        </text>
      ))}
    </g>
  );
};

const Fire: React.FC<{t: number}> = ({t}) => (
  <g>
    {[-34, 0, 34].map((x, i) => {
      const k = 1 + Math.sin(t * 14 + i * 2.1) * 0.14;
      return (
        <g key={i} transform={`translate(${x} 0) scale(${0.8 + (i % 2) * 0.3} ${k})`}>
          <path d="M0 -58 C22 -30 30 -10 18 6 C10 18 -10 18 -18 6 C-30 -10 -14 -24 -8 -36 C-4 -28 2 -30 0 -58 Z" fill="#e8562a" stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
          <path d="M0 -30 C10 -16 14 -6 8 2 C4 8 -4 8 -8 2 C-12 -6 -4 -14 0 -30 Z" fill={C.yellow} />
        </g>
      );
    })}
  </g>
);

const Pin: React.FC = () => (
  <g>
    <ellipse cx={0} cy={2} rx={10} ry={4} fill="rgba(0,0,0,0.35)" />
    <path d="M0 0 C-22 -30 -22 -58 0 -58 C22 -58 22 -30 0 0 Z" fill={C.yellow} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
    <circle cx={0} cy={-38} r={7} fill={C.ink} />
  </g>
);

export const MapScene: React.FC<{shot: MapShot; t: number; id: string}> = ({shot, t, id}) => {
  const view = viewAt(shot.view, clamp01(t / shot.dur));
  const pr = projector(view, shot.view.stretch);
  const [w, s, e, n] = shot.terrain.bounds;
  const [left, top] = pr([w, n]);
  const [right, bottom] = pr([e, s]);
  const grey = shot.grey ? easeOut((t - shot.grey.at) / 0.4) * (shot.grey.amount ?? 0.9) : 0;
  const date = shot.spotlight ? spotlightDate(t, shot.spotlight) : shot.date;
  const talk = shot.host && shot.host !== true && shot.host.talk ? shot.host.talk : ([[0, shot.dur]] as [number, number][]);
  const mouth = useMouth(t, talk);

  return (
    <AbsoluteFill style={{background: '#06102a', overflow: 'hidden'}}>
      <Img src={asset(shot.terrain.file)} style={{position: 'absolute', left, top, width: right - left, height: bottom - top, maxWidth: 'none', filter: grey ? `grayscale(${grey}) brightness(${1 - grey * 0.12})` : undefined}} />
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        {(shot.regions ?? []).map((r, i) => {
          const at = r.at ?? 0;
          if (t < at || (r.until !== undefined && t >= r.until)) return null;
          const rings: LonLat[][] = r.points ? [r.points] : (COUNTRIES.find((c) => c.iso === r.iso)?.shapes ?? []).flatMap((poly) => poly);
          if (!rings.length) throw new Error(`Map region ${i}: no outline (iso "${r.iso}" not found and no points given)`);
          const d = rings.map((ring) => pathOf(ring.map(pr)) + ' Z').join(' ');
          const k = easeOut((t - at) / 0.35);
          let mood: Mood = 'calm';
          for (const m of r.face?.moods ?? []) if (m.at <= t) mood = m.mood;
          const fp = r.face ? pr(r.face.place) : null;
          return (
            <g key={i}>
              <path d={d} fill={r.colour} fillOpacity={0.8 * k} stroke="#f6ecd4" strokeOpacity={k} strokeWidth={3.5} strokeLinejoin="round" fillRule="evenodd" />
              {r.face && fp && t >= (r.face.moods[0]?.at ?? 0) ? (
                <g transform={`translate(${fp[0]} ${fp[1]}) scale(${pop(t, r.face.moods[0]?.at ?? 0)})`}>
                  <Face mood={mood} size={r.face.size ?? 70} t={t} />
                </g>
              ) : null}
            </g>
          );
        })}
        {(shot.pins ?? []).map((p, i) => {
          const [x, y] = pr(p.place);
          const leftSide = p.side === 'left';
          return (
            <g key={i}>
              <Pop x={x} y={y} t={t} at={p.at}>
                <g transform="scale(1.5)">
                  <Pin />
                </g>
              </Pop>
              {p.label ? <Label x={x + (leftSide ? -38 : 38)} y={y - 34} text={p.label} t={t} at={p.at + 0.12} size={58} outline anchor={leftSide ? 'end' : 'start'} /> : null}
            </g>
          );
        })}
        {(shot.routes ?? []).map((r, i) => {
          if (t < r.at) return null;
          const k = clamp01((t - r.at) / r.dur);
          const {pts, head, dir} = partial(sample(r.points).map(pr), k);
          const col = r.colour ?? C.white;
          return (
            <g key={i}>
              <path d={pathOf(pts)} fill="none" stroke={C.ink} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={r.dashed === false ? undefined : '22 20'} opacity={0.55} />
              <path d={pathOf(pts)} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={r.dashed === false ? undefined : '22 20'} />
              {r.token ? (
                <g transform={`translate(${head[0]} ${head[1]}) scale(${pop(t, r.at) * 1.9})`}>
                  <Token kind={r.token} flip={dir[0] < 0} t={t} moving={k < 1} />
                </g>
              ) : r.arrow !== false && k > 0.02 ? (
                <g transform={`translate(${head[0]} ${head[1]}) rotate(${(Math.atan2(dir[1], dir[0]) * 180) / Math.PI})`}>
                  <path d="M16 0 L-12 -14 L-6 0 L-12 14 Z" fill={col} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
                </g>
              ) : null}
            </g>
          );
        })}
        {(shot.events ?? []).map((ev, i) => {
          if (t < ev.at || (ev.until !== undefined && t >= ev.until)) return null;
          const [x, y] = pr(ev.place);
          if (ev.kind === 'stamp') return <StampMark key={i} s={{text: ev.text ?? '', at: ev.at, x, y}} t={t} />;
          if (ev.kind === 'say') return <Label key={i} x={x} y={y} text={ev.text ?? ''} t={t} at={ev.at} size={60} outline colour={C.yellow} />;
          return (
            <Pop key={i} x={x} y={y} t={t} at={ev.at}>
              <g transform="scale(1.5)">{ev.kind === 'fight' ? <FightCloud t={t} /> : <Fire t={t} />}</g>
            </Pop>
          );
        })}
        {(shot.labels ?? []).map((l, i) => {
          const [x, y] = pr(l.place);
          return <Label key={i} x={x} y={y} text={l.text} t={t} at={l.at} size={l.size ?? (l.caps ? 88 : 62)} outline={!l.tone || l.tone === 'white' || l.tone === 'yellow'} colour={toneOf(l.tone)} caps={l.caps} cps={l.caps ? 20 : 30} />;
        })}
        {shot.host ? <Paige x={1690} ground={1560} scale={1.9} t={t} flip brows="up" mouth={mouth} poses={[{at: 0, pose: 'idle'}]} /> : null}
        {shot.spotlight ? <DateSpotlight t={t} at={shot.spotlight.at} id={`mspot-${id}`} /> : null}
        {date ? <DateTag text={date} /> : null}
      </svg>
      {(shot.insets ?? []).map((c, i) => {
        const k = pop(t, c.at);
        if (k <= 0) return null;
        const [x, y] = pr(c.place);
        const w = c.width ?? 420;
        return (
          <div key={i} style={{position: 'absolute', left: x - w / 2, top: y - w * 0.4, width: w, transform: `rotate(${i % 2 ? 3 : -3}deg) scale(${k})`, background: '#f4f1ea', padding: 12, borderRadius: 6, boxShadow: '0 12px 26px rgba(0,0,0,0.45)', border: `3px solid ${C.ink}`}}>
            <Img src={asset(c.file)} style={{width: '100%', display: 'block'}} />
            {c.caption ? <div style={{fontFamily: FONT, fontSize: 34, color: C.ink, textAlign: 'center', paddingTop: 6}}>{c.caption}</div> : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
