import type {CharacterLook} from '../characters/OriginalCharacter';
import {broadTorsoPath} from './bodyShape';

/** Right-facing profile artwork. Mirror the whole actor to face left.
 * The visible torso is the SIDE panel: the shirt, fastening and lapel belong
 * at its forward edge, never on an imaginary front-facing chest centreline.
 * Head attention turns do not change this body view.
 */
export const ProfileCoat = ({look}: {look: CharacterLook}) => {
  const broad = look.build === 'broad';
  const long = look.build === 'longcoat';
  const shape = broad
    ? broadTorsoPath('coat')
    : long
    ? 'M-22 366 Q-43 393 -35 451 L-52 610 Q-5 626 48 607 L28 451 L23 398 Q19 375 8 366Z'
    : 'M-25 366 Q-47 393 -38 445 L-45 538 Q-5 556 40 534 L27 405 Q22 374 8 366Z';
  const edge = broad ? 36 : long ? 29 : 30;
  const hem = long ? 608 : 537;
  return <g>
    <path d={shape} fill={look.coat}/>
    {/* A restrained side-plane shadow and back vent, not a second lapel. */}
    <path d={long
      ? 'M-31 416 Q-24 469 -32 524 L-47 607 Q-30 614 -17 615 L-17 510Z'
      : broad
      ? 'M-36 409Q-31 450-29 479L-31 534L-19 538Q-24 488-20 444Z'
      : 'M-33 414 Q-27 470 -32 537 L-17 543 Q-21 493 -15 451Z'}
      fill="#211e29" opacity={0.12} stroke="none"/>
    {/* Only the collar aperture is visible from a strict side view. */}
    <path d="M8 367 L18 376 L23 399 L15 390Z" fill={look.shirt} strokeWidth={1.5}/>
    {look.tie && <path d="M15 375l4 2 2 11-3-1Z" fill={look.tie} strokeWidth={.8}/>}
    {/* One near collar leaf covers the tie below the collar in this view. */}
    <path d="M5 369 L17 373 L25 391 L18 399 L11 382Z" fill={look.coat} strokeWidth={1.7}/>
    {look.lapelPin && <circle cx={18.5} cy={387} r={3.4} fill="#d8ac5c" strokeWidth={1.2}/>}
    <path d={`M24 401 Q${edge-5} 424 ${edge-3} 452 L${edge} ${hem-10}`}
      fill="none" stroke="#302b31" strokeWidth={1.5} opacity={0.65}/>
    {/* A single side pocket follows the panel, with subtle stitching. */}
    <path d={long ? 'M-24 515L-6 510L-5 516L-23 521Z' : 'M-23 487L-5 483L-4 489L-22 493Z'}
      fill={look.coat} stroke="#302b31" strokeWidth={1.2} opacity={0.8}/>
    <path d={long ? 'M-23 517 L-8 513' : 'M-22 489 L-7 486'}
      fill="none" stroke="#f2dfce" strokeWidth={1} opacity={0.3}/>
    <path d={long ? 'M-31 572 L-36 610' : broad ? 'M-29 516L-31 534' : 'M-29 519 L-31 540'}
      fill="none" stroke="#302b31" strokeWidth={1.4} opacity={0.6}/>
    <path d={long?'M-42 602Q-5 617 38 599':'M-36 531Q-5 547 31 528'}
      fill="none" stroke="#f2dfce" strokeWidth={1} opacity={0.22}/>
    <path d={broad?'M-32 391Q-22 380-12 377':'M-28 399Q-18 390-10 391'} fill="none" stroke="#302b31" strokeWidth={1.2} opacity={0.3}/>
  </g>;
};
