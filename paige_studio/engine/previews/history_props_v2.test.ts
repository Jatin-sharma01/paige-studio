import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {Prop, PROPS, PROP_SYMBOLS, PROP_CONTACT, type PropOptions} from '../src/history/props';

const svg = (name: string, options: PropOptions = {}) => renderToStaticMarkup(createElement('svg',null,createElement(Prop,{name,...options})));
test('all 195 registered props draw without missing-case placeholders',()=>{
  assert.equal(Object.keys(PROPS).length,195);
  for (const name of Object.keys(PROPS)) for (const options of [{},{tone:'primary'},{tone:'warn'},{tone:'neutral'},{open:true},{state:'ajar'},{stack:3,label:'unknown'}] as PropOptions[]) {
    const rendered=svg(name,options);
    assert.match(rendered,/<(?:path|rect|circle|ellipse|text|line)\b/,name);
    assert.doesNotMatch(rendered,/NaN|undefined/,name);
  }
});
test('tone, stacking, label and opening produce real render changes',()=>{
  for (const name of ['safe','gift_box','briefcase','moving_box','vault_door','padlock','door','fridge']) assert.notEqual(svg(name),svg(name,{open:true}),name);
  for (const name of Object.keys(PROPS)) {
    assert.notEqual(svg(name),svg(name,{tone:'warn'}),name);
    assert.notEqual(svg(name),svg(name,{tone:'neutral'}),name);
  }
  assert.notEqual(svg('banknote_stack'),svg('banknote_stack',{stack:3}));
  assert.match(svg('ledger',{label:'unknown'}),/>unknown<\/text>/);
  assert.equal(svg('safe',{state:'closed',open:true}),svg('safe',{state:'closed'}));
});
test('crowd symbols are an explicit safe subset and missing names fail loudly',()=>{
  assert.equal(PROP_SYMBOLS.length,9);
  for(const name of PROP_SYMBOLS) assert.ok(PROPS[name]);
  assert.throws(()=>svg('not_a_prop'),/Unknown prop/);
});
test('new stacks have one grounded shadow; held props never have display shadows',()=>{
  assert.equal(Object.keys(PROP_CONTACT).length,162);
  for (const name of Object.keys(PROP_CONTACT)) {
    const markup = svg(name,{stack:3});
    assert.equal((markup.match(/fill="rgba\(40,32,28,0.18\)"/g)??[]).length,1,name);
    assert.ok(Number.isFinite(PROP_CONTACT[name].y),name);
  }
  for (const name of Object.keys(PROPS)) {
    assert.doesNotMatch(svg(name,{held:true,open:true,stack:3}),/fill="rgba\(40,32,28,/,name);
  }
});
