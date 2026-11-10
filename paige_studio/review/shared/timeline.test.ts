import assert from 'node:assert/strict';
import type {Scene} from '../../engine/src/schema';
import {anchoredScroll,groupChapters,rulerTicks,timeLabel,timelineFrame} from './timeline';
import {chapterChecks} from './metadata';
assert.equal(timeLabel(2875.48),'47:55');assert.equal(timeLabel(3661),'1:01:01');
assert.equal(timelineFrame(-2,30,30),0);assert.equal(timelineFrame(30,30,30),899);
assert.equal(timelineFrame(30.01,30.01,30),899);
for(const zoom of [1,2,16,64])for(const anchor of [0,200,600]) {
  const oldWidth=2400,newWidth=1200*zoom,scroll=300;
  const result=anchoredScroll(oldWidth,newWidth,scroll,anchor,600);
  assert.ok(result>=0 && result<=newWidth-600);
  const expected=(scroll+anchor)/oldWidth*newWidth-anchor;
  if(expected>=0 && expected<=newWidth-600)assert.ok(Math.abs((result+anchor)/newWidth-(scroll+anchor)/oldWidth)<1e-12,'Zoom must preserve time under cursor');
}
assert.equal(anchoredScroll(64000,1000,30000,500,1000),0,'Fit clears scroll');
for(const duration of [6,2875.48,7200])for(const width of [500,1000,64000]) {
  const ticks=rulerTicks(duration,width);assert.equal(ticks[0],0);
  assert.ok(ticks.every((t,i)=>t<=duration && (i===0 || t>ticks[i-1])));
  assert.ok(ticks.length<=2000);
}
const scenes:Scene[]=[{id:'a',start:0,end:2,layout:'kinetic',text:'Opening'},
  {id:'b',start:2,end:4,layout:'full',layers:[{layer:'chapter',n:1,title:'First'}]},
  {id:'c',start:4,end:8,layout:'kinetic',text:'Content'},
  {id:'d',start:8,end:10,layout:'full',template:'full-chapter-card',layers:[{layer:'card',text:'Second'}]}];
assert.deepEqual(groupChapters(scenes).map(g=>[g.title,g.scenes.map(s=>s.id)]),[['Opening',['a']],['First',['b','c']],['Second',['d']]]);
assert.deepEqual(groupChapters([]),[]);
assert.deepEqual(chapterChecks([{seconds:0},{seconds:10},{seconds:20}],30),[]);
assert.ok(chapterChecks([{seconds:1},{seconds:10}],20).length>=2);
assert.ok(chapterChecks([{seconds:0},{seconds:10},{seconds:20}],25).some(s=>s.includes('last')),'Final chapter also needs a sufficient hold');
console.log('Timeline cursor anchoring, frame bounds, long-form ruler and chapter grouping pass.');
