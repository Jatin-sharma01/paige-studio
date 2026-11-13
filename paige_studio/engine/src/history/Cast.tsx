import {C, clamp01, easeInOut, easeOut} from './theme';

// Scene characters for the history format: our own design in the format's build (big round head, solid tunic,
// tube arms with round hands, thin legs with oval feet). One rig, many people: a person is a row of part choices
// in CAST below, so a beat sheet asks for "soldier" or "queen" by name. Origin is the ground between the feet;
// a figure is about 400 px tall at scale 1.

export type Face = 'neutral' | 'happy' | 'worried' | 'angry' | 'shocked' | 'sad' | 'smug' | 'scared';
export type ActorPose = 'idle' | 'point' | 'cheer' | 'shrug' | 'hips' | 'panic' | 'hold' | 'wave';
export type CastLook = {
  skin?: string;
  hair?: {style: 'short' | 'long' | 'bun' | 'bob' | 'bald' | 'swept'; colour: string};
  beard?: {style: 'full' | 'short' | 'moustache'; colour: string};
  hat?: {style: 'helmet' | 'crown' | 'turban' | 'cap' | 'hood' | 'straw' | 'tophat' | 'mitre' | 'nemes' | 'laurel' | 'tricorn' | 'bicorne' | 'fedora' | 'hardhat' | 'kepi' | 'veil'; colour: string; trim?: string};
  tunic: {colour: string; trim?: string; long?: boolean; belt?: string; suit?: {tie?: string; shirt?: string}; over?: {kind: 'toga' | 'armour' | 'coat' | 'apron' | 'collar'; colour: string; trim?: string}}; // suit: a jacket with a shirt front and a tie; over: a garment drawn on top of the tunic
  prop?: 'spear' | 'sword' | 'scroll' | 'staff' | 'sack';
};

const SKINS = ['#f1cfa8', '#d9a777', '#b98356', '#8a5a3c'];
export const CAST: Record<string, CastLook> = {
  soldier: {skin: SKINS[1], hat: {style: 'helmet', colour: '#9aa3a8', trim: '#b3402f'}, tunic: {colour: '#b3402f', trim: '#e2c36b', belt: '#5a3a22'}, prop: 'spear'},
  guard: {skin: SKINS[2], beard: {style: 'short', colour: '#2b2320'}, hat: {style: 'helmet', colour: '#8a8f93'}, tunic: {colour: '#4f6a8a', belt: '#3a2c24'}, prop: 'spear'},
  king: {skin: SKINS[0], beard: {style: 'full', colour: '#6b4a2a'}, hat: {style: 'crown', colour: '#f0b429'}, tunic: {colour: '#7a2d6a', trim: '#f0b429', long: true, belt: '#f0b429'}},
  queen: {skin: SKINS[0], hair: {style: 'long', colour: '#8a4b22'}, hat: {style: 'crown', colour: '#f0b429'}, tunic: {colour: '#2f6d8f', trim: '#f0e2b6', long: true}},
  farmer: {skin: SKINS[1], hair: {style: 'short', colour: '#5a3a22'}, hat: {style: 'straw', colour: '#d8ad61'}, tunic: {colour: '#7c8a4a', belt: '#5a3a22'}},
  farmer_f: {skin: SKINS[2], hair: {style: 'bun', colour: '#2b2320'}, tunic: {colour: '#b0763a', trim: '#e9d8b0', long: true}},
  merchant: {skin: SKINS[2], beard: {style: 'moustache', colour: '#2b2320'}, hat: {style: 'turban', colour: '#e9e2d0', trim: '#b3402f'}, tunic: {colour: '#2f8a7d', trim: '#e2c36b', long: true, belt: '#e2c36b'}, prop: 'sack'},
  priest: {skin: SKINS[0], hair: {style: 'bald', colour: '#888'}, hat: {style: 'mitre', colour: '#f4f1ea', trim: '#c8372b'}, tunic: {colour: '#f4f1ea', trim: '#c8372b', long: true}, prop: 'staff'},
  scribe: {skin: SKINS[1], hair: {style: 'bob', colour: '#2b2320'}, tunic: {colour: '#e9e2d0', trim: '#4f6a8a', long: true}, prop: 'scroll'},
  townsman: {skin: SKINS[0], hair: {style: 'short', colour: '#8a4b22'}, hat: {style: 'cap', colour: '#5d4a7a'}, tunic: {colour: '#8a5a3c', belt: '#3a2c24'}},
  townswoman: {skin: SKINS[3], hair: {style: 'long', colour: '#1f1a18'}, tunic: {colour: '#a23b5a', trim: '#f0e2b6', long: true}},
  gentleman: {skin: SKINS[0], beard: {style: 'moustache', colour: '#3a2c24'}, hat: {style: 'tophat', colour: '#2b2320'}, tunic: {colour: '#3b4252', trim: '#d9d9d9', belt: '#2b2320'}},
  // modern people. Real figures are told apart by hair, suit and tie only and are always named on screen;
  // their real faces come from photographs, never from the drawing.
  obama: {skin: SKINS[2], hair: {style: 'short', colour: '#2b2623'}, tunic: {colour: '#27344f', suit: {tie: '#3f6fb5'}}},
  trump: {skin: '#f0c49a', hair: {style: 'swept', colour: '#e8c56a'}, tunic: {colour: '#23262e', suit: {tie: '#c8372b'}}},
  staffer: {skin: SKINS[0], hair: {style: 'short', colour: '#6b4a2a'}, tunic: {colour: '#4a5568', suit: {tie: '#7c8a4a'}}},
  staffer_f: {skin: SKINS[1], hair: {style: 'bob', colour: '#3a2c24'}, tunic: {colour: '#7a3d55', suit: {}}},
  voter: {skin: SKINS[1], hair: {style: 'short', colour: '#3a2c24'}, hat: {style: 'cap', colour: '#b3402f'}, tunic: {colour: '#4f7a6a'}},
  voter_f: {skin: SKINS[3], hair: {style: 'long', colour: '#1f1a18'}, tunic: {colour: '#c9772b', long: true}},
  monk: {skin: SKINS[1], hat: {style: 'hood', colour: '#6b5238'}, tunic: {colour: '#6b5238', long: true, belt: '#d9c79a'}},
  // Era packs. Generic costume for the period, not a portrait of anyone: an episode checks each one against its sources.
  // ancient Egypt
  pharaoh: {skin: SKINS[2], hat: {style: 'nemes', colour: '#e3b93a', trim: '#2f5fa8'}, tunic: {colour: '#f4f1ea', long: true, belt: '#e3b93a', over: {kind: 'collar', colour: '#e3b93a', trim: '#2f5fa8'}}, prop: 'staff'},
  egyptian: {skin: SKINS[2], hair: {style: 'bob', colour: '#1f1a18'}, tunic: {colour: '#f1ead8', belt: '#b3402f'}},
  egyptian_f: {skin: SKINS[2], hair: {style: 'long', colour: '#1f1a18'}, tunic: {colour: '#f4f1ea', long: true, over: {kind: 'collar', colour: '#3f8a80', trim: '#e3b93a'}}},
  // ancient Rome
  senator: {skin: SKINS[0], hair: {style: 'short', colour: '#9a9a9a'}, tunic: {colour: '#f4f1ea', long: true, over: {kind: 'toga', colour: '#e6dfcc', trim: '#7a2d6a'}}, prop: 'scroll'},
  emperor: {skin: SKINS[0], hair: {style: 'short', colour: '#5a3a22'}, hat: {style: 'laurel', colour: '#d6a928'}, tunic: {colour: '#f4f1ea', long: true, over: {kind: 'toga', colour: '#7a2d6a', trim: '#e3b93a'}}},
  legionary: {skin: SKINS[1], hat: {style: 'helmet', colour: '#b9a15a', trim: '#b3402f'}, tunic: {colour: '#b3402f', belt: '#5a3a22', over: {kind: 'armour', colour: '#aeb6bb'}}, prop: 'spear'},
  roman_f: {skin: SKINS[1], hair: {style: 'bun', colour: '#3a2c24'}, tunic: {colour: '#c98a5a', trim: '#f0e2b6', long: true, over: {kind: 'toga', colour: '#8fa9c4'}}},
  // the Middle Ages
  knight: {skin: SKINS[0], beard: {style: 'short', colour: '#6b4a2a'}, hat: {style: 'helmet', colour: '#aeb6bb'}, tunic: {colour: '#55708c', trim: '#e2c36b', belt: '#3a2c24', over: {kind: 'armour', colour: '#c3cace'}}, prop: 'sword'},
  noble: {skin: SKINS[0], hair: {style: 'bob', colour: '#6b4a2a'}, hat: {style: 'cap', colour: '#7a2d3a'}, tunic: {colour: '#2f6d5a', trim: '#e2c36b', long: true, belt: '#e2c36b'}},
  nun: {skin: SKINS[0], hat: {style: 'veil', colour: '#23262e', trim: '#f4f1ea'}, tunic: {colour: '#23262e', long: true, over: {kind: 'collar', colour: '#f4f1ea'}}},
  // 1700s and early 1800s
  redcoat: {skin: SKINS[0], hair: {style: 'short', colour: '#d9d9d9'}, hat: {style: 'tricorn', colour: '#23262e', trim: '#e2c36b'}, tunic: {colour: '#b8322a', belt: '#f4f1ea', over: {kind: 'coat', colour: '#f4f1ea', trim: '#e2c36b'}}, prop: 'spear'},
  colonist: {skin: SKINS[0], hair: {style: 'short', colour: '#6b4a2a'}, hat: {style: 'tricorn', colour: '#5a3a22'}, tunic: {colour: '#3d5a80', belt: '#3a2c24', over: {kind: 'coat', colour: '#e0cfa0', trim: '#8a6a3a'}}},
  officer: {skin: SKINS[0], hat: {style: 'bicorne', colour: '#23262e', trim: '#c8372b'}, tunic: {colour: '#27344f', trim: '#e2c36b', belt: '#f4f1ea', over: {kind: 'coat', colour: '#f4f1ea', trim: '#e2c36b'}}, prop: 'sword'},
  sailor: {skin: SKINS[1], hair: {style: 'short', colour: '#3a2c24'}, hat: {style: 'cap', colour: '#f4f1ea'}, tunic: {colour: '#f4f1ea', trim: '#27344f', belt: '#27344f'}},
  lady: {skin: SKINS[0], hair: {style: 'bun', colour: '#b98246'}, tunic: {colour: '#7fa3c7', trim: '#f4f1ea', long: true, over: {kind: 'apron', colour: '#f4f1ea'}}},
  // 1900s to today
  businessman: {skin: SKINS[0], hair: {style: 'short', colour: '#3a2c24'}, hat: {style: 'fedora', colour: '#4a4038', trim: '#23262e'}, tunic: {colour: '#4a4038', suit: {tie: '#8c3a2a'}}},
  worker: {skin: SKINS[1], hair: {style: 'short', colour: '#2b2320'}, hat: {style: 'cap', colour: '#5a5148'}, tunic: {colour: '#7d8794', over: {kind: 'apron', colour: '#3d5a80'}}},
  builder: {skin: SKINS[2], hair: {style: 'short', colour: '#1f1a18'}, hat: {style: 'hardhat', colour: '#f2c230'}, tunic: {colour: '#e07b2a', trim: '#e9ecf2', belt: '#3a2c24'}},
  police: {skin: SKINS[0], hair: {style: 'short', colour: '#3a2c24'}, hat: {style: 'kepi', colour: '#1f2a44', trim: '#e2c36b'}, tunic: {colour: '#1f2a44', belt: '#23262e', over: {kind: 'coat', colour: '#1f2a44', trim: '#e2c36b'}}},
  doctor: {skin: SKINS[1], hair: {style: 'bob', colour: '#2b2320'}, tunic: {colour: '#f4f1ea', long: true, suit: {shirt: '#9fc3d6'}}},
  cook: {skin: SKINS[3], hair: {style: 'short', colour: '#1f1a18'}, hat: {style: 'cap', colour: '#f4f1ea'}, tunic: {colour: '#d9d2c4', over: {kind: 'apron', colour: '#f4f1ea'}}},
  trooper: {skin: SKINS[1], hat: {style: 'hardhat', colour: '#5f6b3f'}, tunic: {colour: '#6b7748', belt: '#3a2c24'}},
};
const VARIANT_TUNICS = ['#a8483a', '#55708c', '#7f8c52', '#b98246', '#7b4a78', '#3f8a80', '#a2506a', '#c4a24a'];
// A crowd member: the named look with tunic colour and skin varied by index, so a row does not look cloned.
export const variant = (name: string, i: number): CastLook => {
  const base = lookOf(name);
  const out: CastLook = {...base, skin: SKINS[(i * 3 + 1) % SKINS.length], tunic: {...base.tunic, colour: VARIANT_TUNICS[(i * 5 + 2) % VARIANT_TUNICS.length]}};
  // everyday people (bare-headed or in a plain cap) also vary in hair and headwear; uniforms and crowns stay as they are
  if (!base.hat || base.hat.style === 'cap') {
    const style = (['short', 'long', 'bob', 'short', 'bun', 'bald', 'swept'] as const)[(i * 3 + 1) % 7];
    out.hair = {style, colour: ['#3a2c24', '#6b4a2a', '#1f1a18', '#b98246', '#8a4b22', '#9a9a9a'][(i * 5 + 3) % 6]};
    out.hat = i % 3 === 0 && style !== 'bun' && style !== 'long' ? {style: 'cap', colour: ['#b3402f', '#3d6aa3', '#4f7a44', '#5d4a7a'][(i / 3) % 4 | 0]} : undefined;
  }
  return out;
};
export const lookOf = (name: string): CastLook => {
  const look = CAST[name];
  if (!look) throw new Error(`Unknown cast member "${name}". Add it to CAST in engine/src/history/Cast.tsx. Known: ${Object.keys(CAST).join(', ')}`);
  return look;
};

type V = [number, number];
type Arms = {l: [V, V]; r: [V, V]}; // elbow, hand for the left and right arm (figure facing right)
const SH_L: V = [-44, -252];
const SH_R: V = [44, -252];
const ARMS: Record<ActorPose, Arms> = {
  idle: {l: [[-58, -196], [-56, -140]], r: [[58, -196], [56, -140]]},
  point: {l: [[-58, -196], [-56, -140]], r: [[92, -236], [150, -250]]},
  cheer: {l: [[-78, -300], [-92, -368]], r: [[78, -300], [92, -368]]},
  shrug: {l: [[-86, -214], [-120, -262]], r: [[86, -214], [120, -262]]},
  hips: {l: [[-92, -206], [-52, -168]], r: [[92, -206], [52, -168]]},
  panic: {l: [[-92, -300], [-54, -372]], r: [[92, -300], [54, -372]]},
  hold: {l: [[-58, -196], [-56, -140]], r: [[80, -204], [112, -232]]},
  wave: {l: [[-58, -196], [-56, -140]], r: [[88, -292], [112, -362]]},
};
const mixV = (a: V, b: V, k: number): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

export type ActorKey = {at: number; pose?: ActorPose; face?: Face; x?: number; facing?: 1 | -1; side?: boolean}; // side: turn to a three-quarter view (true) or back to the front (false)
export type ActorState = {x: number; walking: boolean; arms: Arms; face: Face; facing: 1 | -1; turn?: number}; // turn 0 = facing us, 1 = three-quarter view towards `facing`
// Works out where an actor is and what it is doing at time t. Moving between x positions is a walk.
export const actorAt = (t: number, start: {x: number; facing?: 1 | -1; pose?: ActorPose; face?: Face; side?: boolean}, keys: ActorKey[] = []): ActorState => {
  let x = start.x;
  let facing: 1 | -1 = start.facing ?? 1;
  let face: Face = start.face ?? 'neutral';
  let prev: ActorPose = start.pose ?? 'idle';
  let cur: ActorPose = prev;
  let since = -9;
  let walking = false;
  let walkTurn = 0; // a walker turns the way it is going, and turns back on arrival
  let side = start.side ? 1 : 0;
  let sideFrom = side;
  let sideAt = -9;
  for (const k of [...keys].sort((a, b) => a.at - b.at)) {
    if (k.x !== undefined) {
      const dist = Math.abs(k.x - x);
      const dur = Math.max(0.3, dist / 330);
      if (t >= k.at) {
        const p = clamp01((t - k.at) / dur);
        if (dist > 1) facing = k.x > x ? 1 : -1;
        walking = p < 1;
        walkTurn = clamp01(Math.min((t - k.at) / 0.16, (k.at + dur - t) / 0.16));
        x += (k.x - x) * easeInOut(p);
        if (p >= 1 && k.facing) facing = k.facing;
      }
    } else if (k.at <= t && k.facing) facing = k.facing;
    if (k.at <= t) {
      if (k.pose) {
        prev = cur;
        cur = k.pose;
        since = k.at;
      }
      if (k.face) face = k.face;
      if (k.side !== undefined) {
        sideFrom = side;
        side = k.side ? 1 : 0;
        sideAt = k.at;
      }
    }
  }
  const raw = clamp01((t - since) / 0.2);
  const m = easeOut(raw) + Math.sin(raw * Math.PI) * 0.08;
  const a = ARMS[prev];
  const b = ARMS[cur];
  const turn = Math.max(walkTurn, sideFrom + (side - sideFrom) * easeInOut(clamp01((t - sideAt) / 0.2)));
  return {x, walking, facing, face, turn, arms: {l: [mixV(a.l[0], b.l[0], m), mixV(a.l[1], b.l[1], m)], r: [mixV(a.r[0], b.r[0], m), mixV(a.r[1], b.r[1], m)]}};
};

// Where an actor's right hand is on screen (the hand that points and holds), for things carried or handed over.
export const handOf = (state: ActorState, ground: number, scale: number): V => {
  const h = state.arms.r[1];
  return [state.x + state.facing * scale * (h[0] - 34 * (state.turn ?? 0)), ground + scale * h[1]];
};

const ink = {stroke: C.ink, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};

const FaceArt: React.FC<{face: Face; t: number; talk: number; seed: number; turn?: number}> = ({face, t, talk, seed, turn = 0}) => {
  const far = 1 - turn * 0.34; // the far eye and brow narrow as the head turns
  const blink = (t + seed * 1.37) % (3.3 + (seed % 3) * 0.6) < 0.1;
  const wide = face === 'shocked' || face === 'scared';
  const ry = wide ? 13 : face === 'smug' || face === 'angry' ? 5 : 8;
  const eye = (cx: number, k = 1) =>
    blink ? (
      <line x1={cx - 8 * k} y1={-334} x2={cx + 8 * k} y2={-334} strokeWidth={4} {...ink} />
    ) : wide ? (
      <>
        <ellipse cx={cx} cy={-336} rx={11 * k} ry={ry} fill={C.white} strokeWidth={3} {...ink} />
        <circle cx={cx + 1} cy={-335} r={4.5} fill={C.ink} />
      </>
    ) : (
      <ellipse cx={cx} cy={-334} rx={6 * k} ry={ry} fill={C.ink} />
    );
  const brow = {neutral: [0, 0], happy: [-3, -3], worried: [-7, 5], angry: [7, -6], shocked: [-8, -8], sad: [-8, 6], smug: [-6, 2], scared: [-9, 4]}[face];
  const mouth = talk > 0.15 && face !== 'shocked' ? null : {
    neutral: 'M-12 -300 L12 -300',
    happy: 'M-16 -306 Q0 -286 16 -306',
    worried: 'M-16 -298 q5 -7 10 0 q5 7 10 0 q5 -7 10 0',
    angry: 'M-14 -296 Q0 -306 14 -296',
    sad: 'M-14 -294 Q0 -308 14 -294',
    smug: 'M-10 -300 Q6 -296 16 -308',
    scared: 'M-16 -298 q5 -7 10 0 q5 7 10 0 q5 -7 10 0',
    shocked: '',
  }[face];
  return (
    <g>
      {eye(-20)}
      {eye(22 - turn * 5, far)}
      <line x1={-32} y1={-352 + brow[0]} x2={-10} y2={-352 + brow[1]} strokeWidth={4.5} {...ink} />
      <line x1={12 - turn * 3} y1={-352 + brow[1]} x2={34 - turn * 13} y2={-352 + brow[0]} strokeWidth={4.5} {...ink} />
      <path d={`M${4 + turn * 4} -324 q${7 + turn * 9} ${5 + turn * 2} 0 ${9 + turn * 3}`} fill="none" strokeWidth={3.5} {...ink} />
      {face === 'shocked' ? <ellipse cx={2} cy={-298} rx={10} ry={13} fill={C.mouth} strokeWidth={3.5} {...ink} /> : mouth === null ? <ellipse cx={2} cy={-300} rx={10} ry={4 + talk * 9} fill={C.mouth} strokeWidth={3.5} {...ink} /> : <path d={mouth} fill="none" strokeWidth={4.5} {...ink} />}
      {face === 'angry' ? <circle cx={0} cy={-322} r={52} fill="#d6402c" opacity={0.22} /> : null}
      {face === 'scared' || face === 'worried' ? <path d="M52 -360 q9 14 0 22 q-9 -8 0 -22" fill="#9fd4f5" strokeWidth={3} {...ink} /> : null}
      {face === 'sad' ? <path d={`M-22 ${-322 + ((t * 30) % 22)} q6 10 0 15 q-6 -5 0 -15`} fill="#9fd4f5" strokeWidth={2.5} {...ink} /> : null}
      {face === 'happy' ? <><circle cx={-36} cy={-314} r={8} fill={C.cheek} opacity={0.7} /><circle cx={38} cy={-314} r={8} fill={C.cheek} opacity={0.7} /></> : null}
    </g>
  );
};

const Hat: React.FC<{hat: NonNullable<CastLook['hat']>}> = ({hat}) => {
  const f = {fill: hat.colour, strokeWidth: 4.5, ...ink};
  switch (hat.style) {
    case 'helmet':
      return <><path d="M-64 -344 A64 64 0 0 1 64 -344 Z" {...f} /><rect x={-66} y={-350} width={132} height={13} rx={5} {...f} />{hat.trim ? <path d="M-6 -408 Q0 -440 6 -408 Z" fill={hat.trim} strokeWidth={4} {...ink} /> : null}</>;
    case 'crown':
      return <path d="M-52 -366 L-58 -424 L-30 -398 L0 -438 L30 -398 L58 -424 L52 -366 Z" {...f} />;
    case 'turban':
      return <><path d="M-66 -352 C-76 -410 -30 -430 0 -426 C36 -432 78 -404 66 -352 C30 -366 -30 -366 -66 -352 Z" {...f} /><path d="M-50 -388 C-10 -400 30 -398 56 -384" fill="none" strokeWidth={3} {...ink} opacity={0.5} />{hat.trim ? <circle cx={0} cy={-396} r={9} fill={hat.trim} strokeWidth={3.5} {...ink} /> : null}</>;
    case 'cap':
      return <path d="M-62 -358 C-66 -404 -20 -420 14 -412 C50 -416 72 -384 60 -358 C20 -372 -20 -372 -62 -358 Z" {...f} />;
    case 'hood':
      return <path d="M-72 -300 C-88 -400 -30 -426 0 -424 C30 -426 88 -400 72 -300 C66 -352 40 -384 0 -384 C-40 -384 -66 -352 -72 -300 Z" {...f} />;
    case 'straw':
      return <><ellipse cx={0} cy={-362} rx={98} ry={15} {...f} /><path d="M-52 -366 C-52 -418 52 -418 52 -366 Z" {...f} /><path d="M-51 -372 Q0 -362 51 -372" fill="none" stroke={hat.trim ?? '#8a5a3c'} strokeWidth={8} /></>;
    case 'tophat':
      return <><rect x={-40} y={-446} width={80} height={86} rx={4} {...f} /><rect x={-72} y={-366} width={144} height={13} rx={6} {...f} /></>;
    case 'nemes':
      return <><path d="M-60 -372 C-50 -416 50 -416 60 -372 L90 -258 L54 -258 L58 -338 C40 -374 -40 -374 -58 -338 L-54 -258 L-90 -258 Z" {...f} /><path d="M-52 -386 Q0 -404 52 -386 M-60 -364 L-70 -330 M-66 -322 L-76 -290 M-72 -286 L-82 -262 M60 -364 L70 -330 M66 -322 L76 -290 M72 -286 L82 -262" fill="none" stroke={hat.trim ?? '#2f5fa8'} strokeWidth={7} strokeLinecap="round" /><circle cx={0} cy={-398} r={8} fill={hat.trim ?? '#2f5fa8'} strokeWidth={3} {...ink} /></>;
    case 'laurel':
      return <><path d="M-60 -352 C-46 -398 46 -398 60 -352" fill="none" stroke={C.ink} strokeWidth={17} strokeLinecap="round" /><path d="M-60 -352 C-46 -398 46 -398 60 -352" fill="none" stroke={hat.colour} strokeWidth={10} strokeLinecap="round" strokeDasharray="13 7" /></>;
    case 'tricorn':
      return <><path d="M-92 -360 Q-50 -388 0 -430 Q50 -388 92 -360 Q46 -346 0 -354 Q-46 -346 -92 -360 Z" {...f} />{hat.trim ? <path d="M-84 -362 Q-46 -384 0 -422 Q46 -384 84 -362" fill="none" stroke={hat.trim} strokeWidth={5} strokeLinecap="round" /> : null}</>;
    case 'bicorne':
      return <><path d="M-104 -362 Q-66 -440 0 -448 Q66 -440 104 -362 Q0 -384 -104 -362 Z" {...f} />{hat.trim ? <circle cx={0} cy={-408} r={12} fill={hat.trim} strokeWidth={3.5} {...ink} /> : null}</>;
    case 'fedora':
      return <><path d="M-48 -364 C-54 -424 -12 -430 0 -416 C12 -430 54 -424 48 -364 Z" {...f} /><path d="M-48 -374 Q0 -364 48 -374" fill="none" stroke={hat.trim ?? '#23262e'} strokeWidth={10} /><rect x={-82} y={-370} width={164} height={13} rx={6} {...f} /></>;
    case 'hardhat':
      return <><path d="M-62 -356 A62 60 0 0 1 62 -356 Z" {...f} /><path d="M-8 -414 L-8 -358 M8 -414 L8 -358" fill="none" strokeWidth={3} {...ink} opacity={0.5} /><rect x={-68} y={-362} width={152} height={12} rx={6} {...f} /></>;
    case 'kepi':
      return <><path d="M-48 -360 L-42 -412 L42 -412 L48 -360 Z" {...f} /><path d="M-46 -372 L46 -372" stroke={hat.trim ?? '#e2c36b'} strokeWidth={7} /><path d="M-6 -362 L80 -362 Q84 -350 70 -350 L-6 -352 Z" fill="#23262e" strokeWidth={4} {...ink} />{hat.trim ? <circle cx={0} cy={-392} r={8} fill={hat.trim} strokeWidth={3} {...ink} /> : null}</>;
    case 'veil':
      return <><path d="M-72 -268 C-92 -400 -30 -428 0 -426 C30 -428 92 -400 72 -268 C70 -340 40 -384 0 -384 C-40 -384 -70 -340 -72 -268 Z" {...f} />{hat.trim ? <path d="M-56 -362 Q0 -394 56 -362" fill="none" stroke={hat.trim} strokeWidth={12} strokeLinecap="round" /> : null}</>;
    case 'mitre':
      return <><path d="M-46 -366 L-40 -420 L0 -462 L40 -420 L46 -366 Z" {...f} />{hat.trim ? <path d="M0 -456 L0 -368 M-42 -396 L42 -396" fill="none" stroke={hat.trim} strokeWidth={7} /> : null}</>;
  }
};

const HeldProp: React.FC<{prop: NonNullable<CastLook['prop']>; hand: V}> = ({prop, hand}) => {
  const [x, y] = hand;
  switch (prop) {
    case 'spear':
      return <><line x1={x} y1={y + 150} x2={x} y2={y - 250} stroke={C.ink} strokeWidth={10} strokeLinecap="round" /><line x1={x} y1={y + 148} x2={x} y2={y - 248} stroke="#856038" strokeWidth={5} strokeLinecap="round" /><path d={`M${x} ${y - 300} L${x + 13} ${y - 248} L${x - 13} ${y - 248} Z`} fill="#cbd5db" strokeWidth={4} {...ink} /></>;
    case 'staff':
      return <><line x1={x} y1={y + 150} x2={x} y2={y - 230} stroke={C.ink} strokeWidth={11} strokeLinecap="round" /><line x1={x} y1={y + 148} x2={x} y2={y - 228} stroke="#c9a23a" strokeWidth={6} strokeLinecap="round" /><path d={`M${x} ${y - 230} q26 -34 0 -52 q-22 12 -8 30`} fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" /></>;
    case 'sword':
      return <><path d={`M${x - 5} ${y} L${x - 5} ${y - 120} L${x} ${y - 138} L${x + 5} ${y - 120} L${x + 5} ${y} Z`} fill="#cbd5db" strokeWidth={4} {...ink} /><rect x={x - 20} y={y - 4} width={40} height={9} rx={3} fill="#c9a23a" strokeWidth={3.5} {...ink} /></>;
    case 'scroll':
      return <><rect x={x - 12} y={y - 44} width={64} height={52} rx={4} fill={C.parchment} strokeWidth={4} {...ink} /><path d={`M${x} ${y - 30} h40 M${x} ${y - 18} h40 M${x} ${y - 6} h28`} fill="none" stroke="#8b7a5c" strokeWidth={3} strokeLinecap="round" /></>;
    case 'sack':
      return <path d={`M${x - 26} ${y + 56} C${x - 40} ${y + 10} ${x - 14} ${y} ${x - 8} ${y - 8} L${x + 8} ${y - 8} C${x + 14} ${y} ${x + 40} ${y + 10} ${x + 26} ${y + 56} Z`} fill="#b99a66" strokeWidth={4} {...ink} />;
  }
};

export const Person: React.FC<{
  look: CastLook;
  state: ActorState;
  ground: number;
  scale?: number;
  t: number;
  talk?: number; // mouth opening 0..1
  seed?: number;
  dim?: number; // 0..1, for background rows
  sit?: boolean; // seated: the body drops and the legs bend forward at the knee
  bare?: boolean; // the right hand is busy with a scene prop, so the look's own hand prop is left out
}> = ({look, state, ground, scale = 1, t, talk = 0, seed = 0, dim = 0, sit = false, bare = false}) => {
  const skin = look.skin ?? SKINS[0];
  const {walking, facing} = state;
  const turn = sit ? 0 : state.turn ?? 0;
  const step = walking ? Math.sin(t * 13 + seed) : 0;
  // turned: the shoulders close up towards the middle, and a walker swings the arms against the legs
  const shift = 34 * turn;
  const swing = step * 30 * turn;
  const mv = (v: V, dx: number): V => [v[0] + dx, v[1]];
  const shL = mv(SH_L, shift);
  const shR = mv(SH_R, -shift);
  const arms: Arms = {l: [mv(state.arms.l[0], shift + swing * 0.5), mv(state.arms.l[1], shift + swing)], r: [mv(state.arms.r[0], -shift - swing * 0.5), mv(state.arms.r[1], -shift - swing)]};
  const hip = 22 - 12 * turn;
  const stride = 20 + 20 * turn;
  const bw = 1 - 0.2 * turn;
  const bob = (walking ? Math.abs(Math.cos(t * 13 + seed)) * 5 : Math.sin(t * 1.6 + seed) * 1.2) - (sit ? 50 : 0);
  const hem = look.tunic.long ? -58 : -118;
  const arm = (sh: V, el: V, hand: V) => (
    <>
      <path d={`M${sh[0]} ${sh[1]} L${el[0]} ${el[1]} L${hand[0]} ${hand[1]}`} fill="none" stroke={C.ink} strokeWidth={31} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${sh[0]} ${sh[1]} L${el[0]} ${el[1]} L${hand[0]} ${hand[1]}`} fill="none" stroke={look.tunic.colour} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={hand[0]} cy={hand[1]} r={13} fill={skin} strokeWidth={4.5} {...ink} />
    </>
  );
  const hair = look.hair;
  return (
    <g transform={`translate(${state.x} ${ground}) scale(${scale * facing} ${scale})`} style={dim ? {filter: `saturate(${1 - dim * 0.5}) brightness(${1 - dim * 0.12})`} : undefined}>
      <ellipse cx={0} cy={3} rx={74} ry={11} fill="rgba(40,32,28,0.2)" />
      {/* legs */}
      {sit ? (
        <>
          <path d={`M-18 ${hem + 50} L34 ${hem + 54} L36 -6`} strokeWidth={7} fill="none" {...ink} />
          <path d={`M22 ${hem + 50} L74 ${hem + 54} L76 -6`} strokeWidth={7} fill="none" {...ink} />
          <ellipse cx={44} cy={-4} rx={17} ry={8} fill={C.ink} />
          <ellipse cx={84} cy={-4} rx={17} ry={8} fill={C.ink} />
        </>
      ) : (
        <>
          {([[-1, step], [1, -step]] as const).map(([sd, ph], i) => {
            const fx = sd * (hip + 2) + ph * stride;
            // the foot that is swinging forward leaves the ground
            const fy = -6 - (walking ? Math.max(0, Math.cos(t * 13 + seed) * sd) * 12 * turn : 0);
            return (
              <g key={i}>
                <path d={`M${sd * hip} ${hem} Q${sd * hip + ph * stride * 0.5 + 10 * turn * Math.abs(ph)} ${(hem + fy) / 2} ${fx} ${fy}`} strokeWidth={7} fill="none" {...ink} />
                <ellipse cx={fx + 6 + 6 * turn} cy={fy + 2} rx={17} ry={8} fill={C.ink} />
              </g>
            );
          })}
        </>
      )}
      <g transform={`translate(0 ${-bob}) rotate(${walking ? 2.5 * turn : 0})`}>
        {look.prop && (look.prop === 'spear' || look.prop === 'staff') ? <HeldProp prop={look.prop} hand={arms.l[1]} /> : null}
        {hair && hair.style === 'long' ? <path d="M-62 -330 C-80 -250 -66 -232 -52 -226 L52 -226 C66 -232 80 -250 62 -330 Z" fill={hair.colour} strokeWidth={4.5} {...ink} transform={`translate(${-14 * turn} 0)`} /> : null}
        {arm(shL, arms.l[0], arms.l[1])}
        {/* tunic */}
        <g transform={`scale(${bw} 1)`}>
        <path d={`M-44 -272 Q0 -284 44 -272 L${look.tunic.long ? 62 : 56} ${hem} Q0 ${hem + 10} ${look.tunic.long ? -62 : -56} ${hem} Z`} fill={look.tunic.colour} strokeWidth={5} {...ink} />
        {look.tunic.trim ? <path d={`M${look.tunic.long ? -60 : -54} ${hem - 14} Q0 ${hem - 4} ${look.tunic.long ? 60 : 54} ${hem - 14}`} fill="none" stroke={look.tunic.trim} strokeWidth={9} /> : null}
        {look.tunic.belt ? <path d="M-50 -184 Q0 -176 50 -184" fill="none" stroke={look.tunic.belt} strokeWidth={11} strokeLinecap="round" /> : null}
        {look.tunic.suit ? (
          <>
            <path d="M-20 -276 L0 -206 L20 -276 Z" fill={look.tunic.suit.shirt ?? '#f4f1ea'} strokeWidth={4} {...ink} />
            {look.tunic.suit.tie ? <path d="M-7 -268 L7 -268 L10 -224 L0 -208 L-10 -224 Z" fill={look.tunic.suit.tie} strokeWidth={3} {...ink} /> : null}
            <path d="M-20 -276 L-34 -236 L-6 -214 M20 -276 L34 -236 L6 -214" fill="none" strokeWidth={4} {...ink} />
          </>
        ) : null}
        {look.tunic.over ? (() => {
          const o = look.tunic.over;
          const edge = look.tunic.long ? 62 : 56;
          switch (o.kind) {
            case 'toga': // a cloth draped from one shoulder down across the body
              return <><path d={`M-45 -270 L-8 -279 L${edge - 6} -150 L${edge} ${hem} Q0 ${hem + 10} ${-edge} ${hem} L-52 -200 Z`} fill={o.colour} strokeWidth={4.5} {...ink} /><path d={`M-30 -250 L${edge - 14} -120 M-44 -216 L${edge - 22} ${hem + 8} M-50 -176 L-6 ${hem + 6}`} fill="none" strokeWidth={3} {...ink} opacity={0.3} />{o.trim ? <path d={`M-8 -279 L${edge - 6} -150 L${edge} ${hem}`} fill="none" stroke={o.trim} strokeWidth={9} strokeLinejoin="round" /> : null}</>;
            case 'armour': // a breastplate
              return <><path d="M-43 -271 Q0 -283 43 -271 L50 -188 Q0 -174 -50 -188 Z" fill={o.colour} strokeWidth={4.5} {...ink} /><path d="M0 -279 L0 -180 M-46 -214 Q0 -202 46 -214" fill="none" strokeWidth={3} {...ink} opacity={0.4} /><path d="M-30 -262 Q-34 -230 -32 -204" fill="none" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={0.5} /></>;
            case 'coat': // a coat front with two rows of buttons
              return <><path d={`M-18 -277 L18 -277 L22 ${hem + 5} L-22 ${hem + 5} Z`} fill={o.colour} strokeWidth={4} {...ink} />{[-250, -218, -150].filter((y) => y < hem - 10).map((y) => <g key={y}><circle cx={-10} cy={y} r={4.5} fill={o.trim ?? '#e2c36b'} strokeWidth={2} {...ink} /><circle cx={10} cy={y} r={4.5} fill={o.trim ?? '#e2c36b'} strokeWidth={2} {...ink} /></g>)}</>;
            case 'apron':
              return <><path d="M-30 -236 L-40 -274 M30 -236 L40 -274" fill="none" stroke={C.ink} strokeWidth={9} /><path d="M-30 -236 L-40 -274 M30 -236 L40 -274" fill="none" stroke={o.colour} strokeWidth={5} /><path d={`M-30 -238 L30 -238 L${edge - 14} ${hem + 3} Q0 ${hem + 11} ${-edge + 14} ${hem + 3} Z`} fill={o.colour} strokeWidth={4.5} {...ink} /><rect x={-14} y={-190} width={28} height={22} rx={4} fill="none" strokeWidth={3} {...ink} opacity={0.4} /></>;
            case 'collar': // a broad collar lying on the chest
              return <><path d="M-42 -272 Q0 -284 42 -272 Q34 -232 0 -226 Q-34 -232 -42 -272 Z" fill={o.colour} strokeWidth={4.5} {...ink} />{o.trim ? <path d="M-34 -262 Q0 -246 34 -262 M-26 -246 Q0 -234 26 -246" fill="none" stroke={o.trim} strokeWidth={5} strokeLinecap="round" /> : null}</>;
          }
        })() : null}
        </g>
        {/* head */}
        <circle cx={0} cy={-326} r={62} fill={skin} strokeWidth={5} {...ink} />
        {hair && hair.style === 'swept' ? <path d="M-64 -330 C-72 -404 -24 -410 4 -398 C40 -416 86 -396 70 -346 C56 -372 20 -382 -4 -372 C-28 -366 -50 -352 -64 -330 Z" fill={hair.colour} strokeWidth={4.5} {...ink} /> : null}
        {hair && hair.style !== 'bald' && hair.style !== 'long' && hair.style !== 'swept' ? (
          hair.style === 'bun' ? <><circle cx={-8} cy={-398} r={20} fill={hair.colour} strokeWidth={4.5} {...ink} /><path d="M-62 -334 C-66 -398 -20 -400 0 -390 C24 -400 68 -392 62 -334 C40 -366 -40 -366 -62 -334 Z" fill={hair.colour} strokeWidth={4.5} {...ink} /></> : hair.style === 'bob' ? <path d="M-66 -290 C-78 -400 -20 -398 0 -390 C24 -398 80 -400 66 -290 L52 -296 C56 -350 30 -366 0 -366 C-30 -366 -56 -350 -52 -296 Z" fill={hair.colour} strokeWidth={4.5} {...ink} /> : <path d="M-62 -334 C-66 -398 -20 -400 0 -390 C24 -400 68 -392 62 -334 C40 -366 -40 -366 -62 -334 Z" fill={hair.colour} strokeWidth={4.5} {...ink} />
        ) : null}
        {hair && hair.style === 'long' ? <path d="M-62 -334 C-66 -398 -20 -400 0 -390 C24 -400 68 -392 62 -334 C40 -366 -40 -366 -62 -334 Z" fill={hair.colour} strokeWidth={4.5} {...ink} /> : null}
        {turn > 0.05 && !(look.hat && (look.hat.style === 'hood' || look.hat.style === 'turban' || look.hat.style === 'nemes' || look.hat.style === 'veil')) && !(hair && (hair.style === 'long' || hair.style === 'bob')) ? <path d="M-30 -338 q-16 4 -12 18 q4 10 14 6" fill={skin} strokeWidth={4} {...ink} opacity={clamp01(turn * 2)} /> : null}
        <g transform={`translate(${9 + 16 * turn} 0)`}>
          <FaceArt face={state.face} t={t} talk={talk} seed={seed} turn={turn} />
        </g>
        {look.beard ? (
          look.beard.style === 'moustache' ? <path d="M-8 -308 q10 -10 20 0 q10 -10 20 0 q-10 12 -20 4 q-10 8 -20 -4" fill={look.beard.colour} strokeWidth={3} {...ink} transform={`translate(${-1 + 16 * turn} 2)`} /> : <path d={look.beard.style === 'full' ? 'M-58 -312 C-58 -248 -28 -236 4 -236 C36 -236 62 -252 60 -312 C40 -292 30 -288 22 -290 C10 -278 -2 -278 -10 -290 C-24 -288 -40 -294 -58 -312 Z' : 'M-54 -306 C-50 -268 -24 -258 4 -258 C32 -258 56 -270 58 -306 C40 -288 28 -286 22 -288 C10 -278 -2 -278 -10 -288 C-22 -286 -38 -290 -54 -306 Z'} fill={look.beard.colour} strokeWidth={4} {...ink} transform={`translate(${8 * turn} 0)`} />
        ) : null}
        {look.hat ? <Hat hat={look.hat} /> : null}
        {arm(shR, arms.r[0], arms.r[1])}
        {look.prop && !bare && look.prop !== 'spear' && look.prop !== 'staff' ? <HeldProp prop={look.prop} hand={arms.r[1]} /> : null}
      </g>
    </g>
  );
};
