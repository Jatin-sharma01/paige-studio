import {Composition,registerRoot,useCurrentFrame} from 'remotion';
import {Scene} from '../src/history/Scene';
import {ROOMS,roomMarks,type RoomName,type RoomSet} from '../src/history/roomRecipes';
const names=Object.keys(ROOMS) as RoomName[];
const variants:RoomName[]=['oval_office','courtroom','debate_stage','bank_vault','hospital_ward','diner'];
export function Frame(){
 const f=useCurrentFrame(),kind=f<28?names[f]:f<46?variants[Math.floor((f-28)/3)]:f<48?'campaign_hq':'bank_vault';
 const set:RoomSet={kind,light:f>=28&&f<46?(['day','evening','night'] as const)[(f-28)%3]:'day',state:f===47?{papers:true,banner:true,doorOpen:true}:f===49?{lightsOff:true,doorOpen:true}:{}};
 const marks=roomMarks(kind);
 return <Scene shot={{template:'scene',dur:4,set,actors:[{look:kind==='courtroom'?'judge':'teacher',at:'mark:desk_left',scale:.77},{look:'shopkeeper',at:marks.seat_3?('mark:'+Object.keys(marks).filter(k=>k.startsWith('seat_')).at(-1)) as `mark:${string}`:'mark:desk_right',scale:.72,facing:-1,side:true}]}} t={1.45} id="interior-proof"/>;
}
registerRoot(()=> <Composition id="Interiors" component={Frame} width={1920} height={1080} fps={30} durationInFrames={50}/>);
