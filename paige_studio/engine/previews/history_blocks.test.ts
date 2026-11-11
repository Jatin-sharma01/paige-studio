import assert from 'node:assert/strict';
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
console.log('History cuts and repeated within-block cue validation passed.');
