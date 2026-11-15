import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {PROPS, Prop} from '../src/history/props';
import {C, FONT} from '../src/history/theme';

export const LEGACY_PROPS = ['drop','stone','crown','coin','stopwatch','question','biplane','camera','wheel','banknote','horse','dog','car','bus','podium','tv_camera','microphone','briefcase','ballot_box','phone','newspaper','campaign_sign','lawn_sign','donation_jar','cheque','laptop','desk_phone','tv_set','teleprompter','church_pulpit','moving_box','sale_sign','gavel'];
const hardest = ['scales_of_justice','voting_machine','piggy_bank','bull_statue','bear_statue','satellite','peace_dove','wind_turbine','hospital_bed','shopping_cart','vault_door','binoculars'];
const Proof: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame === 17) return <AbsoluteFill style={{background:C.studio}}><svg width={1920} height={1080} viewBox="0 0 1920 1080">
    {['safe','gift_box','briefcase','moving_box','banknote_stack','law_book_stack'].flatMap((name,row)=>['primary','warn','neutral'].map((tone,col)=><g key={`${name}-${tone}`} transform={`translate(${480+col*480} ${90+row*164})`}>
      <g transform="scale(.36)"><Prop name={name} tone={tone as 'primary'|'warn'|'neutral'} open={row<4} stack={row>=4?3:1} label={tone}/></g>
      <text x={120} y={6} fontFamily={FONT} fontSize={15}>{name}</text>
    </g>))}
  </svg></AbsoluteFill>;
  const fresh = Object.keys(PROPS).filter(key => !LEGACY_PROPS.includes(key));
  const items = frame === 0 ? LEGACY_PROPS : frame <= 4 ? fresh.slice((frame - 1) * 40, frame === 4 ? undefined : frame * 40) : frame>=18 ? [Object.keys(PROPS)[frame-18]] : [hardest[(frame - 5) % hardest.length]];
  const hero = frame > 4;
  const columns = frame === 0 ? 8 : 9;
  return <AbsoluteFill style={{background:C.studio}}><svg width={1920} height={1080} viewBox="0 0 1920 1080">
    {items.map((name,i) => <g key={name} transform={hero ? 'translate(960 500)' : `translate(${frame === 0 ? 400 : 320} ${110}) translate(${(i % columns) * 160} ${Math.floor(i / columns) * 196})`}>
      <g transform={`scale(${hero ? 2.2 : .46})`}><Prop name={name}/></g>
      <text y={hero ? 410 : 100} fill={C.ink} fontFamily={FONT} fontSize={hero ? 40 : 12} textAnchor="middle">{name}</text>
    </g>)}
  </svg></AbsoluteFill>;
};
registerRoot(() => <Composition id="PropsV2Proof" component={Proof} width={1920} height={1080} fps={30} durationInFrames={18+Object.keys(PROPS).length}/>);
