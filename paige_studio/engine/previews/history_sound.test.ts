import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {MOVER_SOUND} from '../src/history/Movers';
import {TRANSITION_CUE} from '../src/history/transitions';
import {cueSlots, cueTable} from '../src/history/sound';

const source = readFileSync('agents/sound/history_slots.py', 'utf8');
const slots = /^SLOTS = "([^"]+)"/m.exec(source)![1].split(' ');
const populated = cueTable(Object.fromEntries(slots.map(slot => [slot, 'owner-file.wav'])));

test('every mover and transition cue exists and defaults to silence', () => {
  const table = cueTable();
  for (const kind of [...Object.values(MOVER_SOUND).flat(), ...Object.values(TRANSITION_CUE)]) {
    assert.equal(table[kind], null, kind);
  }
  for (const [kind, slot] of Object.entries(cueSlots)) {
    assert.equal(table[kind], null);
    assert.ok(slot === null || slots.includes(slot), kind);
    assert.equal(populated[kind], slot);
  }
  assert.equal(cueTable({page: 'owner-file.wav'}).scroll_wipe, 'page');
});

test('no thud, stamp, bump, game blip or slam lettering even with all slots filled', () => {
  const banned = /thud|stamp|bump|blip|slam/i;
  for (const [kind, slot] of Object.entries(populated)) {
    if (banned.test(kind)) assert.equal(slot, null, kind);
    assert.ok(!slot || !banned.test(slot), kind);
  }
  for (const kind of ['wood_thud', 'stamp', 'bump', 'game_blip', 'slam', 'slam_text', 'type']) {
    assert.equal(populated[kind], null);
  }
});
