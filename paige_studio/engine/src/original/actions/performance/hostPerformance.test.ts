import assert from 'node:assert/strict';
import {assertOriginalHost,hostPerformance} from './hostPerformance';
import {checkProject} from '../../../../../rules/check/check';
import type {EpisodeProps} from '../../../schema';

const host={pose:'explain',talk:true};
assert.doesNotThrow(()=>assertOriginalHost(host));
assert.throws(()=>assertOriginalHost({pose:'point'}),/supports stand/);
assert.throws(()=>assertOriginalHost({hold:{front:'paper'}}),/held props/);
assert.throws(()=>assertOriginalHost({keys:[{at:1,pose:'explain'}]}),/legacy pose keys/);
assert.throws(()=>assertOriginalHost({look:'president'}),/Paige identity/);
assert.equal(hostPerformance(1,3,{talk:false},undefined,()=>1).mouthOpen,0);
assert.equal(hostPerformance(1,3,{talk:[[1.1,2]]},undefined,()=>1).mouthOpen,0);
assert.equal(hostPerformance(1.3,3,{talk:[[1.1,2]]},undefined,()=>1).mouthOpen,1);
assert.equal(hostPerformance(3,3,host,undefined,()=>1).mouthOpen,0);
const words=[{word:'example',start:1,end:1.4}];
assert.equal(hostPerformance(.95,3,host,words).mouthOpen,0);
assert.ok(hostPerformance(1.2,3,host,words).mouthOpen>.5);
assert.equal(hostPerformance(1.42,3,host,words).mouthOpen,0);
for(const t of [0,.5,1.2,2.4,3.4,4.2,8]){
  assert.deepEqual(hostPerformance(t,9,host,words),hostPerformance(t,9,host,words));
  assert.ok(Math.abs(hostPerformance(t-1e-5,9,host).gesture-hostPerformance(t+1e-5,9,host).gesture)<.001,'Gesture jumps between beats');
}
const episode:EpisodeProps={title:'Original host fixture',hostArt:'original',theme:'whiteboard',scenes:[
  {id:'s1',layout:'host',template:'host-original-flow',start:0,end:6,host,screen:[{layer:'card',text:'Fixture'}]}]};
const check=(e:EpisodeProps)=>checkProject('fixture',{episode:e,dir:process.cwd()}).filter(i=>i.rule==='C08');
assert.deepEqual(check(episode),[]);
const unsupported:EpisodeProps={...episode,scenes:[{...episode.scenes[0],layout:'host',screen:[],host:{pose:'point'}}]};
assert.equal(check(unsupported).length,1);
assert.deepEqual(check({...unsupported,hostArt:'classic'}),[],'Classic compatibility changed');
console.log('Original host talk windows, word/level fallback, deterministic gestures and actual checker opt-in guards pass.');
