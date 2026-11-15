// Sheet rules set by the owner on 15 Nov 2026 after looking at stills. Each returns "shot N: ..." lines that
// cli/historyBeats.ts prints as ERROR (exit code 1). Pure: reads the sheet only, renders nothing.
import {ROOMS, isRoom, roomMarks} from './roomRecipes';
import {packEntry} from './castPack';

const RETIRED_LOOKS = ['voter', 'voter_f'];
const SEAT_PROPS = ['sofa', 'bed', 'hospital_bed', 'throne', 'chair', 'bench', 'stool', 'booth'];
const SEAT_REACH = 120; // px: a sitting actor must stand within this of a seat
const SITTING_ACTIONS = ['sit', 'collapse_relieved'];

type Loose = Record<string, any>;

const setOf = (sheet: Loose, shot: Loose): Loose | undefined => (typeof shot.set === 'string' ? sheet.sets?.[shot.set] : shot.set);

// x positions of the seats a shot provides: seat items of a room set plus seat props placed in the shot
function seatXs(set: Loose | undefined, shot: Loose): number[] {
  const xs: number[] = [];
  if (set && isRoom(set as {kind: string})) {
    for (const m of Object.values(roomMarks(set.kind as keyof typeof ROOMS))) if (m.sit) xs.push(m.x);
  }
  for (const p of (shot.props ?? []) as Loose[]) if (SEAT_PROPS.includes(String(p.prop)) && typeof p.x === 'number') xs.push(p.x);
  return xs;
}

const isSitting = (a: Loose): boolean => a.sit === true || ((a.actions ?? []) as Loose[]).some((x) => SITTING_ACTIONS.includes(String(x.do).split(':')[0]));

function looksIn(value: unknown, out: string[] = []): string[] {
  if (Array.isArray(value)) value.forEach((v) => looksIn(v, out));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) { if (k === 'look' && typeof v === 'string') out.push(v); else looksIn(v, out); }
  return out;
}

export function sheetRuleErrors(sheet: Loose): string[] {
  const errors: string[] = [];
  for (const [name, set] of Object.entries((sheet.sets ?? {}) as Loose)) {
    if (set?.kind === 'interior') errors.push(`set "${name}": plain box room is retired; use a drawn place or a studio explainer`);
  }
  ((sheet.shots ?? []) as Loose[]).forEach((shot, i) => {
    const n = i + 1;
    const set = setOf(sheet, shot);
    if (set?.kind === 'interior') errors.push(`shot ${n}: plain box room is retired; use a drawn place or a studio explainer`);
    for (const look of new Set(looksIn(shot))) if (RETIRED_LOOKS.includes(look)) errors.push(`shot ${n}: unknown look "${look}" (retired 15 Nov 2026; use an ordinary-person look from the cast pack, e.g. pack:voter_old)`);
    // a cast-pack name that does not exist crashes the player (black picture, no sound)
    for (const look of new Set(looksIn(shot))) if (look.startsWith('pack:') && !packEntry(look)) errors.push(`shot ${n}: unknown cast-pack look "${look}"`);
    // a scene's push is the end zoom (1.04 to 1.14); a value under 1 shrinks the picture onto a black frame
    if (shot.template === 'scene' && typeof shot.push === 'number' && (shot.push < 1 || shot.push > 1.2)) errors.push(`shot ${n}: scene push ${shot.push} must be between 1 and 1.2`);
    const seats = seatXs(set, shot);
    ((shot.actors ?? []) as Loose[]).forEach((a, j) => {
      if (!isSitting(a) || (typeof a.at === 'string' && a.at.startsWith('mark:seat_'))) return;
      const x = typeof a.x === 'number' ? a.x : 960;
      if (!seats.some((sx) => Math.abs(sx - x) <= SEAT_REACH)) errors.push(`shot ${n}: actors[${j}] (${a.look}) sits at x ${x} with no seat within ${SEAT_REACH} px (set provides ${seats.length ? 'seats at x ' + seats.join(', ') : 'no seat'}); stand them or add a chair, sofa or bench prop`);
    });
  });
  return errors;
}
