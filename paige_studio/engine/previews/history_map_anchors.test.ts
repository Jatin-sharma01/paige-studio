import assert from 'node:assert/strict';
import {compileBeats, type BeatSheet} from '../src/history/beats';
const anchor = '@second';
const point = [0, 0];
const markers = [{at:anchor, place:point, kind:'capital'}];
const sheet:BeatSheet = {words:'fixture', shots:[{from:'',template:'map',terrain:{file:'fixture',bounds:[-180,-90,180,90]},view:'world',
 election:{at:anchor,values:{},tally:{at:anchor,sides:[]}},markers,
 borders:[{at:anchor,points:[point,point]}], flows:[{at:anchor,dur:1,points:[point,point]}],
 lettering:[{at:anchor,text:'Fixture',place:point}], chips:[{at:anchor,place:point,look:'worker'}],
 split:{terrain:{file:'fixture',bounds:[-180,-90,180,90]},view:{from:{center:point,width:360}},markers}}]};
const result=compileBeats(sheet,[{word:'first',start:0,end:1},{word:'second',start:2,end:3}]);
assert.deepEqual(result.errors,[]);
const shot=result.shots[0];
assert.equal(shot.template,'map');
if(shot.template==='map'){
 for(const value of [shot.election?.at,shot.election?.tally?.at,shot.markers?.[0].at,shot.borders?.[0].at,shot.flows?.[0].at,shot.lettering?.[0].at,shot.chips?.[0].at,shot.split?.markers?.[0].at])assert.equal(value,2);
}
console.log('8 nested T10 word anchors resolved at 2.00 seconds.');

