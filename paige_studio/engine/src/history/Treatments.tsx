import {AbsoluteFill, Img, OffthreadVideo, Sequence, useVideoConfig} from 'remotion';
import {asset} from '../paint/media';
import {Label, Pop} from './devices';
import {C, easeInOut, easeOut, FONT, H, STUDIO_DRESS as D, TREAT as T, W} from './theme';
import type {Duotone, Exhibit, PictureMark} from './types';

// T13 picture treatments: real pictures and clips dressed to the video's look (ZIRO_STYLE_BIBLE.md section 18).
// Everything here is drawn in the exhibit area around (0, 0); Studio.tsx puts it at the exhibit centre.
type PictureExhibit = Extract<Exhibit, {kind: 'picture' | 'clip'}>;
type Box = [number, number, number, number];
const ink = {stroke: C.ink, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const filterOf = (d?: Duotone) => (d === 'sepia' ? T.sepia : d === 'ink' ? T.ink : undefined);
const seedOf = (t: number) => Math.floor(t * 30) % 997; // per-frame grain seed, so the grain moves and every still is repeatable

export const Grain: React.FC<{w: number; h: number; t: number; id: string; opacity?: number}> = ({w, h, t, id, opacity = 0.16}) => (
  <g pointerEvents="none">
    <filter id={`gr-${id}`} x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seedOf(t)} stitchTiles="stitch" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width={w} height={h} filter={`url(#gr-${id})`} opacity={opacity} style={{mixBlendMode: 'multiply'}} />
  </g>
);

// The picture itself as HTML: cover or contain over a soft blurred copy, with the duotone and (for clips) the video.
const ClipVideo: React.FC<{file: string; fit: 'cover' | 'contain'; clip: {from?: number; to?: number; volume?: number; at: number}}> = ({file, fit, clip}) => {
  const {fps} = useVideoConfig();
  return (
    <Sequence from={Math.round(clip.at * fps)} layout="none">
      <OffthreadVideo src={asset(file)} startFrom={Math.round((clip.from ?? 0) * fps)} endAt={clip.to ? Math.round(clip.to * fps) : undefined} volume={clip.volume ?? 0} muted={!clip.volume} style={{width: '100%', height: '100%', objectFit: fit}} />
    </Sequence>
  );
};

const Media: React.FC<{file: string; w: number; h: number; fit: 'cover' | 'contain'; duo?: Duotone; blur?: number; clip?: {from?: number; to?: number; volume?: number; at: number}}> = ({file, w, h, fit, duo, blur, clip}) => (
  <div style={{width: w, height: h, position: 'relative', overflow: 'hidden', background: '#000', filter: [filterOf(duo), blur ? `blur(${blur}px)` : ''].filter(Boolean).join(' ') || undefined}}>
    {fit === 'contain' && !clip ? <Img src={asset(file)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(18px) brightness(0.7)', transform: 'scale(1.2)'}} /> : null}
    {clip ? <ClipVideo file={file} fit={fit} clip={clip} /> : <Img src={asset(file)} style={{position: 'relative', width: '100%', height: '100%', objectFit: fit, display: 'block'}} />}
  </div>
);

const Mark: React.FC<{m: PictureMark; w: number; h: number; a: number; t: number; file: string; fit: 'cover' | 'contain'; duo?: Duotone; id: string}> = ({m, w, h, a, t, file, fit, duo, id}) => {
  const p = easeOut((t - a) / 0.45);
  if (p <= 0) return null;
  if (m.kind === 'arrow') {
    const [x1, y1] = [m.from[0] * w, m.from[1] * h], [x2, y2] = [m.to[0] * w, m.to[1] * h];
    const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p, ang = Math.atan2(y2 - y1, x2 - x1), hl = 40;
    const head = `M${ex - Math.cos(ang - 0.45) * hl} ${ey - Math.sin(ang - 0.45) * hl}L${ex} ${ey}L${ex - Math.cos(ang + 0.45) * hl} ${ey - Math.sin(ang + 0.45) * hl}`;
    const d = `M${x1} ${y1}L${ex} ${ey}${head}`;
    return <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke={C.ink} strokeWidth={17} /><path d={d} stroke={T.marker} strokeWidth={9} /></g>;
  }
  if (m.kind === 'pin') {
    const px = m.point[0] * w, py = m.point[1] * h, below = py < 100;
    return (
      <g>
        <path d={`M${px} ${py}L${px} ${below ? py + 46 : py - 46}`} stroke={C.ink} strokeWidth={5} />
        <circle cx={px} cy={py} r={13} fill={T.marker} stroke={C.ink} strokeWidth={5} />
        <Label x={px} y={below ? py + 90 : py - 56} text={m.label} t={t} at={a} size={44} outline />
      </g>
    );
  }
  const [bx, by, bw, bh] = m.box.map((v, i) => v * (i % 2 ? h : w)) as Box;
  if (m.kind === 'circle') return <ellipse cx={bx + bw / 2} cy={by + bh / 2} rx={bw / 2 * 1.18} ry={bh / 2 * 1.18} fill="none" stroke={T.marker} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 1`} transform={`rotate(-6 ${bx + bw / 2} ${by + bh / 2})`} />;
  if (m.kind === 'highlight') return <rect x={bx} y={by} width={bw} height={bh} fill={T.highlight} opacity={0.4 * p} stroke={C.ink} strokeWidth={3} strokeOpacity={p} />;
  if (m.kind === 'blur')
    return (
      <g opacity={p}>
        <clipPath id={`bl-${id}-${Math.round(bx)}`}><rect x={bx} y={by} width={bw} height={bh} rx={6} /></clipPath>
        <g clipPath={`url(#bl-${id}-${Math.round(bx)})`}><foreignObject width={w} height={h}><Media file={file} w={w} h={h} fit={fit} duo={duo} blur={26} /></foreignObject></g>
        <rect x={bx} y={by} width={bw} height={bh} rx={6} fill="none" stroke={C.ink} strokeWidth={3} strokeDasharray="10 8" />
      </g>
    );
  return null; // the magnifier is drawn by Pic, outside the zoom
};

// One picture in a box: slow push-in, optional crop-in on a region, marks, grain. (x, y) is the top-left corner.
const Pic: React.FC<{file?: string; x: number; y: number; w: number; h: number; t: number; at: number; id: string; fit?: 'cover' | 'contain'; duo?: Duotone; focus?: Box; marks?: PictureMark[]; shape?: 'rect' | 'ellipse'; grain?: boolean; round?: number; outline?: boolean; clip?: {from?: number; to?: number; volume?: number}}> = ({file, x, y, w, h, t, at, id, fit = 'cover', duo, focus, marks = [], shape = 'rect', grain, round = 0, outline = true, clip}) => {
  if (!file) return <rect x={x} y={y} width={w} height={h} fill="#c7c2b5" {...ink} strokeWidth={3} />;
  const kf = focus ? easeInOut((t - at - 0.6) / 1.2) : 0;
  const [fx, fy, fw, fh] = focus ?? [0, 0, 1, 1];
  const zoom = (1 + ((focus ? Math.min(1 / fw, 1 / fh) : 1) - 1) * kf) * (1 + Math.min(0.03, Math.max(0, t - at) * 0.01));
  const cx = 0.5 + (fx + fw / 2 - 0.5) * kf, cy = 0.5 + (fy + fh / 2 - 0.5) * kf;
  const cid = `pc-${id}`;
  const ell = shape === 'ellipse';
  const lens = marks.flatMap((m, j) => (m.kind === 'magnifier' ? [{m, j}] : []));
  return (
    <g transform={`translate(${x} ${y})`}>
      <clipPath id={cid}>{ell ? <ellipse cx={w / 2} cy={h / 2} rx={w / 2} ry={h / 2} /> : <rect width={w} height={h} rx={round} />}</clipPath>
      <g clipPath={`url(#${cid})`}>
        <g transform={`translate(${w / 2} ${h / 2}) scale(${zoom}) translate(${-cx * w} ${-cy * h})`}>
          <foreignObject width={w} height={h}><Media file={file} w={w} h={h} fit={fit} duo={duo} clip={clip ? {...clip, at} : undefined} /></foreignObject>
          {marks.map((m, j) => <Mark key={j} m={m} w={w} h={h} a={m.at ?? at + 0.9 + j * 0.45} t={t} file={file} fit={fit} duo={duo} id={`${id}${j}`} />)}
        </g>
        {grain ? <Grain w={w} h={h} t={t} id={id} /> : null}
        {lens.map(({m, j}) => {
          if (m.kind !== 'magnifier') return null;
          const a = m.at ?? at + 0.9 + j * 0.45, p = easeOut((t - a) / 0.45), z = m.zoom ?? 2.6;
          if (p <= 0) return null;
          const [bx, by, bw, bh] = [m.box[0] * w, m.box[1] * h, m.box[2] * w, m.box[3] * h];
          const rcx = bx + bw / 2, rcy = by + bh / 2, r = Math.min(w, h) * 0.24;
          const lx = rcx < w / 2 ? Math.min(w - r - 16, rcx + r * 2.3) : Math.max(r + 16, rcx - r * 2.3), ly = Math.min(h - r - 16, Math.max(r + 16, rcy));
          return (
            <g key={j} opacity={p}>
              <ellipse cx={rcx} cy={rcy} rx={bw / 2 * 1.2} ry={bh / 2 * 1.2} fill="none" stroke={T.marker} strokeWidth={5} />
              <path d={`M${lx + r * 0.7} ${ly + r * 0.7}l${r * 0.6} ${r * 0.6}`} stroke={C.ink} strokeWidth={22} strokeLinecap="round" />
              <clipPath id={`lc-${id}${j}`}><circle cx={lx} cy={ly} r={r} /></clipPath>
              <circle cx={lx} cy={ly} r={r} fill="#fff" />
              <g clipPath={`url(#lc-${id}${j})`}><g transform={`translate(${lx} ${ly}) scale(${z}) translate(${-rcx} ${-rcy})`}><foreignObject width={w} height={h}><Media file={file} w={w} h={h} fit={fit} duo={duo} clip={clip ? {...clip, at} : undefined} /></foreignObject></g></g>
              <circle cx={lx} cy={ly} r={r} fill="none" stroke={C.ink} strokeWidth={8} />
              <circle cx={lx} cy={ly} r={r - 6} fill="none" stroke="#fff" strokeWidth={3} opacity={0.6} />
            </g>
          );
        })}
      </g>
      {outline ? ell ? <ellipse cx={w / 2} cy={h / 2} rx={w / 2} ry={h / 2} fill="none" {...ink} /> : <rect width={w} height={h} rx={round} fill="none" {...ink} /> : null}
    </g>
  );
};

const Chip: React.FC<{x: number; y: number; text: string; t: number; at: number; size?: number; anchor?: 'start' | 'middle' | 'end'}> = ({x, y, text, t, at, size = 26, anchor = 'middle'}) => {
  const k = easeOut((t - at - 0.4) / 0.3);
  if (k <= 0) return null;
  const w = 30 + text.length * size * 0.48, left = anchor === 'middle' ? x - w / 2 : anchor === 'start' ? x : x - w;
  return (
    <g opacity={k}>
      <rect x={left} y={y - size - 6} width={w} height={size + 18} rx={9} fill={T.chip} opacity={0.94} />
      <text x={left + w / 2} y={y} fontFamily={FONT} fontSize={size} fill={C.white} textAnchor="middle">{text}</text>
    </g>
  );
};
const Shadow: React.FC<{x: number; y: number; w: number; h: number; r?: number}> = ({x, y, w, h, r = 6}) => <rect x={x + 12} y={y + 16} width={w} height={h} rx={r} fill={C.cardShadow} />;

type LookProps = {e: PictureExhibit; t: number; at: number; id: string};

const Look: React.FC<LookProps> = ({e, t, at, id}) => {
  const files = e.kind === 'picture' ? e.files ?? (e.file ? [e.file] : []) : [e.file];
  const src = e.kind === 'picture' ? e.file ?? files[0] : e.file;
  const look = e.look ?? 'plain';
  const duo = e.duotone, fit = e.kind === 'picture' ? e.fit : undefined;
  const clip = e.kind === 'clip' ? {from: e.from, to: e.to, volume: e.volume} : undefined;
  const base = {t, at, id, duo, fit, clip};
  const one = {...base, file: src, focus: e.kind === 'picture' ? e.focus : undefined, marks: e.kind === 'picture' ? e.marks : undefined, shape: e.kind === 'picture' ? e.shape : undefined};
  const sub = e.kind === 'picture' ? e.sub : undefined, labels = e.kind === 'picture' ? e.labels ?? [] : [];
  const cap = (y: number, size = 54, colour = C.ink) => (e.caption ? <Label x={0} y={y} text={e.caption} t={t} at={at + 0.3} size={size} colour={colour} /> : null);
  const extras = (by: number, rx: number, ry: number) => (
    <>
      {e.credit ? <Chip x={0} y={by} text={e.credit} t={t} at={at} /> : null}
      {e.date ? <Chip x={rx} y={ry} text={e.date} t={t} at={at} size={30} anchor="end" /> : null}
    </>
  );

  if (look === 'polaroid')
    return (
      <g transform="rotate(-3)">
        <Shadow x={-330} y={-380} w={660} h={760} r={6} />
        <rect x={-330} y={-380} width={660} height={760} rx={6} fill={T.print} {...ink} />
        <Pic {...one} x={-290} y={-340} w={580} h={540} grain />
        {cap(290, 58)}
        {sub ? <Label x={0} y={340} text={sub} t={t} at={at + 0.5} size={34} colour="#5a5048" /> : null}
        {extras(450, 330, -388)}
      </g>
    );
  if (look === 'framed')
    return (
      <g>
        <path d="M-180 -300L0 -420L180 -300" fill="none" stroke={C.ink} strokeWidth={3} />
        <circle cy={-424} r={9} fill={D.pin} stroke={C.ink} strokeWidth={3} />
        <Shadow x={-400} y={-310} w={800} h={620} />
        <rect x={-400} y={-310} width={800} height={620} rx={6} fill={T.gilt} {...ink} strokeWidth={6} />
        <rect x={-376} y={-286} width={752} height={572} fill={T.giltLight} stroke={T.giltDark} strokeWidth={4} />
        <rect x={-350} y={-260} width={700} height={520} fill={T.giltDark} stroke={C.ink} strokeWidth={3} />
        <rect x={-334} y={-244} width={668} height={488} fill={T.mat} stroke={C.ink} strokeWidth={3} />
        {[[-388, -298], [388, -298], [-388, 298], [388, 298]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={11} fill={T.giltLight} stroke={C.ink} strokeWidth={3} />)}
        <Pic {...one} x={-290} y={-200} w={580} h={400} />
        {e.caption ? <g><rect x={-190} y={324} width={380} height={58} rx={6} fill={T.gilt} {...ink} strokeWidth={4} /><Label x={0} y={366} text={e.caption} t={t} at={at + 0.3} size={38} /></g> : null}
        {extras(432, 400, -322)}
      </g>
    );
  if (look === 'passport')
    return (
      <g>
        <Shadow x={-480} y={-290} w={960} h={580} r={14} />
        <rect x={-480} y={-290} width={960} height={580} rx={14} fill={T.passport} {...ink} strokeWidth={6} />
        <rect x={-480} y={-290} width={960} height={72} rx={14} fill={T.band} stroke={C.ink} strokeWidth={5} />
        {e.kind === 'picture' && e.heading ? <Label x={0} y={-236} text={e.heading} t={t} at={at + 0.2} size={46} colour={C.white} caps /> : null}
        <rect x={-440} y={-190} width={312} height={402} fill={T.print} {...ink} strokeWidth={4} />
        <Pic {...one} x={-430} y={-180} w={292} h={382} outline={false} />
        {e.caption ? <Label x={-90} y={-110} text={e.caption} t={t} at={at + 0.3} size={60} anchor="start" /> : null}
        {sub ? <Label x={-90} y={-50} text={sub} t={t} at={at + 0.5} size={40} anchor="start" colour="#5a5048" /> : null}
        {[0, 1, 2].map((i) => <rect key={i} x={-90} y={0 + i * 48} width={420 - i * 90} height={14} rx={7} fill={T.passportLine} />)}
        <circle cx={330} cy={80} r={78} fill="none" stroke={T.band} strokeWidth={5} opacity={0.3} />
        {[0, 1].map((r) => [...Array(34)].map((_, i) => <rect key={`${r}${i}`} x={-440 + i * 26} y={230 + r * 28} width={i % 3 ? 14 : 8} height={14} rx={2} fill={T.passportLine} />))}
        {extras(346, 480, -300)}
      </g>
    );
  if (look === 'pinned')
    return (
      <g>
        <rect x={-490} y={-350} width={980} height={700} rx={10} fill={D.frame} {...ink} strokeWidth={6} />
        <rect x={-466} y={-326} width={932} height={652} fill={D.cork} {...ink} strokeWidth={4} />
        {[...Array(36)].map((_, i) => <circle key={i} cx={-450 + ((i * 263) % 900)} cy={-310 + ((i * 157) % 620)} r={3} fill={D.corkDark} opacity={0.6} />)}
        {[[-400, -250, -7, D.note], [390, 210, 6, D.paper]].map(([x, y, r, f], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><rect x={-60} y={-46} width={120} height={100} fill={f as string} {...ink} strokeWidth={3} /><circle cy={-38} r={8} fill={D.pin} stroke={C.ink} strokeWidth={3} /></g>)}
        <g transform="rotate(2.5)">
          <Shadow x={-300} y={-260} w={600} h={540} r={4} />
          <rect x={-300} y={-260} width={600} height={540} fill={T.print} {...ink} />
          <Pic {...one} x={-268} y={-230} w={536} h={400} />
          {cap(232, 46)}
          {[[-290, -262, -35], [290, -262, 35]].map(([x, y, r], i) => <rect key={i} x={x - 55} y={y - 17} width={110} height={34} fill={T.tape} stroke={C.ink} strokeWidth={2} strokeOpacity={0.4} transform={`rotate(${r} ${x} ${y})`} />)}
        </g>
        {extras(392, 490, -358)}
      </g>
    );
  if (look === 'film')
    return (
      <g>
        <Shadow x={-480} y={-310} w={960} h={620} r={4} />
        <rect x={-480} y={-310} width={960} height={620} fill={T.film} {...ink} />
        {[...Array(18)].map((_, i) => [-296, 274].map((y) => <rect key={`${i}${y}`} x={-446 + i * 52} y={y} width={28} height={22} rx={5} fill={T.filmHole} />))}
        <Pic {...one} x={-420} y={-250} w={840} h={500} outline={false} grain />
        <rect x={-420} y={-250} width={840} height={500} fill="none" stroke={T.film} strokeWidth={6} />
        {cap(392, 54)}
        {extras(446, 480, -318)}
      </g>
    );
  if (look === 'wanted')
    return (
      <g transform="rotate(2)">
        <Shadow x={-300} y={-390} w={600} h={780} r={4} />
        <rect x={-300} y={-390} width={600} height={780} fill={T.poster} {...ink} strokeWidth={6} />
        <rect x={-274} y={-364} width={548} height={728} fill="none" stroke={T.posterInk} strokeWidth={4} />
        <Label x={0} y={-262} text={e.kind === 'picture' && e.heading ? e.heading : 'wanted'} t={t} at={at + 0.2} size={120} colour={T.posterInk} caps />
        <Pic {...one} x={-215} y={-215} w={430} h={380} />
        {e.caption ? <Label x={0} y={252} text={e.caption} t={t} at={at + 0.4} size={66} colour={T.posterInk} caps /> : null}
        {sub ? <Label x={0} y={318} text={sub} t={t} at={at + 0.6} size={40} colour={T.posterInk} /> : null}
        {[[-262, -352], [262, -352]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={9} fill={D.pin} stroke={C.ink} strokeWidth={3} />)}
        {extras(446, 300, -398)}
      </g>
    );
  if (look === 'badge') {
    const sway = Math.sin(t * 1.4) * 1.6;
    return (
      <g transform={`rotate(${sway} 0 -330)`}>
        <path d="M-130 -540L-26 -330M130 -540L26 -330" stroke={C.ink} strokeWidth={46} strokeLinecap="round" />
        <path d="M-130 -540L-26 -330M130 -540L26 -330" stroke={T.lanyard} strokeWidth={34} strokeLinecap="round" />
        <rect x={-34} y={-346} width={68} height={40} rx={8} fill="#9a9a9a" {...ink} strokeWidth={4} />
        <Shadow x={-230} y={-300} w={460} h={640} r={30} />
        <rect x={-230} y={-300} width={460} height={640} rx={30} fill={T.badge} {...ink} strokeWidth={6} />
        <rect x={-50} y={-282} width={100} height={18} rx={9} fill={C.studio} stroke={C.ink} strokeWidth={3} />
        <path d="M-230 -226H230V-136H-230Z" fill={T.band} stroke={C.ink} strokeWidth={5} />
        {sub ? <Label x={0} y={-166} text={sub} t={t} at={at + 0.3} size={46} colour={C.white} caps /> : null}
        <Pic {...one} x={-150} y={-110} w={300} h={330} />
        {e.caption ? <Label x={0} y={280} text={e.caption} t={t} at={at + 0.4} size={50} /> : null}
        {[...Array(28)].map((_, i) => <rect key={i} x={-130 + i * 9.5} y={298} width={i % 3 ? 4 : 7} height={26} fill={C.ink} />)}
        {extras(404, 230, -304)}
      </g>
    );
  }
  if (look === 'museum')
    return (
      <g>
        <Shadow x={-400} y={-300} w={800} h={560} />
        <rect x={-400} y={-300} width={800} height={560} fill={D.woodDark} {...ink} strokeWidth={6} />
        <rect x={-372} y={-272} width={744} height={504} fill={T.mat} stroke={C.ink} strokeWidth={4} />
        <Pic {...one} x={-330} y={-230} w={660} h={420} />
        <g transform="translate(150 150)">
          <Shadow x={0} y={0} w={380} h={210} r={4} />
          <rect width={380} height={210} rx={4} fill={T.plaque} {...ink} strokeWidth={4} />
          {e.caption ? <Label x={20} y={58} text={e.caption} t={t} at={at + 0.5} size={44} anchor="start" /> : null}
          {sub ? <Label x={20} y={112} text={sub} t={t} at={at + 0.8} size={32} anchor="start" colour="#5a5048" /> : null}
          {e.date ? <Label x={20} y={168} text={e.date} t={t} at={at + 1.1} size={32} anchor="start" colour="#5a5048" /> : null}
        </g>
        {e.credit ? <Chip x={0} y={410} text={e.credit} t={t} at={at} /> : null}
      </g>
    );
  if (look === 'stack') {
    const n = Math.min(6, Math.max(1, files.length)), rot = [-12, 8, -5, 11, -9, 4], ox = [-150, 130, -40, 160, -180, 50], oy = [40, -10, -80, 50, -50, 0];
    return (
      <g>
        {files.slice(0, n).map((f, j) => (
          <Pop key={j} x={ox[j]} y={oy[j]} t={t} at={at + j * 0.5}>
            <g transform={`rotate(${rot[j]})`}>
              <Shadow x={-230} y={-180} w={460} h={360} r={4} />
              <rect x={-230} y={-180} width={460} height={360} fill={T.print} {...ink} />
              <Pic file={f} x={-206} y={-156} w={412} h={300} t={t} at={at + j * 0.5} id={`${id}s${j}`} duo={duo} fit={fit} />
            </g>
          </Pop>
        ))}
        {cap(360, 54)}
        {extras(420, 500, -360)}
      </g>
    );
  }
  if (look === 'contact') {
    const n = Math.min(6, files.length), pick = e.kind === 'picture' ? e.pick ?? 0 : 0, cw = 290, ch = 200;
    const cell = (i: number) => ({x: -455 + (i % 3) * 310, y: -232 + Math.floor(i / 3) * 236});
    const pc = cell(Math.min(pick, 5)), a = at + 0.2 + n * 0.15 + 0.6, p = easeOut((t - a) / 0.6);
    return (
      <g>
        <Shadow x={-500} y={-300} w={1000} h={600} r={4} />
        <rect x={-500} y={-300} width={1000} height={600} fill={T.sheet} {...ink} />
        {[...Array(26)].map((_, i) => [-290, 276].map((y) => <rect key={`${i}${y}`} x={-480 + i * 38} y={y} width={18} height={12} rx={3} fill={T.filmHole} opacity={0.8} />))}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const c = cell(i), k = easeOut((t - at - 0.15 * i) / 0.2);
          return (
            <g key={i}>
              <rect x={c.x} y={c.y} width={cw} height={ch} fill="#4a423c" />
              {files[i] && k > 0 ? <g opacity={k}><Pic file={files[i]} x={c.x} y={c.y} w={cw} h={ch} t={t} at={at + 0.15 * i} id={`${id}c${i}`} duo={duo} fit={fit} outline={false} /></g> : null}
              <text x={c.x + 6} y={c.y + ch + 22} fontFamily={FONT} fontSize={20} fill={C.white} opacity={0.7}>{i + 1}</text>
            </g>
          );
        })}
        {p > 0 ? <ellipse cx={pc.x + cw / 2} cy={pc.y + ch / 2} rx={cw / 2 + 22} ry={ch / 2 + 20} fill="none" stroke={T.marker} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 1`} transform={`rotate(-4 ${pc.x + cw / 2} ${pc.y + ch / 2})`} /> : null}
        {cap(370, 54)}
        {extras(430, 500, -308)}
      </g>
    );
  }
  if (look === 'compare')
    return (
      <g>
        {[0, 1].map((j) => (
          <Pop key={j} x={j ? 250 : -250} y={0} t={t} at={at + j * 0.4}>
            <Shadow x={-230} y={-200} w={460} h={410} r={4} />
            <rect x={-230} y={-200} width={460} height={410} fill={T.print} {...ink} />
            <Pic file={files[j]} x={-206} y={-176} w={412} h={330} t={t} at={at + j * 0.4} id={`${id}p${j}`} duo={duo} fit={fit} />
            {labels[j] ? <Label x={0} y={196} text={labels[j]} t={t} at={at + 0.5 + j * 0.4} size={46} /> : null}
          </Pop>
        ))}
        <path d="M0 -230V250" stroke={C.ink} strokeWidth={6} strokeDasharray="4 16" strokeLinecap="round" opacity={easeOut((t - at - 0.3) / 0.3)} />
        {cap(310, 54)}
        {extras(370, 500, -240)}
      </g>
    );
  if (look === 'wipe') {
    const p = easeInOut((t - at - 0.7) / 1.6), dx = -370 + 740 * p, w = 740, h = 440;
    return (
      <g>
        <Shadow x={-390} y={-260} w={780} h={520} r={4} />
        <rect x={-390} y={-260} width={780} height={520} fill={T.print} {...ink} />
        <Pic file={files[0]} x={-w / 2} y={-220} w={w} h={h} t={t} at={at} id={`${id}b`} duo={duo} fit={fit} focus={e.kind === 'picture' ? e.focus : undefined} />
        <clipPath id={`wp-${id}`}><rect x={-w / 2} y={-230} width={w * p} height={h + 20} /></clipPath>
        <g clipPath={`url(#wp-${id})`}><Pic file={files[1] ?? files[0]} x={-w / 2} y={-220} w={w} h={h} t={t} at={at} id={`${id}a`} duo={duo} fit={fit} focus={e.kind === 'picture' ? e.focus : undefined} /></g>
        {p > 0 && p < 1 ? (
          <g>
            <path d={`M${dx} -226V226`} stroke={C.ink} strokeWidth={10} />
            <path d={`M${dx} -226V226`} stroke={C.white} strokeWidth={4} />
            <circle cx={dx} cy={0} r={26} fill={C.white} {...ink} />
            <path d={`M${dx - 9} -10L${dx - 17} 0L${dx - 9} 10M${dx + 9} -10L${dx + 17} 0L${dx + 9} 10`} fill="none" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
          </g>
        ) : null}
        {labels[0] ? <Label x={-250} y={242} text={labels[0]} t={t} at={at + 0.3} size={42} /> : null}
        {labels[1] ? <Label x={250} y={242} text={labels[1]} t={t} at={at + 1.6} size={42} /> : null}
        {cap(330, 54)}
        {extras(392, 390, -270)}
      </g>
    );
  }
  if (look === 'split') {
    const g = easeOut((t - at - 0.7) / 0.7), w = 700, h = 500, mid = w / 2;
    const zig = [...Array(11)].map((_, i) => [mid + (i % 2 ? 16 : -16), -250 + (i * 500) / 10] as const);
    const edge = zig.map(([x, y]) => `L${x - w / 2} ${y}`).join('');
    const left = `M${-w / 2} -250${edge}L${-w / 2} 250Z`, right = `M${w / 2} -250${edge}L${w / 2} 250Z`;
    return (
      <g>
        <rect x={-w / 2 - 20 - g * 30} y={-250} width={w + 40 + g * 60} height={h} fill={C.ink} opacity={0.35 * g} />
        {[[-1, left, 0], [1, right, 1]].map(([s, d, j]) => (
          <g key={j as number} transform={`translate(${(s as number) * g * 34} 0) rotate(${(s as number) * g * 1.6})`}>
            <clipPath id={`sp-${id}${j}`}><path d={d as string} /></clipPath>
            <g clipPath={`url(#sp-${id}${j})`}><Pic {...one} x={-w / 2} y={-250} w={w} h={h} outline={false} /></g>
            <path d={d as string} fill="none" {...ink} />
            {labels[j as number] ? <Label x={(s as number) * 170} y={300} text={labels[j as number]} t={t} at={at + 1.2} size={46} /> : null}
          </g>
        ))}
        {cap(370, 54)}
        {extras(430, w / 2 + 30, -262)}
      </g>
    );
  }
  // plain
  return (
    <g>
      {e.kind === 'picture' && e.shape === 'ellipse' ? <ellipse cx={12} cy={16} rx={390} ry={260} fill={C.cardShadow} /> : <Shadow x={-390} y={-260} w={780} h={520} r={10} />}
      <Pic {...one} x={-390} y={-260} w={780} h={520} round={10} grain={duo === 'sepia'} />
      {cap(330, 54)}
      {extras(392, 390, -270)}
    </g>
  );
};

export const PictureArt: React.FC<LookProps> = (p) => <Look {...p} />;

// The old `image` / `images` exhibits drawn in the drawing layer, so they can use slot, enter and until like every other exhibit.
export const SvgPhotos: React.FC<{items: {file: string; caption?: string; at: number}[]; colour: string; t: number; cx: number; cy: number}> = ({items, colour, t, cx, cy}) => {
  const n = items.length, maxW = n === 1 ? 900 : 480, maxH = 600;
  return (
    <g>
      {items.map((c, i) => {
        const x = n === 1 ? cx : cx - (n * maxW + (n - 1) * 50) / 2 + maxW / 2 + i * (maxW + 50);
        return (
          <Pop key={i} x={x} y={cy - 360 + (maxH + 70) / 2} t={t} at={c.at}>
            <foreignObject x={-maxW / 2} y={-(maxH + 70) / 2} width={maxW} height={maxH + 70}>
              <div style={{width: maxW, height: maxH + 70, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
                <Img src={asset(c.file)} style={{maxWidth: maxW, maxHeight: maxH, borderRadius: 16, boxShadow: `0 14px 26px ${C.cardShadow}`, display: 'block'}} />
                {c.caption ? <div style={{fontFamily: FONT, fontSize: 44, color: colour, marginTop: 14, height: 56, whiteSpace: 'pre'}}>{c.caption.slice(0, Math.max(0, Math.floor((t - c.at - 0.25) * 30)))}</div> : null}
              </div>
            </foreignObject>
          </Pop>
        );
      })}
    </g>
  );
};

// R01 full frame: slow push-in (1 to 2.5% a second), optional pan along the long edge (under 1% a second), vignette, light moving grain, duotone, credit chip.
export const PUSH = {min: 0.01, max: 0.025, def: 0.015, panMax: 0.01};
export type FullFrameOptions = {push?: number; pan?: 'left' | 'right' | 'up' | 'down'; vignette?: boolean; grain?: boolean; duotone?: Duotone; credit?: string};
export const isTreated = (o: FullFrameOptions) => o.push !== undefined || o.pan !== undefined || o.vignette !== undefined || o.grain !== undefined || (o.duotone !== undefined && o.duotone !== 'none') || o.credit !== undefined;
export const FullFramePhoto: React.FC<{file: string; t: number; id: string; vivid?: boolean} & FullFrameOptions> = ({file, t, id, vivid, push, pan, vignette = true, grain = true, duotone, credit}) => {
  const rate = Math.min(PUSH.max, Math.max(PUSH.min, push ?? PUSH.def));
  const base = pan ? 1.08 : 1, s = base * (1 + rate * t);
  const horizontal = pan === 'left' || pan === 'right', span = horizontal ? W : H;
  const room = ((s - 1) / 2) * span, move = Math.min(room, 0.008 * span * t) * (pan === 'left' || pan === 'up' ? -1 : 1);
  const filter = [filterOf(duotone), vivid ? 'brightness(1.12) saturate(1.2)' : ''].filter(Boolean).join(' ') || undefined;
  return (
    <AbsoluteFill>
      <Img src={asset(file)} style={{position: 'absolute', width: W, height: H, objectFit: 'cover', filter: `blur(28px) brightness(0.6)${filterOf(duotone) ? ' ' + filterOf(duotone) : ''}`, transform: 'scale(1.15)'}} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `translate(${horizontal ? move : 0}px ${horizontal ? 0 : move}px) scale(${s})`, filter}}>
        <Img src={asset(file)} style={{width: W, height: H, objectFit: 'contain', display: 'block'}} />
      </AbsoluteFill>
      {vignette ? <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, ${T.vignette} 100%)`}} /> : null}
      {grain ? <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}><Grain w={W} h={H} t={t} id={`ff-${id}`} opacity={0.12} /></svg> : null}
      {credit ? (
        <div style={{position: 'absolute', right: 36, bottom: 26, background: T.chip, color: C.white, fontFamily: FONT, fontSize: 28, padding: '6px 16px', borderRadius: 9, opacity: 0.94}}>{credit}</div>
      ) : null}
    </AbsoluteFill>
  );
};

