import test from 'node:test';
import assert from 'node:assert/strict';
import {compileBeats, type BeatSheet} from '../src/history/beats';
import {validateAuthoring} from '../src/history/authoring';
import {COUNTRIES} from '../src/history/geo';

const terrain = {file:'us.png', bounds:[-130,20,-60,55] as [number,number,number,number]};
function check(row: Record<string,unknown>) {
  const sheet: BeatSheet = {words:'words.json',terrains:{us:terrain},shots:[{from:'',...row}]};
  const issues = validateAuthoring(sheet);
  assert.deepEqual(issues.filter(i=>i.severity==='error'),[]);
  const out = compileBeats(sheet,[{word:'test',start:0,end:4}]);
  return {issues,out};
}

test('studio holds in object form',()=>{
  const {out,issues}=check({template:'studio',holds:{prop:'unknown_prop'}});
  assert.ok(issues.some(i=>i.shot===1 && i.field==='holds.prop'));
  assert.equal(out.shots[0].template,'studio');
});

test('map split with named terrain',()=>{
  const map={template:'map',view:'world',terrain:'us'};
  const view={from:{center:[0,0],width:80}};
  const {out}=check({...map,split:{terrain:'us',view}});
  const shot=out.shots[0];
  assert.ok(shot.template==='map');
  assert.deepEqual(shot.split?.terrain,terrain);
  const unknown=check({...map,split:{terrain:'missing',view}}).out;
  assert.ok(unknown.warnings.some(w=>w.includes('shot 1: split.terrain "missing"')));
});

test('mascot with unknown country code',()=>{
  const {out}=check({template:'studio',exhibits:[{kind:'mascots',items:[{iso:'ZZZ',colour:'red'}]}]});
  assert.ok(out.warnings.some(w=>w.includes('shot 1: exhibits[0].items[0].iso "ZZZ"') && w.endsWith(COUNTRIES.map(c=>c.iso).join(', '))));
});

test('document with no lines',()=>{
  const {issues}=check({template:'studio',exhibits:[{kind:'document',heading:'Record'}]});
  assert.ok(issues.some(i=>i.shot===1 && i.field==='exhibits[0].lines' && i.severity==='warning'));
});
