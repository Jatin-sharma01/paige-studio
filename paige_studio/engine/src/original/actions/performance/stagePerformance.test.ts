import assert from 'node:assert/strict';
import type {StageScene} from '../../../schema';
import {assertOriginalStage,stagePerformance,STAGE_POSES,KNEEL_HOLD} from './stagePerformance';
import {kneeAt} from '../../rig/motion';
import {armReach} from '../../rig/clothing';

const scene:StageScene={id:'stage',start:0,end:10,layout:'stage',characters:[{look:'unused',x:620,pose:'point'}],originalStage:{cast:[1],setting:'civic'}};
assert.doesNotThrow(()=>assertOriginalStage(scene));
const workshop:StageScene={...scene,originalStage:{cast:[1],setting:'workshop'},
  characters:[{look:'unused',x:620,pose:'stand',keys:[{at:2,pose:'point'}]}],
  objects:[{kind:'table',x:960}],camera:{keys:[{at:2,zoom:1.5,focus:[920,640]}]}};
assert.doesNotThrow(()=>assertOriginalStage(workshop));
assert.equal(stagePerformance(1,workshop.characters[0],0).gesture,0);
assert.ok(stagePerformance(2,workshop.characters[0],0).gesture>0);
assert.throws(()=>assertOriginalStage({...workshop,camera:{keys:[{at:2,zoom:1.5,follow:0}]}}));
for(const changed of [
  {...scene,originalStage:{cast:[],setting:'civic'}},
  {...scene,originalStage:{cast:[6],setting:'civic'}},
  {...scene,background:{image:'other.jpg'}},
  {...scene,characters:[{...scene.characters[0],pose:'unsupported'}]},
  {...scene,characters:[{...scene.characters[0],hold:{right:'phone'}}]},
  {...scene,characters:[{...scene.characters[0],keys:[{at:0,x:300}]}]},
] as StageScene[])assert.throws(()=>assertOriginalStage(changed));
for(const pose of STAGE_POSES)for(let i=0;i<=2400;i++) {
  const t=i/240,p=stagePerformance(t,{look:'unused',x:0,pose},2);
  assert.deepEqual(p,stagePerformance(t,{look:'unused',x:0,pose},2),'Seeking is deterministic');
  assert.ok(p.gesture>=0 && p.gesture<=1);
  for(const target of [p.frontHandTarget,p.backHandTarget])if(target){
    const r=armReach([-2,386],target);
    assert.ok(Math.hypot(r.wrist[0]-target[0],r.wrist[1]-target[1])<1e-6,'Raised hand is reachable without limb stretching');
  }
  if(i){const prev=stagePerformance(t-1/240,{look:'unused',x:0,pose},2);assert.ok(Math.abs(prev.gesture-p.gesture)<.005);}
}
const hip:[number,number]=[240,KNEEL_HOLD.pose!.pelvis];
for(const [i,offset] of KNEEL_HOLD.pose!.feet.entries()) {
  const foot:[number,number]=[240+offset[0],offset[1]],knee=kneeAt(hip,foot);
  assert.ok(Math.abs(Math.hypot(knee[0]-hip[0],knee[1]-hip[1])-118)<1e-8);
  assert.ok(Math.abs(Math.hypot(knee[0]-foot[0],knee[1]-foot[1])-118)<1e-8);
  if(i===1)assert.ok(Math.abs(knee[1]-740)<1e-8,'Rear knee reaches the floor above its trouser thickness');
}
console.log('Original stage guards, seeking, continuous accents, arm reach and supported fixed-length kneeling hold pass.');
