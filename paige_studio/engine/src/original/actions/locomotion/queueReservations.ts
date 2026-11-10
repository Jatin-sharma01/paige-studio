import {journeyAt} from './journey';
export type QueueRequest={id:number;anchor:number;request:number};
export type QueueSlot=QueueRequest & {departure:number};
export const QUEUE_SCALE=1.03,QUEUE_GROUND=1018;
const STEP=1/60,END=6,LAST_DEPARTURE=2.75,CLEARANCE=24;

export function queueEnvelope(anchor:number,localTime:number){
  const pose=journeyAt(Math.max(0,localTime)).pose;
  const root=anchor+pose.x*QUEUE_SCALE,feet=pose.feet.map(f=>anchor+f[0]*QUEUE_SCALE);
  return {left:Math.min(root-66*QUEUE_SCALE,...feet.map(x=>x-25*QUEUE_SCALE)),
    right:Math.max(root+70*QUEUE_SCALE,...feet.map(x=>x+49*QUEUE_SCALE))};
}

/** Reserve space in one authored forward lane. Delay a whole departure when
 * the leader's projected body/shoe envelope would be occupied. Never interrupt
 * a planted stride, overtake, or pretend this is a general navigation mesh. */
export function planQueue(requests:readonly QueueRequest[]):QueueSlot[]{
  if(!requests.length || requests.length>8 || new Set(requests.map(r=>r.id)).size!==requests.length)throw new Error('Queue requires 1–8 unique actors');
  if(requests.some(r=>!Number.isInteger(r.id) || !Number.isFinite(r.anchor) || r.anchor<100 || r.anchor>1450 || !Number.isFinite(r.request) || r.request<0 || r.request>LAST_DEPARTURE))throw new Error('Invalid queue route or request time');
  const ordered=[...requests].sort((a,b)=>b.anchor-a.anchor),slots:QueueSlot[]=[];
  for(const request of ordered){
    const leader=slots.at(-1);
    let departure:number|undefined;
    for(let i=Math.ceil(request.request/STEP-1e-8);i<=Math.floor(LAST_DEPARTURE/STEP);i++){
      const at=i*STEP;
      if(!leader || Array.from({length:END/STEP+1},(_,frame)=>frame*STEP).every(t=>
        queueEnvelope(leader.anchor,t-leader.departure).left-queueEnvelope(request.anchor,t-at).right>=CLEARANCE)){
        departure=at;break;
      }
    }
    if(departure===undefined)throw new Error(`Queue route for actor ${request.id} is blocked; increase spacing or change the staging`);
    slots.push({...request,departure});
  }
  return slots.reverse();
}

let schedule:QueueSlot[]|undefined;
export function queueReservationsAt(t:number){
  if(!Number.isFinite(t))throw new Error('Queue time must be finite');
  schedule??=planQueue(Array.from({length:5},(_,id)=>({id,anchor:150+id*210,request:id===4?1.65:.1+id*.12})));
  return schedule.map(slot=>{
    const locomotion=journeyAt(Math.max(0,t-slot.departure));
    return {...slot,locomotion,x:slot.anchor+locomotion.pose.x*QUEUE_SCALE,
      waiting:t>=slot.request && t<slot.departure};
  });
}
