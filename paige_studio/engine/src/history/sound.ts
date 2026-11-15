import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {MOVER_SOUND} from './Movers';
import {TRANSITION_CUE} from './transitions';

const silent = (names: string[]) => Object.fromEntries(names.map(name => [name, null]));

// A candidate becomes audible only after the owner assigns a file to its slot.
export const cueSlots: Record<string, string | null> = {
  ...silent(Object.values(MOVER_SOUND).flat()),
  ...silent(Object.values(TRANSITION_CUE)),
  ...silent(['type', 'stamp', 'route', 'act', 'slam', 'slam_text', 'thud', 'bump', 'game_blip',
    'spotlight', 'reveal', 'event']),
  engine: 'engine', horn: 'horn', siren: 'siren', hooves: 'hooves', rotor: 'rotor',
  coins: 'coins', wind: 'wind', fire: 'fire', fire_low: 'fire', doors: 'door',
  soft_steps: 'footsteps', heavy_steps: 'footsteps', tick: 'clock_tick', cheer: 'crowd_cheer',
  paper_flutter: 'paper_shuffle', whip: 'whoosh', scroll: 'page', scroll_wipe: 'page',
  pop: 'pop', card_pop: 'pop',
};

export function cueTable(slots: Record<string, unknown> = {}) {
  return Object.fromEntries(Object.entries(cueSlots).map(([kind, slot]) =>
    [kind, slot && typeof slots[slot] === 'string' && slots[slot] ? slot : null]));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const config = process.argv[2] ? JSON.parse(readFileSync(process.argv[2], 'utf8')) : {};
  const json = JSON.stringify(cueTable(config.slots), null, 2) + '\n';
  if (process.argv.includes('--stdout')) process.stdout.write(json);
  else {
    const file = resolve('out/history_format/sound/cue_table.json');
    mkdirSync(dirname(file), {recursive: true});
    writeFileSync(file, json);
  }
}
