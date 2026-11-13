import {useId} from 'react';
import {packEntry, packRecipe, type CastUse} from './castPack';
import {Prop} from './props';
import {Accessories, Garment, Shoe, darker, sleeveOf} from './Wardrobe';
import {C, RIG, clamp01, easeInOut, easeOut} from './theme';

// Scene characters for the history format: our own design in the format's build (big round head, solid tunic,
// tube arms with round hands, thin legs with oval feet). One rig, many people: a person is a row of part choices
// in CAST below, so a beat sheet asks for "soldier" or "queen" by name. Origin is the ground between the feet;
// a figure is about 400 px tall at scale 1.

export type Face = 'neutral' | 'happy' | 'worried' | 'angry' | 'shocked' | 'sad' | 'smug' | 'scared' | 'moved'; // moved: crying for joy (eyes shut, smiling, tears)
export type ActorPose = 'idle' | 'point' | 'cheer' | 'shrug' | 'hips' | 'panic' | 'hold' | 'wave' | 'weep' | 'heart'; // weep: a hand wiping the eye; heart: a hand on the chest
export type CastLook = {
  recipe?: CastRecipe;
  offhand?: string;
  item?: string; // recipe signature object, suppressed when the scene occupies this hand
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
  const base = lookOf(name, {occurrence:i});
  if (base.recipe) return base;
  const out: CastLook = {...base, skin: SKINS[(i * 3 + 1) % SKINS.length], tunic: {...base.tunic, colour: VARIANT_TUNICS[(i * 5 + 2) % VARIANT_TUNICS.length]}};
  // everyday people (bare-headed or in a plain cap) also vary in hair and headwear; uniforms and crowns stay as they are
  if (!base.hat || base.hat.style === 'cap') {
    const style = (['short', 'long', 'bob', 'short', 'bun', 'bald', 'swept'] as const)[(i * 3 + 1) % 7];
    out.hair = {style, colour: ['#3a2c24', '#6b4a2a', '#1f1a18', '#b98246', '#8a4b22', '#9a9a9a'][(i * 5 + 3) % 6]};
    out.hat = i % 3 === 0 && style !== 'bun' && style !== 'long' ? {style: 'cap', colour: ['#b3402f', '#3d6aa3', '#4f7a44', '#5d4a7a'][(i / 3) % 4 | 0]} : undefined;
  }
  return out;
};
export const lookOf = (name: string, use: CastUse = {}): CastLook => {
  if(name.startsWith('standin-resolved:')) return castFromRecipe(JSON.parse(name.slice('standin-resolved:'.length)));
  // Legacy names win collisions (senator remains Roman). pack: explicitly selects v2.
  if (!CAST[name] || name.startsWith('pack:')) {
    const recipe = packRecipe(name, use);
    if (recipe) return {...castFromRecipe(recipe), item:packEntry(name)?.item, offhand:packEntry(name)?.offhand};
  }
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
  weep: {l: [[-58, -196], [-56, -140]], r: [[86, -236], [46, -318]]},
  heart: {l: [[-58, -196], [-56, -140]], r: [[80, -206], [22, -226]]},
};
const mixV = (a: V, b: V, k: number): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

export type ActorKey = {at: number; pose?: ActorPose; face?: Face; x?: number; facing?: 1 | -1; side?: boolean}; // side: turn to a three-quarter view (true) or back to the front (false)
export type ActorState = {x: number; walking: boolean; arms: Arms; face: Face; facing: 1 | -1; turn?: number; activePose?: boolean}; // turn 0 = facing us, 1 = three-quarter view towards `facing`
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
  return {x, walking, facing, face, turn, activePose: start.pose !== undefined || since >= 0, arms: {l: [mixV(a.l[0], b.l[0], m), mixV(a.l[1], b.l[1], m)], r: [mixV(a.r[0], b.r[0], m), mixV(a.r[1], b.r[1], m)]}};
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
    face === 'moved' ? (
      <path d={`M${cx - 11 * k} -330 q${11 * k} -13 ${22 * k} 0`} fill="none" strokeWidth={4.5} {...ink} />
    ) : blink ? (
      <line x1={cx - 8 * k} y1={-334} x2={cx + 8 * k} y2={-334} strokeWidth={4} {...ink} />
    ) : wide ? (
      <>
        <ellipse cx={cx} cy={-336} rx={11 * k} ry={ry} fill={C.white} strokeWidth={3} {...ink} />
        <circle cx={cx + 1} cy={-335} r={4.5} fill={C.ink} />
      </>
    ) : (
      <ellipse cx={cx} cy={-334} rx={6 * k} ry={ry} fill={C.ink} />
    );
  const brow = {neutral: [0, 0], happy: [-3, -3], worried: [5, -7], angry: [-6, 7], shocked: [-8, -8], sad: [6, -8], smug: [-6, 2], scared: [4, -9], moved: [5, -7]}[face];
  const mouth = talk > 0.15 && face !== 'shocked' ? null : {
    neutral: 'M-12 -300 L12 -300',
    happy: 'M-16 -306 Q0 -286 16 -306',
    worried: 'M-16 -298 q5 -7 10 0 q5 7 10 0 q5 -7 10 0',
    angry: 'M-14 -296 Q0 -306 14 -296',
    sad: 'M-14 -294 Q0 -308 14 -294',
    smug: 'M-10 -300 Q6 -296 16 -308',
    scared: 'M-16 -298 q5 -7 10 0 q5 7 10 0 q5 -7 10 0',
    shocked: '',
    moved: 'M-18 -306 Q0 -282 18 -306 Q0 -296 -18 -306',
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
      {face === 'moved' ? [-22, 24].map((x, i) => <path key={x} d={`M${x} ${-320 + ((t * 26 + i * 11) % 24)} q6 10 0 15 q-6 -5 0 -15`} fill="#9fd4f5" strokeWidth={2.5} {...ink} />) : null}
      {face === 'moved' ? <><circle cx={-36} cy={-312} r={8} fill={C.cheek} opacity={0.7} /><circle cx={38} cy={-312} r={8} fill={C.cheek} opacity={0.7} /></> : null}
      {face === 'sad' ? <path d={`M-22 ${-322 + ((t * 30) % 22)} q6 10 0 15 q-6 -5 0 -15`} fill="#9fd4f5" strokeWidth={2.5} {...ink} /> : null}
      {face === 'happy' ? <><circle cx={-36} cy={-314} r={8} fill={C.cheek} opacity={0.7} /><circle cx={38} cy={-314} r={8} fill={C.cheek} opacity={0.7} /></> : null}
    </g>
  );
};

const Hat: React.FC<{hat: NonNullable<CastLook['hat']>}> = ({hat}) => {
  const f = {fill: hat.colour, strokeWidth: 4.5, ...ink};
  switch (hat.style) {
    case 'helmet':
      return <><path d="M-64 -344 A64 64 0 0 1 64 -344 Z" {...f} /><path d="M0 -408 V-350" fill="none" strokeWidth={3} {...ink} opacity={0.45} /><path d="M-40 -384 Q-30 -398 -14 -403" fill="none" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={0.55} /><path d="M-8 -344 H8 V-306 Q0 -300 -8 -306 Z" {...f} /><rect x={-66} y={-350} width={132} height={13} rx={5} {...f} />{[-46, -24, 24, 46].map((x) => <circle key={x} cx={x} cy={-343.5} r={2.6} fill={C.ink} opacity={0.6} />)}{hat.trim ? <path d="M-6 -408 Q0 -440 6 -408 Z" fill={hat.trim} strokeWidth={4} {...ink} /> : null}</>;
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

export type RigHead = 'round' | 'wide' | 'long' | 'narrow' | 'square_jaw' | 'child';
export type RigSkin = 'porcelain' | 'fair' | 'peach' | 'warm' | 'olive' | 'tan' | 'copper' | 'brown' | 'deep' | 'ebony';
export type RigHair = 'bald' | 'receding' | 'comb_over' | 'bob' | 'long' | 'bun' | 'afro' | 'braids' | 'curly' | 'slicked' | 'buzz' | 'ponytail' | 'short_back_sides' | 'wavy' | 'cap_hair' | 'grey';
export type RigBeard = 'none' | 'stubble' | 'moustache' | 'goatee' | 'full' | 'long' | 'mutton_chops' | 'handlebar' | 'soul_patch' | 'grey';
export type RigGlasses = 'round' | 'square' | 'aviator' | 'half_rim' | 'oval';
export type RigHat = 'none' | 'cap' | 'beanie' | 'hijab' | 'turban' | 'crown' | 'helmet' | 'mitre' | 'military_cap' | 'hardhat' | 'tophat' | 'bowler' | 'press_hat' | 'headset';
export type RigGarment = 'shirt' | 'suit_jacket' | 'long_coat' | 'robe' | 'uniform' | 'dress' | 'apron' | 'armour' | 'overalls' | 'hoodie' | 'lab_coat' | 'vest';
export type RigAccessory = 'tie' | 'bow_tie' | 'scarf' | 'lanyard' | 'medal_bar' | 'sash' | 'name_badge' | 'earpiece' | 'watch';
export type RigExpression = 'neutral' | 'happy' | 'sad' | 'angry' | 'worried' | 'surprised' | 'smug' | 'bored' | 'shout' | 'cry' | 'laugh' | 'smirk';
export type RigBrow = 'flat' | 'raised' | 'knit' | 'arched';
export type RigNose = 'straight' | 'button' | 'hooked' | 'broad';
export type RigGaze = 'centre' | 'left' | 'right' | 'up' | 'down';
export type RigPose = 'down' | 'point' | 'raised' | 'both_up' | 'hands_on_hips' | 'folded' | 'hand_to_chin' | 'holding_front' | 'wave' | 'clap' | 'shrug' | 'fist';
export type RigHand = 'open' | 'fist' | 'point' | 'grip' | 'thumbs_up' | 'flat';
export type RigBuild = 'slim' | 'average' | 'broad';
export type RigHeight = 'child' | 'short' | 'average' | 'tall';
export type RigView = 'front' | 'three_quarter' | 'side';
export type RigStance = 'stand' | 'chair' | 'bench' | 'desk' | 'kneel' | 'bow';
export type CastRecipe = {
  standinBrowWeight?: number; greyTemples?: boolean; ageSlouch?: number; rolledSleeves?: boolean; lowBun?: boolean; closeCrop?: boolean;
  head?: RigHead; skin?: RigSkin; hair?: RigHair; hairColour?: string; beard?: RigBeard; glasses?: RigGlasses;
  hat?: RigHat; garment?: RigGarment; colour?: string; trim?: string; accessories?: RigAccessory[];
  expression?: RigExpression; brow?: RigBrow; nose?: RigNose; gaze?: RigGaze; ageMarks?: boolean;
  pose?: RigPose; hand?: RigHand; build?: RigBuild; height?: RigHeight; view?: RigView; stance?: RigStance;
};

export const castFromRecipe = (recipe: CastRecipe): CastLook => ({
  skin: RIG.skin[recipe.skin ?? 'warm'],
  tunic: {colour: recipe.colour ?? RIG.cloth},
  recipe: {...recipe},
});

const headPaths: Record<RigHead, string> = {
  round: 'M-63 -328 C-63 -415 63 -415 63 -328 C63 -245 -63 -245 -63 -328Z',
  wide: 'M-71 -330 C-71 -410 71 -410 71 -330 C71 -250 -71 -250 -71 -330Z',
  long: 'M-59 -334 C-59 -428 59 -428 59 -334 C59 -233 -59 -233 -59 -334Z',
  narrow: 'M-48 -328 C-48 -416 48 -416 48 -328 C48 -247 -48 -247 -48 -328Z',
  square_jaw: 'M-64 -340 Q-64 -398 0 -398 Q64 -398 64 -340 L56 -285 Q0 -252 -56 -285Z',
  child: 'M-69 -330 C-69 -419 69 -419 69 -330 Q64 -264 0 -264 Q-64 -264 -69 -330Z',
};

const hairPaths: Record<RigHair, string> = {
  bald: '',
  receding: 'M-62 -325 Q-74 -369 -44 -391 L-47 -360 L-49 -329Z M62 -325 Q74 -369 44 -391 L47 -360 L49 -329Z',
  comb_over: 'M-65 -329 Q-77 -391 -8 -402 Q42 -420 76 -371 L57 -345 Q46 -377 4 -375 Q-45 -365 -65 -329Z',
  bob: 'M-75 -285 Q-97 -405 0 -402 Q95 -405 75 -285 L52 -294 Q63 -363 1 -368 Q-62 -366 -52 -294Z',
  long: 'M-84 -241 Q-102 -409 0 -400 Q94 -410 86 -247 L52 -229 Q61 -364 0 -370 Q-62 -366 -51 -230Z',
  bun: 'M-21 -395 A24 24 0 1 1 25 -395 Q77 -381 59 -338 Q9 -380 -62 -337 Q-72 -378 -21 -395Z',
  afro: 'M-69 -332 Q-100 -345 -83 -367 Q-98 -392 -72 -398 Q-75 -427 -48 -419 Q-27 -444 -8 -424 Q16 -447 33 -424 Q62 -436 73 -410 Q105 -402 88 -377 Q105 -350 66 -332 Q10 -383 -69 -332Z',
  braids: 'M-63 -343 Q-67 -403 0 -406 Q67 -403 64 -343 L79 -261 Q68 -234 54 -259 L45 -349 Q0 -376 -46 -349 L-53 -260 Q-70 -236 -79 -261Z',
  curly: 'M-65 -337 Q-89 -350 -70 -371 Q-84 -396 -58 -402 Q-48 -425 -25 -410 Q-6 -435 12 -414 Q35 -433 49 -409 Q80 -411 75 -384 Q96 -362 62 -341 Q47 -368 31 -357 Q12 -382 -7 -365 Q-31 -377 -42 -354 Q-54 -363 -65 -337Z',
  slicked: 'M-64 -335 Q-78 -414 -4 -414 L67 -418 Q76 -382 56 -349 Q20 -379 -20 -366Z',
  buzz: 'M-61 -351 Q-55 -399 0 -396 Q55 -399 61 -351 Q0 -371 -61 -351Z',
  ponytail: 'M-43 -374 Q-95 -397 -91 -311 Q-92 -270 -118 -250 Q-61 -236 -57 -326 L-44 -345 Q-1 -375 59 -338 Q74 -397 0 -402 Q-34 -402 -43 -374Z',
  short_back_sides: 'M-62 -336 L-65 -378 Q-61 -403 0 -403 Q65 -402 65 -371 L58 -343 L48 -368 L-48 -368Z',
  wavy: 'M-63 -335 Q-91 -380 -52 -402 Q-19 -418 2 -400 Q28 -429 57 -401 Q86 -380 58 -342 Q47 -371 22 -358 Q2 -378 -23 -357 Q-43 -368 -63 -335Z',
  cap_hair: 'M-61 -364 Q0 -401 61 -364 L63 -330 L48 -329 L45 -357 L-43 -357 L-50 -332 L-63 -329Z',
  grey: 'M-65 -330 Q-72 -405 -20 -401 Q19 -413 52 -393 Q71 -368 60 -334 L43 -359 Q8 -379 -30 -360Z',
};

const beardPaths: Record<RigBeard, string> = {
  none: '', stubble: 'M-52 -298 Q0 -256 52 -298 Q39 -262 0 -260 Q-39 -263 -52 -298Z',
  moustache: 'M-35 -312 Q-14 -326 0 -311 Q17 -326 35 -312 Q20 -297 0 -306 Q-20 -297 -35 -312Z',
  goatee: 'M-24 -302 Q0 -290 24 -302 L13 -267 Q0 -256 -13 -267Z',
  full: 'M-61 -321 Q-32 -288 0 -310 Q32 -288 61 -321 Q58 -253 0 -250 Q-58 -253 -61 -321Z',
  long: 'M-61 -321 Q-32 -289 0 -308 Q32 -289 61 -321 Q60 -243 0 -221 Q-54 -240 -61 -321Z',
  mutton_chops: 'M-61 -336 L-43 -323 L-31 -287 L-53 -285Z M61 -336 L43 -323 L31 -287 L53 -285Z',
  handlebar: 'M0 -312 Q17 -328 31 -314 Q49 -300 44 -324 Q62 -302 42 -296 Q20 -292 0 -307 Q-20 -292 -42 -296 Q-62 -302 -44 -324 Q-49 -300 -31 -314 Q-17 -328 0 -312Z',
  soul_patch: 'M-10 -285 H10 Q6 -271 0 -271 Q-6 -271 -10 -285Z',
  grey: 'M-56 -321 Q-26 -286 0 -307 Q28 -286 56 -321 Q46 -254 0 -245 Q-46 -254 -56 -321Z',
};

const garmentPaths: Record<RigGarment, string> = {
  shirt: 'M-50 -266 Q0 -283 50 -266 L54 -118 H-54Z',
  suit_jacket: 'M-54 -268 L0 -278 L54 -268 L60 -109 L0 -120 L-60 -109Z',
  long_coat: 'M-55 -272 L0 -280 L55 -272 L72 -69 Q0 -55 -72 -69Z',
  robe: 'M-49 -273 Q0 -283 49 -273 L80 -50 Q0 -34 -80 -50Z',
  uniform: 'M-59 -267 H59 L52 -114 H-52Z',
  dress: 'M-42 -268 Q0 -281 42 -268 L34 -196 L83 -74 Q0 -50 -83 -74 L-34 -196Z',
  apron: 'M-44 -265 H44 L34 -221 L66 -92 Q0 -79 -66 -92 L-34 -221Z',
  armour: 'M-56 -263 L0 -281 L56 -263 L54 -156 L0 -109 L-54 -156Z',
  overalls: 'M-52 -266 H-35 L-31 -219 H31 L35 -266 H52 L61 -116 H-61Z',
  hoodie: 'M-55 -261 Q-56 -310 0 -295 Q55 -309 55 -261 L63 -111 H-63Z',
  lab_coat: 'M-52 -270 L0 -281 L52 -270 L64 -74 L8 -64 L0 -89 L-8 -64 L-64 -74Z',
  vest: 'M-51 -271 H-22 L0 -240 L22 -271 H51 L54 -120 H-54Z',
};

const rigArms: Record<RigPose, Arms> = {
  down: ARMS.idle, point: ARMS.point, raised: ARMS.wave, both_up: ARMS.cheer,
  hands_on_hips: ARMS.hips, wave: ARMS.wave, shrug: ARMS.shrug,
  folded: {l: [[-75, -182], [39, -190]], r: [[72, -181], [-30, -205]]},
  hand_to_chin: {l: ARMS.idle.l, r: [[72, -208], [31, -267]]},
  holding_front: {l: [[-65, -184], [-17, -176]], r: [[75, -184], [31, -179]]},
  clap: {l: [[-50, -199], [22, -230]], r: [[81, -196], [40, -224]]},
  fist: {l: ARMS.idle.l, r: [[81, -214], [78, -293]]},
};

const handPaths: Record<RigHand, string> = {
  open: 'M-12 8 V-8 Q-12 -16 -7 -14 L-5 -21 Q0 -24 3 -19 Q8 -23 11 -17 L14 -11 Q20 -12 17 -1 Q12 17 -2 15Z',
  fist: 'M-13 4 V-9 Q-12 -18 0 -17 H8 Q18 -15 15 1 Q12 15 1 14Z',
  point: 'M-12 9 V-6 Q-11 -12 0 -12 H22 Q29 -10 24 -5 L12 -2 Q17 11 6 14Z',
  grip: 'M-13 5 V-8 Q-9 -16 0 -16 Q12 -16 15 -8 L10 4 Q7 16 -4 13Z',
  thumbs_up: 'M-12 8 V-5 L-5 -8 L-3 -22 Q1 -28 6 -23 L8 -11 H14 Q20 -7 15 9 L9 15Z',
  flat: 'M-13 6 Q-19 -5 -11 -9 L12 -11 Q22 -10 18 -2 L7 10Z',
};

const expressionMouth: Record<RigExpression, string> = {
  neutral: 'M-10 -299 Q0 -295 10 -299', happy: 'M-18 -303 Q0 -280 18 -303',
  sad: 'M-12 -293 Q0 -305 12 -293', angry: 'M-14 -295 Q0 -302 14 -295',
  worried: 'M-10 -297 L10 -297 M5 -297 L9 -293', surprised: 'M0 -308 C11 -308 11 -285 0 -285 C-11 -285 -11 -308 0 -308Z',
  smug: 'M-12 -300 Q3 -288 17 -304', bored: 'M-11 -297 H11',
  shout: 'M-19 -305 Q0 -317 19 -305 L17 -288 Q0 -280 -17 -288Z',
  cry: 'M-16 -290 Q0 -313 16 -290 Q0 -282 -16 -290Z',
  laugh: 'M-24 -308 Q0 -299 24 -308 Q16 -272 0 -276 Q-16 -272 -24 -308Z',
  smirk: 'M-12 -299 Q5 -291 19 -305',
};
const nosePaths: Record<RigNose, string> = {
  straight: 'M3 -327 l5 9 -5 2', button: 'M-2 -319 q5 -6 9 0',
  hooked: 'M2 -330 q16 8 13 14 q-5 5 -13 3', broad: 'M-8 -316 q10 -10 21 0',
};

function RigFace({recipe, expression, t, seed, side, talk}: {recipe: CastRecipe; expression: RigExpression; t: number; seed: number; side: boolean; talk: number}) {
  const blink = (t + seed * .87) % (2.25 + ((seed % 7 + 7) % 7) * .24) < .1;
  const brow = recipe.brow ?? ({angry: 'knit', sad: 'arched', worried: 'arched', cry: 'arched', surprised: 'raised', shout: 'knit'} as const)[expression as 'angry'] ?? 'flat';
  const gaze = recipe.gaze ?? (expression === 'worried' ? 'left' : 'centre');
  const dx = gaze === 'left' ? -4 : gaze === 'right' ? 4 : 0;
  const dy = gaze === 'up' ? -3 : gaze === 'down' ? 3 : 0;
  const shut = blink || expression === 'laugh' || expression === 'cry';
  const wide = expression === 'surprised' || expression === 'shout';
  const openMouth = ['surprised', 'laugh', 'shout', 'cry'].includes(expression);
  const warm = expression === 'happy' || expression === 'laugh' || expression === 'smirk' || expression === 'cry';
  return <g>
    {(side ? [-18] : [-24, 24]).map(x => <g key={x} transform={`translate(${x} 0)`}>
      <path d={brow === 'knit' ? (x < 0 ? 'M-10 -357 Q0 -354 10 -350' : 'M-10 -350 Q0 -354 10 -357') : brow === 'arched' ? (x < 0 ? 'M-11 -351 Q0 -351 10 -360' : 'M-10 -360 Q0 -351 11 -351') : brow === 'raised' ? 'M-10 -361 Q0 -366 10 -361' : expression === 'smirk' && x > 0 ? 'M-10 -359 Q0 -363 10 -357' : 'M-10 -354 Q0 -356 10 -354'} fill="none" strokeWidth={recipe.standinBrowWeight ?? 4} {...ink} />
      {shut ? <path d={expression === 'cry' ? 'M-8 -338 Q0 -330 8 -338' : 'M-8 -333 Q0 -342 8 -333'} fill="none" strokeWidth={4} {...ink}/> :
        wide ? <><ellipse cy={-334} rx={10} ry={11} fill={C.white} strokeWidth={2.5} {...ink}/><circle cx={dx} cy={-333 + dy} r={4.5} fill={C.ink}/></> :
        <><ellipse cx={dx} cy={-334 + dy} rx={expression === 'smug' ? 8 : 7.3} ry={expression === 'smug' || expression === 'bored' ? 4 : 9.5} fill={C.ink}/>
        {expression !== 'smug' && expression !== 'bored' && <circle cx={dx - 2} cy={-337 + dy} r={2} fill={C.white} opacity={.85}/>}</>}
      <ellipse cx={x < 0 ? -14 : 14} cy={-315} rx={10} ry={5.5} fill={RIG.cheek} opacity={warm ? .65 : .28}/>
      {recipe.ageMarks && <path d="M-13 -323 Q-5 -317 5 -321 M-15 -317 l5 3" fill="none" opacity={.5} strokeWidth={2.5} {...ink}/>}
      {expression === 'cry' && <path d="M-1 -325 q7 12 0 19 q-7 -7 0 -19" fill={RIG.glass} strokeWidth={2.5} {...ink}/>}
    </g>)}
    <path d={side ? 'M-5 -337 Q8 -332 14 -319 L1 -315' : nosePaths[recipe.nose ?? 'button']} fill="none" strokeWidth={4} {...ink}/>
    {talk > .15 ? <ellipse cy={-297} rx={13} ry={5 + talk * 9} fill={RIG.mouth} strokeWidth={4} {...ink}/> : <path d={expressionMouth[expression]} fill={openMouth ? RIG.mouth : 'none'} strokeWidth={4} {...ink}/>}
    {expression === 'laugh' && talk <= .15 && <path d="M-8 -282 Q0 -288 8 -282 Q0 -277 -8 -282Z" fill={RIG.tongue}/>}
    {expression === 'laugh' && <path d="M-16 -302 Q0 -295 16 -302" stroke={C.white} strokeWidth={4} fill="none"/>}
  </g>;
}

function RigHatArt({style, colour}: {style: RigHat; colour: string}) {
  switch (style) {
    case 'none': return null;
    case 'helmet': return <g transform="translate(0 -18)"><Hat hat={{style, colour}}/></g>;
    case 'beanie': return <><path d="M-65 -354 Q-66 -413 0 -418 Q66 -413 65 -354Z" fill={colour} strokeWidth={5} {...ink}/><rect x={-67} y={-372} width={134} height={20} rx={6} fill={RIG.shade} strokeWidth={4} {...ink}/></>;
    case 'hijab': return <path d="M-64 -268 Q-92 -352 -54 -392 Q0 -424 54 -392 Q88 -348 68 -253 L18 -224 L-35 -232 L-29 -264 Q42 -270 54 -336 Q43 -377 0 -379 Q-49 -369 -53 -330Z" fill={colour} strokeWidth={5} {...ink}/>;
    case 'military_cap': return <path d="M-69 -360 L-58 -400 Q0 -424 58 -400 L69 -360 L37 -349 L-52 -349Z" fill={colour} strokeWidth={5} {...ink}/>;
    case 'bowler': return <><path d="M-59 -365 Q-60 -417 0 -417 Q60 -417 59 -365Z" fill={colour} strokeWidth={5} {...ink}/><ellipse cy={-361} rx={78} ry={10} fill={colour} strokeWidth={4} {...ink}/></>;
    case 'press_hat': return <><Hat hat={{style: 'fedora', colour}}/><rect x={34} y={-393} width={22} height={15} fill={C.white} strokeWidth={3} {...ink}/></>;
    case 'headset': return <><path d="M-58 -325 V-355 Q-57 -404 0 -404 Q58 -404 58 -355 V-323 M57 -320 q0 21 -25 22" fill="none" strokeWidth={8} {...ink}/><rect x={-67} y={-349} width={18} height={33} rx={7} fill={colour} strokeWidth={4} {...ink}/><rect x={49} y={-349} width={18} height={33} rx={7} fill={colour} strokeWidth={4} {...ink}/></>;
    default: return <Hat hat={{style, colour}}/>;
  }
}

function RigAccessories({items, trim}: {items: RigAccessory[]; trim: string}) {
  const paths: Record<RigAccessory, string> = {
    tie: 'M-8 -263 H8 L13 -207 L0 -191 L-13 -207Z',
    bow_tie: 'M-24 -259 L0 -250 L24 -259 V-236 L0 -244 L-24 -236Z',
    scarf: 'M-49 -267 Q0 -247 49 -267 L43 -246 L26 -243 L32 -196 L10 -196 L4 -241 Q-21 -242 -49 -250Z',
    lanyard: 'M-28 -266 L0 -219 L28 -266 L5 -222 V-198 H-9 V-222Z',
    medal_bar: 'M19 -239 H43 V-225 H19Z',
    sash: 'M-48 -269 L-34 -276 L59 -164 L55 -141Z',
    name_badge: 'M18 -236 H43 V-222 H18Z',
    earpiece: 'M-64 -333 Q-78 -330 -70 -311 H-62 L-59 -325Z',
    watch: 'M63 -169 H80 V-157 H63Z',
  };
  return <>{items.map(item => <path key={item} d={paths[item]} fill={trim} strokeWidth={3} {...ink}/>)}</>;
}

// Same shoulder/torso transform as RigPerson, so held props stay attached to
// recipe hands with broad/slim builds, height, turning, breathing and seated poses.
export const handOfLook = (look: CastLook, state: ActorState, ground: number, scale: number, t: number, seed=0, sit=false): V => {
  const r=look.recipe; if (!r) return handOf(state,ground,scale);
  const stance=r.stance ?? (sit?'chair':'stand');
  const seated=['chair','bench','desk'].includes(stance);
  const turn=r.view==='side'?1:r.view==='front'?0:r.view==='three_quarter'?.65:(state.turn??0)*.65;
  const width=({slim:.83,average:1,broad:1.24})[r.build??'average'];
  const height=({child:.7,short:.9,average:1,tall:1.1})[r.height??'average'];
  const arms=r.pose&&!state.activePose?rigArms[r.pose]:state.arms;
  const [hx,hy]=arms.r[1]; const x=hx*width*(1-turn*.12);
  const a=(stance==='bow'?28:Math.min(6,Math.max(0,r.ageSlouch??0)))*Math.PI/180;
  const rx=x*Math.cos(a)-(hy+150)*Math.sin(a);
  const ry=x*Math.sin(a)+(hy+150)*Math.cos(a)-150+(seated?55:stance==='kneel'?96:0)-Math.sin(t*2.2+seed)*2;
  return [state.x+rx*scale*height*state.facing,ground+ry*scale*height];
};

function RigPerson({look, state, ground, scale, t, talk, seed, sit, bare}: {look: CastLook; state: ActorState; ground: number; scale: number; t: number; talk: number; seed: number; sit: boolean; bare: boolean}) {
  const hairCapId = useId();
  const recipe = look.recipe!;
  const stance = recipe.stance ?? (sit ? 'chair' : 'stand');
  const seated = ['chair', 'bench', 'desk'].includes(stance);
  // Side requests use a readable three-quarter face, retaining both eyes.
  const tilt = recipe.expression === 'happy' || recipe.expression === 'smirk' ? -4 : recipe.expression === 'worried' ? 3 : 0;
  const turn = recipe.view === 'side' ? 1 : recipe.view === 'front' ? 0 : recipe.view === 'three_quarter' ? .65 : (state.turn ?? 0) * .65;
  const width = ({slim: .83, average: 1, broad: 1.24})[recipe.build ?? 'average'];
  const height = ({child: .7, short: .9, average: 1, tall: 1.1})[recipe.height ?? 'average'];
  const bob = Math.sin(t * 2.2 + seed) * 2;
  const step = state.walking ? Math.sin(t * 13 + seed) * 21 : 0;
  const skin = look.skin!;
  const colour = look.tunic.colour;
  const trim = recipe.trim ?? RIG.trim;
  const hair = recipe.hair ?? 'bald';
  const hairColour = recipe.hairColour ?? (hair === 'grey' ? RIG.grey : RIG.hair);
  const expression = recipe.expression ?? ({shocked: 'surprised', scared: 'worried', moved: 'happy'} as const)[state.face as 'shocked'] ?? state.face as RigExpression;
  const pose = recipe.pose;
  const arms = pose && !state.activePose ? rigArms[pose] : state.arms;
  const hand = recipe.hand ?? (pose === 'point' ? 'point' : pose === 'fist' ? 'fist' : pose === 'holding_front' ? 'grip' : 'open');
  const garment = recipe.garment ?? 'shirt';
  const coat = ['long_coat', 'robe', 'lab_coat'].includes(garment);
  // Start the legs inside the clothing, not below a shared hem: each garment
  // has a different outline, and the torso also moves with breathing.
  const hipY = -175;
  const hatColour = recipe.hat === 'hardhat' ? RIG.costume.gold : garment === 'armour' ? RIG.costume.steel : garment === 'robe' ? trim : colour;
  const costumeDetails = garment === 'armour' ? 'M-39 -244 Q0 -214 39 -244 M-47 -206 Q0 -177 47 -206 M-38 -170 Q0 -147 38 -170'
    : garment === 'overalls' ? 'M-30 -220 H30 M-19 -202 V-175 H19 V-202Z'
    : garment === 'apron' ? 'M-25 -181 H25 V-151 Q0 -140 -25 -151Z'
    : coat || garment === 'uniform' ? 'M0 -222 V-121 M-31 -192 H-15 M15 -192 H31'
    : garment === 'hoodie' ? 'M-16 -238 V-213 M16 -238 V-213 M-28 -165 Q0 -149 28 -165'
    : 'M-30 -149 Q0 -139 30 -149';
  const beard = recipe.beard ?? 'none';
  const drop = seated ? 55 : stance === 'kneel' ? 96 : 0;
  const sleeve = sleeveOf(garment, colour);
  const cuffColour = sleeve.cuff === 'trim' ? trim : sleeve.cuff;
  const drawArm = (x: number, [elbow, end]: [V, V]) => {
    const at = (k: number): V => [(1-k)*(1-k)*x + 2*(1-k)*k*elbow[0] + k*k*end[0], (1-k)*(1-k)*-251 + 2*(1-k)*k*elbow[1] + k*k*end[1]];
    const cuff = at(.5), c0 = at(.8), c1 = at(.93);
    const control:V=[(elbow[0]+end[0])/2,(elbow[1]+end[1])/2];
    const w = sleeve.wide ? 29 : 24;
    const d = `M${x} -251 Q${elbow[0]} ${elbow[1]} ${end[0]} ${end[1]}`;
    return <g>
    <path d={d} fill="none" strokeWidth={w + 9} {...ink}/>
    <path d={d} fill="none" stroke={sleeve.colour} strokeWidth={w} strokeLinecap="round"/>
    {cuffColour && !recipe.rolledSleeves && <path d={`M${c0.join(' ')} L${c1.join(' ')}`} stroke={cuffColour} strokeWidth={w} fill="none"/>}
    {recipe.accessories?.includes('watch') && x > 0 && <path d={`M${at(.9).join(' ')} L${at(.96).join(' ')}`} stroke={RIG.costume.gold} strokeWidth={w} fill="none"/>}
    {recipe.rolledSleeves && <>
      <path d={`M${cuff.join(' ')} Q${control.join(' ')} ${end.join(' ')}`} stroke={skin} strokeWidth={w} fill="none" strokeLinecap="round"/>
      <path d={`M${cuff.join(' ')} l.1 .1`} stroke={darker(sleeve.colour, .3)} strokeWidth={w + 4} fill="none" strokeDasharray="7 400"/>
    </>}
    <path d={handPaths[hand]} transform={`translate(${end.join(' ')})`} fill={skin} strokeWidth={4} {...ink}/>
  </g>;
  };
  const hairDetail = hair === 'afro' || hair === 'curly'
    ? 'M-46 -374 q8 -13 18 -4 M-10 -393 q9 -12 18 0 M25 -375 q8 -10 17 0'
    : hair === 'braids' ? 'M-66 -315 l10 10 m-8 2 l9 10 m-7 3 l9 10 M60 -313 l-9 11 m10 1 l-8 11 m9 1 l-8 11'
    : hair === 'bald' || hair === 'buzz' ? '' : 'M-43 -374 Q-19 -391 14 -384 M-28 -370 Q-8 -381 16 -377';
  return <g transform={`translate(${state.x} ${ground}) scale(${scale * height * state.facing} ${scale * height})`}>
    <ellipse cx={seated ? 16 : 0} cy={3} rx={seated ? 102 : 74} ry={11} fill={RIG.shadow}/>
    {seated && <path d={stance === 'desk' ? 'M-84 -115 H97 V-99 H-84Z M-75 -99 V0 M86 -99 V0' : stance === 'bench' ? 'M-96 -100 H92 V-86 H-96Z M-80 -86 V0 M78 -86 V0' : 'M-65 -206 H-47 V-100 H64 V-85 H-65Z M-57 -85 V0 M55 -85 V0'} fill={RIG.seat} strokeWidth={7} {...ink}/>}
    {[-1, 1].map(sign => {
      const x = sign * (23 - turn * 11);
      const hipX = x * width * (1 - turn * .12);
      const bow = (stance === 'bow' ? 28 : Math.min(6,Math.max(0,recipe.ageSlouch??0))) * Math.PI / 180;
      const attachedX = hipX * Math.cos(bow) - (hipY + 150) * Math.sin(bow);
      const attachedY = hipX * Math.sin(bow) + (hipY + 150) * Math.cos(bow) - 150 + drop - bob;
      const foot = x + sign * step + (seated ? 52 : stance === 'kneel' ? sign * 39 : 0);
      return <g key={sign}><path d={`M${attachedX} ${attachedY} L${seated || stance === 'kneel' ? foot : (foot + x) / 2} ${stance === 'kneel' ? -10 : -56} L${foot} -5`} fill="none" strokeWidth={8} {...ink}/><Shoe x={foot}/></g>;
    })}
    <g transform={`translate(0 ${drop - bob}) rotate(${stance === 'bow' ? 28 : Math.min(6,Math.max(0,recipe.ageSlouch??0))} 0 -150) scale(${width * (1 - turn * .12)} 1)`}>
      {drawArm(-43, arms.l)}
      <path d={`M${turn * 20 - 16} -304 H${turn * 20 + 16} L19 -252 H-19Z`} fill={skin} strokeWidth={4} {...ink}/>
      <Garment garment={garment} colour={colour} trim={trim} trimSet={recipe.trim !== undefined} accessories={recipe.accessories ?? []} skin={skin}/>
      <Accessories items={recipe.accessories ?? []} trim={trim} garment={garment}/>
      {drawArm(43, arms.r)}
      {garment === 'armour' && [-1, 1].map(sd => <path key={sd} d={`M${sd*30} -266 Q${sd*52} -280 ${sd*66} -256 Q${sd*68} -238 ${sd*56} -232 Q${sd*40} -240 ${sd*30} -266Z`} fill={colour} strokeWidth={4} {...ink}/>)}
      {look.offhand && !bare && <g transform={`translate(${arms.l[1][0]} ${arms.l[1][1] - 20}) scale(.28)`}><Prop name={look.offhand} held/></g>}
      {look.item && !bare && <g transform={`translate(${arms.r[1][0]} ${arms.r[1][1] - 20}) scale(.28)`}><Prop name={look.item} held/></g>}
      <g transform={`translate(${turn * 20} 0) translate(0 13) rotate(${tilt} 0 -302) scale(${1.19 / (1 + (width - 1) * .8)} 1.08)`}>
        {recipe.lowBun && <ellipse cx={-57} cy={-341} rx={22} ry={23} fill={hairColour} strokeWidth={4} {...ink}/>}
        <path d={headPaths[recipe.head ?? 'round']} fill={skin} strokeWidth={5} {...ink}/>
        <ellipse cx={recipe.lowBun ? -72 : -58} cy={-327} rx={9} ry={13} fill={skin} strokeWidth={4} {...ink}/>
        {/* Close crown gaps where a full hairstyle meets a taller head shape. */}
        {hair !== 'bald' && hair !== 'receding' && <>
          <defs><clipPath id={hairCapId}><rect x={-100} y={-450} width={200} height={recipe.closeCrop && hair==='buzz'?96:85}/></clipPath></defs>
          <path d={headPaths[recipe.head ?? 'round']} clipPath={`url(#${hairCapId})`} fill={hairColour} stroke={hairColour} strokeWidth={1}/>
        </>}
        {hair !== 'bald' && !(recipe.closeCrop && hair==='buzz') && <path d={recipe.lowBun ? "M-73 -333 Q-82 -389 -19 -396 Q44 -409 72 -366 L74 -339 Q56 -346 30 -373 Q1 -351 -45 -349 Q-60 -346 -69 -329 Z" : hairPaths[hair]} fill={hairColour} strokeWidth={4.5} {...ink}/>}
        {recipe.greyTemples && hair !== 'bald' && <path d="M-59 -352 l4 16 M57 -352 l-4 16" stroke={RIG.grey} strokeWidth={6} strokeLinecap="round"/>}
        {hairDetail && <path d={hairDetail} fill="none" stroke={C.white} opacity={.18} strokeWidth={3.4} strokeLinecap="round"/>}
        {beard !== 'none' && <path d={beardPaths[beard]} fill={beard === 'grey' ? RIG.grey : hairColour} strokeWidth={beard === 'stubble' ? 0 : 3} {...ink}/>}
        <g transform={`translate(${turn * 5} 0) scale(${1 - turn * .18} 1)`}>
          <RigFace recipe={recipe} expression={expression} t={t} seed={seed} side={false} talk={talk}/>
          {recipe.glasses && [-23, 23].map(x => recipe.glasses === 'round' || recipe.glasses === 'oval' || recipe.glasses === 'aviator'
            ? <ellipse key={x} cx={x} cy={-335} rx={17} ry={recipe.glasses === 'round' ? 17 : recipe.glasses === 'oval' ? 10 : 13} fill="none" strokeWidth={4} {...ink}/>
            : <path key={x} d={`M${x - 16} -325 V-346 H${x + 16} V-325${recipe.glasses === 'square' ? 'Z' : ''}`} fill="none" strokeWidth={4} {...ink}/>)}
          {recipe.glasses && <path d="M-7 -338 H7" strokeWidth={4} {...ink}/>}
        </g>
        <RigHatArt style={recipe.hat ?? 'none'} colour={hatColour}/>
      </g>
    </g>
  </g>;
}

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
  if (look.recipe) return <RigPerson {...{look, state, ground, scale, t, talk, seed, sit, bare}}/>;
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
