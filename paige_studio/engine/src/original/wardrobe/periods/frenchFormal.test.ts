import assert from 'node:assert/strict';
import {breechesCuff} from './FrenchFormal';
import {journeyAt} from '../../actions/locomotion/journey';
import {kneeAt,type Point} from '../../rig/motion';
import {adviseBeat} from '../../../../../library/original/sceneChoice';
import {resolveRecipe} from '../../../../../library/original/recipes';

for(let i=0;i<=6*240;i++){
  const {pose}=journeyAt(i/240),hip:Point=[pose.x,pose.pelvis];
  for(const foot of pose.feet){
    const knee=kneeAt(hip,foot),{cuff,band,normal}=breechesCuff(knee,foot);
    assert.ok(Math.abs(Math.hypot(cuff[0]-knee[0],cuff[1]-knee[1])-22)<1e-7,'Knee band slides');
    assert.ok(Math.abs(Math.hypot(cuff[0]-band[0],cuff[1]-band[1])-7)<1e-7,'Band thickness changes');
    assert.ok(Math.abs((foot[0]-knee[0])*normal[0]+(foot[1]-knee[1])*normal[1])<1e-7,'Stocking edge does not follow shin');
    assert.ok(Math.hypot(cuff[0]-foot[0],cuff[1]-foot[1])>90,'Breeches cuff reaches shoe');
  }
}
assert.throws(()=>resolveRecipe('civic-kneel',0,{outfits:['court-1780s','original']}),/salon greeting/);
assert.throws(()=>resolveRecipe('salon-greeting',0,{outfits:['court-1780s','laborer']}),/salon greeting/);
assert.throws(()=>resolveRecipe('salon-greeting',0,{framing:'edited'}),/wide framing/);
const beat={id:'costume',purpose:'show-human-action',evidence:'illustration',sourceVerified:false,
  available:['animated-action'],action:'greet',setting:'salon'} as const;
assert.ok(adviseBeat({...beat,available:[...beat.available]}).selected?.recipes.includes('salon-greeting'));
assert.equal(adviseBeat({...beat,available:[...beat.available],requiresPeriodAccuracy:true}).selected,null,'Costume references must not certify the whole scene');
console.log('Late-1780s clothing follows planted leg/shin motion, remains in supported recipe, and cannot certify an event or whole period scene.');
