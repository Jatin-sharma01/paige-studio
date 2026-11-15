import type {Exhibit, Shot, StudioShot} from '../src/history/types';

// T13 proof data: one fixture per treatment. Pictures come from projects/obama_bailout/assets (serve with --public-dir=projects/obama_bailout).
const I = (n: string) => `assets/images/${n}`;
const P = {
  bernanke: I('ben_bernanke_portrait_2008.jpg'), paulson: I('henry_paulson_portrait_2008.jpg'), capitol: I('us_capitol_dome_2009.jpg'), lehman: I('lehman_brothers_sign_sept2008.jpg'),
  factory: I('shuttered_factory_2008.jpg'), line: I('unemployment_line_2009.jpg'), aig: I('aig_headquarters_2008.jpg'), sign: I('foreclosure_sign_2009.jpg'), cabinet: I('bush_cabinet_room_summit_2008.jpg'),
  mccain: I('john_mccain_portrait_2008.jpg'), obama: I('obama_2008_campaign_portrait.jpg'), gm: I('gm_chrysler_factory_2008.jpg'), palin: I('sarah_palin_governor_portrait_2008.jpg'),
};
const CLIP = 'assets/clips/original_bailout_purchase_4ac2148fb5cc.mp4';
const studio = (exhibits: Exhibit[], extra: Partial<StudioShot> = {}): StudioShot => ({template: 'studio', dur: 9, dress: 'clean', exhibits, ...extra});
const pic = (look: string, extra: Record<string, unknown> = {}): Exhibit => ({kind: 'picture', look, file: P.bernanke, at: 0.3, credit: 'public domain, US government', ...extra} as Exhibit);

export type Fixture = {key: string; label: string; shot: Shot; t: number};
const T = 6.2; // late enough that every mark and wipe has finished
export const FIXTURES: Fixture[] = [
  {key: 'fullframe', label: 'fullframe', t: 4, shot: {template: 'card', kind: 'photo', dur: 9, file: P.capitol, push: 0.02, vignette: true, grain: true, credit: 'US Capitol, 2009', date: 'Sept 2008'} as Shot},
  {key: 'fullframe_sepia', label: 'duotone sepia', t: 4, shot: {template: 'card', kind: 'photo', dur: 9, file: P.lehman, duotone: 'sepia', pan: 'right', credit: 'Lehman sign'} as Shot},
  {key: 'fullframe_ink', label: 'duotone ink', t: 4, shot: {template: 'card', kind: 'photo', dur: 9, file: P.factory, duotone: 'ink', pan: 'left', push: 0.012} as Shot},
  {key: 'polaroid', label: 'polaroid', t: T, shot: studio([pic('polaroid', {caption: 'Ben Bernanke', sub: 'Fed chair, 2008', date: '2008'})])},
  {key: 'framed', label: 'framed painting', t: T, shot: studio([pic('framed', {file: P.capitol, caption: 'The Capitol, 2009'})])},
  {key: 'passport', label: 'passport photo', t: T, shot: studio([pic('passport', {file: P.paulson, heading: 'identity', caption: 'Henry Paulson', sub: 'Treasury Secretary'})])},
  {key: 'pinned', label: 'pinned on corkboard', t: T, shot: studio([pic('pinned', {file: P.aig, caption: 'AIG, Sept 2008'})])},
  {key: 'film', label: 'film still', t: T, shot: studio([pic('film', {file: P.cabinet, caption: 'Cabinet Room, 2008'})])},
  {key: 'wanted', label: 'wanted poster', t: T, shot: studio([pic('wanted', {file: P.mccain, caption: 'John McCain', sub: 'sample line', heading: 'wanted'})])},
  {key: 'badge', label: 'id badge', t: T, shot: studio([pic('badge', {file: P.obama, caption: 'Barack Obama', sub: 'senator'})])},
  {key: 'museum', label: 'museum label', t: T, shot: studio([pic('museum', {file: P.lehman, caption: 'Lehman sign', sub: 'photograph, 2008', date: 'September 2008'})])},
  {key: 'stack', label: 'photo stack', t: T + 1, shot: studio([pic('stack', {file: undefined, files: [P.factory, P.line, P.sign, P.gm, P.aig], caption: 'the cost', credit: undefined})])},
  {key: 'contact', label: 'contact sheet', t: T + 1, shot: studio([pic('contact', {file: undefined, files: [P.bernanke, P.paulson, P.mccain, P.obama, P.palin, P.cabinet], pick: 2, caption: 'one of six'})])},
  {key: 'compare', label: 'side by side', t: T, shot: studio([pic('compare', {file: undefined, files: [P.factory, P.gm], labels: ['closed', 'open'], caption: 'two plants'})])},
  {key: 'wipe', label: 'before / after wipe', t: 2.0, shot: studio([pic('wipe', {file: undefined, files: [P.factory, P.gm], labels: ['before', 'after']})])},
  {key: 'split', label: 'split portrait', t: T, shot: studio([pic('split', {file: P.paulson, labels: ['then', 'now']})])},
  {key: 'arrows', label: 'arrow', t: T, shot: studio([pic('plain', {file: P.lehman, marks: [{kind: 'arrow', from: [0.1, 0.15], to: [0.5, 0.45]}]})])},
  {key: 'circle', label: 'circle', t: T, shot: studio([pic('plain', {file: P.cabinet, marks: [{kind: 'circle', box: [0.42, 0.3, 0.16, 0.25]}]})])},
  {key: 'magnifier', label: 'magnifier', t: T, shot: studio([pic('plain', {file: P.cabinet, marks: [{kind: 'magnifier', box: [0.42, 0.3, 0.14, 0.2], zoom: 2.8}]})])},
  {key: 'highlight', label: 'highlight box', t: T, shot: studio([pic('plain', {file: P.sign, marks: [{kind: 'highlight', box: [0.2, 0.25, 0.5, 0.2]}]})])},
  {key: 'blur', label: 'blur-out box', t: T, shot: studio([pic('plain', {file: P.line, marks: [{kind: 'blur', box: [0.1, 0.3, 0.3, 0.4]}]})])},
  {key: 'pins', label: 'label pins', t: T, shot: studio([pic('plain', {file: P.aig, marks: [{kind: 'pin', point: [0.3, 0.6], label: 'lobby'}, {kind: 'pin', point: [0.72, 0.3], label: 'tower'}]})])},
  {key: 'focus', label: 'crop-in on region', t: T, shot: studio([pic('plain', {file: P.cabinet, focus: [0.3, 0.2, 0.4, 0.45]})])},
  {key: 'cutout', label: 'cut-out portrait', t: T, shot: studio([pic('plain', {file: P.paulson, shape: 'ellipse', caption: 'Henry Paulson'})])},
  {key: 'clip_wipe', label: 'clip, wipe in', t: 0.85, shot: studio([{kind: 'clip', look: 'film', file: CLIP, from: 2, to: 8, at: 0.5, enter: 'wipe', caption: 'real footage', credit: 'public domain clip'} as Exhibit])},
  {key: 'slot_slide', label: 'photo: slot small + slide', t: 3, shot: studio([{kind: 'image', file: P.factory, caption: 'in the corner', slot: 'small', enter: 'slide', at: 0.3} as Exhibit, {kind: 'prop', prop: 'coin_stack', at: 1.2, label: 'main exhibit'} as Exhibit])},
  {key: 'swap_flip', label: 'photo: enter swap + flip', t: 4.4, shot: studio([{kind: 'image', file: P.line, caption: 'first photo', at: 0.3, enter: 'flip'} as Exhibit, {kind: 'image', file: P.gm, caption: 'swapped in', at: 2.4, enter: 'swap'} as Exhibit])},
  {key: 'plain_legacy', label: 'old image exhibit', t: 3, shot: studio([{kind: 'image', file: P.sign, caption: 'unchanged path', at: 0.3} as Exhibit])},
];

