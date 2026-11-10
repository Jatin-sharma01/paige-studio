import assert from 'node:assert/strict';
import {CART_PUSHER, CART_RADIUS, CART_AXLES, cartAt} from './cartMotion';
import {bodyAt} from '../../rig/posture';
import {contactWrist} from '../../rig/contact';
import {armReach} from '../../rig/clothing';
import {footAt} from '../../rig/motion';

for(let t=0;t<6;t+=1/240) {
  const a=cartAt(t),b=cartAt(t+1/240),body=bodyAt({t,walking:true,reaction:a.reaction});
  assert.ok(Math.abs(a.wheelY+CART_RADIUS-CART_PUSHER.y)<1e-7,'Wheel off ground');
  assert.ok(Math.abs((b.wheelAngle-a.wheelAngle)*Math.PI/180*CART_RADIUS-(b.distance-a.distance))<1e-7,'Wheel slipping');
  assert.ok(Math.abs(body.x-240-a.distance)<1e-7,'Cart and body travel diverge');
  for(const point of [a.frontWrist,a.backWrist]) {
    const target=contactWrist(point,CART_PUSHER.x,CART_PUSHER.y,CART_PUSHER.scale,1,body.bob,body.rotation,body.x-240);
    const solved=armReach([-2,386],target);
    assert.ok(Math.hypot(target[0]-solved.wrist[0],target[1]-solved.wrist[1])<1e-7,`Push wrist clamped at ${t}`);
    const theta=body.rotation*Math.PI/180;
    const x=Math.cos(theta)*solved.wrist[0]-Math.sin(theta)*(solved.wrist[1]-535);
    const y=Math.sin(theta)*solved.wrist[0]+Math.cos(theta)*(solved.wrist[1]-535)+535;
    assert.ok(Math.hypot(CART_PUSHER.x+a.distance+x-point[0],CART_PUSHER.y+y+body.bob-754-point[1])<1e-7,'Hand leaves handle');
  }
  for(const phase of [0,0.5]) {
    const toe=CART_PUSHER.x+footAt(t,phase)[0]+44;
    assert.ok(a.x+CART_AXLES[0]-CART_RADIUS-toe>20,'Foot intersects rear wheel');
  }
}
const a=cartAt(2);cartAt(5);assert.deepEqual(cartAt(2),a);
console.log('Cart hand contact, reach, shared travel, wheel rolling/ground and foot clearance checks passed.');
