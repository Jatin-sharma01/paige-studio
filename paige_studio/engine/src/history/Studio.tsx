import {AbsoluteFill, Img} from 'remotion';
import {asset} from '../paint/media';
import {DateSpotlight, DateTag, Label, PillTag, Pop, RedX, spotlightDate, StampMark, toneOf} from './devices';
import {actorAt, lookOf, Person} from './Cast';
import {mascotPath} from './geo';
import {Face} from './Map';
import {Paige} from './Paige';
import {useMouth} from './voice';
import {Prop} from './props';
import {C, clamp01, easeOut, FONT, H, pop, W} from './theme';
import type {Brows, Exhibit, StudioShot} from './types';

// The studio: flat grey, Paige on the left third, one exhibit on the right. Templates S01 to S11 in ZIRO_STYLE_BIBLE.md.
const HOST_X = 365;
const GROUND = 985;
const CX = 1200; // centre of the exhibit area
const CY = 520;
const BAR_COLOURS = ['#e8899a', '#d9a55a', '#8aa7d6', '#8fc49a', '#b79ad6'];

const Card: React.FC<{file: string; caption?: string; colour: string; t: number; at: number; left: number; top: number; maxW: number; maxH: number}> = ({file, caption, colour, t, at, left, top, maxW, maxH}) => {
  const k = pop(t, at);
  if (k <= 0) return null;
  return (
    <div style={{position: 'absolute', left, top, width: maxW, height: maxH + 70, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${k})`}}>
      <Img src={asset(file)} style={{maxWidth: maxW, maxHeight: maxH, borderRadius: 16, boxShadow: `0 14px 26px ${C.cardShadow}`, display: 'block'}} />
      {caption ? (
        <div style={{fontFamily: FONT, fontSize: 44, color: colour, marginTop: 14, height: 56, whiteSpace: 'pre'}}>{caption.slice(0, Math.max(0, Math.floor((t - at - 0.25) * 30)))}</div>
      ) : null}
    </div>
  );
};

const drawn = (e: Exhibit, t: number, i: number) => {
  const at = e.at ?? 0.45;
  switch (e.kind) {
    case 'prop':
      return (
        <g key={i}>
          <Pop x={CX} y={CY - 20} t={t} at={at}>
            <g transform="scale(1.5)">
              <Prop name={e.prop} />
            </g>
          </Pop>
          {e.label ? <Label x={CX} y={CY + 300} text={e.label} t={t} at={at + 0.3} size={62} colour={toneOf(e.tone)} /> : null}
        </g>
      );
    case 'chart': {
      const max = Math.max(...e.bars.map((b) => b.value));
      const bw = Math.min(210, 860 / e.bars.length - 60);
      const gap = bw + 80;
      const x0 = CX - (gap * (e.bars.length - 1)) / 2;
      const base = 800;
      return (
        <g key={i}>
          {e.title ? <Label x={CX} y={190} text={e.title} t={t} at={at} size={64} colour={C.red} /> : null}
          <line x1={x0 - bw} y1={base} x2={x0 + gap * (e.bars.length - 1) + bw} y2={base} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          {e.bars.map((b, j) => {
            const start = at + 0.3 + j * 0.35;
            const grow = easeOut((t - start) / 0.5);
            const h = (b.value / max) * 480 * grow;
            if (t < start) return null;
            return (
              <g key={j}>
                <rect x={x0 + j * gap - bw / 2} y={base - h} width={bw} height={h} fill={b.colour ?? BAR_COLOURS[j % BAR_COLOURS.length]} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
                <text x={x0 + j * gap} y={base - h - 16} fontFamily={FONT} fontSize={52} fill={C.ink} textAnchor="middle">
                  {Math.round(b.value * grow).toLocaleString('en-US')}
                </text>
                <Label x={x0 + j * gap} y={base + 62} text={b.label} t={t} at={start} size={50} />
              </g>
            );
          })}
          {e.unit ? <Label x={CX} y={base + 122} text={e.unit} t={t} at={at + 0.6} size={40} colour="#5a5048" /> : null}
        </g>
      );
    }
    case 'count': {
      const k = easeOut((t - at) / 0.8);
      if (t < at) return null;
      return (
        <g key={i}>
          <text x={CX} y={CY + 20} fontFamily={FONT} fontSize={190} fill={toneOf(e.tone)} textAnchor="middle" transform={`translate(${CX} ${CY}) scale(${pop(t, at)}) translate(${-CX} ${-CY})`}>
            {(e.prefix ?? '') + Math.round(e.value * k).toLocaleString('en-US') + (e.suffix ?? '')}
          </text>
          <Label x={CX} y={CY + 110} text={e.label} t={t} at={at + 0.5} size={52} />
        </g>
      );
    }
    case 'document': {
      const w = 620;
      const h = 720;
      const look = e.look ?? 'scroll';
      const fill = look === 'paper' ? '#f4f1ea' : C.parchment;
      const lines = e.lines ?? [];
      return (
        <Pop key={i} x={CX} y={CY} t={t} at={at}>
          <rect x={-w / 2 + 10} y={-h / 2 + 14} width={w} height={h} rx={6} fill={C.cardShadow} />
          <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill={fill} stroke={C.ink} strokeWidth={5} />
          {look === 'scroll' ? [-h / 2 - 12, h / 2 - 12].map((y, j) => <rect key={j} x={-w / 2 - 22} y={y} width={w + 44} height={26} rx={10} fill={C.wood} stroke={C.ink} strokeWidth={5} />) : null}
          {look === 'certificate' ? <rect x={-w / 2 + 18} y={-h / 2 + 18} width={w - 36} height={h - 36} fill="none" stroke="#b67f10" strokeWidth={4} /> : null}
          <Label x={0} y={-h / 2 + 96} text={e.heading} t={t} at={at + 0.25} size={68} colour={toneOf(e.tone ?? 'red')} caps />
          {lines.length
            ? lines.map((ln, j) => <Label key={j} x={-w / 2 + 56} y={-h / 2 + 210 + j * 84} text={ln} t={t} at={at + 0.6 + j * 0.3} size={52} anchor="start" />)
            : [...Array(6)].map((_, j) => {
                const k = clamp01((t - at - 0.5 - j * 0.08) / 0.2);
                return <line key={j} x1={-w / 2 + 60} y1={-h / 2 + 190 + j * 62} x2={-w / 2 + 60 + (w - 120 - (j % 3) * 50) * k} y2={-h / 2 + 190 + j * 62} stroke="#8b7a5c" strokeWidth={5} strokeLinecap="round" />;
              })}
        </Pop>
      );
    }
    case 'icons': {
      const gap = Math.min(380, 1020 / e.items.length);
      const x0 = CX - (gap * (e.items.length - 1)) / 2;
      return (
        <g key={i}>
          {e.items.map((it, j) => {
            const a = at + j * 0.45;
            return (
              <g key={j}>
                <Pop x={x0 + j * gap} y={CY - 30} t={t} at={a}>
                  <g transform="scale(0.85)">
                    <Prop name={it.prop} />
                  </g>
                </Pop>
                {it.crossed ? (
                  <g transform={`translate(${x0 + j * gap} ${CY - 30})`}>
                    <RedX size={250} t={t} at={a + 0.5} />
                  </g>
                ) : null}
                {it.label ? <Label x={x0 + j * gap} y={CY + 190} text={it.label} t={t} at={a + 0.2} size={54} /> : null}
              </g>
            );
          })}
        </g>
      );
    }
    case 'word':
      return (
        <g key={i}>
          <Label x={CX} y={CY + (e.sub ? -10 : 30)} text={e.text} t={t} at={at} size={112} colour={toneOf(e.tone ?? 'red')} caps cps={22} />
          {e.sub ? <Label x={CX} y={CY + 80} text={e.sub} t={t} at={at + 0.2 + e.text.length / 22} size={52} /> : null}
        </g>
      );
    case 'compare': {
      const pw = 460;
      const ph = e.panels.some((x) => x.lines.length) ? 540 : 220; // title-only panels are short cards
      const gap = pw + 70;
      const x0 = CX - (gap * (e.panels.length - 1)) / 2;
      return (
        <g key={i}>
          {e.panels.map((p, j) => {
            const a = at + j * 0.5;
            return (
              <Pop key={j} x={x0 + j * gap} y={CY} t={t} at={a}>
                <rect x={-pw / 2 + 8} y={-ph / 2 + 12} width={pw} height={ph} rx={14} fill={C.cardShadow} />
                <rect x={-pw / 2} y={-ph / 2} width={pw} height={ph} rx={14} fill="#f4f1ea" stroke={p.colour} strokeWidth={7} />
                <Label x={0} y={e.panels.some((x) => x.lines.length) ? -ph / 2 + 100 : 22} text={p.title} t={t} at={a + 0.2} size={68} colour={p.colour} />
                {p.lines.map((ln, m) => (
                  <Label key={m} x={0} y={-ph / 2 + 200 + m * 80} text={ln} t={t} at={a + 0.5 + m * 0.3} size={52} />
                ))}
              </Pop>
            );
          })}
        </g>
      );
    }
    case 'board':
      return (
        <Pop key={i} x={CX} y={CY} t={t} at={at}>
          <rect x={-380} y={-235} width={760} height={470} rx={14} fill="#7a5133" stroke={C.ink} strokeWidth={6} />
          <rect x={-350} y={-205} width={700} height={410} rx={6} fill="#2e5d57" stroke={C.ink} strokeWidth={4} />
          <Label x={0} y={e.sub ? 0 : 28} text={e.text} t={t} at={at + 0.3} size={88} colour="#f4f1ea" caps cps={20} />
          {e.sub ? <Label x={0} y={86} text={e.sub} t={t} at={at + 0.5 + e.text.length / 20} size={46} colour="#d7e6e2" /> : null}
        </Pop>
      );
    case 'mascots': {
      const gap = Math.min(520, 1000 / e.items.length);
      const x0 = CX - (gap * (e.items.length - 1)) / 2;
      return (
        <g key={i}>
          {e.items.map((m, j) => {
            const a = m.at ?? at + j * 0.6;
            const shape = mascotPath(m.iso, 300);
            const bob = Math.sin(t * 2.2 + j * 1.9) * 5;
            const ink = {stroke: C.ink, strokeWidth: 6, strokeLinecap: 'round' as const, fill: 'none'};
            return (
              <g key={j}>
                <Pop x={x0 + j * gap} y={CY - 10 + bob} t={t} at={a}>
                  <path d={`M-40 ${shape.h / 2 - 12} L-46 ${shape.h / 2 + 96} l-22 4 M40 ${shape.h / 2 - 12} L46 ${shape.h / 2 + 96} l22 4`} {...ink} />
                  <path d={`M${-shape.w / 2 + 14} 10 l-60 ${m.mood === 'worried' ? -50 : 46} M${shape.w / 2 - 14} 10 l60 ${m.mood === 'happy' ? -56 : 46}`} {...ink} />
                  <path d={shape.d} fill={m.colour} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
                  <g transform="translate(0 -6)">
                    <Face mood={m.mood ?? 'calm'} size={62} t={t + j} />
                  </g>
                </Pop>
                {m.name ? <Label x={x0 + j * gap} y={CY - shape.h / 2 - 60} text={m.name} t={t} at={a + 0.25} size={58} colour={m.colour} /> : null}
              </g>
            );
          })}
        </g>
      );
    }
    case 'guest': {
      if (t < at) return null;
      const st = actorAt(t, {x: 0, facing: -1, face: e.face, pose: e.pose});
      return (
        <g key={i}>
          <g transform={`translate(${CX} ${GROUND}) scale(${pop(t, at)})`}>
            <Person look={lookOf(e.look)} state={st} ground={0} scale={1.2} t={t} seed={7} />
          </g>
          {e.name ? <Label x={CX} y={GROUND - 600} text={e.name} t={t} at={at + 0.25} size={60} colour={toneOf(e.tone ?? 'blue')} /> : null}
        </g>
      );
    }
    default:
      return null;
  }
};

export const Studio: React.FC<{shot: StudioShot; t: number; id: string}> = ({shot, t, id}) => {
  const exhibits = shot.exhibits ?? [];
  const talk: [number, number][] = shot.talk ?? [[0, shot.dur]];
  const mouth = useMouth(t, talk);
  let brows: Brows = 'flat';
  for (const b of shot.brows ?? []) if (b.at <= t) brows = b.brows;
  // Paige points at the exhibit when it arrives unless the shot gives its own poses.
  const firstAt = exhibits.length ? Math.min(...exhibits.map((e) => e.at ?? 0.45)) : null;
  const poses = shot.poses ?? (firstAt === null ? [] : [{at: Math.max(0, firstAt - 0.1), pose: 'point' as const}]);
  const date = shot.spotlight ? spotlightDate(t, shot.spotlight) : shot.date;
  const cards = exhibits.flatMap((e) => (e.kind === 'image' ? [{file: e.file, caption: e.caption, at: e.at ?? 0.45, tone: e.tone}] : e.kind === 'images' ? e.items.map((it, j) => ({...it, at: (e.at ?? 0.45) + j * 0.6, tone: e.tone})) : []));
  const n = cards.length;
  return (
    <AbsoluteFill style={{background: C.studio}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        <Paige x={HOST_X} ground={GROUND} t={t} poses={poses} brows={brows} mouth={mouth} />
        {exhibits.map((e, i) => drawn(e, t, i))}
        {(shot.pills ?? []).map((p, i) => (
          <PillTag key={i} p={p} t={t} />
        ))}
      </svg>
      {cards.map((c, i) => {
        const maxW = n === 1 ? 900 : 480;
        const left = n === 1 ? CX - maxW / 2 : CX - (n * maxW + (n - 1) * 50) / 2 + i * (maxW + 50);
        return <Card key={i} file={c.file} caption={c.caption} colour={toneOf(c.tone ?? 'blue')} t={t} at={c.at} left={left} top={CY - 360} maxW={maxW} maxH={600} />;
      })}
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        {(shot.stamps ?? []).map((s, i) => (
          <StampMark key={i} s={s} t={t} />
        ))}
        {shot.spotlight ? <DateSpotlight t={t} at={shot.spotlight.at} id={`spot-${id}`} /> : null}
        {date ? <DateTag text={date} /> : null}
      </svg>
    </AbsoluteFill>
  );
};
