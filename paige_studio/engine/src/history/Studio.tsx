import {ChartArt} from './Charts';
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
              <Prop name={e.prop} tone={e.tone === 'primary' || e.tone === 'warn' || e.tone === 'neutral' ? e.tone : undefined} stack={e.stack} open={e.open} state={e.state} />
            </g>
          </Pop>
          {e.label ? <Label x={CX} y={CY + 300} text={e.label} t={t} at={at + 0.3} size={62} colour={toneOf(e.tone === 'primary' ? 'blue' : e.tone === 'warn' ? 'red' : e.tone === 'neutral' ? 'ink' : e.tone)} /> : null}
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
      const k = e.instant ? 1 : easeOut((t - at) / 0.8);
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
          {e.lines.map((ln, j) => {
            const ly = -h / 2 + 210 + j * 84;
            const a = at + 0.6 + j * 0.3;
            return (
              <g key={j}>
                {e.highlight === j ? <rect x={-w / 2 + 40} y={ly - 46} width={w - 80} height={64} rx={8} fill={C.yellow} opacity={clamp01((t - a - 0.15) / 0.2) * 0.55} /> : null}
                <Label x={-w / 2 + 56} y={ly} text={ln} t={t} at={a} size={52} anchor="start" />
              </g>
            );
          })}
        </Pop>
      );
    }
    case 'newspaper': {
      const w = 760;
      const h = 600;
      const photoH = e.file ? 280 : 0;
      return (
        <Pop key={i} x={CX} y={CY} t={t} at={at}>
          <rect x={-w / 2 + 10} y={-h / 2 + 14} width={w} height={h} fill={C.cardShadow} />
          <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#f1ede2" stroke={C.ink} strokeWidth={5} />
          <line x1={-w / 2 + 24} y1={-h / 2 + 64} x2={w / 2 - 24} y2={-h / 2 + 64} stroke={C.ink} strokeWidth={4} />
          {e.dateline ? <Label x={0} y={-h / 2 + 42} text={e.dateline} t={t} at={at + 0.15} size={28} colour="#5a5048" caps cps={40} /> : null}
          <Label x={0} y={-h / 2 + 150} text={e.headline} t={t} at={at + 0.3} size={62} colour={C.ink} caps cps={20} />
          {e.file ? (
            <foreignObject x={-w / 2 + 24} y={-h / 2 + 192} width={w - 48} height={photoH}>
              <Img src={asset(e.file)} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block', border: `3px solid ${C.ink}`, boxSizing: 'border-box'}} />
            </foreignObject>
          ) : (
            <rect x={-w / 2 + 24} y={-h / 2 + 192} width={w - 48} height={260} fill="#c7c2b5" stroke={C.ink} strokeWidth={3} />
          )}
          {[...Array(5)].map((_, j) => {
            const y0 = -h / 2 + 192 + photoH + 36 + j * 40;
            const a = at + 1.1 + j * 0.1;
            const k = clamp01((t - a) / 0.2);
            return <line key={j} x1={-w / 2 + 24} y1={y0} x2={-w / 2 + 24 + (w - 48 - (j % 2) * 90) * k} y2={y0} stroke="#8b7a5c" strokeWidth={4} strokeLinecap="round" />;
          })}
          {e.caption ? <Label x={0} y={h / 2 + 50} text={e.caption} t={t} at={at + 1.7} size={40} colour="#5a5048" /> : null}
        </Pop>
      );
    }
    case 'tv': {
      const w = 820;
      const h = 540;
      return (
        <Pop key={i} x={CX} y={CY - 20} t={t} at={at}>
          <rect x={-w / 2 - 28} y={-h / 2 - 28} width={w + 56} height={h + 90} rx={18} fill="#1c1a18" stroke={C.ink} strokeWidth={6} />
          <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#0c0c0c" />
          {e.file ? (
            <foreignObject x={-w / 2} y={-h / 2} width={w} height={h}>
              <Img src={asset(e.file)} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}} />
            </foreignObject>
          ) : (
            <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#3a4d5c" />
          )}
          <rect x={-w / 2} y={h / 2 - 84} width={w} height={84} fill={C.red} opacity={0.92} />
          <Label x={-w / 2 + 28} y={h / 2 - 38} text={e.caption} t={t} at={at + 0.4} size={40} colour={C.white} anchor="start" caps />
          {e.label ? <Label x={0} y={h / 2 + 64} text={e.label} t={t} at={at + 0.2} size={34} colour="#cfcac0" /> : null}
        </Pop>
      );
    }
    case 'phone': {
      const w = 320;
      const h = 620;
      return (
        <Pop key={i} x={CX} y={CY} t={t} at={at}>
          <rect x={-w / 2 - 16} y={-h / 2 - 16} width={w + 32} height={h + 32} rx={38} fill="#2b2623" stroke={C.ink} strokeWidth={5} />
          {e.file ? (
            <foreignObject x={-w / 2} y={-h / 2} width={w} height={h}>
              <Img src={asset(e.file)} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block', borderRadius: 18}} />
            </foreignObject>
          ) : (
            <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill="#eef1f3" />
          )}
          {e.time ? <Label x={0} y={-h / 2 + 50} text={e.time} t={t} at={at + 0.1} size={30} colour={e.file ? C.white : '#5a5048'} /> : null}
          {(e.lines ?? []).map((ln, j) => {
            const a = at + 0.4 + j * 0.35;
            const bw = Math.min(w - 50, 40 + ln.length * 15);
            return (
              <Pop key={j} x={0} y={-h / 2 + 150 + j * 90} t={t} at={a}>
                <rect x={-bw / 2} y={-30} width={bw} height={60} rx={20} fill="#d6ead6" stroke={C.ink} strokeWidth={3} />
                <text x={0} y={10} fontFamily={FONT} fontSize={30} fill={C.ink} textAnchor="middle">
                  {ln}
                </text>
              </Pop>
            );
          })}
        </Pop>
      );
    }
    case 'diagram':
      // a chart or diagram from Charts.tsx, drawn at 55% on a paper board
      return (
        <Pop key={i} x={CX} y={CY - 40} t={t} at={at}>
          <rect x={-500} y={-310} width={1000} height={600} rx={16} fill="#7a5133" stroke={C.ink} strokeWidth={6} />
          <rect x={-474} y={-284} width={948} height={548} rx={8} fill="#efe7d6" stroke={C.ink} strokeWidth={4} />
          {e.title ? <Label x={0} y={-232} text={e.title} t={t} at={at + 0.2} size={40} /> : null}
          <g transform={`translate(${-960 * 0.55} ${-545 * 0.55 + (e.title ? 14 : -8)}) scale(0.55)`}>
            <ChartArt chart={{...e.chart, start: at + 0.3}} t={t} id={`sx-${i}`} />
          </g>
        </Pop>
      );
    case 'poll': {
      const n = e.bars.length;
      const bw = Math.min(170, 760 / n - 50);
      const gap = bw + 60;
      const x0 = -(gap * (n - 1)) / 2;
      const base = 220;
      const max = Math.max(100, ...e.bars.map((b) => b.value));
      return (
        <Pop key={i} x={CX} y={CY - 40} t={t} at={at}>
          <rect x={-440} y={-280} width={880} height={560} rx={16} fill="#7a5133" stroke={C.ink} strokeWidth={6} />
          <rect x={-410} y={-250} width={820} height={500} rx={8} fill="#2e5d57" stroke={C.ink} strokeWidth={4} />
          <Label x={0} y={-180} text={e.title} t={t} at={at + 0.2} size={56} colour="#f4f1ea" caps cps={22} />
          <line x1={x0 - bw} y1={base} x2={x0 + gap * (n - 1) + bw} y2={base} stroke="#f4f1ea" strokeWidth={4} strokeLinecap="round" />
          {e.bars.map((b, j) => {
            const start = at + 0.6 + j * 0.3;
            const grow = easeOut((t - start) / 0.5);
            const h = (b.value / max) * 380 * grow;
            if (t < start) return null;
            return (
              <g key={j}>
                <rect x={x0 + j * gap - bw / 2} y={base - h} width={bw} height={h} fill={b.colour ?? BAR_COLOURS[j % BAR_COLOURS.length]} stroke={C.ink} strokeWidth={4} />
                <text x={x0 + j * gap} y={base - h - 14} fontFamily={FONT} fontSize={42} fill="#f4f1ea" textAnchor="middle">
                  {Math.round(b.value * grow)}%
                </text>
                <Label x={x0 + j * gap} y={base + 48} text={b.label} t={t} at={start} size={40} colour="#f4f1ea" />
              </g>
            );
          })}
          {e.note ? <Label x={0} y={base + 110} text={e.note} t={t} at={at + 0.3} size={34} colour="#d7e6e2" /> : null}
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
            <Person look={lookOf(e.look, e)} state={st} ground={0} scale={1.2} t={t} seed={7} />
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
        {exhibits.map((e, i) => drawn(e.kind === 'guest' ? {...e, occurrence: exhibits.slice(0,i).filter(other => other.kind === 'guest' && other.look === e.look).length} : e, t, i))}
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
