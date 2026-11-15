import assert from 'node:assert/strict';
import {crowdTraffic} from './crowdTraffic';
const dt=1/240;
assert.throws(()=>crowdTraffic(NaN));
for(let frame=0;frame<=6*240;frame++) {
  const t=frame*dt,actors=crowdTraffic(t),next=crowdTraffic(t+dt);
  assert.deepEqual(actors,crowdTraffic(t),'Seeking changes actor choreography');
  assert.equal(actors.length,10);
  for(const a of actors){
    assert.ok(a.x>80 && a.x<1840,'Actor leaves frame');
    const n=next[a.id];
    assert.ok(Math.abs(n.x-a.x)<2,'Root jumps');
    assert.ok(a.locomotion.pose.feet.some(f=>f[1]===740),'No planted support');
    for(let foot=0;foot<2;foot++){
      if(a.locomotion.pose.feet[foot][1]===740 && n.locomotion.pose.feet[foot][1]===740)
        assert.equal(a.feet[foot][0],n.feet[foot][0],'Planted world foot slides');
      const x=a.feet[foot][0];assert.ok(x>25 && x<1900,'Foot leaves frame');
      assert.ok(a.feet[foot][1]<=a.ground+1e-8,'Foot through floor');
    }
    for(const b of actors.filter(b=>b.lane===a.lane && b.column===a.column+1)){
      assert.ok(b.x-a.x>=289.999,'Followers catch their leaders');
      // Includes boot toe, sole and elbow room; no same-lane silhouette overlap.
      const ar=Math.max(a.x+75*a.scale,...a.feet.map(f=>f[0]+65*a.scale));
      const bl=Math.min(b.x-75*b.scale,...b.feet.map(f=>f[0]-65*b.scale));
      assert.ok(bl-ar>40,'Same-lane body/shoe envelopes overlap');
    }
  }
  assert.ok(actors[5].ground-actors[0].ground>100,'Depth lanes share a foot plane');
}
for(const a of crowdTraffic(6))assert.equal(a.locomotion.pose.x,282.5,'Incomplete journey');
assert.deepEqual(crowdTraffic(5),crowdTraffic(6),'Terminal rest changes');
console.log('Two-lane crowd traffic: deterministic seeking, leader spacing, silhouette envelopes, planted feet, bounds and terminal rest pass at240Hz.');
