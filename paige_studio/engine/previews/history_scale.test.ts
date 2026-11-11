import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {historyChapters, historyScene, type ProductionBlock} from '../../library/historyProduction';
import {groupChapters} from '../../review/shared/timeline';
import {musicChapterStarts} from '../src/chapters';
import type {Word} from '../src/schema';
import {compileHistoryBlocks} from './history_blocks';

// Synthetic timing fixture only. Tests a feature-length plan without rendering
// or suggesting that repeated placeholder blocks are a publishable episode.
const blockCount = 360;
const blockSeconds = 7;
const seconds = blockCount * blockSeconds;
const blocks: ProductionBlock[] = [];
const words: Word[] = [];
for (let i = 0; i < blockCount; i++) {
  const start = i * blockSeconds;
  const tokens = ['section', String(i), 'introduce', 'the', 'first', 'figure', 'then', 'the', 'second', 'figure'];
  tokens.forEach((word,j) => words.push({word,start:start+j*.54,end:start+j*.54+.25}));
  blocks.push({
    id:`block-${i}`, start:i ? `section ${i}` : undefined,
    cues:{first:'first figure',second:'second figure'},
    note:'Synthetic sizing fixture',
    sources:['https://example.test/fixture'],
    visual:{kind:'comparison',title:'Fixture',items:[{value:'1',label:'A'},{value:'2',label:'B'}]},
  });
}
const started = performance.now();
const timed = compileHistoryBlocks(blocks,{audio:'audio/fixture.wav',seconds,words});
const chapters=Array.from({length:7},(_,index)=>({startBlock:blocks[index*51].id,title:`Section ${index+1}`}));
const markers=historyChapters({script:[],blocks,chapters});
const scenes = blocks.map((block,i)=>({...historyScene(block,timed[i]),chapterTitle:markers.get(block.id)}));
assert.equal(scenes.length,blockCount);
assert.equal(scenes.at(-1)?.end,seconds);
assert.ok(scenes.every((scene,i)=>i===0 ? scene.start===0 : scene.start===scenes[i-1].end));
assert.ok(timed.every(({cues})=>cues.first===65/30 && cues.second===130/30));
assert.deepEqual(groupChapters(scenes).map(group=>group.title),chapters.map(chapter=>chapter.title));
assert.deepEqual(musicChapterStarts(scenes),chapters.map((_,index)=>index*51*blockSeconds));
assert.throws(()=>historyChapters({script:[],blocks,chapters:[chapters[1],chapters[0]]}),/story order/);
assert.throws(()=>historyChapters({script:[],blocks,chapters:[{startBlock:'unknown',title:'Missing'}]}),/existing start block/);
console.log(`${blockCount} blocks / ${seconds/60} minutes compiled with contiguous cuts in ${(performance.now()-started).toFixed(0)} ms.`);
