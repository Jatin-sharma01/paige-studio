// What a NAMED real person wears on screen. The rule (owner, 14 Nov 2026): a named real person gets their own registered
// look, or an explicit per-person entry, or the plain-clothes dress of their documented role (the title the script gives
// them), or a neutral suit. Never a costume, hat or role dress guessed from a nearby keyword. Unnamed role actors ("the
// senators", "a banker") are not covered: they are not a real person.
import {CAST_PACK} from '../castPack';

// People with their own drawn look (Cast.tsx). Everyone else is a stand-in.
export const OWN_LOOKS: Record<string, string> = {obama: 'obama', trump: 'trump'};
// Explicit per-person dress, by lower-case full name. Empty on purpose: add a line only when the owner approves it.
export const PERSON_DRESS: Record<string, string> = {};
// Explicit per-role dress, from the title the script itself gives the person. Anything not listed gets the neutral suit.
export const ROLE_DRESS: [RegExp, string][] = [
  [/^vice president$/i, 'pack:vice_president'], [/^president$/i, 'pack:head_of_state_modern'], [/^(senator|sen\.)$/i, 'pack:senator'],
  [/^(governor|gov\.)$/i, 'pack:governor'], [/^(treasury secretary|secretary)$/i, 'pack:cabinet_minister'],
  [/^(speaker|rep\.|representative|congressman|congresswoman|majority leader|minority leader)$/i, 'pack:congressman'],
  [/^justice$/i, 'pack:supreme_court_justice'], [/^judge$/i, 'pack:judge'], [/^general$/i, 'pack:general_modern'], [/^first lady$/i, 'pack:first_lady_or_spouse'],
];
// The neutral plain-clothes stand-in: a suit jacket, a folder, no hat, no uniform, no robe.
export const NEUTRAL_DRESS = 'pack:aide_with_folder';
// Everything that can ever dress a named real person.
export const ALLOWED_NAMED = new Set<string>([NEUTRAL_DRESS, ...ROLE_DRESS.map((r) => r[1]), ...Object.values(PERSON_DRESS), ...Object.values(OWN_LOOKS)]);

export type Dressed = {look: string; variant?: 'female'};
export function dressFor(name: string, office: string | undefined, female: boolean): Dressed {
  const own = OWN_LOOKS[name.split(' ').at(-1)!.toLowerCase()];
  if (own) return {look: own};
  const person = PERSON_DRESS[name.toLowerCase()];
  const role = person ?? ROLE_DRESS.find(([re]) => office && re.test(office))?.[1];
  const look = role ?? NEUTRAL_DRESS;
  return {look, ...(female && look.startsWith('pack:') && Object.hasOwn(CAST_PACK, look.slice(5)) ? {variant: 'female' as const} : {})};
}
// True when `look` may dress this named person. The check the scaffolder tests run over every draft.
export function dressAllowed(name: string, office: string | undefined, look: string): boolean {
  const want = dressFor(name, office, false).look;
  return look === want || look === NEUTRAL_DRESS && !PERSON_DRESS[name.toLowerCase()] ;
}
