import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig} from 'remotion';
import {asset} from '../src/paint/media';

export type BookPage = {file: string; label: string; credit: string};
export type BookSpread = [BookPage, BookPage];
export type BookProps = {duration: number; spreads: BookSpread[]; turns: number[]};
export type ScribeProps = {duration: number; writeAt: number; detailAt: number};

const ease = (v: number) => {
  const t = Math.min(1, Math.max(0, v));
  return t*t*(3-2*t);
};

const inkPoints = [[1046,643],[1020,641],[1006,647],[986,649],[966,642],[951,651],[937,654],[921,645],[911,656],[882,658]] as const;
const inkLengths = inkPoints.slice(1).map(([x,y], i) => Math.hypot(x-inkPoints[i][0], y-inkPoints[i][1]));
const inkLength = inkLengths.reduce((total, length) => total+length, 0);
const inkTip = (progress: number) => {
  let remaining = progress*inkLength;
  for (const [i,length] of inkLengths.entries()) {
    if (remaining <= length) {
      const [x,y] = inkPoints[i];
      const [nextX,nextY] = inkPoints[i+1];
      return [x+(nextX-x)*remaining/length,y+(nextY-y)*remaining/length];
    }
    remaining -= length;
  }
  return inkPoints.at(-1)!;
};

export const HistoryBook = ({spreads, turns}: BookProps) => {
  const t = useCurrentFrame()/useVideoConfig().fps;
  const index = turns.filter((turn) => t >= turn+.19).length;
  const active = turns.find((turn) => t >= turn && t < turn+.38);
  const phase = active === undefined ? 0 : (t-active)/.38;
  const scale = Math.max(.06, Math.abs(Math.cos(phase*Math.PI)));
  return <AbsoluteFill style={{background:'#b8b4a8', color:'#312a1f', fontFamily:'Georgia, serif'}}>
    <div style={{position:'absolute', left:268, top:94, width:1384, height:885, background:'#69543d',
      border:'8px solid #382f22', borderRadius:22, boxShadow:'0 25px 35px #4b433955'}}/>
    {spreads[index].map((page,i)=><div key={i} style={{
      position:'absolute', top:109, left:285+i*675, width:675, height:842, boxSizing:'border-box',
      border:'4px solid #705d3f', borderRadius:i ? '8px 20px 24px 8px' : '20px 8px 8px 24px',
      background:i ? 'linear-gradient(90deg,#c8b487,#f0e1b9 14%,#ead8ab)' : 'linear-gradient(90deg,#eedab0,#f0e1b9 84%,#c8b487)',
      transformOrigin:'left center', transform:i && active !== undefined ? `scaleX(${scale})` : undefined,
      display:'flex', flexDirection:'column', justifyContent:'center', alignItems:'center', gap:20,
    }}>
      <Img src={asset(page.file)} style={{width:570,height:568,objectFit:'contain'}}/>
      <div style={{fontSize:37,textAlign:'center',maxWidth:580}}>{page.label}</div>
      <div style={{fontSize:23,textAlign:'center',maxWidth:570}}>{page.credit}</div>
    </div>)}
    <svg viewBox="0 0 1920 1080" width="100%" height="100%" style={{position:'absolute',inset:0}}>
      <path d="M192 1080q19-140 76-203l-16-35q-6-28 16-38 19-9 31 9l23 32 8-15q14-9 21 10l-4 48q-20 44-49 77l-37 115Z
        M1728 1080q-19-140-76-203l16-35q6-28-16-38-19-9-31 9l-23 32-8-15q-14-9-21 10l4 48q20 44 49 77l37 115Z" fill="#322a21"/>
      <path d="M958 113v837" stroke="#765f3d" strokeWidth={5} opacity={.7}/>
    </svg>
  </AbsoluteFill>;
};

export const HistoryScribe = ({writeAt, detailAt}: ScribeProps) => {
  const t=useCurrentFrame()/useVideoConfig().fps;
  const ink=ease((t-writeAt)/1.3);
  const detail=ease((t-detailAt)/.65);
  const paper='M845 639l253-15 91 77-281 17Z';
  const [tipX,tipY]=inkTip(ink);
  const handX=tipX-23;
  const handY=tipY;
  return <svg viewBox={`${525*detail} ${362*detail} ${1920-880*detail} ${1080-495*detail}`} width="100%" height="100%">
    <rect width={1920} height={1080} fill="#bf9d6b"/>
    <path d="M0 90h1920v24H0Z" fill="#327ca3"/><path d="M0 114h1920v64H0Z" fill="#ead7a5"/>
    <path d="M0 178h1920v13H0Z" fill="#bd4432"/>
    {[0,1,2,3,4,5,6,7,8,9,10,11,12].map(i=><path key={i} d={`M0 ${202+i*43}h1920`} stroke="#ad8756" opacity=".55"/>)}
    <path d="M1280 243h374v503h-374Z" fill="#98784e" stroke="#30291c" strokeWidth={5}/>
    <path d="M1309 272h316v472h-316Z" fill="#a2cada" stroke="#30291c" strokeWidth={4}/>
    <path d="M1311 617h312v126h-312Z" fill="#e1c486"/>
    <path d="M0 745h1920v335H0Z" fill="#b28a59" stroke="#493724" strokeWidth={4}/>
    <ellipse cx={760} cy={946} rx={290} ry={49} fill="#947146" opacity=".32"/>
    <path d="M661 474q-51 10-55 75l-14 181 79 147 111-5-57-152 32-154q7-72-44-94Z" fill="#eeead8" stroke="#332a1e" strokeWidth={5}/>
    <path d="M676 534l-12 132 31 154m31-284-10 136" stroke="#ae9f81" fill="none" strokeWidth={3}/>
    <path d="M595 397q-24-109 85-117 88-9 111 81l-9 100-49 28-113-18Z" fill="#27231b" stroke="#30291c" strokeWidth={5}/>
    <path d="M630 368q60-5 111-17l14 52 16 14-17 11-6 33q-45 30-98-6-23-23-20-87Z" fill="#c48755" stroke="#30291c" strokeWidth={4}/>
    <path d="M714 389l24-3m-15 57 19-3" stroke="#34251a" strokeWidth={5} strokeLinecap="round"/>
    <ellipse cx={730} cy={402} rx={5} ry={8} fill="#30291c"/>
    <path d="M584 718l135-102h451l151 101v40H584Z" fill="#a57d46" stroke="#453322" strokeWidth={5}/>
    <path d="M610 757h48v155h-48Zm594 0h49v155h-49Z" fill="#785333" stroke="#453322" strokeWidth={4}/>
    <path d={paper} fill="#ead8a1" stroke="#594329" strokeWidth={4}/>
    <polyline points={inkPoints.map((point)=>point.join(',')).join(' ')} pathLength={1} stroke="#543728" strokeWidth={5} strokeLinecap="round" fill="none"
      strokeDasharray={1} strokeDashoffset={1-ink}/>
    <path d={`M722 522q51 7 70 59l${handX-792} ${handY-589}-18 25q-56-13-105-68Z`} fill="#eeead8" stroke="#30291c" strokeWidth={4}/>
    <ellipse cx={handX} cy={handY} rx={15} ry={11} fill="#c48755" stroke="#30291c" strokeWidth={3}/>
    <path d={`M${handX-6} ${handY-8}l29 8`} stroke="#633f2e" strokeWidth={5} strokeLinecap="round"/>
  </svg>;
};
