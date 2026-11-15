import {ROOMS, roomMarks, type RoomName, type RoomSet} from '../src/history/roomRecipes';
import {EXTERIORS, EXTERIOR_MARKS, type ExteriorName, type ExteriorSet} from '../src/history/exteriorRecipes';
export type Proof = {key:string; group:string; set:RoomSet|ExteriorSet; t:number};
export const proofs:Proof[]=[];
for (const kind of Object.keys(ROOMS) as RoomName[]) {
  for (const light of ['day','evening','night'] as const) proofs.push({key:kind,group:`interiors_${light}`,set:{kind,light},t:1});
  for (const state of ['doorOpen','papers','banner','lightsOff'] as const) proofs.push({key:kind,group:`interiors_${state}`,set:{kind,light:'day',state:{[state]:true}},t:1});
  proofs.push({key:kind,group:'interiors_motion',set:{kind,light:'day'},t:3});
}
for (const kind of Object.keys(EXTERIORS) as ExteriorName[]) {
  for (const condition of ['day','night','dusk','snow','rain','fog'] as const) {
    const time = ['day','night','dusk'].includes(condition) ? condition as 'day'|'night'|'dusk' : 'day';
    const weather = ['snow','rain','fog'].includes(condition) ? condition as 'snow'|'rain'|'fog' : 'clear';
    proofs.push({key:kind,group:`exteriors_${condition}`,set:{kind,time,weather},t:1});
  }
  proofs.push({key:kind,group:'exteriors_motion',set:{kind,time:'day',weather:'clear'},t:3});
}
export const marks = {
  ...Object.fromEntries(Object.keys(ROOMS).map(key=>[key,roomMarks(key as RoomName)])),
  ...Object.fromEntries(Object.keys(EXTERIORS).map(key=>[key,EXTERIOR_MARKS])),
};
