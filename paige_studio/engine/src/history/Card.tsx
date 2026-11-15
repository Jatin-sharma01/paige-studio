import {AbsoluteFill, Img} from 'remotion';
import {asset} from '../paint/media';
import {DateSpotlight, DateTag, dateScale, Label, spotlightDate} from './devices';
import {DocumentArt, type DocSpec} from './Documents';
import {MediaArt, type MediaSpec} from './MediaMocks';
import {Motif, TextCardArt, type MOTIFS, type TextCard} from './TextCards';
import {SetBack, SetDefs, type SetSpec} from './Sets';
import {actorAt, lookOf, Person} from './Cast';
import {Prop} from './props';
import {FullFramePhoto, isTreated, type FullFrameOptions} from './Treatments';
import {C, clamp01, easeOut, FONT, H, pop, W} from './theme';

// Full-frame cards (R01 to R03 and T01 in ZIRO_STYLE_BIBLE.md): a real photograph or painting, a dark fact
// card, a dated box over a photo, and the cold-open title.
export type CardShotBody = {template: 'card'} & (
  | ({kind: 'photo'; file: string; caption?: string; at?: number; vivid?: boolean} & FullFrameOptions) // shown whole over a blurred copy, slow push-in. push, pan, vignette, grain, duotone, credit switch on the R01 treatment
  | {kind: 'fact'; text: string; sub?: string; motif?: (typeof MOTIFS)[number]; at?: number}
  | {kind: 'text'; card: TextCard} // quote, stat, definition, question, then / now, list, breaking, docket, ledger (TextCards.tsx)
  | {kind: 'document'; doc: DocSpec; desk?: string} // a page with highlights, redactions, stamps and a signature (Documents.tsx)
  | {kind: 'media'; media: MediaSpec} // TV news, phone, front page, video call, post, search, podcast (MediaMocks.tsx)
  | {kind: 'dated'; file: string; when: string; text: string; at?: number}
  | {kind: 'book'; file: string; heading?: string; lines?: string[]; at?: number} // a picture inside an open book held in two hands
  // a building cut open (C09): floors from the top down, each revealed in turn; the last `below` floors are underground
  | {kind: 'cutaway'; heading?: string; floors: {label: string; at?: number; colour?: string; people?: string[]; prop?: string}[]; below?: number; roof?: 'pitched' | 'flat'; wall?: string; at?: number}
  | {kind: 'title'; kicker: string; title: string; colour?: string; set: SetSpec; sub?: string; at?: number}
);

const typed = (text: string, t: number, at: number, cps = 26) => text.slice(0, Math.max(0, Math.floor((t - at) * cps)));

export const Card: React.FC<{shot: CardShotBody & {dur: number; date?: string; spotlight?: {at: number; to: string; from?: string}}; t: number; id: string}> = ({shot, t, id}) => {
  const at = ('at' in shot ? shot.at : undefined) ?? 0.4;
  const k = clamp01(t / shot.dur);
  const date = shot.spotlight ? spotlightDate(t, shot.spotlight) : shot.date;
  const overlay = (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
      {shot.kind === 'photo' && shot.caption ? <Label x={W / 2} y={H - 70} text={shot.caption} t={t} at={at} size={56} outline /> : null}
      {shot.spotlight ? <DateSpotlight t={t} at={shot.spotlight.at} id={`cspot-${id}`} /> : null}
      {date ? <DateTag text={date} scale={dateScale(t, shot.spotlight)} /> : null}
    </svg>
  );
  if (shot.kind === 'text' || shot.kind === 'document' || shot.kind === 'media') {
    return (
      <AbsoluteFill style={{background: '#000'}}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
          {shot.kind === 'text' ? <TextCardArt card={shot.card} t={t} id={`tc-${id}`} /> : shot.kind === 'media' ? <MediaArt media={shot.media} t={t} id={`md-${id}`} /> : <><rect width={W} height={H} fill={shot.desk ?? '#6b5a48'} /><DocumentArt doc={shot.doc} t={t} id={`doc-${id}`} /></>}
        </svg>
        {overlay}
      </AbsoluteFill>
    );
  }
  if (shot.kind === 'photo' && isTreated(shot)) {
    return (
      <AbsoluteFill style={{background: '#111', overflow: 'hidden'}}>
        <FullFramePhoto file={shot.file} t={t} id={id} vivid={shot.vivid} push={shot.push} pan={shot.pan} vignette={shot.vignette} grain={shot.grain} duotone={shot.duotone} credit={shot.credit} />
        {overlay}
      </AbsoluteFill>
    );
  }
  if (shot.kind === 'photo' || shot.kind === 'dated') {
    const dim = shot.kind === 'dated';
    return (
      <AbsoluteFill style={{background: '#111', overflow: 'hidden'}}>
        <Img src={asset(shot.file)} style={{position: 'absolute', width: W, height: H, objectFit: 'cover', filter: `blur(28px) brightness(${dim ? 0.4 : 0.6})`, transform: 'scale(1.15)'}} />
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.06 * k})`, filter: dim ? 'brightness(0.5) saturate(0.7)' : shot.kind === 'photo' && shot.vivid ? 'brightness(1.12) saturate(1.2)' : undefined}}>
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
  if (shot.kind === 'cutaway') {
    // C09: a building sliced open. Floors are listed from the top; the last `below` floors are underground.
    const n = shot.floors.length;
    const below = shot.below ?? 0;
    const fh = Math.min(200, 800 / n);
    const bw = 860;
    const bx = 330;
    const top = 1010 - n * fh;
    const gy = top + (n - below) * fh;
    const wall = shot.wall ?? '#d9c9a8';
    return (
      <AbsoluteFill style={{background: '#000'}}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id={`cutsky-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#9cc6e6" />
              <stop offset="1" stopColor="#e1eff6" />
            </linearGradient>
          </defs>
          <rect width={W} height={gy} fill={`url(#cutsky-${id})`} />
          <rect y={gy} width={W} height={H - gy} fill="#8a6a48" />
          <rect y={gy} width={W} height={26} fill="#9db85f" />
          <path d={`M0 ${gy + 26} H${W}`} stroke={C.ink} strokeWidth={5} />
          {[...Array(26)].map((_, i) => (
            <ellipse key={i} cx={(i * 397) % W} cy={gy + 70 + ((i * 173) % Math.max(1, H - gy - 90))} rx={10 + (i % 4) * 5} ry={6 + (i % 3) * 3} fill="#6f5338" opacity={0.7} />
          ))}
          {/* roof, only when the top floor is above ground */}
          {below < n ? (
            shot.roof === 'flat' ? (
              <rect x={bx - 24} y={top - 26} width={bw + 48} height={30} rx={6} fill="#7d7468" stroke={C.ink} strokeWidth={6} />
            ) : (
              <path d={`M${bx - 50} ${top + 4} L${bx + bw / 2} ${top - 150} L${bx + bw + 50} ${top + 4} Z`} fill="#b3523f" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
            )
          ) : (
            <rect x={bx + bw / 2 - 70} y={gy - 16} width={140} height={22} rx={6} fill="#7d7468" stroke={C.ink} strokeWidth={5} />
          )}
          {shot.floors.map((f, i) => {
            const y = top + i * fh;
            const a = f.at ?? at + i * 0.4;
            const open = easeOut((t - a) / 0.45); // the front wall slides away to show the room
            const under = i >= n - below;
            const sc = (fh - 34) / 470;
            const people = f.people ?? [];
            return (
              <g key={i}>
                <rect x={bx} y={y} width={bw} height={fh} fill={f.colour ?? (under ? '#b9a98c' : '#f1e6cd')} stroke={C.ink} strokeWidth={6} />
                <rect x={bx} y={y + fh - 16} width={bw} height={16} fill="#8a5a3c" stroke={C.ink} strokeWidth={4} />
                <rect x={bx + 40} y={y + 22} width={70} height={fh * 0.4} rx={4} fill={under ? '#6f5338' : '#a9d3ee'} stroke={C.ink} strokeWidth={4} />
                {f.prop ? (
                  <g transform={`translate(${bx + bw - 150} ${y + fh - 16 - 150 * sc * 1.1}) scale(${sc * 1.1})`}>
                    <Prop name={f.prop} />
                  </g>
                ) : null}
                {people.map((who, j) => (
                  <Person key={j} look={lookOf(who)} state={actorAt(t, {x: bx + 220 + j * ((bw - 460) / Math.max(1, people.length - 1 || 1)), facing: j % 2 ? -1 : 1})} ground={y + fh - 18} scale={sc} t={t} seed={i * 3 + j} />
                ))}
                {open < 1 ? <rect x={bx + bw * open} y={y} width={bw * (1 - open)} height={fh} fill={under ? '#8a6a48' : wall} stroke={C.ink} strokeWidth={6} /> : null}
                {t >= a + 0.2 ? <path d={`M${bx + bw + 8} ${y + fh / 2} H${bx + bw + 70}`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" /> : null}
                <Label x={bx + bw + 90} y={y + fh / 2 + 20} text={f.label} t={t} at={a + 0.2} size={Math.min(60, fh * 0.34)} outline anchor="start" />
              </g>
            );
          })}
          {shot.heading ? <Label x={W / 2} y={Math.max(96, top - 190)} text={shot.heading} t={t} at={at - 0.2} size={84} outline caps colour={C.yellow} cps={20} /> : null}
        </svg>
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
          <Motif motif={shot.motif ?? 'none'} t={t} at={at} />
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
