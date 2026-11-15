import {C} from './theme';
import {ink2, Legs, M, riderAbove, riderLeg, row, shadow, Shade, stridePhase, TAU, type LegSpec, type MoverCtx, type MoverDef} from './MoverKit';

// Animals (T09). Four-legged ones share one leg rig: `gait` stand | walk | gallop, stepped by distance travelled.
type Quad = {L: number; w: number; hind: number; front: number; coat: string; dark: string; rx: number; stride?: number; legColour?: string; hoof?: string};
function quad(c: MoverCtx, q: Quad, body: React.ReactNode, behind?: React.ReactNode) {
  const gallop = c.gait === 'gallop', ph = stridePhase(c, q.L, q.stride);
  const bob = c.gait === 'stand' ? 0 : c.go * (gallop ? Math.sin(ph) * 8 : Math.sin(ph * 2) * 2);
  const off = gallop ? [0, 0.08, 0.45, 0.53] : [0, 0.5, 0.5, 0];
  const near: LegSpec[] = [[q.hind, off[0]], [q.front, off[2]]], far: LegSpec[] = [[q.hind + q.w * 1.3, off[1]], [q.front + q.w * 1.3, off[3]]];
  return <g>
    {shadow(q.rx)}
    <Legs c={c} legs={far} L={q.L} w={q.w} colour={q.legColour ?? q.dark} stride={q.stride} hoof={q.hoof} />
    <g transform={`translate(0 ${bob})`}>{behind}</g>
    <Legs c={c} legs={near} L={q.L} w={q.w} colour={q.legColour ?? q.coat} stride={q.stride} hoof={q.hoof} />
    <g transform={`translate(0 ${bob})${gallop && c.go ? ` rotate(${Math.sin(ph) * 2.5})` : ''}`}>{body}</g>
  </g>;
}
const eye = (x: number, y: number, r = 4.5) => <circle cx={x} cy={y} r={r} fill={C.ink} stroke="none" />;

const HORSE = 'M-108 -160C-112 -204 -72 -214 -24 -208C16 -206 40 -212 58 -232L92 -296C98 -308 116 -310 124 -298L170 -250C178 -238 170 -222 156 -224L128 -232C120 -214 112 -180 106 -150C100 -118 78 -108 40 -110C0 -104 -52 -104 -86 -112C-102 -120 -108 -138 -108 -160Z';
export function equine(c: MoverCtx, kind: 'horse' | 'donkey' = 'horse', tack = false) {
  const donkey = kind === 'donkey', coat = c.colour ?? (donkey ? M.donkey : M.horse), dark = donkey ? M.donkeyDark : M.horseDark, hair = donkey ? M.face : M.mane;
  const ridden = !!c.rider || tack || c.state === 'saddle';
  const art = quad(c, {L: 118, w: 13, hind: -72, front: 64, coat, dark, rx: 150, stride: 190}, <g>
    <path d={HORSE} fill={coat} /><Shade id={c.id + 'h'} d={HORSE} y={-138} />
    {donkey && <path d="M140 -262L170 -250C178 -238 170 -222 156 -224L138 -230C132 -240 134 -254 140 -262Z" fill={M.whiteShade} strokeWidth="3" />}
    <path d={donkey ? 'M60 -234L92 -296l10 4L72 -236Z' : 'M58 -232L92 -296C98 -308 112 -310 120 -302C104 -296 96 -276 86 -252C78 -236 68 -230 58 -232Z'} fill={hair} strokeWidth="3" />
    {donkey ? <path d="M96 -300L84 -362L112 -316ZM108 -304L112 -360L126 -308Z" fill={coat} strokeWidth="3.5" /> : <path d="M100 -304l2 -26 17 22Z" fill={coat} strokeWidth="3.5" />}
    {eye(132, -272)}<circle cx={163} cy={-240} r="2.6" fill={C.ink} stroke="none" /><path d="M150 -228q8 2 12 -2" fill="none" strokeWidth="3" />
    {ridden && <g><path d="M-48 -212C-44 -172 12 -172 18 -210Z" fill={M.comb} strokeWidth="3.5" /><path d="M-38 -216q22 -14 46 0l-4 12h-38Z" fill={M.woodDark} strokeWidth="3.5" /><path d="M158 -236C120 -230 60 -226 4 -220" fill="none" stroke={M.woodDark} strokeWidth="4" /><path d="M146 -262l14 30" stroke={M.woodDark} strokeWidth="4" /></g>}
    {c.rider && riderLeg(-16, -208, 74)}
  </g>, <g>
    <path d={donkey ? 'M-104 -180C-124 -172 -122 -120 -120 -96' : 'M-104 -182C-142 -176 -148 -112 -130 -58C-116 -96 -110 -132 -96 -152Z'} fill={donkey ? 'none' : hair} stroke={donkey ? C.ink : undefined} strokeWidth={donkey ? 6 : 3.5} transform={`rotate(${Math.sin(c.t * 2.2) * 5} -104 -180)`} />
    {donkey && <circle cx={-120} cy={-92} r="9" fill={hair} strokeWidth="3" />}
    {riderAbove(c, -16, -92, 0.62, -150)}
  </g>);
  return donkey ? <g transform="scale(.8)">{art}</g> : art;
}

const BOVINE = 'M-116 -150C-120 -188 -96 -196 -60 -194C-10 -196 40 -198 70 -206C92 -214 108 -206 116 -190L150 -186C166 -184 172 -168 168 -152L160 -128C156 -116 142 -112 130 -118L112 -130C108 -108 96 -92 76 -88C30 -80 -60 -80 -96 -88C-112 -98 -116 -124 -116 -150Z';
export function bovine(c: MoverCtx, kind: 'ox' | 'cow', yoke = false) {
  const ox = kind === 'ox', coat = c.colour ?? (ox ? M.ox : M.cow), dark = ox ? M.oxDark : M.whiteShade;
  return quad(c, {L: 92, w: 15, hind: -78, front: 66, coat, dark, rx: 150, stride: 150}, <g>
    {ox && <path d="M30 -198C42 -228 84 -228 92 -204Z" fill={coat} />}
    <path d={BOVINE} fill={coat} /><Shade id={c.id + 'b'} d={BOVINE} y={-116} />
    {!ox && <g clipPath={`url(#${c.id}b)`} stroke="none" fill={M.cowPatch}><path d="M-90 -200C-50 -206 -30 -180 -50 -152C-80 -140 -110 -156 -120 -180Z" /><path d="M6 -150C30 -160 56 -140 48 -110C30 -96 6 -100 -4 -120Z" /><path d="M74 -210C100 -214 112 -196 104 -176C90 -170 76 -180 70 -196Z" /></g>}
    {!ox && <path d="M-46 -88q2 24 22 22q16 -2 14 -22Z" fill={M.pig} strokeWidth="3" />}
    <path d="M148 -160C166 -160 172 -148 166 -134L160 -128C152 -118 142 -126 142 -140Z" fill={ox ? M.oxDark : M.pig} strokeWidth="3" />
    <path d={ox ? 'M116 -192C112 -224 132 -244 158 -246C142 -230 138 -212 136 -192Z' : 'M118 -192C118 -210 128 -220 142 -222C134 -210 134 -200 134 -192Z'} fill={M.horn} strokeWidth="3.5" />
    <path d="M114 -180l-26 -6 20 20Z" fill={dark} strokeWidth="3.5" />
    {eye(138, -168)}<circle cx={160} cy={-146} r="2.6" fill={C.ink} stroke="none" />
    {yoke && <path d="M84 -216C96 -226 110 -222 114 -208L104 -196C98 -204 90 -206 84 -200Z" fill={M.wood} strokeWidth="3.5" />}
  </g>, <g><path d="M-114 -170C-136 -160 -134 -112 -130 -84" fill="none" strokeWidth="6" transform={`rotate(${Math.sin(c.t * 1.8) * 6} -114 -170)`} /><ellipse cx={-130} cy={-78} rx="7" ry="12" fill={ox ? M.oxDark : M.cowPatch} strokeWidth="3" /></g>);
}

const CAMEL = 'M-108 -196C-112 -232 -86 -240 -62 -240C-50 -296 14 -300 30 -240C52 -240 70 -232 80 -218C92 -254 96 -300 108 -330C112 -344 128 -350 142 -348L176 -344C190 -340 192 -324 182 -318L150 -310C140 -306 136 -296 134 -284C128 -240 118 -196 100 -170C84 -150 -58 -146 -92 -156C-104 -164 -108 -178 -108 -196Z';
const camel = (c: MoverCtx) => quad(c, {L: 152, w: 15, hind: -76, front: 70, coat: c.colour ?? M.camel, dark: M.camelDark, rx: 150, stride: 230}, <g>
  <path d={CAMEL} fill={c.colour ?? M.camel} /><Shade id={c.id + 'c'} d={CAMEL} y={-180} />
  <path d="M-46 -262q20 -22 60 -4" fill="none" stroke={M.camelDark} strokeWidth="4" opacity=".7" />
  <path d="M112 -344l-10 -16 20 8Z" fill={M.camelDark} strokeWidth="3" />{eye(142, -334)}<circle cx={180} cy={-332} r="2.4" fill={C.ink} stroke="none" /><path d="M160 -318q10 2 18 -4" fill="none" strokeWidth="3" />
  {(c.rider || c.state === 'saddle') && <g><path d="M-62 -238C-50 -300 14 -304 30 -238L34 -196H-66Z" fill={M.comb} strokeWidth="3.5" /><path d="M-66 -196h100" stroke={M.gold} strokeWidth="7" /><path d="M-52 -252q36 -30 72 0" fill="none" stroke={M.gold} strokeWidth="4" /></g>}
  {c.rider && riderLeg(-14, -282, 74)}
</g>, <g><path d="M-106 -210C-124 -204 -124 -170 -120 -150" fill="none" strokeWidth="5" /><circle cx={-120} cy={-146} r="7" fill={M.camelDark} strokeWidth="3" />{riderAbove(c, -14, -168, 0.62, -200)}</g>);

const ELEPHANT = 'M-142 -160C-150 -250 -96 -292 -16 -290C36 -292 66 -282 86 -266C124 -280 168 -252 170 -206C172 -176 164 -154 152 -144C152 -112 160 -76 152 -44C148 -32 134 -32 132 -44C134 -82 128 -112 116 -132C104 -124 94 -112 88 -102C40 -94 -92 -94 -124 -104C-138 -116 -142 -136 -142 -160Z';
const elephant = (c: MoverCtx) => quad(c, {L: 106, w: 32, hind: -92, front: 46, coat: c.colour ?? M.elephant, dark: M.elephantDark, rx: 180, stride: 170, hoof: M.elephantDark}, <g>
  <path d={ELEPHANT} fill={c.colour ?? M.elephant} /><Shade id={c.id + 'e'} d={ELEPHANT} y={-136} />
  <path d="M72 -258C40 -258 28 -196 58 -158C86 -162 102 -196 98 -240C94 -254 84 -258 72 -258Z" fill={M.elephantDark} strokeWidth="3.5" transform={`rotate(${Math.sin(c.t * 1.6) * 4} 78 -250)`} />
  {ink2('M122 -152C138 -136 158 -138 166 -158', M.horn, 8)}
  {eye(126, -224, 5)}<path d="M138 -110q8 4 16 0M136 -80q8 4 18 0" fill="none" stroke={M.elephantDark} strokeWidth="3" />
  {(c.rider || c.state === 'saddle') && <path d="M-66 -288C-60 -230 20 -230 28 -288Z" fill={M.comb} strokeWidth="3.5" />}
  {c.rider && riderLeg(-20, -284, 70)}
</g>, <g><path d="M-140 -210C-162 -200 -160 -160 -156 -134" fill="none" strokeWidth="6" /><path d="M-162 -134l6 16 8 -16Z" fill={M.elephantDark} strokeWidth="3" />{riderAbove(c, -20, -172, 0.62, -220)}</g>);

const SHEEP = 'M-62 -60C-76 -70 -72 -92 -56 -94C-58 -112 -34 -120 -22 -108C-12 -124 14 -122 20 -106C36 -116 56 -104 52 -88C66 -82 66 -62 52 -56C54 -42 34 -34 22 -42C10 -32 -12 -32 -20 -42C-34 -32 -56 -40 -62 -60Z';
const sheep = (c: MoverCtx) => quad(c, {L: 46, w: 8, hind: -34, front: 28, coat: M.face, dark: M.face, rx: 72, stride: 70}, <g>
  <path d={SHEEP} fill={c.colour ?? M.wool} /><Shade id={c.id + 's'} d={SHEEP} y={-62} />
  <path d="M-36 -84q8 -10 18 -2M0 -92q10 -8 18 2M-20 -62q10 -8 20 0" fill="none" stroke={M.woolShade} strokeWidth="3" />
  <path d="M44 -100C60 -110 80 -100 82 -84C82 -70 70 -62 58 -66C48 -70 42 -84 44 -100Z" fill={M.face} strokeWidth="3.5" /><path d="M48 -96l-18 4 14 10Z" fill={M.face} strokeWidth="3" />
  <circle cx={46} cy={-106} r="11" fill={c.colour ?? M.wool} strokeWidth="3" /><circle cx={68} cy={-88} r="3" fill={C.white} stroke="none" />
</g>);

const PIG = 'M-76 -70C-80 -104 -50 -116 0 -114C40 -116 62 -108 72 -96L96 -92C106 -90 108 -72 100 -66L84 -58C80 -44 60 -36 30 -34C-10 -30 -50 -32 -66 -40C-74 -48 -76 -58 -76 -70Z';
const pig = (c: MoverCtx) => quad(c, {L: 40, w: 11, hind: -46, front: 36, coat: M.pig, dark: M.pigDark, rx: 92, stride: 64}, <g>
  <path d={PIG} fill={c.colour ?? M.pig} /><Shade id={c.id + 'p'} d={PIG} y={-58} />
  <ellipse cx={101} cy={-79} rx="8" ry="13" fill={M.pigDark} strokeWidth="3" /><path d="M100 -84v1M102 -74v1" strokeWidth="3.5" />
  <path d="M56 -108l2 -24 20 16Z" fill={M.pigDark} strokeWidth="3.5" />{eye(78, -88, 3.5)}
</g>, <path d="M-76 -84q-18 -6 -14 -18q8 -10 14 0q2 8 -8 8" fill="none" strokeWidth="5" />);

const WOLF = 'M-96 -104C-98 -132 -70 -140 -30 -136C10 -138 40 -144 56 -154L74 -186 88 -160C106 -158 126 -146 142 -132C148 -124 142 -114 132 -114L104 -112C96 -98 88 -84 76 -76C40 -68 -50 -66 -80 -74C-92 -82 -96 -92 -96 -104Z';
const wolf = (c: MoverCtx) => quad(c, {L: 80, w: 10, hind: -64, front: 56, coat: M.wolf, dark: M.wolfDark, rx: 130, stride: 130}, <g>
  <path d={WOLF} fill={c.colour ?? M.wolf} /><Shade id={c.id + 'w'} d={WOLF} y={-100} />
  <path d="M96 -116L132 -114C142 -114 148 -124 142 -132L128 -134C120 -126 108 -120 96 -116Z" fill={M.white} strokeWidth="3" />
  <path d="M62 -160l10 -22 8 20Z" fill={M.wolfDark} stroke="none" />{eye(106, -142, 3.6)}<circle cx={141} cy={-128} r="4.5" fill={C.ink} stroke="none" />
</g>, <path d="M-92 -122C-128 -122 -152 -88 -162 -56C-132 -62 -106 -78 -88 -98Z" fill={M.wolfDark} strokeWidth="3.5" transform={`rotate(${Math.sin(c.t * 3) * 4} -92 -118)`} />);

const LION = 'M-104 -108C-106 -140 -78 -148 -30 -144C10 -146 44 -150 62 -152C80 -166 112 -168 130 -154C146 -142 150 -124 144 -110C138 -98 122 -96 108 -98C100 -84 90 -78 78 -74C40 -66 -56 -66 -88 -74C-100 -84 -104 -94 -104 -108Z';
const lion = (c: MoverCtx) => quad(c, {L: 80, w: 13, hind: -72, front: 56, coat: M.lion, dark: M.lionMane, rx: 140, stride: 130}, <g>
  <path d={LION} fill={c.colour ?? M.lion} /><Shade id={c.id + 'l'} d={LION} y={-100} />
  {c.state !== 'lioness' && <path d="M40 -150C28 -178 44 -204 72 -204C84 -216 110 -212 116 -196C124 -180 110 -166 100 -160C96 -136 104 -110 98 -88C76 -74 46 -92 48 -118C36 -128 36 -142 40 -150Z" fill={M.lionMane} strokeWidth="3.5" />}
  <path d="M96 -178C122 -184 150 -160 150 -134C150 -116 136 -106 120 -108C104 -110 92 -126 92 -146Z" fill={c.colour ?? M.lion} strokeWidth="3.5" />
  <circle cx={102} cy={-182} r="9" fill={M.lion} strokeWidth="3" />{eye(124, -150, 3.8)}<path d="M142 -138l10 2 -6 8Z" fill={C.ink} stroke="none" /><path d="M146 -128q-8 10 -18 6" fill="none" strokeWidth="3" />
</g>, <g transform={`rotate(${Math.sin(c.t * 2) * 5} -102 -126)`}><path d="M-102 -126C-140 -130 -156 -96 -150 -62" fill="none" strokeWidth="6" /><ellipse cx={-150} cy={-56} rx="9" ry="14" fill={M.lionMane} strokeWidth="3" /></g>);

const BEAR = 'M-116 -110C-122 -170 -80 -186 -30 -180C10 -184 44 -178 64 -166C76 -178 98 -180 110 -168C134 -162 154 -146 160 -128C162 -118 152 -110 140 -112L112 -112C106 -90 96 -76 80 -70C40 -62 -60 -62 -96 -72C-110 -82 -114 -94 -116 -110Z';
const bear = (c: MoverCtx) => quad(c, {L: 72, w: 24, hind: -76, front: 52, coat: M.bear, dark: M.bearDark, rx: 150, stride: 130, hoof: M.bearDark}, <g>
  <path d={BEAR} fill={c.colour ?? M.bear} /><Shade id={c.id + 'r'} d={BEAR} y={-104} />
  <circle cx={86} cy={-174} r="11" fill={M.bearDark} strokeWidth="3" />
  <path d="M124 -138C140 -140 158 -134 160 -128C162 -118 152 -110 140 -112L122 -114C116 -122 118 -132 124 -138Z" fill={M.ox} strokeWidth="3" />
  {eye(116, -148, 3.8)}<circle cx={157} cy={-127} r="5" fill={C.ink} stroke="none" /><circle cx={-116} cy={-130} r="9" fill={M.bearDark} strokeWidth="3" />
</g>);

const CAT = 'M-58 -60C-62 -84 -40 -92 0 -88C24 -90 40 -96 48 -108L52 -130 64 -114 78 -130 82 -106C90 -96 90 -78 80 -72C70 -66 58 -68 52 -62C46 -48 20 -44 -10 -44C-40 -42 -56 -46 -58 -60Z';
const cat = (c: MoverCtx) => quad(c, {L: 46, w: 8, hind: -42, front: 32, coat: c.colour ?? M.cat, dark: M.catDark, rx: 74, stride: 76}, <g>
  <path d={CAT} fill={c.colour ?? M.cat} /><Shade id={c.id + 'k'} d={CAT} y={-60} />
  <path d="M-36 -88l4 16M-16 -89l4 16M4 -89l4 14" stroke={M.catDark} strokeWidth="4" />
  {eye(72, -94, 3.2)}<path d="M86 -86l12 -4M86 -82l12 2" strokeWidth="2" /><path d="M85 -88l5 2 -5 3Z" fill={M.pig} strokeWidth="2" />
</g>, ink2(`M-56 -70C-84 -76 ${-90 + Math.sin(c.t * 2.4) * 8} -120 ${-70 + Math.sin(c.t * 2.4) * 14} -142`, c.colour ?? M.cat, 8));

const RAT = 'M-36 -22C-38 -40 -16 -48 6 -42C20 -44 34 -36 44 -26C48 -22 46 -16 40 -16L26 -14C16 -8 -24 -8 -32 -12C-36 -14 -36 -18 -36 -22Z';
const rat = (c: MoverCtx) => quad(c, {L: 12, w: 4, hind: -22, front: 20, coat: M.pig, dark: M.pigDark, rx: 44, stride: 30}, <g>
  <path d={RAT} fill={c.colour ?? M.rat} strokeWidth="3" /><circle cx={14} cy={-42} r="8" fill={M.pig} strokeWidth="2.5" />{eye(30, -30, 2.6)}<circle cx={45} cy={-21} r="2.6" fill={M.pigDark} stroke="none" />
</g>, <path d={`M-36 -18C-60 -14 -70 ${-26 + Math.sin(c.t * 5) * 4} -94 -20`} fill="none" stroke={M.pigDark} strokeWidth="4" />);

// A hen. Two legs that step; the head pecks when it stands.
const chicken = (c: MoverCtx) => {
  const ph = (c.d / 40) * TAU, step = (k: number) => c.go * Math.max(0, Math.sin(ph + k)) * 8, peck = c.go ? 0 : Math.max(0, Math.sin(c.t * 2.6)) ** 6 * 26;
  return <g>{shadow(40)}
    {[-4, 12].map((x, i) => <path key={x} d={`M${x} -38V${-2 - step(i * Math.PI)}m-9 0l9 -6 9 6`} fill="none" stroke={M.beak} strokeWidth="4" />)}
    <path d="M-34 -44C-44 -70 -32 -92 -44 -110C-20 -106 -8 -84 4 -80C-6 -40 -20 -34 -34 -44Z" fill={M.featherShade} strokeWidth="3.5" />
    <g transform={`rotate(${peck} 4 -50)`}>
      <path d="M-30 -52C-24 -76 -6 -82 4 -80C16 -80 22 -92 26 -104C34 -118 54 -116 56 -100C56 -60 40 -36 10 -34C-12 -32 -28 -38 -30 -52Z" fill={c.colour ?? M.feather} strokeWidth="3.5" />
      <path d="M30 -112q4 -14 10 -2q6 -12 12 2" fill={M.comb} strokeWidth="3" /><path d="M56 -100l14 5 -14 6Z" fill={M.beak} strokeWidth="3" /><path d="M50 -88q4 14 -6 12Z" fill={M.comb} strokeWidth="2.5" />
      {eye(46, -100, 3)}<path d="M-14 -62C0 -72 18 -66 20 -52C8 -46 -6 -48 -14 -62Z" fill={M.featherShade} strokeWidth="3" />
    </g>
  </g>;
};

// Birds. On the ground they stand; with `state: "fly"` or while moving they flap. A flying bird is centred on y = 0.
const bird = (c: MoverCtx, body: string, dark: string, s: number, extra?: React.ReactNode) => {
  const flap = Math.sin(c.t * (s > 1.5 ? 5 : 11) + c.id.length);
  return <g transform={`scale(${s})`}>
    <path d="M-34 -2L-66 -12L-62 2L-68 12L-34 6Z" fill={dark} strokeWidth={3 / s} />
    <path d="M-40 0C-20 -16 22 -16 46 -6L62 -1 46 5C22 14 -20 12 -40 0Z" fill={body} strokeWidth={3.5 / s} />
    {extra}
    <circle cx={40} cy={-4} r={2.6} fill={C.ink} stroke="none" />
    <path d="M-16 -2C-10 -56 26 -82 62 -90C50 -58 40 -28 22 -2Z" fill={dark} strokeWidth={3.5 / s} transform={`translate(0 -2) scale(1 ${0.25 + flap * 0.95})`} />
  </g>;
};
const pigeon = (c: MoverCtx) => {
  if (c.state === 'fly' || c.go > 0) return bird(c, c.colour ?? M.pigeon, M.pigeonDark, 0.8, <path d="M46 -6l16 5 -16 6Z" fill={M.beak} stroke="none" />);
  const peck = Math.max(0, Math.sin(c.t * 2.2 + c.id.length)) ** 6 * 30;
  return <g>{shadow(26)}<path d="M-4 -14V-1m-6 0h12M8 -14V-1m-6 0h12" fill="none" stroke={M.comb} strokeWidth="3" />
    <g transform={`rotate(${peck} 4 -22)`}><path d="M-44 -24L-20 -40C-4 -50 14 -48 20 -58C26 -72 46 -70 46 -56L56 -52 46 -48C44 -28 30 -12 8 -12C-10 -12 -24 -16 -44 -24Z" fill={c.colour ?? M.pigeon} strokeWidth="3.5" />
      <path d="M-30 -28C-14 -40 8 -38 14 -26C2 -18 -16 -18 -30 -28Z" fill={M.pigeonDark} strokeWidth="3" /><path d="M20 -50q10 6 22 0" fill="none" stroke={M.green} strokeWidth="5" />{eye(38, -58, 2.8)}</g></g>;
};
const eagle = (c: MoverCtx) => bird(c, c.colour ?? M.eagle, M.eagleDark, 2.2, <g><path d="M24 -12C40 -16 56 -10 62 -1L46 5C36 6 26 0 24 -12Z" fill={M.white} strokeWidth="1.6" /><path d="M56 -4l14 4 -6 6 -8 -2Z" fill={M.beak} strokeWidth="1.6" /></g>);

// Nine fish that swim as one loose shoal.
const fishSchool = (c: MoverCtx) => <g>{row(9).map((i) => {
  const x = ((i * 67) % 230) - 120, y = ((i * 41) % 130) - 65 + Math.sin(c.t * 1.4 + i) * 6, wag = Math.sin(c.t * 9 + i * 1.7) * 14;
  return <g key={i} transform={`translate(${x} ${y}) scale(${0.8 + (i % 3) * 0.14})`}>
    <path d={`M-22 0L-44 ${-14 + wag * 0.4}L-40 0L-44 ${14 + wag * 0.4}Z`} fill={M.fishDark} strokeWidth="2.5" />
    <path d="M-26 0C-10 -18 18 -16 34 0C18 14 -10 16 -26 0Z" fill={c.colour ?? M.fish} strokeWidth="3" /><path d="M-18 4C-4 12 16 10 28 2" fill="none" stroke={M.white} strokeWidth="3" opacity=".5" />{eye(22, -3, 2.4)}
  </g>;
})}</g>;

const WHALE = 'M-250 -20C-200 -24 -150 -60 -90 -84C-10 -112 110 -112 190 -78C236 -58 262 -22 256 6C252 30 216 44 150 50C60 58 -60 50 -130 30C-180 16 -220 4 -250 -20Z';
const whale = (c: MoverCtx) => {
  const fl = Math.sin(c.t * 2.2) * 9;
  return <g transform={`translate(0 ${Math.sin(c.t * 1.2) * 6})`}>
    <path d="M-236 -20L-312 -70C-296 -40 -292 -24 -296 -10C-292 6 -300 26 -316 44L-236 -6Z" fill={M.whale} transform={`rotate(${fl} -240 -14)`} />
    <path d={WHALE} fill={c.colour ?? M.whale} />
    <g stroke="none"><clipPath id={c.id + 'wh'}><path d={WHALE} /></clipPath><path d="M-260 14C-120 20 60 22 260 -10V80H-260Z" fill={M.whaleBelly} clipPath={`url(#${c.id}wh)`} /></g>
    <path d="M130 14C150 22 200 20 250 8M150 30h70M150 40h56" fill="none" strokeWidth="2.5" opacity=".5" />
    <path d="M40 26C30 50 0 70 -30 72C-14 56 -4 40 0 24Z" fill={M.whale} strokeWidth="3.5" /><path d="M-60 -94C-56 -110 -44 -116 -32 -112C-36 -104 -34 -98 -30 -96Z" fill={M.whale} strokeWidth="3.5" />
    {eye(196, -6, 5)}<path d={WHALE} fill="none" />
    {c.state === 'spout' && <g stroke="none" fill={M.white}>{row(6).map((i) => { const k = (c.t * 0.9 + i / 6) % 1; return <circle key={i} cx={150 + (i % 3 - 1) * k * 40} cy={-100 - k * 110} r={6 + k * 12} opacity={0.9 * (1 - k)} />; })}</g>}
  </g>;
};

const a = (draw: (c: MoverCtx) => React.ReactNode, w: number, h: number, sound: string[], mid = false): MoverDef & {mid?: boolean} => ({draw, w, h, kind: 'animal', sound, mid});
export const ANIMALS = {
  riding_horse: a((c) => equine(c), 330, 340, ['hooves', 'neigh']),
  donkey: a((c) => equine(c, 'donkey'), 270, 300, ['hooves', 'bray']),
  camel: a(camel, 320, 360, ['soft_steps']),
  elephant: a(elephant, 360, 300, ['heavy_steps', 'trumpet']),
  ox: a((c) => bovine(c, 'ox'), 320, 250, ['hooves', 'low']),
  cow: a((c) => bovine(c, 'cow'), 320, 230, ['hooves', 'moo']),
  sheep: a(sheep, 170, 130, ['bleat']),
  pig: a(pig, 200, 140, ['grunt']),
  chicken: a(chicken, 130, 130, ['cluck']),
  cat: a(cat, 190, 150, ['meow']),
  pigeon: a(pigeon, 120, 90, ['wings', 'coo']),
  eagle: a(eagle, 300, 260, ['eagle_cry'], true),
  wolf: a(wolf, 320, 200, ['howl']),
  bear: a(bear, 300, 200, ['growl']),
  lion: a(lion, 320, 220, ['roar']),
  rat: a(rat, 150, 60, ['squeak']),
  fish_school: a(fishSchool, 320, 200, ['water'], true),
  whale: a(whale, 600, 240, ['whale_song', 'water'], true),
} satisfies Record<string, MoverDef>;
