import {actorAt, lookOf, Person} from './Cast';
import {fit, Reveal, wrap} from './Lettering';
import {C, clamp01, easeOut, FACE, FONT, H, LETTER as K, pop, TYPE, W} from './theme';

// Media mock devices (T12): a TV news frame, a phone with a post or a message thread, a front page, a video
// call, a post card, a search box and a podcast. Generic on purpose: no real brand marks, logos or layouts.
// Every word comes from the beat sheet.
export const MEDIA_TYPES = ['tv_news', 'phone_post', 'thread', 'front_page', 'video_call', 'post', 'search', 'podcast'] as const;
type PostBody = {name: string; handle?: string; text: string; look?: string; stats?: string[]};
export type MediaSpec = {at?: number} & (
  | {type: 'tv_news'; chyron: string; kicker?: string; ticker?: string; look?: string; live?: boolean}
  | ({type: 'phone_post' | 'post'} & PostBody)
  | {type: 'thread'; title?: string; messages: {me?: boolean; text: string; at?: number}[]}
  | {type: 'front_page'; paper: string; headline: string; sub?: string; dateline?: string; columns?: number}
  | {type: 'video_call'; people: {look: string; name: string}[]; speaking?: number}
  | {type: 'search'; query: string; results?: string[]}
  | {type: 'podcast'; title: string; host?: string; look?: string}
);
const ink = {stroke: C.ink, strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const CX = W / 2, CY = H / 2;
const bust = (look: string, cx: number, cy: number, r: number, t: number, id: string, round = true, talk = 0) => <g transform={`translate(${cx} ${cy})`}><clipPath id={id}>{round ? <circle r={r} /> : <rect x={-r * 1.5} y={-r} width={r * 3} height={r * 2} />}</clipPath>
  <g clipPath={`url(#${id})`}><Person look={lookOf(look)} state={actorAt(t, {x: 0})} ground={r * 4.35} scale={r / 82} t={t} seed={4} talk={talk} /></g></g>;
const grey = (x: number, y: number, w: number, n: number, key?: React.Key) => <g key={key} stroke={C.ink} strokeWidth={5} strokeLinecap="round" opacity={0.28}>{[...Array(n)].map((_, i) => <path key={i} d={`M${x} ${y + i * 22}h${w * (i === n - 1 ? 0.6 : 1)}`} />)}</g>;

function Post({m, t, id, w}: {m: PostBody; t: number; id: string; w: number}) {
  const lines = wrap(m.text, w - 90, TYPE.body);
  return <g><circle cx={64} cy={70} r={44} fill={K.bubbleThem} {...ink} />{m.look && bust(m.look, 64, 70, 42, t, `${id}-av`)}<circle cx={64} cy={70} r={44} fill="none" {...ink} />
    <text x={126} y={64} fontFamily={FACE.small} fontWeight={700} fontSize={TYPE.label} fill={C.ink}>{m.name}</text>{m.handle && <text x={126} y={100} fontFamily={FACE.small} fontSize={TYPE.small} fill={C.ink} opacity={0.6}>{m.handle}</text>}
    {lines.map((l, i) => <Reveal key={i} text={l} x={40} y={184 + i * 62} t={t} at={(m as {at?: number}).at ?? 0.5 + i * 0.5} size={TYPE.body} anchor="start" face={FACE.small} mode="words" rate={6} />)}
    {(m.stats ?? []).map((s, i) => <text key={i} x={40 + i * ((w - 80) / Math.max(1, m.stats!.length))} y={220 + lines.length * 62} fontFamily={FACE.small} fontSize={TYPE.small} fill={C.ink} opacity={0.65}>{s}</text>)}</g>;
}
const phone = (children: React.ReactNode, t: number) => <g transform={`translate(${CX} ${CY + (1 - easeOut(t / 0.35)) * 900}) rotate(-3)`}><rect x={-300} y={-500} width={600} height={1000} rx={64} fill={K.tvFrame} {...ink} strokeWidth={6} /><rect x={-272} y={-456} width={544} height={912} rx={36} fill={K.paper} /><rect x={-60} y={-486} width={120} height={16} rx={8} fill="#000" opacity={0.5} />
  <g transform="translate(-272 -456)">{children}</g></g>;

export const MediaArt: React.FC<{media: MediaSpec; t: number; id: string}> = ({media: m, t, id}) => {
  const at = m.at ?? 0.4;
  switch (m.type) {
    case 'tv_news': { const kick = m.kicker ?? '', run = m.ticker ? ((t * 150) % (m.ticker.length * 22 + 1500)) : 0, ch = fit(m.chyron, 1330, TYPE.title);
      return <g><rect width={W} height={H} fill={K.tvFrame} /><rect x={90} y={60} width={1740} height={900} rx={22} fill={K.screen} {...ink} strokeWidth={8} />
        <clipPath id={`${id}-tv`}><rect x={94} y={64} width={1732} height={892} rx={18} /></clipPath><g clipPath={`url(#${id}-tv)`}>
          <rect x={94} y={64} width={1732} height={892} fill={K.plate} /><g opacity={0.5} stroke={K.plateSoft} strokeWidth={3} fill="none">{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={1380} cy={380} r={90 + i * 80} opacity={0.5 - i * 0.08} />)}<path d="M1010 380h740M1380 64v640" /></g>
          {m.look && <g transform="translate(560 1010)"><Person look={lookOf(m.look)} state={actorAt(t, {x: 0})} ground={0} scale={1.75} t={t} seed={2} talk={Math.abs(Math.sin(t * 9)) * 0.6} /></g>}
          <rect x={94} y={690} width={1732} height={90} fill="#000" opacity={0.25} />
          <g transform={`translate(${(1 - easeOut((t - at) / 0.3)) * -1800} 0)`}>
            {kick && <g><rect x={150} y={648} width={kick.length * 22 + 60} height={62} fill={K.news} {...ink} /><text x={180} y={692} fontFamily={FACE.small} fontWeight={700} fontSize={TYPE.label} fill={C.white} letterSpacing={2}>{kick.toUpperCase()}</text></g>}
            <rect x={150} y={708} width={1420} height={128} fill={C.white} {...ink} /><rect x={150} y={708} width={22} height={128} fill={K.news} {...ink} />
            <Reveal text={m.chyron} x={200} y={796} t={t} at={at + 0.25} size={ch.size} anchor="start" face={FACE.small} weight={700} rate={40} /></g>
          {m.ticker && <g><rect x={94} y={870} width={1732} height={86} fill={K.newsDark} /><text x={1830 - run} y={928} fontFamily={FACE.small} fontSize={TYPE.label} fill={C.white} style={{whiteSpace: 'pre'}}>{m.ticker}</text></g>}
          {m.live !== false && <g transform="translate(1640 110)"><rect width={140} height={58} rx={10} fill={K.news} {...ink} /><circle cx={30} cy={29} r={9} fill={C.white} opacity={Math.floor(t * 2) % 2 ? 1 : 0.3} /><text x={52} y={42} fontFamily={FACE.small} fontWeight={700} fontSize={32} fill={C.white}>LIVE</text></g>}
        </g><rect x={90} y={60} width={1740} height={900} rx={22} fill="none" {...ink} strokeWidth={8} /><rect x={860} y={960} width={200} height={50} fill={K.tvFrame} {...ink} /><rect x={700} y={1006} width={520} height={30} rx={10} fill={K.tvFrame} {...ink} /></g>; }
    case 'phone_post': return <g><rect width={W} height={H} fill={K.cardDarkMid} />{phone(<g transform="translate(0 150)"><Post m={m} t={t} id={id} w={544} /></g>, t)}</g>;
    case 'post': return <g><rect width={W} height={H} fill={K.screen} /><g transform={`translate(${CX - 600} ${CY - 260 + (1 - easeOut(t / 0.3)) * 700})`}><rect x={10} y={14} width={1200} height={520} rx={30} fill="#000" opacity={0.18} /><rect width={1200} height={520} rx={30} fill={C.white} {...ink} strokeWidth={6} /><Post m={m} t={t} id={id} w={1200} /></g></g>;
    case 'thread': { let y = 130;
      return <g><rect width={W} height={H} fill={K.cardDarkMid} />{phone(<g><rect width={544} height={96} fill={K.bubbleThem} /><text x={272} y={62} textAnchor="middle" fontFamily={FACE.small} fontWeight={700} fontSize={TYPE.label} fill={C.ink}>{m.title ?? ''}</text>
        {m.messages.map((msg, i) => { const lines = wrap(msg.text, 360, TYPE.label, 'small'), bw = Math.max(...lines.map((l) => l.length)) * TYPE.label * 0.52 + 50, bh = lines.length * 46 + 28, y0 = y, a = msg.at ?? at + i * 0.8, k = pop(t, a); y += bh + 22;
          return k <= 0 ? null : <g key={i} transform={`translate(${msg.me ? 544 - 24 - bw : 24} ${y0}) scale(${k})`}><rect width={bw} height={bh} rx={24} fill={msg.me ? K.bubbleMe : K.bubbleThem} {...ink} strokeWidth={3} />{lines.map((l, j) => <text key={j} x={25} y={44 + j * 46} fontFamily={FACE.small} fontSize={TYPE.label} fill={msg.me ? C.white : C.ink}>{l}</text>)}</g>; })}</g>, t)}</g>; }
    case 'front_page': { const hl = wrap(m.headline.toUpperCase(), 1100, 120, 'serif').slice(0, 3), size = hl.length > 2 ? 96 : 120, cols = m.columns ?? 4;
      return <g><rect width={W} height={H} fill="#b8b4a8" /><g transform={`translate(${CX} ${CY + (1 - easeOut(t / 0.3)) * 60}) rotate(${-2 + (1 - easeOut(t / 0.3)) * -40}) scale(${0.4 + 0.6 * easeOut(t / 0.3)})`}>
        <rect x={-626} y={-492} width={1280} height={1010} fill="#000" opacity={0.2} /><rect x={-640} y={-506} width={1280} height={1010} fill={K.paper} {...ink} />
        <text y={-400} textAnchor="middle" fontFamily={FACE.headline} fontWeight={700} fontSize={fit(m.paper, 1100, 90, 'serif').size} fill={C.ink} letterSpacing={3}>{m.paper}</text>
        <path d="M-590 -366h1180M-590 -356h1180M-590 -306h1180" stroke={C.ink} strokeWidth={3} />{m.dateline && <text y={-322} textAnchor="middle" fontFamily={FACE.small} fontSize={TYPE.small} fill={C.ink}>{m.dateline}</text>}
        {hl.map((l, i) => <Reveal key={i} text={l} x={0} y={-190 + i * (size + 8) + (3 - hl.length) * 20} t={t} at={at + i * 0.1} size={fit(l, 1160, size, 'serif').size} mode="slam" face={FACE.headline} weight={700} />)}
        {m.sub && <text y={-190 + hl.length * (size + 8) + 10} textAnchor="middle" fontFamily={FACE.headline} fontStyle="italic" fontSize={fit(m.sub, 1100, TYPE.body, 'serif').size} fill={C.ink}>{m.sub}</text>}
        {[...Array(cols)].map((_, i) => grey(-590 + i * (1180 / cols), 250 - (3 - hl.length) * 60, 1180 / cols - 30, 10 + (3 - hl.length) * 3, i))}</g></g>; }
    case 'video_call': { const n = m.people.length, cols = n > 4 ? 3 : n > 1 ? 2 : 1, rows = Math.ceil(n / cols), w = 1700 / cols, h = 900 / rows;
      return <g><rect width={W} height={H} fill={K.tvFrame} />{m.people.map((p, i) => { const x = 110 + (i % cols) * w, y = 60 + Math.floor(i / cols) * h, on = m.speaking === i;
        return <g key={i} opacity={easeOut((t - at - i * 0.15) / 0.3)}><rect x={x + 10} y={y + 10} width={w - 20} height={h - 20} rx={18} fill={[K.felt, K.plate, K.cardDarkMid, '#5a4630'][i % 4]} stroke={on ? K.shout : C.ink} strokeWidth={on ? 10 : 4} />
          <clipPath id={`${id}-v${i}`}><rect x={x + 14} y={y + 14} width={w - 28} height={h - 28} rx={14} /></clipPath><g clipPath={`url(#${id}-v${i})`}><g transform={`translate(${x + w / 2} ${y + h + h * 0.55})`}><Person look={lookOf(p.look)} state={actorAt(t, {x: 0})} ground={0} scale={h / 300} t={t} seed={i} talk={on ? Math.abs(Math.sin(t * 9)) * 0.7 : 0} /></g></g>
          <rect x={x + 26} y={y + h - 74} width={p.name.length * 17 + 36} height={46} rx={8} fill="#000" opacity={0.6} /><text x={x + 44} y={y + h - 42} fontFamily={FACE.small} fontSize={TYPE.small} fill={C.white}>{p.name}</text></g>; })}</g>; }
    case 'search': { const typed = m.query.slice(0, Math.max(0, Math.floor((t - at) * 14))), done = typed.length >= m.query.length, doneAt = at + m.query.length / 14;
      return <g><rect width={W} height={H} fill={K.screen} /><rect x={310} y={250} width={1300} height={120} rx={60} fill={C.white} {...ink} strokeWidth={6} /><circle cx={390} cy={306} r={24} fill="none" {...ink} strokeWidth={7} /><path d="M408 324l20 22" {...ink} strokeWidth={8} />
        <text x={450} y={328} fontFamily={FACE.small} fontSize={fit(m.query, 1100, 56, 'small').size} fill={C.ink} style={{whiteSpace: 'pre'}}>{typed}{Math.floor(t * 2.5) % 2 && !done ? '|' : ''}</text>
        {(m.results ?? []).map((r, i) => { const k = easeOut((t - doneAt - 0.3 - i * 0.2) / 0.3); return k <= 0 ? null : <g key={i} opacity={k} transform={`translate(0 ${(1 - k) * 30})`}><rect x={350} y={430 + i * 150} width={1220} height={126} rx={18} fill={C.white} {...ink} strokeWidth={3} /><text x={390} y={492 + i * 150} fontFamily={FACE.small} fontWeight={700} fontSize={fit(r, 1140, 44, 'small').size} fill={K.inkBlue}>{r}</text>{grey(390, 518 + i * 150, 900, 1)}</g>; })}</g>; }
    case 'podcast': return <g><rect width={W} height={H} fill={K.cardDarkMid} /><rect x={220} y={240} width={600} height={600} rx={40} fill={K.felt} {...ink} strokeWidth={6} />{m.look ? bust(m.look, 520, 540, 250, t, `${id}-pc`) : <g transform="translate(520 540)"><rect x={-60} y={-190} width={120} height={230} rx={60} fill={K.plateSoft} {...ink} strokeWidth={6} /><path d="M-110 -40q0 130 110 130t110 -130M0 90v90M-70 180h140" fill="none" {...ink} strokeWidth={10} /></g>}
      <Reveal text={m.title} x={900} y={420} t={t} at={at} size={fit(m.title, 880, TYPE.title).size} anchor="start" fill={C.white} />{m.host && <text x={900} y={490} fontFamily={FONT} fontSize={TYPE.body} fill={K.plateSoft}>{m.host}</text>}
      {[...Array(44)].map((_, i) => { const hgt = 20 + Math.abs(Math.sin(i * 1.7 + t * 6) * Math.cos(i * 0.6 + t * 2.2)) * 190; return <rect key={i} x={900 + i * 20} y={690 - hgt / 2} width={11} height={hgt} rx={5} fill={i / 44 < clamp01(t / 12) ? K.shout : K.plateSoft} />; })}</g>;
  }
};
