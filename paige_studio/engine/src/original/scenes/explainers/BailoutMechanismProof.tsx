import {useCurrentFrame,useVideoConfig} from 'remotion';
import {smooth} from '../../actions/locomotion/queue';

// Experimental alternative for Episode13, NOT an episode scene/schema change.
// Local anchors from voice.tight.words.json, excerpt 1136.1–1145.9 sec.
const PINS={congress:1,$700:1.98,buy:5.2,assets:6.78,institutions:8.7};
const ink='#373d39',gold='#ba914b',teal='#526f69';
const visible=(t:number,at:number)=>smooth((t-at)/0.25);

const Transfer=({t,at,assets=false}:{t:number;at:number;assets?:boolean})=>{
  const p=visible(t,at),y=assets?610:510;
  return <g opacity={p}>
    <path d={assets?'M1080 610H520':'M520 510H1080'} stroke={assets?teal:gold} strokeWidth={6} fill="none"
      strokeDasharray={560} strokeDashoffset={560*(1-p)} strokeLinecap="round"/>
    <path d={assets?'M540 599L520 610L540 621':'M1060 499L1080 510L1060 521'} fill="none" stroke={assets?teal:gold} strokeWidth={5} opacity={p===1?1:0}/>
    <text x={800} y={assets?666:482} textAnchor="middle" fontFamily="sans-serif" fontSize={25} fill={ink}>{assets?'Mortgage-related assets':'Purchase funds'}</text>
    {[0,1,2].map(i=>{
      const phase=((Math.max(0,t-at-0.25)/2)+i/3)%1,x=assets?1080-560*phase:520+560*phase;
      return <g key={i} transform={`translate(${x},${y})`} opacity={p===1?1:0}>
        {assets?<g stroke={teal} strokeWidth={1.5}>
          <path d="M-16-19H9L16-12V19H-16Z" fill="#f0ecde"/>
          <path d="M9-19V-12H16M-9-5H8M-9 2H8M-9 9H4" fill="none"/>
        </g>:<g stroke="#755b35" strokeWidth={1.5}>
          <rect x={-25} y={-13} width={50} height={26} rx={2} fill="#d6bd80"/>
          <ellipse rx={6} ry={8} fill="none"/><path d="M-20-7h8M12 7h8"/>
        </g>}
      </g>;
    })}
  </g>;
};

export const BailoutMechanismProof=()=>{
  const t=useCurrentFrame()/useVideoConfig().fps;
  return <svg viewBox="0 0 1600 900" width="100%" height="100%" style={{background:'#e6dfd3'}}>
    <text x={800} y={65} textAnchor="middle" fontFamily="Georgia" fontSize={38} fill={ink}>How the proposed purchase would work</text>
    <text x={800} y={103} textAnchor="middle" fontFamily="sans-serif" fontSize={22} fill="#6c685c">Treasury draft · 20 September 2008 · proposal, not completed spending</text>
    <g opacity={visible(t,PINS.congress)}>
      <rect x={650} y={145} width={300} height={135} rx={8} fill="#f4efdf" stroke={ink} strokeWidth={3}/>
      <text x={800} y={223} textAnchor="middle" fontFamily="Georgia" fontSize={31} fill={ink}>Congress</text>
      <path d="M450 390Q485 270 650 220" fill="none" stroke={teal} strokeWidth={3} strokeDasharray="9 7"/>
      <path d="M634 216L650 220L640 233" fill="none" stroke={teal} strokeWidth={3}/>
      <text x={508} y={315} textAnchor="middle" fontFamily="sans-serif" fontSize={21} fill={teal}>Authority requested</text>
    </g>
    <g opacity={visible(t,PINS.$700)}>
      <text x={800} y={345} textAnchor="middle" fontFamily="Georgia" fontSize={43} fill="#96702e">Up to $700 billion</text>
      <text x={800} y={379} textAnchor="middle" fontFamily="sans-serif" fontSize={21} fill="#6c685c">Proposed outstanding purchase authority</text>
    </g>
    {[{x:180,label:'U.S. Treasury',color:teal},{x:1080,label:'Financial institutions',color:'#776273'}].map(node=><g key={node.label}>
      <rect x={node.x+6} y={398} width={340} height={240} rx={8} fill="#504c40" opacity={0.08}/>
      <rect x={node.x} y={390} width={340} height={240} rx={8} fill="#f4efdf" stroke={ink} strokeWidth={3}/>
      <path d={`M${node.x+114} 463l56-32 56 32Z M${node.x+117} 535h106v-10H${node.x+117}Z`} fill={node.color}/>
      {[130,161,192].map(dx=><rect key={dx} x={node.x+dx} y={467} width={17} height={52} fill={node.color}/>)}
      <text x={node.x+170} y={588} textAnchor="middle" fontFamily="sans-serif" fontSize={26} fill={ink}>{node.label}</text>
    </g>)}
    <Transfer t={t} at={PINS.buy}/><Transfer t={t} at={PINS.assets} assets/>
    <path d="M180 751H1420" stroke="#c5bba6" strokeWidth={2}/>
    <text x={800} y={796} textAnchor="middle" fontFamily="sans-serif" fontSize={20} fill="#6c685c">Simplified illustration of the initial proposal; the enacted program later differed.</text>
    <text x={800} y={838} textAnchor="middle" fontFamily="sans-serif" fontSize={18} fill="#6c685c">Sources: Treasury draft §§2, 6–7; Treasury fact sheet hp-1150</text>
  </svg>;
};
