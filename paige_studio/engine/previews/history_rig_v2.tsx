import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {actorAt, castFromRecipe, lookOf, Person, type CastRecipe, type RigExpression} from '../src/history/Cast';
import {C, RIG} from '../src/history/theme';

const cloth = RIG.costume;
const people: CastRecipe[] = [
  {head:'round', hair:'afro', skin:'deep', garment:'shirt', colour:cloth.gold, build:'slim', expression:'happy'},
  {head:'wide', hair:'bald', beard:'long', skin:'fair', garment:'robe', colour:cloth.plum, hat:'crown', build:'broad', expression:'smug'},
  {head:'long', hair:'ponytail', skin:'olive', hat:'tophat', garment:'suit_jacket', colour:cloth.night, height:'tall', accessories:['bow_tie']},
  {head:'narrow', hair:'braids', skin:'copper', garment:'dress', colour:cloth.red, build:'slim', expression:'happy'},
  {head:'square_jaw', hair:'buzz', skin:'tan', hat:'hardhat', garment:'overalls', colour:cloth.teal, build:'broad', expression:'happy'},
  {head:'child', hair:'bun', skin:'peach', garment:'hoodie', colour:cloth.moss, height:'child', expression:'laugh'},
  {head:'round', hair:'bob', hat:'hijab', garment:'long_coat', colour:cloth.blue, skin:'brown', expression:'happy'},
  {head:'square_jaw', hair:'slicked', hat:'military_cap', garment:'uniform', colour:cloth.night, skin:'ebony', accessories:['medal_bar']},
  {head:'wide', hair:'grey', beard:'mutton_chops', garment:'vest', colour:cloth.brown, glasses:'oval', height:'short'},
  {head:'long', hair:'long', garment:'apron', colour:cloth.linen, trim:cloth.brown, height:'short', expression:'happy'},
  {head:'narrow', hair:'curly', hat:'headset', garment:'lab_coat', colour:cloth.linen, trim:cloth.blue, height:'tall'},
  {head:'wide', hair:'wavy', hat:'helmet', garment:'armour', colour:cloth.steel, trim:cloth.night, build:'broad'},
];
const gestures = ['wave','hands_on_hips','down','point','holding_front','both_up','hand_to_chin','down','folded','shrug','raised','fist'] as const;
const faces: RigExpression[] = ['neutral','happy','sad','angry','worried','surprised','smug','bored','shout','cry','laugh','smirk'];
const views = ['front','three_quarter','side'] as const;
const slots: Partial<Record<keyof CastRecipe, string[]>> = {
  hair: ['bald','receding','comb_over','bob','long','bun','afro','braids','curly','slicked','buzz','ponytail','short_back_sides','wavy','cap_hair','grey'],
  beard: ['none','stubble','moustache','goatee','full','long','mutton_chops','handlebar','soul_patch','grey'],
  hat: ['none','cap','beanie','hijab','turban','crown','helmet','mitre','military_cap','hardhat','tophat','bowler','press_hat','headset'],
  garment: ['shirt','suit_jacket','long_coat','robe','uniform','dress','apron','armour','overalls','hoodie','lab_coat','vest'],
};
const rows = [
  ...people.slice(0,6).flatMap((person, i) => views.flatMap(view => faces.slice((i % 3) * 4, (i % 3 + 1) * 4).map(expression => ({recipe:{...person, view, expression}, label:`${i + 1} / ${view} / ${expression}`, crop:false})))),
  ...Object.entries(slots).flatMap(([field, values]) => values.map(value => ({recipe:{[field]:value} as CastRecipe, label:`${field}: ${value}`, crop:false}))),
  ...faces.map(expression => ({recipe:{hair:'short_back_sides',expression} as CastRecipe,label:expression,crop:true})),
];

const Proof: React.FC<{legacy?: string[]}> = ({legacy}) => {
  const frame = useCurrentFrame();
  const row = rows[frame];
  const group = frame === rows.length;
  const hero = frame > rows.length;
  const indices = group ? people.map((_,i) => i) : hero ? [frame - rows.length - 1] : [];
  return <AbsoluteFill style={{background:'#c3c3c3'}}>
    {group && <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position:'absolute'}}>
      <rect width="1920" height="1080" fill="#dce8dc"/>
      <path d="M0 610 Q250 395 580 566 T1160 565 T1920 570 V1080 H0Z" fill="#b5c4a0"/>
      <path d="M0 770 Q620 696 990 768 T1920 770 V1080 H0Z" fill="#dccaa4"/>
      <path d="M0 878 Q500 831 920 892 T1920 876" fill="none" stroke="#c5b28e" strokeWidth="4"/>
      <circle cx="1600" cy="200" r="54" fill="#efd79a"/>
      <path d="M128 250 q30 -38 58 -10 q39 -31 65 10Z M1410 350 q25 -39 59 -12 q29 -29 63 12Z" fill="#f5efdf"/>
    </svg>}
    <svg width={1920} height={1080} style={{position:'absolute', inset:0}} viewBox={row?.crop ? '680 -38 560 315' : '0 0 1920 1080'}>
      {legacy ? legacy.map((name,i) => <Person key={name} look={lookOf(name)} state={actorAt(1.3,{x:175+i*130})} ground={820} scale={.94} t={1.3} seed={i}/>) : row ? <Person look={castFromRecipe(row.recipe)} state={actorAt(1.3,{x:960})} ground={row.crop ? 746 : 930} scale={row.crop ? 1.85 : 1.61} t={1.3}/> : indices.map((i,j) => <Person key={i} look={castFromRecipe({...people[i], view:group ? (j%3 === 1 ? 'three_quarter' : 'front') : views[i%3], pose:hero ? 'point' : gestures[i]})} state={actorAt(1.3,{x:group ? (j < 6 ? 145 + j*291 : 255 + (j-6)*285) : 960})} ground={group ? (j < 6 ? 515 + j%2*23 : 959 + j%2*20) : 980} scale={group ? (j < 6 ? .89 : 1.02) : 1.9} t={1.3} seed={i}/>)}
      {!row?.crop && !legacy && <text x={960} y={1020} textAnchor="middle" fill={C.ink} fontSize={33}>{row?.label}</text>}
    </svg>
  </AbsoluteFill>;
};
registerRoot(() => <Composition id="RigV2Proof" component={Proof} width={1920} height={1080} fps={30} durationInFrames={rows.length+4} defaultProps={{}}/>);
