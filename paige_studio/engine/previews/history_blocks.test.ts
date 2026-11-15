import assert from 'node:assert/strict';
import {historyScene, type ProductionBlock} from '../../library/historyProduction';
import {objectPosition} from '../src/paint/objects';
import {reviewFirstCut,type FirstCutBlock} from '../../library/historyFirstCut';
import {compileHistoryBlocks} from './history_blocks';

const narration = {
  audio: 'audio/example.wav',
  seconds: 4,
  words: [
    {word: 'Follow', start: 0, end: .18},
    {word: 'the', start: .18, end: .26},
    {word: 'river.', start: .26, end: .51},
    {word: 'Later,', start: 2, end: 2.2},
    {word: 'follow', start: 2.3, end: 2.5},
    {word: 'the', start: 2.5, end: 2.6},
    {word: 'river.', start: 2.6, end: 3},
  ],
};

assert.deepEqual(compileHistoryBlocks([
  {id: 'first', cues: {push: 'follow the river'}},
  {id: 'second', start: 'later follow', cues: {push: 'follow the river'}},
], narration), [
  {id: 'first', from: 0, duration: 60, cues: {push: 0}},
  {id: 'second', from: 60, duration: 60, cues: {push: .3}},
]);
assert.throws(() => compileHistoryBlocks([{id: 'whole', cues: {push: 'follow the river'}}], narration), /found 2/);
assert.throws(() => compileHistoryBlocks([
  {id: 'first', cues: {crossesCut: 'river later'}},
  {id: 'second', start: 'later follow', cues: {}},
], narration), /inside "first", found 0/);
assert.throws(() => compileHistoryBlocks([
  {id: 'first', cues: {}},
  {id: 'second', start: 'follow the river', cues: {}},
], narration), /found 2/);
const numeric = {...narration, words:[{word:'8',start:1,end:1.3},{word:'centimeters',start:1.3,end:1.8}]};
assert.equal(compileHistoryBlocks([{id:'quantity',cues:{reveal:'eight centimeters'}}],numeric)[0].cues.reveal,1);

const action: ProductionBlock = {
  id: 'action', note: 'Move a prop through the set.', sources: [],
  cues: {move: 'follow', detail: 'river'},
  visual: {
    kind: 'action', stage: {characters: []},
    props: [{kind: 'chest', x: 400, moves: [{cue: 'move', dur: 1, x: 800, y: 700}]}],
    shots: [{zoom: 1, dur: 0}, {cue: 'detail', zoom: 2, focus: [800, 700]}],
  },
};
const timedAction = {from: 30, duration: 120, cues: {move: 1, detail: 2.5}};
const stage = historyScene(action, timedAction);
assert.equal(stage.layout, 'stage');
assert.deepEqual(stage.camera?.keys?.map(({at, zoom}) => [at, zoom]), [[0, 1], [2.5, 2]]);
const movingProp = stage.objects![0];
assert.deepEqual(objectPosition(movingProp, 900, .9), [400, 900]);
assert.deepEqual(objectPosition(movingProp, 900, 1.5), [600, 800]);
assert.deepEqual(objectPosition(movingProp, 900, 2.5), [800, 700]);
assert.throws(() => historyScene(action, {...timedAction, cues: {move: 1}}), /action cue "detail" is missing/);
assert.throws(() => historyScene(action, {...timedAction, cues: {move: 3.5, detail: 2.5}}), /inside the shot/);
const locator:ProductionBlock = {...action,visual:{kind:'locator',map:{layer:'map',
  routes:[{from:[0,0],to:[4,1],dur:1}],
  regions:[{rings:[[[0,0],[1,0],[0,1],[0,0]]],dur:.5}],
},overlayCues:{routes:['move'],regions:['detail']}}};
const mapScene=historyScene(locator,timedAction);
assert.equal(mapScene.layout,'full');
const layer=mapScene.layers[0];
assert.equal(layer.layer,'map');
assert.equal(layer.routes?.[0].at,1);
assert.equal(layer.regions?.[0].at,2.5);
assert.throws(()=>historyScene(locator,{...timedAction,cues:{move:3.5,detail:2.5}}),/map route cue/);
const evidence:FirstCutBlock={
  id:'evidence',note:'Show the contemporary record.',sources:['https://example.test/record'],cues:{},
  intent:{purpose:'prove-document',evidence:'document',sourceVerified:true},
  assetCandidates:[{file:'assets/documents/record.jpg',family:'document'}],
};
assert.equal(reviewFirstCut([evidence],[timedAction],30,()=>({ready:true}))[0].selected,'document');
assert.equal(reviewFirstCut([evidence],[timedAction],30,()=>({ready:true,generated:true}))[0].selected,undefined);
const sounds=historyScene({...action,effects:[{file:'assets/sfx/camera.wav',cue:'move',volume:.13}]},timedAction);
assert.deepEqual(sounds.sfx,[{file:'assets/sfx/camera.wav',at:1,volume:.13}]);
assert.throws(()=>historyScene({...action,effects:[{file:'assets/sfx/camera.wav',cue:'missing',volume:.13}]},timedAction),/valid cue/);
console.log('History cuts, within-block cues and native stage motion passed.');
