import assert from 'node:assert/strict';
import {activeLayer} from './frame';
import {paintStats} from './panels';
import {themeOf} from '../library';
import {placeImage} from '../paint/media';
const late=[{layer:'card' as const,text:'Only after the cue',at:2}];
assert.equal(activeLayer(late,1.99,6),null,'Layer appears before its authored cue');
assert.equal(activeLayer(late,2,6)?.lt,0);assert.equal(activeLayer(late,2.5,6)?.lt,.5);
assert.equal(activeLayer([],2,6),null);
const text:string[]=[];
const target={font:'28px test',measureText(value:string){const size=parseFloat(this.font)||28;return {width:value.length*size*.6};},fillText(value:string){text.push(value);},getTransform(){return {a:1,b:0,c:0,d:1,e:0,f:0};}};
const ctx=new Proxy(target,{get(o,p){return p in o?o[p as keyof typeof o]:()=>{};},set(o,p,v){(o as Record<PropertyKey,unknown>)[p]=v;return true;}}) as unknown as CanvasRenderingContext2D;
paintStats(ctx,{layer:'stats',title:'Synthetic amounts',items:[{value:'$123.45 trillion',label:'Illustrative example one'},{value:'82.6 percent',label:'Illustrative example two'},{value:'1.25 million',label:'Illustrative example three'},{value:'2016',label:'Illustrative year'}]},1476,830,2,themeOf('whiteboard'));
const drawn=text.join(' ');for(const word of ['$123.45','trillion','82.6','percent','1.25','million','2016'])assert.ok(drawn.includes(word),`Dropped value/unit: ${word}`);
assert.ok(!drawn.includes('…'),'Numeric values must not be ellipsized');
for(const dimensions of [[600,1000],[4000,1000]] as [number,number][]) {
  const rect=placeImage(dimensions,{w:1920,h:1080},[.5,.5,1],'contain');
  assert.ok(rect.x>=0 && rect.y>=0 && rect.x+rect.w<=1920+1e-8 && rect.y+rect.h<=1080+1e-8,'Whole-source framing crops an image edge');
  assert.ok(Math.abs(rect.w/rect.h-dimensions[0]/dimensions[1])<1e-12,'Contain framing stretches the source');
}
console.log('Delayed-layer invisibility/local clocks and complete statistics values/units pass.');
