import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {chooseShot,menuNames,scaffold} from '../src/history/scaffold';

const menu=menuNames(readFileSync('ENGINE_MENU.md','utf8'));
test('figures preserve the spoken unit and dates are not quantities',()=>{
  for(const [text,type] of [['It cost $12 billion.','cash_pile'],['It fell to 12 percent.','gauge'],['It affected 2 million people.','block_scale']]){
    assert.equal((chooseShot(text,menu).chart as {type:string}).type,type);
  }
  assert.equal(chooseShot('In 2008.',menu).chart,undefined);
});
test('document, quote, picture, role and mover rules use the available menu',()=>{
  assert.equal(chooseShot('A memo arrived.',menu).kind,'document');
  assert.equal(chooseShot('He said “yes”.',menu).kind,'text');
  assert.equal(chooseShot('He said “yes”.',menu,{},'He said something.').card,undefined);
  assert.deepEqual(chooseShot('The banker spoke.',menu).set,{kind:'tv_studio'});
  assert.equal(chooseShot('The truck crossed the bridge.',menu).props?.[0].move?.x,1100);
  assert.equal(chooseShot('The castle opened.',new Set()).set,undefined);
  const refs={pictures:[{subject:'Jane Doe',file:'portrait.jpg',source:'ledger'}]};
  assert.equal(chooseShot('Jane Doe spoke.',menu,refs).pictureRequest?.file,'portrait.jpg');
});
test('a map moves between two source pins only on an explicit journey',()=>{
  const refs={pins:[{label:'Ames',place:[-93,42] as [number,number]},{label:'Boone',place:[-94,42] as [number,number]}]};
  assert.ok(chooseShot('They walked from Boone to Ames.',menu,refs).flows);
  assert.equal(chooseShot('Ames and Boone.',menu,refs).flows,undefined);
});
test('unmatched passages produce deterministic row-bound requests',()=>{
  const words=[{word:'Tomorrow.',start:0,end:2}];
  const result=scaffold('Tomorrow.',words,menu);
  assert.deepEqual(result,scaffold('Tomorrow.',words,menu));
  assert.ok(result.sheet.shots[0].pictureRequest);
  assert.match(result.requests[0],/Shot 1: Tomorrow/);
});
