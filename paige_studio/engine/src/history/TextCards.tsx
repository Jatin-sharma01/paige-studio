import {actorAt, lookOf, Person} from './Cast';
import {fit, Reveal, rolled, wrap} from './Lettering';
import {Prop, PROPS} from './props';
import {C, clamp01, easeInOut, easeOut, FACE, FONT, H, LETTER as K, pop, TYPE, W} from './theme';

// Full-frame text cards (T12): quote, stat, definition, question, then / now, list, breaking banner, court docket,
// ledger. Words and numbers come from the beat sheet. The stat card always pictures its number.
export const TEXT_CARDS = ['quote', 'stat', 'definition', 'question', 'then_now', 'list', 'breaking', 'docket', 'ledger'] as const;
export const MOTIFS = ['candles', 'ballot', 'coin', 'gavel', 'flag', 'chain', 'none'] as const;
export type TextCard = {at?: number} & (
  | {type: 'quote'; text: string; author: string; role?: string; date?: string; look?: string}
  | {type: 'stat'; value: string; label: string; sub?: string; picture: {prop: string; count: number; of?: number}}
  | {type: 'definition'; term: string; meaning: string; kind?: string}
  | {type: 'question'; text: string}
  | {type: 'then_now'; then: {title: string; lines: string[]}; now: {title: string; lines: string[]}}
  | {type: 'list'; title?: string; items: string[]; ticks?: number[]}
  | {type: 'breaking'; headline: string; kicker?: string; ticker?: string}
  | {type: 'docket'; court: string; caseNo?: string; parties: [string, string]; lines?: string[]; stamp?: string}
  | {type: 'ledger'; title?: string; rows: {label: string; amount: string; tone?: 'red' | 'green'}[]; total?: {label: string; amount: string}}
);
const ink = {stroke: C.ink, strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const CX = W / 2;
const dark = <rect width={W} height={H} fill="url(#tcDark)" />;
const words = (s: string) => s.trim().split(/\s+/).length;
export const quoteWords = words;

// A small drawn motif under a dark fact card.
export const Motif: React.FC<{motif: (typeof MOTIFS)[number]; t: number; at: number}> = ({motif, t, at}) => {
  if (motif === 'none') return null;
  const items = [-2, -1, 0, 1, 2];
  return <g>{items.map((i) => { const x = CX + i * 120, k = easeOut((t - at - 0.6 - (i + 2) * 0.12) / 0.4), f = 1 + Math.sin(t * 11 + i * 1.7) * 0.12;
    return k <= 0 ? null : <g key={i} transform={`translate(${x} 800)`} opacity={k}>
      {motif === 'candles' && <><circle cy={-52} r={70} fill="#ffb347" opacity={0.1} /><rect x={-9} y={-30} width={18} height={90} rx={4} fill="#efe9d8" /><path d="M0 -78C12 -62 14 -48 0 -36C-14 -48 -12 -62 0 -78Z" fill="#ffd27a" transform={`scale(1 ${f})`} style={{transformOrigin: '0px -36px'}} /></>}
      {motif === 'ballot' && <g transform={`rotate(${i * 6})`}><rect x={-34} y={-44} width={68} height={88} rx={5} fill="#efe9d8" /><path d="M-18 -18h36M-18 2h36M-18 22h20" stroke="#8b8e9c" strokeWidth={5} strokeLinecap="round" /><path d="M-24 -30l8 8 14 -16" fill="none" stroke={K.accent} strokeWidth={6} strokeLinecap="round" /></g>}
      {motif === 'coin' && <g transform={`translate(0 ${Math.sin(t * 2 + i) * 6})`}><ellipse rx={40} ry={40 * Math.abs(Math.cos(t * 1.4 + i)) + 6} fill={K.gold} /><ellipse rx={26} ry={26 * Math.abs(Math.cos(t * 1.4 + i)) + 3} fill="none" stroke="#b98a24" strokeWidth={4} /></g>}
      {motif === 'gavel' && i === 0 && <g transform={`rotate(${-30 + Math.max(0, Math.sin(t * 3)) * 26} 60 30)`}><rect x={-90} y={-60} width={110} height={56} rx={10} fill="#a8703f" /><rect x={-36} y={-6} width={16} height={110} rx={6} fill="#7a5133" transform="rotate(-50 -28 0)" /></g>}
      {motif === 'gavel' && i === 0 && <rect x={-110} y={44} width={150} height={22} rx={8} fill="#7a5133" />}
      {motif === 'flag' && <g><path d="M-30 50V-60" stroke="#c9cbd6" strokeWidth={6} strokeLinecap="round" /><path d={`M-30 -60q20 ${-8 + Math.sin(t * 3 + i) * 6} 40 0t40 0v44q-20 ${8 + Math.sin(t * 3 + i) * 6} -40 0t-40 0Z`} fill="#c9cbd6" opacity={0.85} /></g>}
      {motif === 'chain' && <g fill="none" stroke="#9aa1a8" strokeWidth={12}><ellipse cx={-30} rx={44} ry={26} /><ellipse cx={30} rx={44} ry={26} stroke="#c9cbd6" /></g>}
    </g>; })}</g>;
};

export const TextCardArt: React.FC<{card: TextCard; t: number; id: string}> = ({card: c, t, id}) => {
  const at = c.at ?? 0.4;
  const defs = <defs><radialGradient id="tcDark" cx="0.5" cy="0.55" r="0.75"><stop offset="0" stopColor={K.cardDarkMid} /><stop offset="1" stopColor={K.cardDark} /></radialGradient></defs>;
  switch (c.type) {
    case 'quote': { const lines = wrap(c.text, c.look ? 1100 : 1400, TYPE.title), size = lines.length > 4 ? 60 : TYPE.title, ls = wrap(c.text, c.look ? 1100 : 1400, size), x0 = c.look ? 640 : 260, y0 = 430 - ls.length * (size * 0.62);
      return <g>{defs}{dark}<text x={x0 - 90} y={y0 + 60} fontFamily={FACE.headline} fontSize={300} fill={K.gold} opacity={0.9}>“</text>
        {c.look && <g><circle cx={330} cy={520} r={210} fill={K.cardDarkMid} stroke={K.gold} strokeWidth={8} /><clipPath id={`${id}-q`}><circle cx={330} cy={520} r={204} /></clipPath><g clipPath={`url(#${id}-q)`}><g transform="translate(330 1410)"><Person look={lookOf(c.look)} state={actorAt(t, {x: 0})} ground={0} scale={2.5} t={t} seed={1} /></g></g></g>}
        {ls.map((l, i) => <Reveal key={i} text={l} x={x0} y={y0 + 110 + i * size * 1.25} t={t} at={at + ls.slice(0, i).join(' ').length / 34} size={size} anchor="start" fill={C.white} rate={34} />)}
        <path d={`M${x0} ${y0 + 110 + ls.length * size * 1.25}h120`} stroke={K.gold} strokeWidth={8} strokeLinecap="round" />
        <text x={x0} y={y0 + 190 + ls.length * size * 1.25} fontFamily={FONT} fontSize={TYPE.body} fill={K.gold} opacity={easeOut((t - at - c.text.length / 34) / 0.4)}>{c.author}</text>
        <text x={x0} y={y0 + 240 + ls.length * size * 1.25} fontFamily={FONT} fontSize={TYPE.label} fill={K.plateSoft} opacity={easeOut((t - at - c.text.length / 34 - 0.2) / 0.4)}>{[c.role, c.date].filter(Boolean).join(', ')}</text></g>; }
    case 'stat': { const n = Math.min(100, Math.max(1, c.picture.of ?? c.picture.count)), cols = n > 40 ? 20 : n > 10 ? 10 : n, rows = Math.ceil(n / cols), cell = Math.min(150, 1500 / cols, 420 / rows), on = Math.round(c.picture.count * clamp01((t - at) / 1.4)), has = Object.hasOwn(PROPS, c.picture.prop);
      return <g><rect width={W} height={H} fill={K.paper} /><text x={CX} y={250} textAnchor="middle" fontFamily={FONT} fontSize={fit(c.value, 1500, 200).size} fill={K.accent}>{rolled(c.value, (t - at) / 1.4)}</text>
        <Reveal text={c.label} x={CX} y={350} t={t} at={at + 0.3} size={fit(c.label, 1600, TYPE.title).size} />
        {[...Array(n)].map((_, i) => <g key={i} transform={`translate(${CX + ((i % cols) - (cols - 1) / 2) * cell} ${470 + cell / 2 + Math.floor(i / cols) * cell}) scale(${(cell / 330) * (i < on ? 1 : 0.92)})`} opacity={i < on ? 1 : 0.22}>{has ? <Prop name={c.picture.prop} /> : <circle r={120} fill={K.accent} {...ink} />}</g>)}
        {c.sub && <text x={CX} y={1010} textAnchor="middle" fontFamily={FONT} fontSize={TYPE.label} fill={C.ink} opacity={0.75}>{c.sub}</text>}</g>; }
    case 'definition': { const lines = wrap(c.meaning, 1300, TYPE.body);
      return <g><rect width={W} height={H} fill={K.paper} /><rect x={220} y={220} width={1480} height={640} rx={26} fill={C.white} {...ink} strokeWidth={6} /><rect x={220} y={220} width={26} height={640} fill={K.inkBlue} {...ink} />
        <Reveal text={c.term} x={310} y={400} t={t} at={at} size={fit(c.term, 1300, 130, 'serif').size} anchor="start" face={FACE.headline} weight={700} mode="slam" />{c.kind && <text x={310} y={470} fontFamily={FACE.headline} fontStyle="italic" fontSize={TYPE.body} fill={C.ink} opacity={0.6}>{c.kind}</text>}
        <path d="M310 510h1300" stroke={C.ink} strokeWidth={3} />{lines.map((l, i) => <Reveal key={i} text={l} x={310} y={600 + i * 68} t={t} at={at + 0.5 + i * 0.6} size={TYPE.body} anchor="start" mode="words" rate={5} />)}</g>; }
    case 'question': { const lines = wrap(c.text, 1300, 110), bob = Math.sin(t * 2) * 10;
      return <g>{defs}{dark}<text x={CX} y={560 + bob} textAnchor="middle" fontFamily={FACE.headline} fontWeight={700} fontSize={900} fill={K.cardDarkMid} stroke={K.plateSoft} strokeOpacity={0.12} strokeWidth={6}>?</text>
        {lines.map((l, i) => <Reveal key={i} text={l} x={CX} y={540 - (lines.length - 1) * 65 + i * 130} t={t} at={at + i * 0.5} size={110} fill={C.white} mode="words" rate={4} />)}</g>; }
    case 'then_now': return <g>{[c.then, c.now].map((s, i) => { const k = easeOut((t - at - i * 0.6) / 0.35);
      return <g key={i}><rect x={i * 960} width={960} height={H} fill={i ? K.paper : K.paperAged} /><g opacity={k} filter={undefined}><Reveal text={s.title} x={480 + i * 960} y={230} t={t} at={at + i * 0.6} size={130} mode="slam" fill={i ? K.accent : K.line} face={FACE.headline} weight={700} />
        {s.lines.map((l, j) => <Reveal key={j} text={l} x={480 + i * 960} y={420 + j * 100} t={t} at={at + i * 0.6 + 0.4 + j * 0.35} size={fit(l, 820, 64).size} />)}</g></g>; })}<rect x={952} width={16} height={H} fill={C.ink} /></g>;
    case 'list': { const n = c.items.length, gap = Math.min(150, 700 / n);
      return <g><rect width={W} height={H} fill={K.paper} />{c.title && <Reveal text={c.title} x={300} y={200} t={t} at={at - 0.2} size={fit(c.title, 1400, 96).size} anchor="start" />}
        {c.items.map((it, i) => { const a = at + 0.4 + i * 0.7, tick = c.ticks?.[i] ?? a + 0.35, k = easeInOut((t - tick) / 0.25); return t < a ? null : <g key={i} transform={`translate(300 ${340 + i * gap})`}><rect x={0} y={-52} width={70} height={70} rx={12} fill={C.white} {...ink} strokeWidth={5} />
          {k > 0 && <path d="M12 -18l20 22 38 -50" fill="none" stroke={C.green} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${k} 1`} />}<Reveal text={it} x={110} y={6} t={t} at={a} size={fit(it, 1300, TYPE.title).size} anchor="start" /></g>; })}</g>; }
    case 'breaking': { const slide = easeOut((t - at) / 0.3), ls = wrap(c.headline.toUpperCase(), 1500, 120, 'small').slice(0, 2), run = c.ticker ? (t * 170) % (c.ticker.length * 24 + 2000) : 0;
      return <g><rect width={W} height={H} fill={K.newsDark} /><g opacity={0.14} stroke={C.white} strokeWidth={60}>{[...Array(14)].map((_, i) => <path key={i} d={`M${-400 + i * 240 + ((t * 40) % 240)} ${H}l700 ${-H}`} />)}</g>
        <g transform={`translate(${(1 - slide) * -1900} 0)`}><rect x={0} y={300} width={W} height={ls.length > 1 ? 420 : 300} fill={C.white} {...ink} strokeWidth={6} /><rect x={120} y={230} width={(c.kicker ?? 'breaking').length * 36 + 90} height={100} fill={K.news} {...ink} strokeWidth={6} />
          <text x={165} y={300} fontFamily={FACE.small} fontWeight={700} fontSize={64} fill={C.white} letterSpacing={3}>{(c.kicker ?? 'breaking').toUpperCase()}</text>
          {ls.map((l, i) => <Reveal key={i} text={l} x={120} y={470 + i * 140} t={t} at={at + 0.3 + i * 0.25} size={fit(l, 1680, 120, 'small').size} anchor="start" face={FACE.small} weight={700} mode="slam" />)}</g>
        {c.ticker && <g><rect y={900} width={W} height={100} fill="#000" opacity={0.55} /><text x={W - run} y={966} fontFamily={FACE.small} fontSize={TYPE.body} fill={C.white} style={{whiteSpace: 'pre'}}>{c.ticker}</text></g>}</g>; }
    case 'docket': return <g><rect width={W} height={H} fill={K.felt} /><g transform={`translate(${CX} 540) rotate(-1)`}><rect x={-610} y={-446} width={1240} height={920} fill="#000" opacity={0.2} /><rect x={-620} y={-460} width={1240} height={920} fill={K.paper} {...ink} strokeWidth={6} />
      <text y={-360} textAnchor="middle" fontFamily={FACE.headline} fontWeight={700} fontSize={fit(c.court.toUpperCase(), 1100, 56, 'serif').size} fill={C.ink} letterSpacing={3}>{c.court.toUpperCase()}</text><path d="M-540 -320h1080" stroke={C.ink} strokeWidth={4} />
      <path d="M40 -280v280M-540 0h1080" stroke={C.ink} strokeWidth={3} /><Reveal text={c.parties[0]} x={-520} y={-200} t={t} at={at} size={fit(c.parties[0], 520, 52, 'mono').size} anchor="start" face={FACE.mono} rate={40} />
      <text x={-520} y={-136} fontFamily={FACE.mono} fontSize={40} fill={C.ink} opacity={0.6}>v.</text><Reveal text={c.parties[1]} x={-520} y={-70} t={t} at={at + 0.6} size={fit(c.parties[1], 520, 52, 'mono').size} anchor="start" face={FACE.mono} rate={40} />
      {c.caseNo && <text x={80} y={-200} fontFamily={FACE.mono} fontSize={fit(c.caseNo, 460, 40, 'mono').size} fill={C.ink}>{c.caseNo}</text>}
      {(c.lines ?? []).map((l, i) => <Reveal key={i} text={l} x={-520} y={90 + i * 66} t={t} at={at + 1.2 + i * 0.4} size={fit(l, 1040, 40, 'mono').size} anchor="start" face={FACE.mono} rate={50} />)}
      {c.stamp && t > at + 2 && (() => { const k = clamp01((t - at - 2) / 0.14), w = 80 + c.stamp.length * 40; return <g transform={`translate(330 300) rotate(-12) scale(${1.7 - 0.7 * easeOut(k)})`} opacity={0.3 + 0.55 * k}><rect x={-w / 2} y={-58} width={w} height={116} rx={12} fill="none" stroke={K.stamp} strokeWidth={10} /><text y={26} textAnchor="middle" fontFamily={FONT} fontSize={74} fill={K.stamp} letterSpacing={6}>{c.stamp.toUpperCase()}</text></g>; })()}</g></g>;
    case 'ledger': { const n = c.rows.length + (c.total ? 1 : 0), gap = Math.min(96, 640 / n);
      return <g><rect width={W} height={H} fill="#5a4630" /><rect x={260} y={90} width={1400} height={900} rx={10} fill={K.paperAged} {...ink} strokeWidth={6} /><path d="M1280 90v900M1300 90v900" stroke={K.stamp} strokeWidth={2.5} opacity={0.7} />
        {[...Array(Math.floor(760 / gap) + 1)].map((_, i) => <path key={i} d={`M260 ${250 + i * gap + 18}h1400`} stroke={K.paperLine} strokeWidth={2.5} />)}
        {c.title && <text x={960} y={186} textAnchor="middle" fontFamily={FACE.headline} fontStyle="italic" fontSize={fit(c.title, 1200, 64, 'serif').size} fill={C.ink}>{c.title}</text>}
        {c.rows.map((r, i) => <g key={i}><Reveal text={r.label} x={320} y={250 + i * gap} t={t} at={at + i * 0.4} size={fit(r.label, 900, 54).size} anchor="start" fill={K.inkBlue} /><Reveal text={r.amount} x={1620} y={250 + i * gap} t={t} at={at + i * 0.4 + 0.2} size={54} anchor="end" fill={r.tone === 'red' ? K.accent : r.tone === 'green' ? C.green : K.inkBlue} /></g>)}
        {c.total && t > at + c.rows.length * 0.4 && <g><path d={`M1300 ${250 + c.rows.length * gap - 62}h340`} stroke={C.ink} strokeWidth={5} /><text x={320} y={250 + c.rows.length * gap + 8} fontFamily={FONT} fontSize={60} fill={C.ink}>{c.total.label}</text><text x={1620} y={250 + c.rows.length * gap + 8} textAnchor="end" fontFamily={FONT} fontSize={64} fill={K.accent}>{rolled(c.total.amount, (t - at - c.rows.length * 0.4) / 0.8)}</text>
          <path d={`M1300 ${250 + c.rows.length * gap + 26}h340m-340 10h340`} stroke={C.ink} strokeWidth={3} /></g>}</g>; }
  }
};
