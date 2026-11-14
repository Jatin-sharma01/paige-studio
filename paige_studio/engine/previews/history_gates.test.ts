import assert from 'node:assert/strict';
import {qualityGates} from '../src/history/gates';
import {ROOMS} from '../src/history/roomRecipes';
import {EXTERIORS} from '../src/history/exteriorRecipes';
import {CAST_PACK} from '../src/history/castPack';
import {PROPS} from '../src/history/props';
import type {Compiled} from '../src/history/beats';
const sets=[...Object.keys(ROOMS),...Object.keys(EXTERIORS)].slice(0,32),looks=Object.keys(CAST_PACK).slice(0,40),props=Object.keys(PROPS).slice(0,25);
const scene=Array.from({length:192},(_,i)=>({template:'scene',set:{kind:sets[i%32]},actors:[{look:looks[i%40],x:960}],props:[{prop:props[i%25],x:1300,y:850}]}));
const other=[...scene,...Array.from({length:86},()=>({template:'map'})),...Array.from({length:34},()=>({template:'card',kind:'photo'})),...Array.from({length:24},()=>({template:'card',kind:'fact',text:'Fixture'}))];
// Deterministic shuffle, then distribute studio visits evenly.
let seed=42;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32);for(let i=other.length-1;i;i--){const j=Math.floor(rnd()*(i+1));[other[i],other[j]]=[other[j],other[i]];}
let next=0,studios=0;const shots:any[]=Array.from({length:480},(_,i)=>{const want=Math.floor((i+1)*.3)>studios;if(want)studios++;return {dur:5,...(want?{template:'studio',exhibits:[{kind:'prop',prop:props[i%25]}]}:other[next++]),...(i<29?{out:'whip'}:{}),...(i%5===0?{push:1.05}:{})};});
const clean:Compiled={shots,starts:shots.map((_,i)=>i*5),cues:shots.map((_,i)=>({t:i*5+2.5,kind:'pop',shot:i+1})),summary:{seconds:2400},errors:[],warnings:[]};
const result=qualityGates(clean);assert.ok(result.every(g=>g.status==='PASS'),JSON.stringify(result.filter(g=>g.status!=='PASS')));
const cases:[string,(x:any)=>void][]=[
 ['Rhythm shots/minute',x=>x.shots.forEach((s:any)=>s.dur=2)],['Rhythm median seconds',x=>x.shots.forEach((s:any)=>s.dur=8)],
 ['Rhythm shots over 12s',x=>x.shots.slice(0,16).forEach((s:any)=>s.dur=13)],['Rhythm hard cut percent',x=>x.shots.forEach((s:any)=>s.out='cut')],
 ['Rhythm whips',x=>x.shots.forEach((s:any)=>s.out='cut')],['Rhythm push percent',x=>x.shots.forEach((s:any)=>delete s.push)],
 ['Rhythm short pushes',x=>{x.shots[0].dur=1;x.shots[0].push=1.1;}],['Rhythm maximum change gap',x=>x.cues=[]],
 ['Rhythm studio block median',x=>x.shots.forEach((s:any)=>s.template='studio')],['Rhythm nonstudio maximum',x=>x.shots.forEach((s:any)=>s.template='scene')],
 ...['studio','maps','scenes','pictures','cards'].map(g=>['Mix '+g,(x:any)=>x.shots.forEach((s:any)=>{s.template='studio';delete s.kind;})] as [string,(x:any)=>void]),
 ['Mix text-only percent',x=>x.shots.forEach((s:any)=>{s.template='card';s.kind='fact';})],['Mix text-only run',x=>x.shots.slice(0,3).forEach((s:any)=>{s.template='card';s.kind='fact';})],
 ['Variety maximum cast share',x=>x.shots.filter((s:any)=>s.template==='scene').forEach((s:any)=>s.actors=[{look:'worker'}])],
 ['Variety unchanged set uses',x=>x.shots.filter((s:any)=>s.template==='scene').forEach((s:any)=>s.set={kind:'castle'})],
 ['Variety distinct props',x=>x.shots.forEach((s:any)=>{delete s.props;delete s.exhibits;})],['Variety distinct sets',x=>x.shots.filter((s:any)=>s.template==='scene').forEach((s:any)=>s.set={kind:'castle'})],
 ['Variety distinct cast',x=>x.shots.forEach((s:any)=>delete s.actors)],['Layout',x=>x.shots[0].pills=[{text:'Outside',x:-500,y:-500,at:0}]],['Compiler',x=>x.errors=['test']],
];
for(const [name,mutate]of cases){const copy=structuredClone(clean);mutate(copy);assert.equal(qualityGates(copy).find(g=>g.name===name)?.status,'FAIL',name);}
console.log(`Synthetic 480-shot good fixture: all ${result.length} structural gates PASS; ${cases.length} planted failures caught. Pixel/audio checks tested separately.`);
