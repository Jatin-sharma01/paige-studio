import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {compileBeats,type BeatSheet} from '../src/history/beats';
import {validateAuthoring} from '../src/history/authoring';
import {blocks} from '../src/history/rhythm';

const json=(path:string)=>JSON.parse(readFileSync(path,'utf8'));
const sheet:BeatSheet=json('out/history_format/scaffold/obama_bailout/beats_draft.json');
const words=json('projects/obama_bailout/'+sheet.words);
const compiled=compileBeats(sheet,words);
test('draft compiles and passes the authoring validator',()=>{
  assert.deepEqual(compiled.errors,[]);
  assert.deepEqual(validateAuthoring(sheet,compiled,words).filter(i=>i.severity==='error'),[]);
});
test('text share, counters, review flags and scene settings',()=>{
  const text=compiled.shots.filter(s=>
    (s.template==='card' && ['fact','text','document'].includes(s.kind)) ||
    (s.template==='studio' && s.exhibits?.length && s.exhibits.every(e=>['word','document','count','board'].includes(e.kind))));
  assert.ok(text.length/compiled.shots.length<.15);
  for(const [i,s] of compiled.shots.entries()){
    assert.ok(sheet.shots[i].verify && sheet.shots[i].why);
    if(s.template==='studio')assert.ok(!s.exhibits?.some(e=>e.kind==='count'));
    if(s.template==='scene')assert.ok(s.set?.kind && (s.set.kind!=='exterior'||sheet.shots[i].verify));
  }
});
test('map, card, chart, directed pictures and unique files',()=>{
  const shots=compiled.shots;
  assert.ok(shots.some(s=>s.template==='map' && s.pins?.length));
  assert.ok(shots.some(s=>s.template==='card'));
  assert.ok(shots.some(s=>s.template==='explain' && s.kind==='chart'));
  assert.ok(sheet.shots.some(s=>s.pictureRequest));
  const files=shots.flatMap(s=>s.template==='studio' ? (s.exhibits??[]).flatMap(e=>e.kind==='picture'&&e.file?[e.file]:[]) : []);
  assert.ok(files.length>0);
  assert.equal(new Set(files).size,files.length);
});
test('studio blocks, plain cuts and visible changes through every shot end',()=>{
  const studio=blocks(compiled.shots).studio.sort((a,b)=>a-b);
  const median=studio[Math.floor(studio.length/2)];
  assert.ok(median>=5 && median<=9,String(median));
  for(const [i,s] of compiled.shots.entries()){
    assert.equal(s.out??'cut','cut');
    const changes=[0,...(s.tags??[]).map(t=>t.at),...(s.template==='studio'?(s.poses??[]).map(p=>p.at):[]),s.dur].sort((a,b)=>a-b);
    assert.ok(changes.every((t,j)=>!j || t-changes[j-1]<=3.00001),'shot '+(i+1));
  }
});
