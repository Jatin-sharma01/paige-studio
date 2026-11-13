import {crowdFrame} from './CrowdLayer';
import type {Shot} from './types';

// Layout check for compiled shots, so a beat sheet can be trusted without looking at every still. It estimates
// the box of every piece of text the writer placed by hand and warns when one leaves the frame, covers another
// that is on screen at the same time, covers the date tag, or covers an actor's head. Sizes follow the drawing
// code: Label in devices.tsx (width is estimated from the letter count), PillTag, DateTag, and the actor
// placement in Scene.tsx. Map labels are placed by longitude and latitude and are not checked here.

const W = 1920;
const H = 1080;
type Box = {name: string; x0: number; y0: number; x1: number; y1: number; from: number; to: number};

const textBox = (name: string, text: string, x: number, y: number, size: number, caps: boolean, from: number, to: number): Box => {
  const w = text.length * size * (caps ? 0.64 : 0.47);
  return {name, x0: x - w / 2, y0: y - size * 0.8, x1: x + w / 2, y1: y + size * 0.25, from, to};
};
const overlap = (a: Box, b: Box, pad = 6) => a.from < b.to && b.from < a.to && a.x0 < b.x1 - pad && b.x0 < a.x1 - pad && a.y0 < b.y1 - pad && b.y0 < a.y1 - pad;

type Any = Record<string, any>;

export const layoutWarnings = (shots: Shot[]): string[] => {
  const out: string[] = [];
  shots.forEach((shot, i) => {
    const s = shot as Any;
    const dur: number = s.dur;
    const text: Box[] = [];
    const heads: Box[] = [];
    const say = (m: string) => out.push(`shot ${i + 1}: ${m}`);
    const date: string | undefined = s.date ?? s.spotlight?.to;
    const tag: Box | null = date ? {name: `date tag "${date}"`, x0: 30, y0: 26, x1: 64 + date.length * 17, y1: 74, from: 0, to: dur} : null;

    for (const p of s.pills ?? []) {
      const w = 44 + p.text.length * 18;
      text.push({name: `pill "${p.text}"`, x0: p.x - w / 2, y0: p.y - 27, x1: p.x + w / 2, y1: p.y + 27, from: p.at ?? 0, to: dur});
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
      for (const l of s.labels ?? []) text.push(textBox(`label "${l.text}"`, l.text, l.x, l.y, l.size ?? (l.caps ? 92 : 58), !!l.caps, l.at ?? 0, dur));
      for (const q of s.says ?? []) {
        const a = actors[q.actor];
        if (!a) {
          say(`a spoken line names actor ${q.actor}, but the shot has ${actors.length} actors (the first is 0)`);
          continue;
        }
        const h = headAt(a, q.at);
        text.push(textBox(`spoken line "${q.text}"`, q.text, Math.max(260, Math.min(W - 260, h.x)), h.top - 26, 54, false, q.at, q.until ?? dur));
      }
      for (const h of s.holds ?? []) for (const n of [h.actor, ...(h.give ?? []).map((g: Any) => g.to)]) if (!actors[n]) say(`"holds" names actor ${n}, but the shot has ${actors.length} actors (the first is 0)`);
      // heads where the actors stand when each label arrives and at the end of the shot
      actors.forEach((a, n) => {
        const times = [dur, ...(s.labels ?? []).map((l: Any) => l.at ?? 0)];
        for (const t of new Set<number>(times)) {
          const h = headAt(a, t);
          heads.push({name: `the head of actor ${n} (${a.look})`, x0: h.x - h.r, y0: h.y - h.r, x1: h.x + h.r, y1: h.y + h.r, from: t - 0.01, to: t + 0.01});
        }
      });
    }

    for (const b of text) {
      if (b.x0 < 16 || b.x1 > W - 16 || b.y0 < 8 || b.y1 > H - 8) say(`${b.name} runs off the frame (it spans x ${Math.round(b.x0)} to ${Math.round(b.x1)}, y ${Math.round(b.y0)} to ${Math.round(b.y1)}); move it or shorten it`);
      if (tag && overlap(b, tag)) say(`${b.name} covers the ${tag.name} in the top-left corner`);
    }
    for (let a = 0; a < text.length; a++) for (let b = a + 1; b < text.length; b++) if (overlap(text[a], text[b])) say(`${text[a].name} and ${text[b].name} overlap; move one of them`);
    const seen = new Set<string>();
    for (const b of text) {
      if (!b.name.startsWith('label')) continue;
      for (const h of heads) {
        // a label is on screen from its arrival to the end, so compare it with heads at those two moments
        const live = h.from >= b.from - 0.02;
        if (live && overlap({...b, from: 0, to: 1}, {...h, from: 0, to: 1}, 10) && !seen.has(b.name + h.name)) {
          seen.add(b.name + h.name);
          say(`${b.name} sits on ${h.name}; put it above the head or to the side`);
        }
      }
    }
  });
  return out;
};
