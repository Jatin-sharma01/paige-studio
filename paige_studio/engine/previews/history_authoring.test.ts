import assert from 'node:assert/strict';
import {validateAuthoring,schemaIssues,distance} from '../src/history/authoring';
import schema from '../schema/beatsheet.schema.json';
import {compileBeats,type BeatSheet} from '../src/history/beats';
const clean=()=>({words:'words.json',shots:[{from:'',template:'scene',set:{kind:'castle'},actors:[{look:'worker',at:'mark:left'}]}]}) as BeatSheet;
for(const sheet of [clean(),{words:'x',shots:[{from:'',template:'studio',exhibits:[{kind:'word',text:'test'}]}]},{words:'x',shots:[{from:'',template:'card',kind:'fact',text:'1900'}]}]) {
 const issues=validateAuthoring(sheet as BeatSheet);assert.equal(issues.filter(i=>i.severity==='error').length,0,JSON.stringify(issues));
}
const cases:[string,(s:any)=>void][]=[
 ['unknown key',s=>s.shots[0].actros=[]],['missing set',s=>delete s.shots[0].set],['missing from',s=>delete s.shots[0].from],
 ['missing words',s=>delete s.words],['wrong actors',s=>s.shots[0].actors=3],['missing look',s=>delete s.shots[0].actors[0].look],
 ['unknown look',s=>s.shots[0].actors[0].look='senatr'],['unknown mark',s=>s.shots[0].actors[0].at='mark:nope'],
 ['unknown set',s=>s.shots[0].set.kind='castel'],['unknown weather',s=>s.shots[0].set.weather='windy'],
 ['unknown time',s=>s.shots[0].set.time='noon'],['wrong flag',s=>s.shots[0].set.flag='XX'],
 ['unknown pose',s=>s.shots[0].actors[0].pose='xyz'],['wrong scale',s=>s.shots[0].actors[0].scale='big'],
 ['wrong facing',s=>s.shots[0].actors[0].facing=3],['wrong sit',s=>s.shots[0].actors[0].sit='yes'],
 ['wrong template',s=>s.shots[0].template='scenee'],['wrong transition',s=>s.shots[0].out='fade'],
 ['missing hold actor',s=>s.shots[0].holds=[{prop:'coin',actor:10}]],['unknown prop',s=>s.shots[0].props=[{prop:'unknown',x:400}]],
 ['empty shots',s=>s.shots=[]],['wrong words',s=>s.words=2],['wrong from',s=>s.shots[0].from=2],
 ['bad light',s=>s.shots[0].set={kind:'oval_office',light:'noon'}],['bad state',s=>s.shots[0].set={kind:'oval_office',state:{doors:true}}],
 ['bad mark measured',s=>{s.shots[0].set={kind:'cabinet_room'};s.shots[0].actors[0].at='mark:seat_1';}],
 ['missing image',s=>s.shots[0]={from:'',template:'studio',exhibits:[{kind:'image'}]}],
 ['wrong chart',s=>s.shots[0]={from:'',template:'studio',exhibits:[{kind:'chart',bars:'x'}]}],
 ['bad tuple',s=>s.shots[0].actors[0].talk=[[1]]],['unknown nested',s=>s.shots[0].actors[0].scle=1],
];
for(const [name,mutate]of cases){const s=clean();mutate(s);assert.ok(validateAuthoring(s).length,name);}
assert.equal(distance('senatr','senator'),1);
console.log(`${cases.length} planted cases and 3 clean cases passed`);

