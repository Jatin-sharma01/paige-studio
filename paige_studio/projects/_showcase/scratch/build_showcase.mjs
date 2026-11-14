// Builds projects/_showcase/beats.json, words.json and showcase_index.json from the engine menu and golden manifest.
// Run from paige_studio: node projects/_showcase/scratch/build_showcase.mjs
// All on-screen text is neutral placeholder wording about the engine. Pictures are copied from obama_bailout (public domain
// placeholders used by the T13 fixtures); each picture is used once (rule B02).
import {readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, existsSync} from 'node:fs';
import {join} from 'node:path';

const ROOT = 'projects/_showcase', SRC = 'projects/obama_bailout/assets';
const menu = readFileSync('ENGINE_MENU.md', 'utf8');
const manifest = JSON.parse(readFileSync('engine/previews/golden/manifest.json', 'utf8'));
const section = (h) => { const m = menu.split('\n'); const i = m.findIndex((l) => l === h); const out = []; for (let j = i + 1; j < m.length && !m[j].startsWith('## '); j++) { const x = /^- `([^`]+)`/.exec(m[j]); if (x) out.push(x[1]); } return out; };
const line = (h) => { const m = menu.split('\n'); const i = m.findIndex((l) => l === h); return m.slice(i + 1).find((l) => l.trim()).split(',').map((s) => s.trim()); };
const CAST = section('## CAST'), PACK = section('## CAST_PACK'), PROPS = section('## PROPS');
const ACTIONS = line('## Named actor actions'), MOVERS = line('## Scene movers'), INTERIORS = line('## Named interiors'), EXTERIORS = line('## Named exteriors');
const fx = (key) => { const r = manifest.fixtures.find((f) => f.key === key); if (!r) throw new Error('no fixture ' + key); return JSON.parse(JSON.stringify(r.shots[0])); };

// ---- pictures: each file once
const imgDir = join(SRC, 'images');
const all = readdirSync(imgDir).filter((f) => /\.(jpg|png)$/.test(f) && !f.startsWith('_original'));
const real = all.filter((f) => !f.startsWith('placeholder_')), holders = all.filter((f) => f.startsWith('placeholder_'));
const pool = [...real, ...holders];
let pi = 0;
const used = [];
const pic = () => { if (pi >= pool.length) throw new Error('out of pictures'); const f = pool[pi++]; used.push(f); return 'assets/images/' + f; };

// ---- words and shots
const rows = [], index = [], words = [];
let clock = 0, n = 0;
const add = (chapter, label, body, o = {}) => {
  const id = ++n, tok = 's' + String(id).padStart(3, '0'), dur = o.dur ?? 3;
  rows.push({from: tok, note: `${chapter}: ${label}`, ...body});
  words.push({word: tok, start: Math.round((clock + 0.12) * 1000) / 1000, end: Math.round((clock + 0.4) * 1000) / 1000});
  clock += dur;
  index.push({id, chapter, label, t: o.t ?? 1.8, dur, pair: o.pair ?? false});
  return id;
};
const scene = (set, extra = {}) => ({template: 'scene', set, ...extra});
const CH = ['1 characters and wardrobe', '2 interiors', '3 exteriors', '4 vehicles animals props', '5 maps', '6 charts and diagrams', '7 lettering', '8 picture treatments', '9 Paige and studio', '10 transitions and camera', '11 flags'];

// ================= 1 characters and wardrobe
let c = CH[0];
const lineup = (looks, set = {kind: 'exterior'}) => scene(set, {actors: looks.map((look, i) => ({look, x: Math.round(960 + (i - (looks.length - 1) / 2) * 300), scale: 1.15}))});
for (let i = 0; i < CAST.length; i += 5) add(c, 'cast looks: ' + CAST.slice(i, i + 5).join(', '), lineup(CAST.slice(i, i + 5)));
for (let i = 0; i < PACK.length; i += 6) add(c, 'cast pack: ' + PACK.slice(i, i + 6).join(', '), lineup(PACK.slice(i, i + 6).map((p) => 'pack:' + p), {kind: 'interior', accent: 'none'}));
const GARM = ['shirt', 'suit_jacket', 'long_coat', 'robe', 'uniform', 'dress', 'apron', 'armour', 'overalls', 'hoodie', 'lab_coat', 'vest'];
for (let i = 0; i < GARM.length; i += 6) add(c, 'garments: ' + GARM.slice(i, i + 6).join(', '), lineup(GARM.slice(i, i + 6).map((g) => 'standin:garment_' + g)));
const acts = ACTIONS.map((a) => { const r = fx('action.' + a); return r.actors[0].actions[0].do; });
for (let i = 0; i < ACTIONS.length; i += 3) {
  const grp = acts.slice(i, i + 3), actors = [];
  grp.forEach((d, k) => { const cx = 330 + k * 630; actors.push({look: ['worker', 'businessman', 'police'][k], x: cx - 150, scale: 1.1, actions: [{at: 0, do: d, with: actors.length + 1, x: cx + 110}]}, {look: ['banker', 'doctor', 'senator'][k], x: cx + 170, scale: 1.1}); });
  add(c, 'actions: ' + ACTIONS.slice(i, i + 3).join(', '), scene({kind: 'interior', accent: 'window'}, {actors}), {t: 1.5});
}
const LAYOUTS = ['arc', 'rows', 'queue', 'march', 'ring', 'stands', 'blob'];
LAYOUTS.forEach((layout, i) => add(c, `crowd of 60, layout ${layout}` + (i < 2 ? ' with signs' : ''), scene({kind: i % 2 ? 'protest_square' : 'rally_stadium'}, {crowd: {count: 60, layout, ...(i < 2 ? {signs: [{symbol: 'fist', share: 0.2}, {text: 'Sign text', share: 0.2}, {symbol: 'heart', share: 0.1}]} : {}), mood: i === 1 ? 'angry' : 'cheer'}}), {t: 1.5}));

// ================= 2 interiors
c = CH[1];
INTERIORS.forEach((k) => add(c, 'interior: ' + k, scene({kind: k, light: 'day'}, {actors: [{look: 'staffer', at: 'mark:desk_left'}, {look: 'businessman', at: 'mark:desk_right'}]})));
for (const l of ['dawn', 'golden', 'evening', 'overcast', 'lamplit', 'night']) add(c, 'room light: ' + l, scene({kind: 'oval_office', light: l}, {actors: [{look: 'staffer', at: 'mark:desk_left'}]}));
for (const s of ['doorOpen', 'papers', 'banner', 'lightsOff']) add(c, 'room state: ' + s, scene({kind: 'cabinet_room', light: 'day', state: {[s]: true}}));
for (const k of ['oval_office', 'tv_studio']) add(c, 'ambient full: ' + k, scene({kind: k, ambient: 'full'}), {t: 2.5});
// ---- coverage pass (T24): off/on pairs for the T17 loops, room marks, foreground, ambient auto
const COURT = [{look: 'senator', at: 'mark:witness'}, {look: 'staffer', at: 'mark:desk_left'}, {look: 'businessman', at: 'mark:desk_right'}];
add(c, 'ambient off: courtroom (scales and jury hold still)', scene({kind: 'courtroom', light: 'day', ambient: 'off'}, {actors: COURT}), {t: 2.5});
add(c, 'ambient full: courtroom (scales_sway, jury_breath)', scene({kind: 'courtroom', light: 'day', ambient: 'full'}, {actors: COURT}), {t: 2.5});
const BENCH = [{look: 'senator', at: 'mark:seat_3'}, {look: 'gentleman', at: 'mark:seat_5'}, {look: 'townswoman', at: 'mark:seat_7'}];
add(c, 'ambient off: supreme bench (chair holds still)', scene({kind: 'supreme_bench', light: 'day', ambient: 'off'}, {actors: BENCH}), {t: 2.5});
add(c, 'ambient full: supreme bench (chair_sway, drape_sway)', scene({kind: 'supreme_bench', light: 'day', ambient: 'full'}, {actors: BENCH}), {t: 2.5});
const FULLROOMS = [['campaign_hq', 'banner_sway'], ['debate_stage', 'drape_sway, lamp_glow'], ['hospital_ward', 'ceiling_fan, drape_sway'], ['hearing_room', 'camera_light'], ['factory_floor', 'machine_gears, conveyor_belt'], ['kitchen_table', 'stove_steam'], ['cabinet_room', 'clock_hands, flag_ripple'], ['press_briefing_room', 'camera_light, flag_ripple']];
for (const [k, loops] of FULLROOMS) add(c, `ambient full: ${k} (${loops})`, scene({kind: k, light: 'day', ambient: 'full'}, {actors: [{look: 'staffer', at: 'mark:desk_left'}, {look: 'businessman', at: 'mark:desk_right'}]}), {t: 2.5});
add(c, 'ambient auto (the default, named)', scene({kind: 'newsroom', light: 'day', ambient: 'auto'}, {actors: [{look: 'columnist', at: 'mark:desk_left'}, {look: 'staffer', at: 'mark:desk_right'}]}), {t: 2.5});
add(c, 'room marks: lectern, desk_left, desk_right (senate floor)', scene({kind: 'senate_floor', light: 'day'}, {actors: [{look: 'senator', at: 'mark:lectern'}, {look: 'staffer', at: 'mark:desk_left'}, {look: 'businessman', at: 'mark:desk_right'}]}));
const SEATERS = ['staffer', 'businessman', 'senator', 'banker', 'doctor', 'worker', 'gentleman', 'townswoman', 'merchant', 'priest', 'scribe', 'farmer'];
add(c, 'room marks: seat_1 to seat_5 (supreme bench)', scene({kind: 'supreme_bench', light: 'day'}, {actors: SEATERS.slice(0, 5).map((look, i) => ({look, at: 'mark:seat_' + (i + 1)}))}));
add(c, 'room marks: seat_6 to seat_9 (supreme bench)', scene({kind: 'supreme_bench', light: 'day'}, {actors: SEATERS.slice(5, 9).map((look, i) => ({look, at: 'mark:seat_' + (i + 6)}))}));
add(c, 'room marks: seat_10 to seat_12 (cabinet table)', scene({kind: 'cabinet_room', light: 'day'}, {actors: SEATERS.slice(9).map((look, i) => ({look, at: 'mark:seat_' + (i + 10)}))}));
const FGA = [{look: 'staffer', at: 'mark:desk_left'}, {look: 'senator', at: 'mark:desk_right'}];
add(c, 'foreground off (oval office)', scene({kind: 'oval_office', light: 'day'}, {actors: FGA}), {t: 2.4, pair: false});
add(c, 'foreground on: plant, chair_back', scene({kind: 'oval_office', light: 'day'}, {actors: FGA, foreground: ['plant', 'chair_back']}), {t: 2.4});
add(c, 'foreground on: railing, microphone', scene({kind: 'press_briefing_room', light: 'day'}, {actors: [{look: 'senator', at: 'mark:lectern'}, {look: 'staffer', at: 'mark:seat_2'}], foreground: ['railing', 'microphone']}), {t: 2.4});
for (const a of ['window', 'banner', 'throne', 'oval', 'gym', 'none']) add(c, 'legacy interior accent: ' + a, scene({kind: 'interior', accent: a}, {actors: [{look: 'worker', x: 800}]}));

// ================= 3 exteriors
c = CH[2];
const W7 = ['clear', 'overcast', 'rain', 'storm', 'snow', 'fog', 'dust'], T5 = ['dawn', 'day', 'golden', 'dusk', 'night'];
EXTERIORS.forEach((k, i) => add(c, `exterior: ${k} (${T5[i % 5]}, ${W7[i % 7]})`, scene({kind: k, time: T5[i % 5], weather: W7[i % 7]}, {actors: [{look: 'townsman', at: 'mark:near_left'}, {look: 'townswoman', at: 'mark:near_right'}]})));
for (const [k, st] of [['farm_field', 'green'], ['farm_field', 'dry'], ['rust_belt_factory', 'open'], ['rust_belt_factory', 'closed']]) add(c, `state: ${k} ${st}`, scene({kind: k, time: 'day', weather: 'clear', state: st}, {actors: [{look: 'worker', at: 'mark:center'}]}));
for (const k of ['capitol_dome', 'airport_apron', 'suburb_street', 'desert']) add(c, 'ambient full: ' + k, scene({kind: k, ambient: 'full'}), {t: 2.5});
add(c, 'ambient off (still air)', scene({kind: 'courthouse_steps', ambient: 'off'}));
const SHADE = [{look: 'worker', at: 'mark:near_left'}, {look: 'banker', at: 'mark:center'}, {look: 'doctor', at: 'mark:near_right'}];
add(c, 'actor shade off', scene({kind: 'capitol_dome', time: 'golden', weather: 'clear'}, {actors: SHADE}), {t: 2.4});
add(c, 'actor shade on (actorShade)', scene({kind: 'capitol_dome', time: 'golden', weather: 'clear'}, {actors: SHADE, actorShade: true}), {t: 2.4});
add(c, 'depth fade off', scene({kind: 'suburb_street', time: 'day', weather: 'clear'}, {actors: SHADE}), {t: 2.4});
add(c, 'depth fade on (depthFade)', scene({kind: 'suburb_street', time: 'day', weather: 'clear'}, {actors: SHADE, depthFade: true}), {t: 2.4});
add(c, 'exterior marks: left, center, right', scene({kind: 'village_square', time: 'day', weather: 'clear'}, {actors: [{look: 'farmer', at: 'mark:left'}, {look: 'merchant', at: 'mark:center'}, {look: 'priest', at: 'mark:right'}]}));
const ITEMS = ['hut', 'tower', 'wall', 'tree', 'palm', 'tent', 'columns', 'hall', 'campfire', 'well', 'skyline', 'stage', 'whitehouse', 'house', 'pine', 'fence', 'lamp', 'barn'];
for (let i = 0; i < ITEMS.length; i += 5) { const g = ITEMS.slice(i, i + 5); add(c, 'legacy set items: ' + g.join(', '), scene({kind: 'exterior', items: g.map((kind, k) => ({kind, x: 260 + k * 350}))})); }
const FG = ['bush', 'pot', 'pillar', 'crate', 'drape', 'fence', 'pine'];
add(c, 'foreground: bush, pot, pillar', scene({kind: 'exterior', items: [{kind: 'house', x: 960}], fg: [{kind: 'bush', side: 'left'}, {kind: 'pillar', side: 'right'}, {kind: 'pot', side: 'left'}]}));
add(c, 'foreground: crate, drape, fence, pine', scene({kind: 'interior', accent: 'window', fg: [{kind: 'drape', side: 'left'}, {kind: 'crate', side: 'right'}]}));
add(c, 'foreground: fence, pine', scene({kind: 'exterior', items: [{kind: 'barn', x: 1000}], fg: [{kind: 'fence', side: 'left'}, {kind: 'pine', side: 'right'}]}));
add(c, 'legacy sea set', scene({kind: 'sea'}), {t: 2});
add(c, 'legacy exterior set with actors', scene({kind: 'exterior'}, {actors: [{look: 'sailor', x: 700}, {look: 'colonist', x: 1250}]}));
// FG coverage check keeps `FG` honest
if (FG.length !== 7) throw new Error('fg list');

// ================= 4 vehicles, animals, props
c = CH[3];
const mv = MOVERS.map((name) => { const p = fx('extension.mover.' + name).props[0]; return {name, y: p.y, scale: p.scale}; });
const water = /ship|boat|canoe|warship|submarine|steam_ship/, air = (m) => m.y === 560, anim = new Set(['riding_horse', 'donkey', 'camel', 'elephant', 'ox', 'cow', 'sheep', 'pig', 'chicken', 'cat', 'pigeon', 'eagle', 'wolf', 'bear', 'lion', 'rat', 'fish_school', 'whale']);
const groupOf = (m) => anim.has(m.name) ? (m.name === 'fish_school' || m.name === 'whale' ? 'sea' : 'farm') : water.test(m.name) ? 'port' : air(m) ? 'air' : MOVERS.indexOf(m.name) > 57 ? 'street' : 'road';
const SETS = {road: {kind: 'motorcade_road', time: 'day', weather: 'clear'}, port: {kind: 'port_docks', time: 'day', weather: 'clear'}, air: {kind: 'airport_apron', time: 'day', weather: 'clear'}, farm: {kind: 'farm_field', state: 'green', time: 'day', weather: 'clear'}, sea: {kind: 'port_docks', time: 'golden', weather: 'clear'}, street: {kind: 'main_street_small_town', time: 'day', weather: 'clear'}};
const buckets = new Map();
for (const m of mv) { const g = groupOf(m); if (!buckets.has(g)) buckets.set(g, []); buckets.get(g).push(m); }
for (const [g, list] of buckets) for (let i = 0; i < list.length; i += 3) {
  const grp = list.slice(i, i + 3);
  add(c, 'movers: ' + grp.map((m) => m.name).join(', '), scene(SETS[g], {props: grp.map((m, k) => ({prop: m.name, x: 360 + k * 600, y: m.y, scale: Math.round(m.scale * 0.5 * 100) / 100}))}), {t: 2});
}
add(c, 'mover path + ease (motorcade)', scene(SETS.road, {props: [{prop: 'sedan', x: 300, y: 800, scale: 1.1, move: {at: 0, x: 1500, ease: 'inout'}}]}), {t: 2});
add(c, 'fleet wedge (tanks)', scene({kind: 'battlefield_open', time: 'day', weather: 'clear'}, {props: [{prop: 'tank', x: 900, y: 800, scale: 0.9, fleet: {count: 5, layout: 'wedge'}}]}), {t: 2});
add(c, 'rider on a horse, gallop', scene(SETS.farm, {props: [{prop: 'riding_horse', x: 900, y: 800, scale: 1.1, gait: 'gallop', rider: {look: 'knight'}}]}), {t: 2});
add(c, 'prop act (windmill) and colour', scene(SETS.farm, {props: [{prop: 'windmill', x: 700, y: 800, scale: 1.2, act: {at: 0.5}}, {prop: 'tractor', x: 1350, y: 820, scale: 0.9, colour: '#b84a3a'}]}), {t: 2});
const PROPS_ALL = PROPS.filter((p) => !MOVERS.includes(p));
for (let i = 0; i < PROPS_ALL.length; i += 8) {
  const g = PROPS_ALL.slice(i, i + 8);
  add(c, 'props: ' + g.join(', '), scene({kind: 'interior', accent: 'none'}, {props: g.map((prop, k) => ({prop, x: 330 + (k % 4) * 420, y: k < 4 ? 400 : 780, scale: 0.9}))}), {t: 1.5});
}

// ================= 5 maps
c = CH[4];
const terrains = {us: {file: 'assets/maps/us.jpg', bounds: [-128, 22, -64, 52]}};
const V = (cx, cy, w) => ({center: [cx, cy], width: w});
const map = (extra) => ({template: 'map', terrain: 'us', view: {from: V(-96, 38, 62)}, ...extra});
add(c, 'map: slow push, pins, labels', map({view: {from: V(-96, 38, 62), to: V(-96, 38, 50)}, pins: [{at: 0.2, place: [-118, 36], label: 'Pin A'}, {at: 0.7, place: [-84, 40], label: 'Pin B', side: 'right'}], labels: [{at: 1, place: [-100, 30], text: 'Label', caps: true}]}), {t: 2.2});
add(c, 'map: regions with a mood face', map({regions: [{points: [[-122, 46], [-110, 46], [-110, 36], [-122, 36]], colour: '#d9825b', at: 0.2, face: {place: [-116, 41], size: 1, moods: [{at: 0.5, mood: 'worried'}]}}, {points: [[-90, 45], [-78, 45], [-78, 35], [-90, 35]], colour: '#6d9ed6', at: 0.6, face: {place: [-84, 40], moods: [{at: 0.9, mood: 'happy'}]}}]}), {t: 2});
add(c, 'map: routes with soldiers and ship tokens', map({routes: [{at: 0.2, dur: 1.5, points: [[-120, 34], [-104, 38], [-90, 42]], token: 'soldiers', arrow: true}, {at: 0.4, dur: 1.5, points: [[-80, 28], [-72, 36], [-68, 44]], token: 'ship', dashed: true, colour: '#2f6aa8'}]}), {t: 2.4});
add(c, 'map: events fight, fire, stamp, say', map({events: [{at: 0.2, place: [-106, 40], kind: 'fight'}, {at: 0.4, place: [-92, 34], kind: 'fire'}, {at: 0.6, place: [-80, 40], kind: 'stamp', text: 'Stamp'}, {at: 0.8, place: [-114, 32], kind: 'say', text: 'A line of speech'}]}), {t: 2});
add(c, 'map: inset picture', map({insets: [{at: 0.3, place: [-98, 38], file: pic(), caption: 'Inset: picture', width: 420}]}), {t: 2});
add(c, 'map: grey wash and pins', map({grey: {at: 0.2, amount: 0.8}, pins: [{at: 0.4, place: [-100, 40], label: 'Grey wash'}]}), {t: 2});
add(c, 'map: host Paige with poses', map({host: {outfit: 'suit_jacket', poses: [{at: 0.4, pose: 'point'}]}, pins: [{at: 0.4, place: [-96, 38], label: 'Host'}]}), {t: 2});
add(c, 'map: election colours and tally', map({election: {at: 0, values: {NY: '#3889bb', CA: '#dd8855', TX: '#dd8855', FL: '#3889bb', 'US-OH': '#3889bb'}, base: '#cfc6b0', stagger: 0.1, tally: {at: 0.4, need: 270, total: 538, sides: [{name: 'Side A', votes: 120, colour: '#3889bb'}, {name: 'Side B', votes: 98, colour: '#dd8855'}]}}}), {t: 2.6});
add(c, 'map: split screen', map({view: {from: V(-96, 38, 62)}, title: 'Left half', split: {view: {from: V(-84, 40, 30)}, title: 'Right half', markers: [{at: 0.3, kind: 'factory', place: [-84, 40]}]}}), {t: 2});
add(c, 'map: borders solid, disputed, historic', map({borders: [{at: 0.2, points: [[-120, 33], [-104, 38], [-90, 42]], style: 'solid'}, {at: 0.5, points: [[-118, 44], [-102, 40], [-88, 36]], style: 'disputed'}, {at: 0.8, points: [[-112, 27], [-96, 30], [-78, 34]], style: 'historic'}]}), {t: 2.4});
add(c, 'map: flows trade, money, people', map({flows: [{at: 0.2, dur: 1.5, points: [[-122, 36], [-100, 38], [-80, 40]], kind: 'trade', chip: 'trade', icon: 'ship'}, {at: 0.4, dur: 1.5, points: [[-120, 30], [-100, 34], [-82, 32]], kind: 'money'}, {at: 0.6, dur: 1.5, points: [[-118, 46], [-100, 44], [-80, 46]], kind: 'people', icon: 'train'}]}), {t: 2.4});
add(c, 'map: flows migration, troops, sanction, supply', map({flows: [{at: 0.2, dur: 1.5, points: [[-118, 28], [-100, 30], [-84, 26]], kind: 'migration', icon: 'plane'}, {at: 0.4, dur: 1.5, points: [[-120, 44], [-104, 44], [-90, 46]], kind: 'troops'}, {at: 0.6, dur: 1.5, points: [[-116, 34], [-98, 36], [-82, 38]], kind: 'sanction', chip: 'sanction'}, {at: 0.8, dur: 1.5, points: [[-112, 24], [-96, 26], [-76, 30]], kind: 'supply', icon: 'truck'}]}), {t: 2.6});
add(c, 'map: markers capital, battle, explosion, factory', map({markers: [{at: 0.2, kind: 'capital', place: [-120, 44], label: 'Capital'}, {at: 0.4, kind: 'battle', place: [-104, 40], pulse: true}, {at: 0.6, kind: 'explosion', place: [-92, 34]}, {at: 0.8, kind: 'factory', place: [-82, 42], label: 'Factory', side: 'right'}]}), {t: 2.4});
add(c, 'map: markers bank, ballot, tower', map({markers: [{at: 0.2, kind: 'bank', place: [-118, 36]}, {at: 0.4, kind: 'ballot', place: [-100, 32], label: 'Ballot'}, {at: 0.6, kind: 'tower', place: [-86, 38], pulse: true}]}), {t: 2});
add(c, 'map: numbered sequence', map({sequence: true, markers: [{place: [-118, 34], kind: 'number', n: 1, at: 0.2}, {place: [-100, 40], kind: 'number', n: 2, at: 0.5}, {place: [-82, 36], kind: 'number', n: 3, at: 0.8}]}), {t: 2.2});
add(c, 'map: lettering sea, region, city, along a curve', map({lettering: [{at: 0.2, text: 'Region', place: [-100, 44], style: 'region', size: 50}, {at: 0.4, text: 'City', place: [-84, 36], style: 'city'}, {at: 0.6, text: 'Sea lettering', along: [[-126, 26], [-118, 30], [-112, 24]], style: 'sea'}]}), {t: 2});
add(c, 'map: cast chips', map({chips: [{at: 0.2, place: [-118, 38], look: 'worker', name: 'Chip A'}, {at: 0.5, place: [-98, 40], look: 'banker', name: 'Chip B'}]}), {t: 2});
add(c, 'map: drawn city plan (no terrain)', {template: 'map', terrain: 'us', view: {from: V(-96, 38, 60)}, plan: {seed: 3, river: [[-112, 32], [-96, 38], [-82, 44]], parks: [[-100, 36]], wall: [[-108, 30], [-92, 30], [-92, 42], [-108, 42]]}}, {t: 2});

// ================= 6 charts and diagrams
c = CH[5];
const P3 = [{label: 'Part A', value: 5}, {label: 'Part B', value: 3}, {label: 'Part C', value: 2}];
const L4 = ['One', 'Two', 'Three', 'Four'], S2 = [{name: 'Series A', values: [3, 5, 2, 6]}, {name: 'Series B', values: [4, 2, 5, 3]}];
const AX = {xLabel: 'Axis X', yLabel: 'Axis Y'};
const NODES = [{id: 'a', label: 'Node A', prop: 'coin'}, {id: 'b', label: 'Node B', look: 'worker'}, {id: 'cc', label: 'Node C', prop: 'gavel_hand'}, {id: 'd', label: 'Node D', look: 'banker'}];
const LINKS = [{from: 'a', to: 'b', label: 'link'}, {from: 'b', to: 'cc'}, {from: 'cc', to: 'd'}, {from: 'a', to: 'd', dashed: true}];
const CHARTS = {
  bar: {labels: L4, series: [S2[0]], highlight: 1, ...AX}, hbar: {labels: L4, series: [S2[0]], ...AX}, grouped: {labels: L4, series: S2, ...AX}, stacked: {labels: L4, series: S2, ...AX},
  line: {labels: L4, series: S2, ...AX}, area: {labels: L4, series: [S2[0]], ...AX}, step: {labels: L4, series: [S2[1]], ...AX}, multiples: {labels: L4, series: S2, ...AX},
  scatter: {points: [{x: 1, y: 2}, {x: 2, y: 4}, {x: 3, y: 3}, {x: 4, y: 6, label: 'Point'}], ...AX},
  pie: {parts: P3}, donut: {parts: P3, centre: 'Donut'}, budget: {parts: P3}, bill_split: {parts: P3}, coin_split: {parts: P3}, funnel: {parts: [{label: 'Top', value: 9}, {label: 'Mid', value: 5}, {label: 'Low', value: 2}]}, pyramid: {parts: P3},
  coalition: {parts: [{label: 'Bloc A', value: 40}, {label: 'Bloc B', value: 25}, {label: 'Bloc C', value: 15}], majority: 51}, seats: {parts: [{label: 'Group A', value: 45}, {label: 'Group B', value: 38}, {label: 'Group C', value: 17}], majority: 51},
  waterfall: {steps: [{label: 'Start', value: 10}, {label: 'Up', value: 4}, {label: 'Down', value: -3}, {label: 'End', value: 11}], total: 'Total'},
  bullet: {items: [{label: 'Row A', value: 6, target: 8}, {label: 'Row B', value: 9, target: 7}]},
  margin: {sides: [{label: 'Side A', value: 52}, {label: 'Side B', value: 48}], total: 100}, ev_bar: {sides: [{label: 'Side A', value: 240}, {label: 'Side B', value: 200}], total: 538, need: 270},
  slope: {items: [{label: 'Item A', from: 3, to: 6}, {label: 'Item B', from: 5, to: 2}], fromLabel: 'Before', toLabel: 'After'}, swing: {items: [{label: 'Area A', from: 40, to: 46}, {label: 'Area B', from: 55, to: 49}], fromLabel: 'Before', toLabel: 'After'},
  table: {columns: ['Col A', 'Col B', 'Col C'], rows: [['a1', 'b1', 'c1'], ['a2', 'b2', 'c2'], ['a3', 'b3', 'c3']], highlight: [1, 1]},
  turnout: {value: 62, label: 'Turnout'}, gauge: {value: 70, min: 0, max: 100, label: 'Gauge'}, debt_clock: {from: 1000, to: 1400, label: 'Clock'},
  cash_pile: {items: [{label: 'Pile A', value: 240}, {label: 'Pile B', value: 90}], per: 1}, gold_stack: {items: [{label: 'Stack A', value: 8}, {label: 'Stack B', value: 3}], per: 1}, block_scale: {items: [{label: 'Block A', value: 12}, {label: 'Block B', value: 3}], per: 1},
  pay_gap: {ratio: 6, left: 'Side A', right: 'Side B'}, basket: {items: [{label: 'Item A', prop: 'coin', from: 2, to: 4}, {label: 'Item B', prop: 'coin_stack', from: 3, to: 5}], fromLabel: 'Before', toLabel: 'After'},
  shrinking_dollar: {fromLabel: 'Before', toLabel: 'After', value: 60},
  web: {nodes: NODES, links: LINKS}, org: {nodes: NODES, links: [{from: 'a', to: 'b'}, {from: 'a', to: 'cc'}, {from: 'cc', to: 'd'}]}, flowchart: {nodes: NODES, links: LINKS.slice(0, 3)}, cycle: {nodes: NODES, links: [{from: 'a', to: 'b'}, {from: 'b', to: 'cc'}, {from: 'cc', to: 'd'}, {from: 'd', to: 'a'}]}, steps: {nodes: NODES.slice(0, 3), links: [{from: 'a', to: 'b'}, {from: 'b', to: 'cc'}]}, network: {nodes: NODES, links: LINKS},
  tug_of_war: {left: {label: 'Side A', pull: 5}, right: {label: 'Side B', pull: 4}}, dominoes: {labels: ['One', 'Two', 'Three', 'Four', 'Five'], fallAt: 1},
  bridge: {load: [{label: 'Load A', value: 4}, {label: 'Load B', value: 3}], limit: 10},
  timeline: {events: [{date: 'Step 1', label: 'First'}, {date: 'Step 2', label: 'Second'}, {date: 'Step 3', label: 'Third'}]},
  before_after: {before: {title: 'Before', lines: ['Placeholder line']}, after: {title: 'After', lines: ['Placeholder line']}},
  said: {columns: [{name: 'Voice A', look: 'worker', lines: ['Placeholder line']}, {name: 'Voice B', look: 'banker', lines: ['Placeholder line']}]},
  cast_board: {people: [{look: 'worker', name: 'Person A', role: 'Role'}, {look: 'banker', name: 'Person B', role: 'Role'}, {look: 'doctor', name: 'Person C'}]},
};
for (const [type, spec] of Object.entries(CHARTS)) add(c, 'chart: ' + type, {template: 'explain', kind: 'chart', chart: {type, ...spec, start: 0.2}}, {dur: 3.5, t: 3.2});
add(c, 'explain: scale', {template: 'explain', kind: 'scale', left: {label: 'Side A', items: [{prop: 'coin'}, {prop: 'coin'}]}, right: {label: 'Side B', items: [{prop: 'coin_stack'}]}}, {t: 2.4});
add(c, 'explain: flow', {template: 'explain', kind: 'flow', sources: [{label: 'Source A', prop: 'coin'}, {label: 'Source B', prop: 'coin_stack'}], into: {label: 'Target'}}, {t: 2.4});
add(c, 'explain: stack', {template: 'explain', kind: 'stack', items: [{label: 'Layer A', value: 3}, {label: 'Layer B', value: 5}]}, {t: 2.4});
add(c, 'explain: versus', {template: 'explain', kind: 'versus', sides: [{title: 'Side A', look: 'worker'}, {title: 'Side B', look: 'banker'}]}, {t: 2.4});
add(c, 'explain: lineup', {template: 'explain', kind: 'lineup', people: [{look: 'worker', label: 'Person A'}, {look: 'banker', label: 'Person B'}, {look: 'doctor', label: 'Person C'}]}, {t: 2.4});
add(c, 'studio exhibit: diagram (cycle)', {template: 'studio', dress: 'board', exhibits: [{kind: 'diagram', chart: {type: 'cycle', nodes: NODES, links: [{from: 'a', to: 'b'}, {from: 'b', to: 'cc'}, {from: 'cc', to: 'd'}, {from: 'd', to: 'a'}]}, at: 0.3}]}, {t: 2.4});
add(c, 'studio exhibit: chart (bars)', {template: 'studio', dress: 'board', exhibits: [{kind: 'chart', title: 'Chart: bars', bars: [{label: 'Bar A', value: 4}, {label: 'Bar B', value: 7}, {label: 'Bar C', value: 2}], at: 0.3}]}, {t: 2.4});
add(c, 'studio exhibit: poll', {template: 'studio', dress: 'board', exhibits: [{kind: 'poll', title: 'Poll: placeholder', bars: [{label: 'Option A', value: 55}, {label: 'Option B', value: 45}], note: 'Placeholder note', at: 0.3}]}, {t: 2.4});
add(c, 'studio exhibit: count beside a picture of the number', {template: 'studio', dress: 'desk', exhibits: [{kind: 'count', value: 12, label: 'Count', at: 0.3, slot: 'small'}, {kind: 'icons', items: [{prop: 'coin'}, {prop: 'coin'}, {prop: 'coin_stack', label: 'Icon', crossed: true}], at: 0.6}]}, {t: 2.4});

// ================= 7 lettering
c = CH[6];
const base = () => scene({kind: 'oval_office', light: 'day'}, {actors: [{look: 'staffer', at: 'mark:desk_left'}, {look: 'businessman', at: 'mark:desk_right'}]});
add(c, 'tags: lower third, speech, thought, shout', {...base(), tags: [{at: 0.2, kind: 'lower_third', name: 'Name Tag', office: 'Office line', x: 90, y: 880}, {at: 0.5, kind: 'speech', text: 'Speech bubble', x: 560, y: 300}, {at: 0.8, kind: 'thought', text: 'Thought', x: 1000, y: 280, tail: 'right'}, {at: 1.1, kind: 'shout', text: 'Shout', x: 1450, y: 300}]});
add(c, 'tags: sticky, location, number, source', {...base(), tags: [{at: 0.2, kind: 'sticky', text: 'Sticky note', x: 300, y: 260}, {at: 0.5, kind: 'location', text: 'Location tag', x: 960, y: 120}, {at: 0.8, kind: 'number', text: '12', label: 'number tag', x: 1500, y: 300}, {at: 1.1, kind: 'source', text: 'Source line', x: 120, y: 1010}]});
add(c, 'marks: underline, circle, arrow, strike', {...base(), marks: [{at: 0.2, kind: 'underline', x: 480, y: 600}, {at: 0.5, kind: 'circle', x: 900, y: 520, w: 260, h: 140}, {at: 0.8, kind: 'arrow', x: 1300, y: 560, from: [1040, 330]}, {at: 1.1, kind: 'strike', x: 1500, y: 800, w: 260}]});
add(c, 'scene: labels, says, stamps, pills, date tag', {...base(), date: 'Date tag', labels: [{at: 0.2, x: 560, y: 420, text: 'Label A'}, {at: 0.5, x: 1380, y: 420, text: 'LABEL B', caps: true, tone: 'red'}], says: [{at: 0.8, actor: 0, text: 'A line of speech'}], stamps: [{text: 'STAMP', at: 1.1, x: 960, y: 700, tilt: -8}], pills: [{text: 'Pill', at: 1.2, x: 300, y: 900}]}, {t: 2});
const TC = [
  {type: 'quote', text: 'A placeholder quote about the engine.', author: 'Placeholder Author', role: 'Role line', look: 'senator'},
  {type: 'stat', value: '3 of 10', label: 'Placeholder stat', sub: 'Sub line', picture: {prop: 'coin', count: 3, of: 10}},
  {type: 'definition', term: 'Term', meaning: 'A placeholder meaning for the card.', kind: 'noun'},
  {type: 'question', text: 'A placeholder question?'},
  {type: 'then_now', then: {title: 'Then', lines: ['Placeholder line']}, now: {title: 'Now', lines: ['Placeholder line']}},
  {type: 'list', title: 'List: placeholder', items: ['Item one', 'Item two', 'Item three'], ticks: [0, 1]},
  {type: 'breaking', headline: 'Breaking: placeholder headline', kicker: 'Kicker', ticker: 'Placeholder ticker text runs along the bottom'},
  {type: 'docket', court: 'Court: placeholder', caseNo: 'No. 00-000', parties: ['Party A', 'Party B'], lines: ['Placeholder line'], stamp: 'FILED'},
  {type: 'ledger', title: 'Ledger: placeholder', rows: [{label: 'Row A', amount: '10', tone: 'green'}, {label: 'Row B', amount: '-4', tone: 'red'}], total: {label: 'Total', amount: '6'}},
];
for (const card of TC) add(c, 'text card: ' + card.type, {template: 'card', kind: 'text', card: {...card, at: 0.2}}, {t: 2.4});
for (const motif of ['candles', 'ballot', 'coin', 'gavel', 'flag', 'chain', 'none']) add(c, 'fact card motif: ' + motif, {template: 'card', kind: 'fact', text: 'Fact card: ' + motif, sub: 'Placeholder sub line', motif, at: 0.2}, {t: 2});
const DOC = ['letter', 'treaty', 'decree', 'contract', 'ledger_page', 'court_filing', 'bill', 'memo', 'receipt', 'report_cover'], ST = ['APPROVED', 'DENIED', 'CLASSIFIED', 'RECEIVED', 'PAID', 'VOID'];
DOC.forEach((type, i) => add(c, 'document: ' + type + (i < 6 ? ' + stamp ' + ST[i] : ''), {template: 'card', kind: 'document', desk: undefined, doc: {type, heading: 'Document: ' + type.replace('_', ' '), meta: ['To: Placeholder', 'Date: Placeholder'], lines: ['Placeholder line one of the page.', 'Placeholder line two of the page.', 'Placeholder line three.', 'Placeholder line four.'], ...(i === 0 ? {highlights: [{line: 1, from: 1, to: 3, at: 0.8}], signature: {name: 'Sign Name', at: 1.2}} : {}), ...(i === 1 ? {redactions: [{line: 1, from: 1, to: 3, label: true, at: 0.8}], aged: true} : {}), ...(i === 2 ? {torn: true} : {}), ...(i < 6 ? {stamps: [{text: ST[i], at: 1.4}]} : {}), at: 0.2}}, {t: 2.6}));
add(c, 'media: tv news', {template: 'card', kind: 'media', media: {type: 'tv_news', chyron: 'Chyron: placeholder headline', kicker: 'Kicker', ticker: 'Placeholder ticker text', look: 'anchor', live: true}}, {t: 2.4});
add(c, 'media: phone post', {template: 'card', kind: 'media', media: {type: 'phone_post', name: 'Name A', handle: 'handle_placeholder', text: 'Placeholder post text for the phone.', look: 'influencer_with_phone', stats: ['12 likes', '3 shares']}}, {t: 2.8});
add(c, 'media: post', {template: 'card', kind: 'media', media: {type: 'post', name: 'Name B', handle: 'handle_placeholder', text: 'Placeholder post text.', stats: ['4 replies']}}, {t: 2.8});
add(c, 'media: thread', {template: 'card', kind: 'media', media: {type: 'thread', title: 'Thread: placeholder', messages: [{text: 'First message', at: 0.3}, {me: true, text: 'Reply message', at: 0.9}, {text: 'Third message', at: 1.5}]}}, {t: 2.4});
add(c, 'media: front page', {template: 'card', kind: 'media', media: {type: 'front_page', paper: 'Paper Name', headline: 'Front page: placeholder headline', sub: 'Sub line', dateline: 'Dateline', columns: 3}}, {t: 2.4});
add(c, 'media: video call', {template: 'card', kind: 'media', media: {type: 'video_call', people: [{look: 'worker', name: 'Caller A'}, {look: 'banker', name: 'Caller B'}, {look: 'doctor', name: 'Caller C'}, {look: 'teacher', name: 'Caller D'}], speaking: 1}}, {t: 2.4});
add(c, 'media: search', {template: 'card', kind: 'media', media: {type: 'search', query: 'placeholder search query', results: ['Result one', 'Result two', 'Result three']}}, {t: 2.6});
add(c, 'media: podcast', {template: 'card', kind: 'media', media: {type: 'podcast', title: 'Podcast: placeholder', host: 'Host Name', look: 'columnist'}}, {t: 2.4});
add(c, 'studio exhibit: document scroll', {template: 'studio', dress: 'desk', exhibits: [{kind: 'document', look: 'scroll', heading: 'Document: scroll', lines: ['Placeholder line', 'Placeholder line'], at: 0.3}]}, {t: 2.2});
add(c, 'studio exhibit: document paper + certificate', {template: 'studio', dress: 'desk', exhibits: [{kind: 'document', look: 'paper', heading: 'Document: paper', lines: ['Placeholder line', 'Placeholder line'], highlight: 1, at: 0.3}, {kind: 'document', look: 'certificate', heading: 'Document: certificate', lines: ['Placeholder line'], slot: 'small', at: 0.8}]}, {t: 2.2});
add(c, 'studio exhibit: newspaper', {template: 'studio', dress: 'desk', exhibits: [{kind: 'newspaper', headline: 'Newspaper: placeholder', dateline: 'Dateline', file: pic(), caption: 'Caption', at: 0.3}]}, {t: 2.2});
add(c, 'studio exhibit: tv', {template: 'studio', dress: 'screen', exhibits: [{kind: 'tv', file: pic(), caption: 'TV: placeholder', label: 'LIVE', at: 0.3}]}, {t: 2.2});
add(c, 'studio exhibit: phone', {template: 'studio', dress: 'desk', exhibits: [{kind: 'phone', file: pic(), lines: ['Phone: placeholder'], time: '12:00', at: 0.3}]}, {t: 2.2});
add(c, 'studio exhibit: word, board, compare', {template: 'studio', dress: 'board', exhibits: [{kind: 'word', text: 'Word', sub: 'Sub', at: 0.3, slot: 'small'}, {kind: 'compare', panels: [{title: 'Panel A', lines: ['Placeholder'], colour: '#f2d6a2'}, {kind: 'x', title: 'Panel B', lines: ['Placeholder'], colour: '#bcd7f0'}].map(({kind, ...r}) => r), at: 0.8}]}, {t: 2.4});
add(c, 'studio exhibit: board text', {template: 'studio', dress: 'chalk', exhibits: [{kind: 'board', text: 'Board: placeholder', sub: 'Sub line', at: 0.3}, {kind: 'prop', prop: 'gavel_hand', at: 0.7, slot: 'small'}]}, {t: 2.2});
add(c, 'studio exhibit: mascots (flag-colour characters)', {template: 'studio', dress: 'clean', exhibits: [{kind: 'mascots', items: [{iso: 'FRA', colour: '#c8553d', name: 'Mascot A', mood: 'calm', at: 0.3}, {iso: 'JPN', colour: '#3d6fc8', name: 'Mascot B', mood: 'worried', at: 0.6}]}]}, {t: 2.2});
add(c, 'studio exhibit: guest (cast pack look)', {template: 'studio', dress: 'clean', exhibits: [{kind: 'guest', look: 'pack:anchor', name: 'Guest', pose: 'idle', at: 0.3}]}, {t: 2});

// ================= 8 picture treatments
c = CH[7];
const stud = (exhibits, extra = {}) => ({template: 'studio', dress: 'clean', exhibits, ...extra});
const pict = (look, extra = {}) => ({kind: 'picture', look, file: pic(), at: 0.3, caption: 'Look: ' + look, credit: 'Public domain placeholder', ...extra});
const LOOKS = [['plain'], ['polaroid', {sub: 'Sub line', date: 'Date'}], ['framed'], ['passport', {heading: 'identity', sub: 'Sub line'}], ['pinned'], ['film'], ['wanted', {heading: 'wanted', sub: 'Sub line'}], ['badge', {sub: 'Sub line'}], ['museum', {sub: 'Sub line', date: 'Date'}]];
for (const [look, ex] of LOOKS) add(c, 'picture look: ' + look, stud([pict(look, ex)]), {t: 3.4});
add(c, 'picture look: stack', stud([pict('stack', {file: undefined, files: [pic(), pic(), pic(), pic()]})]), {t: 3.6});
add(c, 'picture look: contact', stud([pict('contact', {file: undefined, files: [pic(), pic(), pic(), pic(), pic(), pic()], pick: 2})]), {t: 3.6});
add(c, 'picture look: compare', stud([pict('compare', {file: undefined, files: [pic(), pic()], labels: ['One', 'Two']})]), {t: 3.4});
add(c, 'picture look: wipe (before and after)', stud([pict('wipe', {file: undefined, files: [pic(), pic()], labels: ['Before', 'After']})]), {t: 2});
add(c, 'picture look: split', stud([pict('split', {labels: ['Left', 'Right']})]), {t: 3.4});
add(c, 'picture mark: arrow', stud([pict('plain', {marks: [{kind: 'arrow', from: [0.1, 0.15], to: [0.5, 0.45]}]})]), {t: 3.4});
add(c, 'picture mark: circle', stud([pict('plain', {marks: [{kind: 'circle', box: [0.42, 0.3, 0.16, 0.25]}]})]), {t: 3.4});
add(c, 'picture mark: magnifier', stud([pict('plain', {marks: [{kind: 'magnifier', box: [0.42, 0.3, 0.14, 0.2], zoom: 2.8}]})]), {t: 3.4});
add(c, 'picture mark: highlight', stud([pict('plain', {marks: [{kind: 'highlight', box: [0.2, 0.25, 0.5, 0.2]}]})]), {t: 3.4});
add(c, 'picture mark: blur', stud([pict('plain', {marks: [{kind: 'blur', box: [0.1, 0.3, 0.3, 0.4]}]})]), {t: 3.4});
add(c, 'picture mark: pins', stud([pict('plain', {marks: [{kind: 'pin', point: [0.3, 0.6], label: 'Pin A'}, {kind: 'pin', point: [0.72, 0.3], label: 'Pin B'}]})]), {t: 3.4});
add(c, 'picture: crop-in focus', stud([pict('plain', {focus: [0.3, 0.2, 0.4, 0.45]})]), {t: 3.4});
add(c, 'picture: ellipse cut-out', stud([pict('plain', {shape: 'ellipse', caption: 'Shape: ellipse'})]), {t: 3.4});
add(c, 'picture: sepia duotone', stud([pict('framed', {duotone: 'sepia', caption: 'Duotone: sepia'})]), {t: 3.4});
add(c, 'picture: ink duotone', stud([pict('polaroid', {duotone: 'ink', caption: 'Duotone: ink'})]), {t: 3.4});
const clipFile = existsSync(join(SRC, 'clips', 'original_bailout_purchase_4ac2148fb5cc.mp4')) ? 'original_bailout_purchase_4ac2148fb5cc.mp4' : 'globe_3dafdf66872b.mp4';
add(c, 'clip exhibit, wipe in', stud([{kind: 'clip', look: 'film', file: 'assets/clips/' + clipFile, from: 2, to: 8, at: 0.3, enter: 'wipe', caption: 'Clip: placeholder', credit: 'Public domain clip'}]), {t: 1.2});
add(c, 'photo exhibit: image, slot small, slide', stud([{kind: 'image', file: pic(), caption: 'Slot: small', slot: 'small', enter: 'slide', at: 0.3}, {kind: 'prop', prop: 'coin_stack', at: 0.9}]), {t: 2.4});
add(c, 'photo exhibit: images (swap)', stud([{kind: 'image', file: pic(), caption: 'First photo', at: 0.2, enter: 'flip'}, {kind: 'image', file: pic(), caption: 'Swapped in', at: 1.6, enter: 'swap'}]), {t: 2.8});
add(c, 'photo exhibit: images set', stud([{kind: 'images', items: [{file: pic(), caption: 'Image A'}, {file: pic(), caption: 'Image B'}, {file: pic(), caption: 'Image C'}], at: 0.3}]), {t: 2.4});
add(c, 'card photo: push, vignette, grain, date', {template: 'card', kind: 'photo', file: pic(), push: 0.02, vignette: true, grain: true, credit: 'Public domain placeholder', date: 'Date tag', caption: 'Card: photo'}, {t: 2.4});
add(c, 'card photo: duotone sepia, pan right', {template: 'card', kind: 'photo', file: pic(), duotone: 'sepia', pan: 'right', credit: 'Public domain placeholder'}, {t: 2.4});
add(c, 'card photo: duotone ink, pan left', {template: 'card', kind: 'photo', file: pic(), duotone: 'ink', pan: 'left', push: 0.012}, {t: 2.4});
add(c, 'card photo: plain', {template: 'card', kind: 'photo', file: pic(), duotone: 'none', caption: 'Card: photo plain, duotone none', at: 0.2}, {t: 2.4});
add(c, 'card: dated picture', {template: 'card', kind: 'dated', file: pic(), when: 'Date line', text: 'Placeholder caption for the dated card.', at: 0.2}, {t: 2.4});
add(c, 'card: book page', {template: 'card', kind: 'book', file: pic(), heading: 'Book: placeholder', lines: ['Placeholder line one', 'Placeholder line two'], at: 0.2}, {t: 2.4});
add(c, 'card: cutaway building', {template: 'card', kind: 'cutaway', heading: 'Cutaway: placeholder', roof: 'pitched', floors: [{label: 'Top floor', people: ['staffer'], prop: 'gavel_hand', at: 0.4}, {label: 'Middle floor', people: ['worker', 'banker'], at: 0.8}, {label: 'Ground floor', prop: 'coin_stack', at: 1.2}], at: 0.2}, {t: 2.6});
add(c, 'card: title card over a set', {template: 'card', kind: 'title', kicker: 'Kicker', title: 'Title card', sub: 'Placeholder sub line', set: {kind: 'exterior'}, at: 0.2}, {t: 2.4});
add(c, 'card: chapter scroll', {template: 'chapter', chapters: ['Chapter One', 'Chapter Two', 'Chapter Three'], index: 1, title: 'Chapter Two'}, {t: 2.4});

// ================= 9 Paige v2 and studio
c = CH[8];
const POSES = ['idle', 'point', 'present', 'shrug', 'up', 'think', 'point_right', 'point_up', 'both_arms_up', 'hand_to_chin', 'hand_on_hip', 'arms_crossed', 'count_1', 'count_2', 'count_3', 'count_4', 'count_5', 'facepalm', 'lean_in', 'step_back', 'wave'];
const BROWS = ['flat', 'up', 'worried', 'angry', 'sad', 'smug', 'surprised', 'soft'], FACES = ['plain', 'puff', 'laugh', 'sigh'];
const PROP6 = ['coin_stack', 'gavel_hand', 'ballot_paper', 'coin', 'law_book_stack', 'megaphone'];
POSES.forEach((pose, i) => add(c, `pose: ${pose}, brows ${BROWS[i % 8]}`, {template: 'studio', dress: ['clean', 'desk', 'board', 'chalk', 'screen'][i % 5], poses: [{at: 0, pose}], brows: [{at: 0, brows: BROWS[i % 8]}], talk: [[0.2, 2.6]], exhibits: [{kind: 'prop', prop: PROP6[i % 6], at: 0.4, slot: 'small'}]}, {t: 1.5}));
for (const o of ['default', 'suit_jacket', 'judge_robe', 'trench_coat', 'lab_coat', 'hard_hat', 'crown', 'winter_coat']) add(c, 'outfit: ' + o, {template: 'studio', dress: 'clean', outfit: o, poses: [{at: 0, pose: 'present'}], talk: [[0.2, 2.6]], exhibits: [{kind: 'prop', prop: 'coin_stack', at: 0.4, slot: 'small'}]}, {t: 1.5});
for (const f of FACES) add(c, 'face: ' + f, {template: 'studio', dress: 'desk', faces: [{at: 0, face: f}], poses: [{at: 0, pose: 'shrug'}], exhibits: [{kind: 'prop', prop: 'coin', at: 0.4, slot: 'small'}]}, {t: 1.5});
for (const d of ['clean', 'desk', 'board', 'chalk', 'screen']) add(c, 'dress: ' + d, {template: 'studio', dress: d, poses: [{at: 0, pose: 'point'}], exhibits: [{kind: 'prop', prop: 'gavel_hand', at: 0.4}]}, {t: 1.8});
add(c, 'scene: actor holds a prop and hands it over', scene({kind: 'oval_office', light: 'day'}, {actors: [{look: 'staffer', at: 'mark:desk_left'}, {look: 'senator', at: 'mark:desk_right'}], holds: [{prop: 'treaty_document', actor: 0, at: 0, give: [{at: 1.2, to: 1}]}]}), {t: 2.4});
add(c, 'glance toward the exhibit', {template: 'studio', dress: 'board', glance: true, poses: [{at: 0, pose: 'hand_to_chin'}], exhibits: [{kind: 'prop', prop: 'scales_of_justice', at: 0.3}]}, {t: 1.8});
add(c, 'studio stamps and pills', {template: 'studio', dress: 'desk', poses: [{at: 0, pose: 'point_right'}], exhibits: [{kind: 'prop', prop: 'treaty_document', at: 0.3}], stamps: [{text: 'STAMP', at: 0.8, x: 1400, y: 300, tilt: -6}], pills: [{text: 'Pill: placeholder', at: 1.2, x: 520, y: 900}]}, {t: 2});
for (const e of ['pop', 'slide', 'flip', 'swap', 'wipe']) add(c, 'exhibit enter: ' + e + ' in slot main', {template: 'studio', dress: 'clean', poses: [{at: 0, pose: 'present'}], exhibits: [{kind: 'prop', prop: 'coin_stack', at: 0.2, until: 1.2, slot: 'main'}, {kind: 'prop', prop: 'gavel_hand', at: 1.2, enter: e, slot: 'main'}]}, {t: 1.6});
add(c, 'slot small beside slot main', {template: 'studio', dress: 'screen', poses: [{at: 0, pose: 'arms_crossed'}], exhibits: [{kind: 'prop', prop: 'voting_booth', at: 0.2, slot: 'small'}, {kind: 'prop', prop: 'ballot_box_slot', at: 0.6, slot: 'main'}]}, {t: 1.8});

// ================= 10 transitions and camera
c = CH[9];
const A = (txt, set) => scene(set ?? {kind: 'exterior'}, {actors: [{look: 'worker', x: 700, scale: 1.1}, {look: 'banker', x: 1250, scale: 1.1}], labels: [{at: 0.1, x: 960, y: 200, text: txt}]});
const chain = [['cut', {out: 'cut'}], ['whip left', {out: 'whip', outDir: 'left'}], ['whip right', {out: 'whip', outDir: 'right'}], ['whip up', {out: 'whip', outDir: 'up'}], ['whip down', {out: 'whip', outDir: 'down'}], ['spotlight', {out: 'spotlight', outPoint: [0.7, 0.62]}], ['scroll', {out: 'scroll'}], ['fade_black', {out: 'fade_black'}], ['match', {out: 'match', outPoint: [0.7, 0.62], outSize: 140}], ['dip_white', {out: 'dip_white'}], ['pop_in', {out: 'pop_in', outPoint: [0.7, 0.55]}]];
const SETS2 = [{kind: 'exterior'}, {kind: 'interior', accent: 'window'}, {kind: 'capitol_dome', time: 'day'}, {kind: 'courtroom'}, {kind: 'suburb_street', time: 'golden'}, {kind: 'tv_studio'}];
chain.forEach(([label, o], i) => add(c, 'transition: ' + label + ' (shot ' + (i + 1) + ' of the chain, out to the next shot)', {...A('Transition: ' + label, SETS2[i % 6]), ...o}, {t: 2.9, pair: true}));
add(c, 'chain end (receives the last transition)', A('Chain end', SETS2[3]), {t: 1.5});
add(c, 'camera: push', scene({kind: 'executive_mansion', time: 'day'}, {actors: [{look: 'worker', x: 800}, {look: 'banker', x: 1150}], camera: {move: 'push', amount: 0.07}}), {dur: 3, t: 2.95});
add(c, 'camera: pull', scene({kind: 'palace', time: 'day'}, {actors: [{look: 'worker', x: 800}, {look: 'banker', x: 1150}], camera: {move: 'pull', amount: 0.06}}), {dur: 3, t: 2.95});
add(c, 'camera: push to a point', scene({kind: 'village_square', time: 'golden'}, {actors: [{look: 'farmer', x: 800}, {look: 'merchant', x: 1150}], camera: {move: 'push', amount: 0.07, to: [0.75, 0.6]}}), {dur: 3, t: 2.95});
add(c, 'camera: hold', scene({kind: 'bridge', time: 'dawn'}, {actors: [{look: 'worker', x: 800}], camera: {move: 'hold'}}), {t: 2.4});
add(c, 'camera: push on a studio picture', stud([pict('framed', {})], {camera: {move: 'push', amount: 0.05, at: 0, until: 3}}), {t: 2.95});

// ================= 11 flags
c = CH[10];
import {readFileSync as readFlagSrc} from 'node:fs';
// Every flag whose status is 'ok' in flags.tsx (the [VERIFY] ones are shown as a placeholder shot below).
const FLAGSRC = readFlagSrc(new URL('../../../engine/src/history/flags.tsx', import.meta.url), 'utf8');
const OK = [...FLAGSRC.matchAll(/^  ([A-Z]{2}): \{name:'[^']*', ratio:'[^']*', status:'ok'/gm)].map(m => m[1]);
// The pole flag is drawn small by the engine (about 8% of the frame), so each flag shot pushes the camera to the pole at the
// engine's largest amount, puts two people beside it, and carries a big label (no engine change).
const FLAGSET = ['capitol_dome', 'embassy_gate', 'parliament_square', 'executive_mansion'];
const flagShot = (code, i, extra = {}) => scene({kind: FLAGSET[i % 4], flag: code, time: 'day', weather: 'clear'}, {actors: [{look: 'staffer', at: 'mark:near_right'}, {look: 'gentleman', at: 'mark:right'}], camera: {move: 'push', amount: 0.14, to: [0.9, 0.3]}, ...extra});
OK.forEach((code, i) => add(c, 'flag: ' + code, flagShot(code, i, {labels: [{at: 0.2, x: 960, y: 150, text: 'Flag: ' + code, caps: true}]}), {t: 2.9}));
add(c, 'flag: ES is a [VERIFY] simplified emblem (stand-in coat of arms)', flagShot('ES', 1, {labels: [{at: 0.2, x: 960, y: 150, text: '[VERIFY] simplified emblem', caps: true, tone: 'red'}]}), {t: 2.9});
// Big flag: fills most of the frame (flagSize: 'big'), no pole.
add(c, 'flag size: big', scene({kind: 'capitol_dome', flag: 'FR', flagSize: 'big', time: 'day', weather: 'clear'}, {actors: [{look: 'staffer', at: 'mark:near_right'}], labels: [{at: 0.2, x: 960, y: 150, text: 'Flag size: big', caps: true}]}), {t: 2.9});

words.push({word: 'zzend', start: clock + 0.1, end: clock + 0.4});
// ---- write
mkdirSync(join(ROOT, 'assets', 'images'), {recursive: true}); mkdirSync(join(ROOT, 'assets', 'maps'), {recursive: true}); mkdirSync(join(ROOT, 'assets', 'clips'), {recursive: true});
for (const f of used) copyFileSync(join(imgDir, f), join(ROOT, 'assets', 'images', f));
copyFileSync(join(SRC, 'maps', 'us.jpg'), join(ROOT, 'assets', 'maps', 'us.jpg'));
copyFileSync(join(SRC, 'clips', clipFile), join(ROOT, 'assets', 'clips', clipFile));
const standins = Object.fromEntries(GARM.map((g) => ['garment_' + g, {name: 'Garment: ' + g, base: 'worker_blue_collar', source: 'engine placeholder (invented stand-in for wardrobe)', tag: 'never', recipe: {garment: g}}]));
writeFileSync(join(ROOT, 'beats.json'), '{\n"words": "words.json",\n"standins": ' + JSON.stringify(standins) + ',\n"terrains": ' + JSON.stringify(terrains) + ',\n"shots": [\n' + rows.map((r) => JSON.stringify(r)).join(',\n') + '\n]}\n');
writeFileSync(join(ROOT, 'words.json'), JSON.stringify(words));
writeFileSync(join(ROOT, 'showcase_index.json'), JSON.stringify({chapters: CH, shots: index}, null, 0));
console.log('shots', rows.length, 'pictures', used.length, 'of', pool.length, 'seconds', clock);
