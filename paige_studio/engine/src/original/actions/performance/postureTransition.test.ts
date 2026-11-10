import assert from 'node:assert/strict';
import {postureTransition,BENCH_SEAT} from './postureTransition';
import {kneeAt,type Point} from '../../rig/motion';
for(const kind of ['sit','kneel'] as const) {
  for(let i=0;i<=1440;i++) {
    const t=i/240,p=postureTransition(t,kind),pose=p.locomotion.pose!;
    assert.deepEqual(p,postureTransition(t,kind));
    const hip:Point=[240+pose.x,pose.pelvis];
    assert.ok(pose.feet.some(f=>Math.abs(f[1]-740)<1e-8),'Both feet airborne');
    for(const [index,offset] of pose.feet.entries()) {
      const foot:Point=[240+offset[0],offset[1]],knee=kneeAt(hip,foot);
      assert.ok(Math.hypot(foot[0]-hip[0],foot[1]-hip[1])<236,'Leg target is unreachable');
      assert.ok(Math.abs(Math.hypot(knee[0]-hip[0],knee[1]-hip[1])-118)<1e-7);
      assert.ok(Math.abs(Math.hypot(knee[0]-foot[0],knee[1]-foot[1])-118)<1e-7);
      assert.ok(knee[1]<=740+1e-7,'Knee passes through the floor');
      const angle=pose.shoeAngles[index]*Math.PI/180;
      for(const [x,y] of [[-17,14],[44,14]])assert.ok(foot[1]+x*Math.sin(angle)+y*Math.cos(angle)<=754+1e-7,'Shoe penetrates the floor');
      if(i){const prev=postureTransition(t-1/240,kind).locomotion.pose!;if(Math.abs(prev.feet[index][1]-740)<1e-8 && Math.abs(offset[1]-740)<1e-8)assert.ok(Math.abs(prev.feet[index][0]-offset[0])<1e-6,'Planted foot slides');}
      if(kind==='sit')for(const [a,b] of [[hip,knee],[knee,foot]])if((a[1]-BENCH_SEAT)*(b[1]-BENCH_SEAT)<0){const x=a[0]+(b[0]-a[0])*(BENCH_SEAT-a[1])/(b[1]-a[1]);assert.ok(x>283,'Leg bone crosses the seat plank');}
    }
    if(i){const previous=postureTransition(t-1/240,kind);assert.ok(Math.abs(pose.pelvis-previous.locomotion.pose!.pelvis)<1.5);assert.ok(Math.abs(p.lean-previous.lean)<1);}
  }
  assert.deepEqual(postureTransition(0,kind).locomotion,postureTransition(6,kind).locomotion,'Does not return to starting stance');
  assert.equal(postureTransition(3,kind).locomotion.pose!.pelvis,622);
}
console.log('Sit/stand and kneel/rise: planted support, exact leg lengths, floor/shoe/seat clearance, continuity, seek and rest endpoints pass.');
