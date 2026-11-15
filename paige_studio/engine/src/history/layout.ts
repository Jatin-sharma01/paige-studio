import {crowdFrame} from './CrowdLayer';
import type {Shot} from './types';
import {boxesOverlap, HOST_RIGHT, MARGIN, pillBox, pillPositions, placeLabels, sayBox, sceneHeadAt, textBox, wordBox, ZONE, type Box} from './autoLayout';

// Layout check for compiled shots, so a beat sheet can be trusted without looking at every still. It estimates
// the box of every piece of text the writer placed by hand and warns when one leaves the frame, covers another
// that is on screen at the same time, covers the date tag, or covers an actor's head. Sizes follow the drawing
// code: Label in devices.tsx (width is estimated from the letter count), PillTag, DateTag, and the actor
// placement in Scene.tsx. Map labels are placed by longitude and latitude and are not checked here.

const W = 1920;
const H = 1080;
const overlap = boxesOverlap;

type Any = Record<string, any>;

export const layoutWarnings = (shots: Shot[]): string[] => {
  const out: string[] = [];
  shots.forEach((shot, i) => {
    const s = shot as Any;
    const dur: number = s.dur;
    const text: Box[] = [];
    const say = (m: string) => out.push(m.startsWith('ERROR ') ? `ERROR shot ${i + 1}: ${m.slice(6)}` : `shot ${i + 1}: ${m}`);
    const date: string | undefined = s.date ?? s.spotlight?.to;
    const tag: Box | null = date ? {name: `date tag "${date}"`, x0: 30, y0: 26, x1: 64 + date.length * 17, y1: 74, from: 0, to: dur} : null;

    if (s.template === 'studio') {
      const at = pillPositions(s.pills ?? [], s.exhibits ?? []);
      (s.pills ?? []).forEach((p: Any, n: number) => text.push(pillBox(p.text, at[n], p.at ?? 0, dur)));
      for (const e of s.exhibits ?? []) {
        if (e.kind !== 'word') continue;
        const b = wordBox(e, e.at ?? 0.45, dur);
        if (b.x0 < ZONE.x0 - 20 || b.x1 > ZONE.x1 + 20 || b.x0 < HOST_RIGHT) say(`ERROR ${b.name} does not fit the exhibit zone (x ${Math.round(b.x0)} to ${Math.round(b.x1)}); shorten it`);
        text.push(b);
      }
    }
    if (s.template === 'scene') {
      const interior = s.set?.kind === 'interior';
      const ground = interior ? 930 : 900;
      const base = 0.95 * (interior ? 1.18 : 1);
      const actors: Any[] = s.actors ?? [];
      const xAt = (a: Any, t: number) => [...(a.keys ?? [])].filter((k: Any) => k.x !== undefined && k.at <= t).sort((p: Any, q: Any) => p.at - q.at).reduce((_x: number, k: Any) => k.x, a.x);
      const headAt = (a: Any, t: number) => {
        const sc = (a.scale ?? 1) * base * (a.back ? 0.74 : 1);
        const g = (a.back ? ground - 110 : ground) - (a.sit ? 96 + 50 * sc : 0);
        return {x: xAt(a, t), top: g - 440 * sc, y: g - 326 * sc, r: 62 * sc};
      };
      if(s.crowd?.layout && (s.crowd.signs?.length || s.crowd.flags?.length)){
        const times=new Set<number>([0,dur,...(s.crowd.reactions??[]).flatMap((e:Any)=>[e.at,e.at+.4])]);
        for(const t of times){
          try{
            const boxes=actors.map(a=>{const h=headAt(a,t);return {x:h.x,y:h.y,w:h.r*3.8,h:h.r*4};});
            const {people}=crowdFrame(s.crowd,t,ground,boxes);
            if(people.some(p=>p.d && !p.board)){
              say(`crowd.signs: no visible space for every board at ${t.toFixed(2)} s; reduce sign share or spread the crowd`);
              break;
            }
          }catch(error){say(`crowd.signs: layout could not be checked: ${String(error)}`);break;}
        }
      }
      // labels are placed by the engine (autoLayout.placeLabels); a label with no free slot is an error
      for (const pl of placeLabels(s)) {
        if (!pl.ok) say(`ERROR ${pl.box.name} has no free slot (it would cover other text, a head or the date tag, or leave the frame); shorten it or drop a label`);
      }
      for (const q of s.says ?? []) {
        if (!actors[q.actor]) {
          say(`ERROR a spoken line names actor ${q.actor}, but the shot has ${actors.length} actors (the first is 0)`);
          continue;
        }
        const sb = sayBox(s, q);
        if (sb) text.push(sb);
      }
      for (const h of s.holds ?? []) for (const n of [h.actor, ...(h.give ?? []).map((g: Any) => g.to)]) if (!actors[n]) say(`"holds" names actor ${n}, but the shot has ${actors.length} actors (the first is 0)`);
    }

    for (const b of text) {
      if (b.x0 < 16 || b.x1 > W - 16 || b.y0 < 8 || b.y1 > H - 8) say(`ERROR ${b.name} runs off the frame (it spans x ${Math.round(b.x0)} to ${Math.round(b.x1)}, y ${Math.round(b.y0)} to ${Math.round(b.y1)}); move it or shorten it`);
      if (tag && overlap(b, tag)) say(`ERROR ${b.name} covers the ${tag.name} in the top-left corner`);
    }
    for (let a = 0; a < text.length; a++) for (let b = a + 1; b < text.length; b++) if (overlap(text[a], text[b])) say(`ERROR ${text[a].name} and ${text[b].name} overlap`);
  });
  return out;
};
