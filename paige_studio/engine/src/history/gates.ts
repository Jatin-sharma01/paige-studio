import {layoutWarnings} from './layout';
import type {Compiled} from './beats';
export type Gate={name:string;status:'PASS'|'FAIL'|'WARN'|'NOT RUN';measured:string;target:string};
const median=(v:number[])=>{const a=[...v].sort((a,b)=>a-b);return a[Math.floor(a.length/2)]??0;};
export function qualityGates(out:Compiled,ack:Record<string,string>={}):Gate[]{
 const shots=out.shots as any[],n=shots.length,total=shots.reduce((s,r)=>s+r.dur,0),rows:Gate[]=[];
 const check=(name:string,value:number,min:number,max:number,target=`${min}–${max}`)=>rows.push({name,status:value>=min-1e-8&&value<=max+1e-8?'PASS':'FAIL',measured:value.toFixed(2),target});
 check('Rhythm shots/minute',n*60/(total||1),10,12);check('Rhythm median seconds',median(shots.map(s=>s.dur)),4.5,5.5);
 check('Rhythm shots over 12s',shots.filter(s=>s.dur>12).length,0,14);
 const cut=shots.slice(0,-1).filter(s=>!s.out||s.out==='cut').length;
 check('Rhythm hard cut percent',100*cut/Math.max(1,n-1),93,95);
 if(total>=2400)check('Rhythm whips',shots.filter(s=>s.out==='whip').length,15,30);
 const eligible=shots.filter(s=>s.dur>=2.5);check('Rhythm push percent',100*eligible.filter(s=>(s.push??1)>1).length/Math.max(1,eligible.length),15,25);
 check('Rhythm short pushes',shots.filter(s=>s.dur<2.5&&(s.push??1)>1).length,0,0);
 const changes=[0,total,...out.starts,...out.cues.filter(c=>!['act','type'].includes(c.kind)).map(c=>c.t)].sort((a,b)=>a-b);
 check('Rhythm maximum change gap',Math.max(0,...changes.slice(1).map((v,i)=>v-changes[i])),0,3);
 const blocks:{studio:boolean;dur:number}[]=[];for(const s of shots){const studio=s.template==='studio';if(blocks.at(-1)?.studio===studio)blocks.at(-1)!.dur+=s.dur;else blocks.push({studio,dur:s.dur});}
 check('Rhythm studio block median',median(blocks.filter(b=>b.studio).map(b=>b.dur)),5,9);
 check('Rhythm nonstudio maximum',Math.max(0,...blocks.filter(b=>!b.studio).map(b=>b.dur)),0,60);
 const group=(s:any)=>s.template==='card'&&['photo','dated','book'].includes(s.kind)?'pictures':s.template==='chapter'||s.template==='card'?'cards':s.template==='scene'||s.template==='explain'?'scenes':s.template==='map'?'maps':'studio';
 for(const [g,min,max]of [['studio',27,33],['maps',15,20],['scenes',35,40],['pictures',5,8],['cards',3,5]] as const)check('Mix '+g,100*shots.filter(s=>group(s)===g).reduce((a,s)=>a+s.dur,0)/(total||1),min,max);
 const text=(s:any)=>s.template==='card'&&s.kind==='fact'||s.template==='studio'&&s.exhibits?.length&&s.exhibits.every((e:any)=>['word','count','document','board'].includes(e.kind));
 check('Mix text-only percent',100*shots.filter(text).length/Math.max(1,n),0,15);
 let run=0,longest=0;for(const s of shots){run=text(s)?run+1:0;longest=Math.max(longest,run);}check('Mix text-only run',longest,0,2);
 const scenes=shots.filter(s=>s.template==='scene'),looks=new Map<string,number>(),sets=new Set<string>(),props=new Set<string>(),repeats=new Map<string,number>();
 for(const s of scenes){if(s.set?.kind)sets.add(s.set.kind);const key=JSON.stringify(s.set??{});repeats.set(key,(repeats.get(key)??0)+1);for(const look of new Set<string>((s.actors??[]).map((a:any)=>a.look)))if(look!=='paige')looks.set(look,(looks.get(look)??0)+1);}
 const visit=(v:any)=>{if(!v||typeof v!=='object')return;for(const [k,x]of Object.entries(v)){if(k==='prop'&&typeof x==='string')props.add(x);else visit(x);}};visit(shots);
 check('Variety maximum cast share',100*Math.max(0,...looks.values())/Math.max(1,scenes.length),0,25);
 check('Variety unchanged set uses',Math.max(0,...repeats.values()),0,6);
 if(total>=2400){check('Variety distinct props',props.size,25,Infinity);check('Variety distinct sets',sets.size,12,Infinity);check('Variety distinct cast',looks.size,40,Infinity);}
 const layout=layoutWarnings(out.shots).filter(w=>{const shot=/shot (\d+)/.exec(w)?.[1];return !(shot&&typeof ack[shot]==='string'&&ack[shot].trim());});
 rows.push({name:'Layout',status:layout.length?'FAIL':'PASS',measured:`${layout.length} unacknowledged warnings`,target:'0'});
 rows.push({name:'Compiler',status:out.errors.length?'FAIL':'PASS',measured:`${out.errors.length} errors`,target:'0'});
 return rows;
}
export const gateTable=(rows:Gate[])=>['Gate | Status | Measured | Target','---|---|---|---',...rows.map(r=>`${r.name} | ${r.status} | ${r.measured} | ${r.target}`)].join('\n');
