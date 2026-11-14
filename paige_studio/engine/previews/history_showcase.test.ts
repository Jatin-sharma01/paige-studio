import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {EXTERIORS} from '../src/history/exteriorRecipes';
import {ROOMS} from '../src/history/roomRecipes';

const beatsPath = 'projects/_showcase/beats.json';
const menu = readFileSync('ENGINE_MENU.md', 'utf8').replaceAll('\r','').split('## Writer vocabulary')[1];
const groups = new Map([...menu.matchAll(/^### (.+)\n([\s\S]*?)(?=^### |(?![\s\S]))/gm)].map(m =>
  [m[1], [...m[2].matchAll(/^- `([^`]+)`/gm)].map(v => v[1])] as const));

type Row = Record<string, unknown>;
// Follow only the declared path. Arrays at any level distribute the remaining path.
function values(value: unknown, path: string[]): unknown[] {
  if (Array.isArray(value)) return value.flatMap(v => values(v, path));
  if (!path.length) return [value];
  if (!value || typeof value !== 'object') return [];
  return values((value as Row)[path[0]], path.slice(1));
}
const paths: Record<string,string> = {
  templates:'template', 'text cards':'card.type',
  motifs:'motif', 'tag kinds':'tags.kind', 'mark kinds':'marks.kind', documents:'doc.type',
  stamps:'doc.stamps.text', media:'media.type', 'picture marks':'exhibits.marks.kind',
  PoseName:'poses.pose', Brows:'brows.brows', PaigeFace:'faces.face', Outfit:'outfit host.outfit',
  Transition:'out', Duotone:'duotone exhibits.duotone', Mood:'regions.face.moods.mood exhibits.items.mood',
  RigGarment:'actors.recipe.garment exhibits.recipe.garment', 'camera moves':'camera.move', 'exhibit kinds':'exhibits.kind',
  enters:'exhibits.enter', slots:'exhibits.slot', dress:'dress', actions:'actors.actions.do', movers:'props.prop',
  cast:'actors.look exhibits.look props.rider.look crowd.look chips.look chart.nodes.look chart.people.look',
  props:'props.prop holds.prop exhibits.prop exhibits.items.prop card.picture.prop chart.nodes.prop chart.items.prop left.items.prop right.items.prop sources.prop floors.prop',
  rooms:'set.kind', exteriors:'set.kind', lights:'set.light', weather:'set.weather', times:'set.time', ambient:'set.ambient',
  flags:'set.flag', foreground:'foreground', 'legacy sets':'set.kind', accents:'set.accent', items:'set.items.kind',
  'legacy foreground':'set.fg.kind', 'crowd layouts':'crowd.layout', 'exterior state':'set.state',
  'border styles':'borders.style', flows:'flows.kind', markers:'markers.kind', events:'events.kind', tokens:'routes.token',
  'flow icons':'flows.icon', lettering:'lettering.style',
};
function used(row: Row, group: string): unknown[] {
  const set = row.set as Row | undefined;
  switch (group) {
    case 'chart types': {
      const diagrams = (row.exhibits as Row[] ?? []).filter(e => e.kind === 'diagram');
      return [...(row.template === 'explain' && row.kind === 'chart' ? values(row,['chart','type']) : []),
        ...values(diagrams,['chart','type'])];
    }
    case 'card kinds': return row.template === 'card' ? [row.kind] : [];
    case 'explain kinds': return row.template === 'explain' ? [row.kind] : [];
    case 'cast pack': return used(row, 'cast');
    case 'PictureLook': return (row.exhibits as Row[] ?? []).filter(e => ['picture','clip'].includes(String(e.kind))).map(e => e.look);
    case 'map layers': return row.template === 'map' ? Object.keys(row) : [];
    case 'room state': return Object.keys(set?.state && typeof set.state === 'object' ? set.state : {});
    case 'room marks': case 'exterior marks': {
      const sets = group === 'room marks' ? ROOMS : EXTERIORS;
      return set && Object.hasOwn(sets,String(set.kind)) ? values(row,['actors','at']) : [];
    }
    // Loop names are engine-selected. No beat-sheet field accepts an individual loop.
    case 'loops': return [];
    default: {
      assert.ok(paths[group], 'Missing field mapping for '+group);
      return paths[group].split(' ').flatMap(path => values(row,path.split('.')));
    }
  }
}

const exceptions: Record<string, string[]> = {
  // The default is omitted on fact cards.
  "motifs": ["none"],
  // Untreated photos omit the default.
  "Duotone": ["none"],
  // Garments appear in sheet-level stand-in recipes rather than shot fields.
  "RigGarment": ["shirt", "suit_jacket", "long_coat", "robe", "uniform", "dress", "apron", "armour", "overalls", "hoodie", "lab_coat", "vest"],
  // Prop actions use qualified do strings such as toss:coin.
  "actions": ["hold_up", "toss", "drop"],
  // Default auto is implicit.
  "ambient": ["auto"],
  // Individual loops are selected by set and mode and have no shot field.
  "loops": ["banner_sway", "drape_sway", "lamp_glow", "light_shafts", "curtain_sway", "ceiling_fan", "lamp_breath", "scales_sway", "jury_breath", "chair_sway", "sun_glints", "leaf_fall", "jet_pass", "air_motes", "dust_motes", "flag_ripple", "clock_hands", "camera_light", "screen_glow", "machine_gears", "conveyor_belt", "stove_steam", "birds_crossing", "cloud_drift", "sun_rays", "contrail"],
  // DK is the only verification placeholder used.
  "flags": ["ES", "BR", "AR", "CA", "SA", "EG", "NO", "BE", "TR", "IL", "IR", "MX", "ZA", "NG", "KR", "NZ", "VE", "SU", "GR"],
  // Interior actors use only desk marks.
  "room marks": ["mark:lectern", "mark:witness", "mark:seat_1", "mark:seat_2", "mark:seat_3", "mark:seat_4", "mark:seat_5", "mark:seat_6", "mark:seat_7", "mark:seat_8", "mark:seat_9", "mark:seat_10", "mark:seat_11", "mark:seat_12"],
  // Exterior actors use near_left, near_right and center.
  "exterior marks": ["mark:left", "mark:right"],
  // The newer foreground field has no showcase shot.
  "foreground": ["plant", "chair_back", "railing", "microphone"],
};
test('showcase coverage by exact authoring field', () => {
  const {shots} = JSON.parse(readFileSync(beatsPath, 'utf8')) as {shots: Row[]};
  let total = 0, covered = 0;
  const missing: Record<string,string[]> = {};
  assert.ok(groups.size > 0);
  for (const [group, names] of groups) {
    assert.ok(names.length, 'empty menu group '+group);
    const seen = new Set(shots.flatMap(s => used(s, group)));
    const unused = names.filter(name => !seen.has(name));
    if (unused.length) missing[group] = unused;
    console.log(group+' | '+(names.length-unused.length)+' / '+names.length+' | '+unused.join(', '));
    total += names.length;
    covered += names.length-unused.length;
  }
  console.log('Total | '+covered+' / '+total);
  assert.deepEqual(missing, exceptions);
});
test('notes, unrelated fields and substrings cannot cover a name', () => {
  const row = {template:'scene', kind:'text', note:'wanted slope', chart:{type:'slope_extra'}, exhibits:[{kind:'guest',look:'wanted'}]};
  assert.deepEqual(used(row,'card kinds'), []);
  assert.deepEqual(used(row,'PictureLook'), []);
  assert.ok(!used(row,'chart types').includes('slope'));
});
test('showcase follows the house rules', () => {
  const sheet = JSON.parse(readFileSync(beatsPath, 'utf8')) as {shots: Record<string, unknown>[]};
  const files: string[] = [];
  const walk = (v: unknown) => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (k === 'file' && typeof x === 'string') files.push(x); else walk(x); } };
  sheet.shots.forEach(walk);
  assert.equal(new Set(files).size, files.length, 'a picture is used twice');
  assert.ok(sheet.shots.every((s) => !('parallax' in s)), 'parallax is dropped');
  const text = sheet.shots.filter((s) => s.template === 'card' && s.kind === 'fact').length;
  assert.ok(text / sheet.shots.length < 0.15, 'text-only share is 15% or more');
});
