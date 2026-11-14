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
import {PictureArt, SvgPhotos} from './Treatments';
import {C, clamp01, easeInOut, easeOut, FONT, H, pop, STUDIO_DRESS as D, W} from './theme';
import type {Brows, Exhibit, PaigeFace, StudioShot} from './types';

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

// A photo exhibit that asks for slot, enter or until is drawn in the drawing layer (so those work); without them it keeps the old HTML card.
const inLayer = (e: Exhibit) => (e.kind === 'image' || e.kind === 'images') && (e.slot !== undefined || e.enter !== undefined || e.until !== undefined);

const drawn = (e: Exhibit, t: number, i: number, id: string) => {
  const at = e.at ?? 0.45;
  switch (e.kind) {
    case 'image':
    case 'images':
      if (!inLayer(e)) return null;
      return <SvgPhotos key={i} items={e.kind === 'image' ? [{file: e.file, caption: e.caption, at}] : e.items.map((it, j) => ({...it, at: at + j * 0.6}))} colour={toneOf(e.tone ?? 'blue')} t={t} cx={CX} cy={CY} />;
    case 'picture':
    case 'clip':
      return (
        <Pop key={i} x={CX} y={CY} t={t} at={at}>
          <PictureArt e={e} t={t} at={at} id={`${id}x${i}`} />
        </Pop>
      );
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

// Small set dressing behind and beside Paige. The studio stays the same flat grey.
const ink = {stroke: C.ink, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const Dressing: React.FC<{dress: NonNullable<StudioShot['dress']>; t: number; id: string}> = ({dress, t, id}) => (
  <g>
    {/* ambient: a slow light pulse and a few drifting specks */}
    <defs><radialGradient id={`stLight-${id}`} cx="0.62" cy="0.42" r="0.62"><stop offset="0" stopColor="#ffffff" stopOpacity={0.2 + Math.sin(t * 0.8) * 0.04} /><stop offset="1" stopColor="#ffffff" stopOpacity={0} /></radialGradient></defs>
    <rect width={W} height={H} fill={`url(#stLight-${id})`} />
    <rect y={GROUND + 6} width={W} height={H - GROUND - 6} fill={D.floor} opacity={0.5} />
    {[...Array(9)].map((_, i) => { const k = (t * 0.03 + i / 9) % 1; return <circle key={i} cx={(i * 397 + 180 + Math.sin(t * 0.5 + i) * 30) % W} cy={900 - k * 800} r={2.5 + (i % 3)} fill={D.dust} opacity={0.35 * Math.sin(k * Math.PI)} />; })}
    {dress === 'board' && <g><rect x={CX - 560} y={CY - 410} width={1120} height={760} rx={10} fill={D.frame} {...ink} /><rect x={CX - 530} y={CY - 380} width={1060} height={700} fill={D.cork} {...ink} strokeWidth={4} />{[...Array(40)].map((_, i) => <circle key={i} cx={CX - 510 + ((i * 263) % 1020)} cy={CY - 360 + ((i * 157) % 660)} r={3} fill={D.corkDark} opacity={0.6} />)}
      {[[-470, -330, -6], [400, -340, 5], [-460, 220, 4], [420, 230, -5]].map(([x, y, r], i) => <g key={i} transform={`translate(${CX + x} ${CY + y}) rotate(${r})`}><rect x={-40} y={-30} width={80} height={70} fill={i % 2 ? D.note : D.paper} {...ink} strokeWidth={3} /><circle cy={-26} r={6} fill={D.pin} stroke={C.ink} strokeWidth={2.5} /></g>)}</g>}
    {dress === 'chalk' && <g><rect x={CX - 560} y={CY - 410} width={1120} height={760} rx={10} fill={D.frame} {...ink} /><rect x={CX - 530} y={CY - 380} width={1060} height={700} fill={D.chalk} {...ink} strokeWidth={4} /><path d={`M${CX - 480} ${CY - 330}q200 30 420 -10M${CX + 80} ${CY + 250}q160 -20 380 20`} stroke={D.chalkDust} strokeWidth={26} opacity={0.08} strokeLinecap="round" fill="none" />
      <rect x={CX - 560} y={CY + 350} width={1120} height={24} rx={6} fill={D.woodTop} {...ink} strokeWidth={4} /><rect x={CX + 380} y={CY + 334} width={60} height={16} rx={4} fill={D.chalkDust} stroke={C.ink} strokeWidth={3} /><rect x={CX - 470} y={CY + 326} width={90} height={26} rx={5} fill={D.woodDark} stroke={C.ink} strokeWidth={3} /></g>}
    {dress === 'screen' && <g><rect x={CX - 580} y={CY - 420} width={1160} height={780} rx={26} fill={D.screenFrame} {...ink} /><rect x={CX - 548} y={CY - 388} width={1096} height={716} rx={10} fill={D.screen} /><rect x={CX - 548} y={CY - 388} width={1096} height={716} rx={10} fill={D.screenGlow} opacity={0.1 + Math.sin(t * 2.2) * 0.02} /><path d={`M${CX - 520} ${CY - 360}l240 0 -420 660 -60 0Z`} fill="#ffffff" opacity={0.05} /><circle cx={CX + 530} cy={CY + 344} r={6} fill={Math.floor(t * 1.2) % 2 ? D.pin : D.screenFrame} /><rect x={CX - 90} y={CY + 360} width={180} height={30} fill={D.screenFrame} {...ink} strokeWidth={4} /></g>}
  </g>
);
const Desk: React.FC<{t: number}> = ({t}) => (
  <g>
    <ellipse cx={HOST_X + 30} cy={GROUND + 6} rx={330} ry={16} fill="rgba(40,32,28,0.16)" />
    <g transform={`translate(0 ${GROUND}) scale(1 0.8) translate(0 ${-GROUND})`}><rect x={HOST_X - 250} y={GROUND - 250} width={560} height={30} rx={8} fill={D.woodTop} {...ink} /><path d={`M${HOST_X - 230} ${GROUND - 220}h520v220h-520Z`} fill={D.wood} {...ink} /><path d={`M${HOST_X + 150} ${GROUND - 220}h140v220h-140Z`} fill={C.ink} opacity={0.14} /><path d={`M${HOST_X - 200} ${GROUND - 180}h300v70h-300Z`} fill="none" stroke={D.woodDark} strokeWidth={5} /><circle cx={HOST_X - 50} cy={GROUND - 145} r={8} fill={D.woodDark} stroke={C.ink} strokeWidth={3} />
    <ellipse cx={HOST_X + 230} cy={GROUND - 310} rx={120} ry={90} fill={D.glow} opacity={0.22 + Math.sin(t * 1.3) * 0.03} />
    <path d={`M${HOST_X + 230} ${GROUND - 250}v-70l-50 -50`} fill="none" {...ink} strokeWidth={9} /><path d={`M${HOST_X + 196} ${GROUND - 250}h68`} {...ink} strokeWidth={12} /><path d={`M${HOST_X + 150} ${GROUND - 396}l70 34 -26 54q-56 -6 -74 -36Z`} fill={D.lamp} {...ink} /><path d={`M${HOST_X + 120} ${GROUND - 344}q18 30 74 36`} stroke={D.glow} strokeWidth={8} strokeLinecap="round" fill="none" /></g>
  </g>
);

export const Studio: React.FC<{shot: StudioShot; t: number; id: string}> = ({shot, t, id}) => {
  const exhibits = shot.exhibits ?? [];
  let face: PaigeFace = 'plain';
  for (const f of shot.faces ?? []) if (f.at <= t) face = f.face;
  const held = shot.holds && t >= (shot.holds.at ?? 0) && (shot.holds.until === undefined || t < shot.holds.until) ? <Prop name={shot.holds.prop} held /> : undefined;
  // an exhibit leaves at `until`, or when a later exhibit takes its slot with enter "swap"
  const untilOf = (e: Exhibit, i: number) => Math.min(e.until ?? Infinity, ...exhibits.slice(i + 1).filter((o) => o.enter === 'swap' && (o.slot ?? 'main') === (e.slot ?? 'main')).map((o) => o.at ?? 0.45));
  const placed = (e: Exhibit, i: number, node: React.ReactNode) => {
    const at = e.at ?? 0.45, until = untilOf(e, i), gone = until === Infinity ? 0 : easeInOut((t - until) / 0.25);
    if (gone >= 1 || node === null) return null;
    const k = easeOut((t - at) / 0.35), small = e.slot === 'small';
    const wipe = e.enter === 'wipe' ? easeInOut((t - at) / 0.6) : 1;
    const move = e.enter === 'slide' ? `translate(${(1 - k) * 1100} 0)` : e.enter === 'flip' ? `translate(${CX} 0) scale(${Math.max(0.001, k)} 1) translate(${-CX} 0)` : '';
    // on the dark chalkboard and screen, ink lettering gets a pale edge so it still reads
    return <g key={`w${i}`} opacity={1 - gone} style={shot.dress === 'chalk' || shot.dress === 'screen' ? {filter: 'drop-shadow(0 0 3px #f4f1ea) drop-shadow(0 0 7px #f4f1ea)'} : undefined} transform={`${small ? `translate(${CX - 330} ${CY - 250}) scale(0.42) translate(${-CX} ${-CY})` : ''} translate(${gone * -260} 0) ${move}`}>{e.enter === 'wipe' ? <><clipPath id={`wipe-${id}-${i}`}><rect x={CX - 620} y={0} width={1240 * wipe} height={H} /></clipPath><g clipPath={`url(#wipe-${id}-${i})`}>{node}</g></> : node}</g>;
  };
  const talk: [number, number][] = shot.talk ?? [[0, shot.dur]];
  const mouth = useMouth(t, talk);
  let brows: Brows = 'flat';
  for (const b of shot.brows ?? []) if (b.at <= t) brows = b.brows;
  // Paige points at the exhibit when it arrives unless the shot gives its own poses.
  const firstAt = exhibits.length ? Math.min(...exhibits.map((e) => e.at ?? 0.45)) : null;
  const poses = shot.poses ?? (firstAt === null ? [] : [{at: Math.max(0, firstAt - 0.1), pose: 'point' as const}]);
  const date = shot.spotlight ? spotlightDate(t, shot.spotlight) : shot.date;
  const cards = exhibits.filter((e) => !inLayer(e)).flatMap((e) => (e.kind === 'image' ? [{file: e.file, caption: e.caption, at: e.at ?? 0.45, tone: e.tone}] : e.kind === 'images' ? e.items.map((it, j) => ({...it, at: (e.at ?? 0.45) + j * 0.6, tone: e.tone})) : []));
  const n = cards.length;
  return (
    <AbsoluteFill style={{background: C.studio}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        {shot.dress ? <Dressing dress={shot.dress} t={t} id={id} /> : null}
        <Paige x={HOST_X} ground={GROUND} t={t} poses={poses} brows={brows} mouth={mouth} outfit={shot.outfit} face={face} held={held} glance={shot.glance && firstAt !== null && t >= firstAt ? 0.9 : 0} />
        {shot.dress === 'desk' ? <Desk t={t} /> : null}
        {exhibits.map((e, i) => placed(e, i, drawn(e.kind === 'guest' ? {...e, occurrence: exhibits.slice(0,i).filter(other => other.kind === 'guest' && other.look === e.look).length} : e, t, i, id)))}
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
