import assert from 'node:assert/strict';
import {planQueue,queueEnvelope,queueReservationsAt,QUEUE_SCALE} from './queueReservations';
const slots=queueReservationsAt(0);
assert.ok(slots.some(s=>s.departure>s.request+.15),'Fixture never exercises a yield');
assert.ok(slots.some(s=>queueReservationsAt(s.request+.02).find(a=>a.id===s.id)?.waiting),'Yielding state is never visible');
assert.throws(()=>planQueue([{id:1,anchor:200,request:0},{id:2,anchor:239,request:0}]),/blocked/);
assert.throws(()=>planQueue([{id:1,anchor:Infinity,request:0}]),/Invalid/);
for(let i=0;i<=1440;i++){
  const t=i/240,actors=queueReservationsAt(t),next=queueReservationsAt(t+1/240);
  assert.deepEqual(actors,queueReservationsAt(t));
  for(let j=0;j<actors.length;j++){
    const a=actors[j],b=actors[j+1],n=next[j];
    assert.ok(a.departure>=a.request-1e-8 && a.x<1600,'Departure or frame bounds invalid');
    if(a.waiting)assert.equal(a.x,a.anchor,'Waiting actor slides');
    assert.ok(a.locomotion.pose.feet.some(f=>f[1]===740),'No planted foot');
    for(let k=0;k<2;k++)if(a.locomotion.pose.feet[k][1]===740 && n.locomotion.pose.feet[k][1]===740)
      assert.equal(a.anchor+a.locomotion.pose.feet[k][0]*QUEUE_SCALE,n.anchor+n.locomotion.pose.feet[k][0]*QUEUE_SCALE,'Planted support slides');
    if(b)assert.ok(queueEnvelope(b.anchor,t-b.departure).left-queueEnvelope(a.anchor,t-a.departure).right>15,'Reserved envelopes overlap between planner samples');
  }
}
for(const a of queueReservationsAt(6))assert.equal(a.locomotion.pose.x,282.5);
console.log('Queue reservations: real delayed departures, blocked-route refusal, deterministic seeking, planted support and clearance at240Hz pass.');
