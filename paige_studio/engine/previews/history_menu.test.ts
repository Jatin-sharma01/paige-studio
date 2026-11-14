import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {CHART_TYPES} from '../src/history/Charts';
import {DOC_TYPES, STAMPS} from '../src/history/Documents';
import {TEXT_CARDS, MOTIFS} from '../src/history/TextCards';
import {MEDIA_TYPES} from '../src/history/MediaMocks';
import {OUTFITS} from '../src/history/Paige';
import {TRANSITIONS} from '../src/history/transitions';
import {AMBIENT_MODES, ROOM_LIGHTS, roomLoops, exteriorLoops} from '../src/history/Ambient';
import {EXTERIORS, EXTERIOR_MARKS, TIMES, WEATHER} from '../src/history/exteriorRecipes';
import {ROOMS, FOREGROUND_ITEMS, roomMarks} from '../src/history/roomRecipes';
import {FLAGS} from '../src/history/flags';
import {ACTIONS} from '../src/history/actions';
import {MOVERS} from '../src/history/Movers';

const menu = readFileSync('ENGINE_MENU.md','utf8').replaceAll('\r','').split('## Writer vocabulary')[1];
function entries(group: string) {
  const section = menu.split('### '+group+'\n')[1];
  assert.ok(section, 'missing section '+group);
  return [...section.split('\n### ')[0].matchAll(/^- `([^`]+)`(.*)$/gm)];
}
const rooms = Object.keys(ROOMS) as (keyof typeof ROOMS)[];
const exteriors = Object.keys(EXTERIORS) as (keyof typeof EXTERIORS)[];
test('menu sections agree with engine exports', () => {
  const groups: Record<string,readonly string[]> = {
    'chart types':CHART_TYPES, documents:DOC_TYPES, stamps:STAMPS, 'text cards':TEXT_CARDS,
    motifs:MOTIFS, media:MEDIA_TYPES, Outfit:OUTFITS, Transition:TRANSITIONS, ambient:AMBIENT_MODES,
    lights:ROOM_LIGHTS, rooms, exteriors, times:TIMES, weather:WEATHER, foreground:FOREGROUND_ITEMS,
    'exterior marks':Object.keys(EXTERIOR_MARKS).map(k => 'mark:'+k),
    'room marks':rooms.flatMap(k => Object.keys(roomMarks(k)).map(m => 'mark:'+m)),
    flags:Object.keys(FLAGS), actions:ACTIONS, movers:Object.keys(MOVERS),
  };
  for (const [group, names] of Object.entries(groups))
    assert.deepEqual(entries(group).map(m => m[1]).sort(), [...new Set(names)].sort(), group);
  for (const [,code,status] of entries('flags'))
    assert.equal(status.trim().split(' ').pop(), FLAGS[code as keyof typeof FLAGS].status === 'ok' ? 'ok' : '[VERIFY]');
});
test('loop permissions agree for every set', () => {
  const actual = new Map(entries('loops').map(m => [m[1], m[2].split('allowed sets: ')[1].split(', ')]));
  for (const [set, loops] of [...rooms.map(k => [k,roomLoops(k)] as const), ...exteriors.map(k => [k,exteriorLoops(k)] as const)]) {
    assert.deepEqual([...actual].filter(([,sets]) => sets.includes(set)).map(([loop]) => loop).sort(),
      [...new Set([...loops.base,...loops.extra])].sort(), set);
  }
});
