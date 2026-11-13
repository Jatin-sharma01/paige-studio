import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {actorAt, castFromRecipe, lookOf, Person, type CastRecipe, type RigExpression} from '../src/history/Cast';
import {C} from '../src/history/theme';

const people: CastRecipe[] = [
  {head:'round', hair:'afro', skin:'deep', garment:'shirt', build:'slim'},
  {head:'wide', hair:'bald', beard:'long', skin:'fair', garment:'robe', build:'broad'},
  {head:'long', hair:'ponytail', skin:'olive', hat:'tophat', garment:'suit_jacket', height:'tall'},
  {head:'narrow', hair:'braids', skin:'copper', garment:'dress', build:'slim'},
  {head:'square_jaw', hair:'buzz', skin:'tan', hat:'hardhat', garment:'overalls', build:'broad'},
  {head:'child', hair:'bun', skin:'peach', garment:'hoodie', height:'child'},
  {head:'round', hair:'bob', hat:'hijab', garment:'long_coat', skin:'brown'},
  {head:'square_jaw', hair:'slicked', hat:'military_cap', garment:'uniform', skin:'ebony'},
  {head:'wide', hair:'grey', beard:'mutton_chops', garment:'vest', glasses:'oval'},
  {head:'long', hair:'long', garment:'apron', height:'short'},
  {head:'narrow', hair:'curly', hat:'headset', garment:'lab_coat', height:'tall'},
  {head:'wide', hair:'wavy', hat:'helmet', garment:'armour', build:'broad'},
];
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
    <svg width={1920} height={1080} viewBox={row?.crop ? '680 -15 560 315' : '0 0 1920 1080'}>
      {legacy ? legacy.map((name,i) => <Person key={name} look={lookOf(name)} state={actorAt(1.3,{x:175+i*130})} ground={820} scale={.94} t={1.3} seed={i}/>) : row ? <Person look={castFromRecipe(row.recipe)} state={actorAt(1.3,{x:960})} ground={row.crop ? 810 : 930} scale={row.crop ? 2.05 : 1.83} t={1.3}/> : indices.map((i,j) => <Person key={i} look={castFromRecipe({...people[i], view:views[i%3], pose:hero ? 'point' : 'down'})} state={actorAt(1.3,{x:group ? 115 + j*153 : 960})} ground={group ? 865 : 980} scale={group ? .92 : 2.1} t={1.3} seed={i}/>)}
      {!row?.crop && !legacy && <text x={960} y={1020} textAnchor="middle" fill={C.ink} fontSize={33}>{row?.label}</text>}
    </svg>
  </AbsoluteFill>;
};
registerRoot(() => <Composition id="RigV2Proof" component={Proof} width={1920} height={1080} fps={30} durationInFrames={rows.length+4} defaultProps={{}}/>);
