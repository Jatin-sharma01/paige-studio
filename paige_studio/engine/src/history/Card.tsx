import {AbsoluteFill, Img} from 'remotion';
import {asset} from '../paint/media';
import {DateSpotlight, DateTag, Label, spotlightDate} from './devices';
import {SetBack, SetDefs, type SetSpec} from './Sets';
import {C, clamp01, easeOut, FONT, H, pop, W} from './theme';

// Full-frame cards (R01 to R03 and T01 in ZIRO_STYLE_BIBLE.md): a real photograph or painting, a dark fact
// card, a dated box over a photo, and the cold-open title.
export type CardShotBody = {template: 'card'} & (
  | {kind: 'photo'; file: string; caption?: string; at?: number} // shown whole over a blurred copy, slow push-in
  | {kind: 'fact'; text: string; sub?: string; motif?: 'candles' | 'none'; at?: number}
  | {kind: 'dated'; file: string; when: string; text: string; at?: number}
  | {kind: 'book'; file: string; heading?: string; lines?: string[]; at?: number} // a picture inside an open book held in two hands
  | {kind: 'title'; kicker: string; title: string; colour?: string; set: SetSpec; sub?: string; at?: number}
);

const typed = (text: string, t: number, at: number, cps = 26) => text.slice(0, Math.max(0, Math.floor((t - at) * cps)));

export const Card: React.FC<{shot: CardShotBody & {dur: number; date?: string; spotlight?: {at: number; to: string; from?: string}}; t: number; id: string}> = ({shot, t, id}) => {
  const at = shot.at ?? 0.4;
  const k = clamp01(t / shot.dur);
  const date = shot.spotlight ? spotlightDate(t, shot.spotlight) : shot.date;
  const overlay = (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
      {shot.kind === 'photo' && shot.caption ? <Label x={W / 2} y={H - 70} text={shot.caption} t={t} at={at} size={56} outline /> : null}
      {shot.spotlight ? <DateSpotlight t={t} at={shot.spotlight.at} id={`cspot-${id}`} /> : null}
      {date ? <DateTag text={date} /> : null}
    </svg>
  );
  if (shot.kind === 'photo' || shot.kind === 'dated') {
    const dim = shot.kind === 'dated';
    return (
      <AbsoluteFill style={{background: '#111', overflow: 'hidden'}}>
        <Img src={asset(shot.file)} style={{position: 'absolute', width: W, height: H, objectFit: 'cover', filter: `blur(28px) brightness(${dim ? 0.4 : 0.6})`, transform: 'scale(1.15)'}} />
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.06 * k})`, filter: dim ? 'brightness(0.5) saturate(0.7)' : undefined}}>
          <Img src={asset(shot.file)} style={{width: W, height: H, objectFit: 'contain', display: 'block'}} />
        </AbsoluteFill>
        {shot.kind === 'dated' ? (
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
            <div style={{background: 'rgba(22,24,30,0.9)', borderRadius: 22, padding: '34px 64px', textAlign: 'center', transform: `scale(${pop(t, at)})`, fontFamily: FONT, color: C.white, boxShadow: '0 16px 40px rgba(0,0,0,0.45)'}}>
              <div style={{fontSize: 84, whiteSpace: 'pre'}}>{shot.when}</div>
              <div style={{fontSize: 48, opacity: 0.9, whiteSpace: 'pre', minHeight: 60}}>{typed(shot.text, t, at + 0.35)}</div>
            </div>
          </AbsoluteFill>
        ) : null}
        {overlay}
      </AbsoluteFill>
    );
  }
  if (shot.kind === 'book') {
    const open = easeOut(t / 0.45);
    const lines = shot.lines ?? [];
    return (
      <AbsoluteFill style={{background: '#b8b4a8'}}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
          <g transform={`translate(${W / 2} 520) scale(${0.9 + 0.1 * open} 1)`}>
            <rect x={-760} y={-420} width={1520} height={840} rx={24} fill="#6b4a2c" stroke={C.ink} strokeWidth={8} />
            <path d="M-730 -396 L-10 -396 Q0 -380 0 -360 L0 392 L-730 392 Z" fill="#f4ead0" stroke={C.ink} strokeWidth={4} />
            <path d="M730 -396 L10 -396 Q0 -380 0 -360 L0 392 L730 392 Z" fill="#f7efd9" stroke={C.ink} strokeWidth={4} />
            <path d="M0 -360 L0 392" stroke={C.ink} strokeWidth={5} opacity={0.5} />
            {lines.length ? null : [...Array(7)].map((_, i) => <line key={i} x1={-650} y1={-120 + i * 62} x2={-650 + (520 - (i % 3) * 70) * clamp01((t - at - i * 0.08) / 0.25)} y2={-120 + i * 62} stroke="#8b7a5c" strokeWidth={6} strokeLinecap="round" />)}
          </g>
          {shot.heading ? <Label x={W / 2 - 380} y={270} text={shot.heading} t={t} at={at} size={66} colour={C.red} caps /> : null}
          {lines.map((ln, i) => (
            <Label key={i} x={W / 2 - 380} y={400 + i * 76} text={ln} t={t} at={at + 0.4 + i * 0.5} size={50} />
          ))}
          {[-1, 1].map((sx) => (
            <g key={sx} transform={`translate(${W / 2 + sx * 560} 930) scale(${sx} 1)`}>
              <path d="M-70 160 C-80 60 -60 10 -10 -6 C40 -18 90 10 96 70 L100 160 Z" fill="#2a211c" />
              <path d="M60 20 C40 -30 0 -50 -30 -40" fill="none" stroke="#2a211c" strokeWidth={44} strokeLinecap="round" />
            </g>
          ))}
        </svg>
        <AbsoluteFill style={{left: W / 2 + 40, top: 150, width: 640, height: 740, alignItems: 'center', justifyContent: 'center', opacity: easeOut((t - at) / 0.3)}}>
          <Img src={asset(shot.file)} style={{maxWidth: 640, maxHeight: 740, width: '100%', objectFit: 'contain', border: `4px solid ${C.ink}`, boxSizing: 'border-box'}} />
        </AbsoluteFill>
        {overlay}
      </AbsoluteFill>
    );
  }
  if (shot.kind === 'fact') {
    const lines = shot.text.split('\n');
    return (
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #23263a 0%, #12131c 75%)'}}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
          {lines.map((ln, i) => (
            <Label key={i} x={W / 2} y={430 + i * 110 - (lines.length - 1) * 55} text={ln} t={t} at={at + lines.slice(0, i).join('').length / 26} size={96} colour={C.white} cps={26} />
          ))}
          {shot.sub ? <Label x={W / 2} y={470 + (lines.length - 1) * 55 + 70} text={shot.sub} t={t} at={at + shot.text.length / 26 + 0.2} size={52} colour="#c9cbd6" /> : null}
          {shot.motif === 'candles'
            ? [-2, -1, 0, 1, 2].map((i) => {
                const x = W / 2 + i * 110;
                const f = 1 + Math.sin(t * 11 + i * 1.7) * 0.12;
                return (
                  <g key={i} transform={`translate(${x} 800)`} opacity={easeOut((t - at - 0.6 - (i + 2) * 0.12) / 0.4)}>
                    <circle cy={-52} r={70} fill="#ffb347" opacity={0.1} />
                    <rect x={-9} y={-30} width={18} height={90} rx={4} fill="#efe9d8" />
                    <path d="M0 -78 C12 -62 14 -48 0 -36 C-14 -48 -12 -62 0 -78 Z" fill="#ffd27a" transform={`scale(1 ${f})`} style={{transformOrigin: '0px -36px'}} />
                  </g>
                );
              })
            : null}
        </svg>
        {overlay}
      </AbsoluteFill>
    );
  }
  // title
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        <SetDefs />
        <SetBack set={shot.set} t={t} />
        <rect width={W} height={420} fill="url(#titleShade)" />
        <defs>
          <linearGradient id="titleShade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1b1f33" stopOpacity={0.55} />
            <stop offset="1" stopColor="#1b1f33" stopOpacity={0} />
          </linearGradient>
        </defs>
        <Label x={W / 2} y={150} text={shot.kicker} t={t} at={at} size={62} outline caps cps={30} />
        <Label x={W / 2} y={310} text={shot.title} t={t} at={at + 0.5} size={170} outline colour={shot.colour ?? C.yellow} caps cps={16} />
        {shot.sub ? <Label x={W / 2} y={H - 80} text={shot.sub} t={t} at={at + 0.9 + shot.title.length / 16} size={54} outline /> : null}
      </svg>
      {overlay}
    </AbsoluteFill>
  );
};
