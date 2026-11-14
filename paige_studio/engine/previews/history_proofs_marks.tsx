// Read-only geometry evidence for the sampled background pixels. Does not render new art.
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import puppeteer from 'puppeteer-core';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {RoomBack, RoomFront} from '../src/history/RoomArt';
import {ExteriorBack, ExteriorFront} from '../src/history/Exteriors';
import {ROOMS, type RoomName} from '../src/history/roomRecipes';
import {SCENES} from '../src/history/ExteriorScenes';
import {EXT_GROUND, INT_GROUND} from '../src/history/Sets';
import {proofs, marks} from './history_proofs_data';
const browser=await puppeteer.launch({executablePath:resolve('node_modules/.remotion/chrome-headless-shell/win64/chrome-headless-shell-win64/chrome-headless-shell.exe'),headless:true});
const page=await browser.newPage(); await page.setViewport({width:1920,height:1080});
const results:unknown[]=[];
try {
 for(const row of proofs.filter(r=>r.group.endsWith('_day'))){
  const room=Object.hasOwn(ROOMS,row.key);
  const set:any=row.set;
  const html=renderToStaticMarkup(<svg width="1920" height="1080"><g id="back">{room?<RoomBack set={set} t={1}/>:<ExteriorBack set={set} t={1}/>}</g><g id="front">{room?<RoomFront set={set}/>:<ExteriorFront set={set} t={1}/>}</g></svg>);
  await page.setContent(`<style>body{margin:0}</style>${html}`);
  const items=room?ROOMS[row.key as RoomName].items:[];
  const points=Object.entries(marks[row.key]).flatMap(([mark,m])=>{
   const ground=m.sit?(m.ground??INT_GROUND)-96:room?INT_GROUND:EXT_GROUND;
   // Standard front-view adult, scale .95. Shoe bottom: -1 + half the 3.5px stroke.
   return [{mark,point:'origin',x:m.x,y:ground,sit:!!m.sit,declaredGround:m.ground},...[-1,1].map(sign=>({mark,point:sign<0?'left_foot':'right_foot',x:m.x+.95*(sign*23+(m.sit?52:0)),y:ground+.75*.95,sit:!!m.sit,declaredGround:m.ground}))];
  });
  const samples=await page.evaluate(({points,items})=>{
   for(const [name,x,y,s] of items){
    for(const el of document.querySelectorAll('#back g[transform]')) if(el.getAttribute('transform')===`translate(${x} ${y}) scale(${s})`)el.setAttribute('data-item',name);
   }
   return points.map(p=>{
    const hits=document.elementsFromPoint(p.x,p.y).filter(el=>el instanceof SVGGeometryElement).slice(0,5).map(el=>({tag:el.tagName,fill:getComputedStyle(el).fill,opacity:getComputedStyle(el).opacity,item:el.closest('[data-item]')?.getAttribute('data-item'),front:!!el.closest('#front'),shape:el.outerHTML.slice(0,450)}));
    return {...p,hits};
   });
  },{points,items});
  results.push({key:row.key,group:row.group,samples});
 }
} finally {await browser.close();}
writeFileSync('out/history_format/proofs_2026-11/mark_geometry.json',JSON.stringify(results,null,2));
const excluded=['capitol_dome','port_docks','executive_mansion','courthouse_steps','palace','palace_old','castle','parliament_square'];
console.log('Keys drawing silhouette/detail:',proofs.filter(r=>r.group==='exteriors_day'&&!SCENES[r.key]&&!excluded.includes(r.key)).map(r=>r.key));

