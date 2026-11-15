import {Composition, registerRoot, useCurrentFrame} from 'remotion';
import {Scene} from '../src/history/Scene';
import {EXTERIORS, type ExteriorName, type ExteriorSet} from '../src/history/exteriorRecipes';
import {FLAGS, Flag, type FlagName, type FlagMount} from '../src/history/flags';
import {C, FONT} from '../src/history/theme';

const names = Object.keys(EXTERIORS) as ExteriorName[];
export const variants: ExteriorSet[] = [
  {kind:'executive_mansion',weather:'clear',time:'dawn',flag:'US'},
  {kind:'executive_mansion',weather:'overcast',time:'day',flag:'US'},
  {kind:'executive_mansion',weather:'rain',time:'dusk',flag:'US'},
  {kind:'executive_mansion',weather:'storm',time:'night',flag:'US'},
  {kind:'executive_mansion',weather:'snow',time:'day',flag:'US'},
  {kind:'executive_mansion',weather:'fog',time:'dawn',flag:'US'},
  {kind:'executive_mansion',weather:'dust',time:'dusk',flag:'US'},
  {kind:'rust_belt_factory',state:'open'},
  {kind:'rust_belt_factory',state:'closed'},
  {kind:'farm_field',state:'green'},
  {kind:'farm_field',state:'dry'},
  {kind:'castle',weather:'clear',time:'night'},
  {kind:'castle',weather:'snow',time:'day'},
  {kind:'suburb_street',weather:'snow',time:'day'},
  {kind:'main_street_small_town',weather:'rain',time:'night'},
  {kind:'farm_field',weather:'clear',time:'dusk'},
  {kind:'desert',weather:'clear',time:'dawn'},
];
const mounts: FlagMount[] = ['pole','desk','stick','badge'];
const flags = Object.keys(FLAGS) as FlagName[];

function FlagProof() {
  return <svg width="1920" height="1080" style={{background:C.studio}}>
    {flags.map((name,i) => {
      const x = 76 + (i % 4)*467;
      const y = 66 + Math.floor(i/4)*480;
      return <g key={name} transform={`translate(${x} ${y})`}>
        <text fill={C.ink} fontFamily={FONT} fontSize="38">{name}</text>
        {mounts.map((mount,j) => <g key={mount} transform={`translate(${(j%2)*200} ${45 + Math.floor(j/2)*215}) scale(.62)`}>
          <Flag name={name} mount={mount} t={1.8}/>
        </g>)}
      </g>;
    })}
  </svg>;
}

function Frame() {
  const frame = useCurrentFrame();
  if (frame === names.length + variants.length) return <FlagProof/>;
  const set = frame < names.length ? {kind:names[frame]} : variants[frame - names.length];
  return <Scene shot={{template:'scene',dur:6,set,actors:set.kind === 'palace' ? [{look:'noble',at:'mark:left',scale:.68},{look:'lady',at:'mark:right',scale:.68,facing:-1}] : set.kind === 'palace_old' ? [{look:'merchant',at:'mark:left',scale:.68},{look:'townswoman',at:'mark:center',scale:.68,facing:-1}] : set.kind === 'castle' ? [{look:'farmer',at:'mark:left',scale:.66},{look:'knight',at:'mark:center',scale:.68},{look:'guard',at:'mark:near_right',scale:.74,facing:-1}] : [
    {look:'worker',at:'mark:left',scale:.66},
    {look:'shopkeeper',at:'mark:near_right',scale:.72,facing:-1,side:true},
  ]}} t={set.weather === 'storm' ? 4.86 : 1.8} id="exterior-proof"/>;
}

registerRoot(() => <Composition id="Exteriors" component={Frame} width={1920} height={1080} fps={30} durationInFrames={names.length + variants.length + 1}/>);
