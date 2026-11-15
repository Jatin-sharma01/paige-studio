import {cancelRender, continueRender, delayRender} from 'remotion';

// The three extra faces of the lettering layer, all SIL Open Font License 1.1 (licence texts sit beside the
// files in engine/assets/fonts). Patrick Hand, the hand-lettered face, is loaded by Player.tsx as before.
//   headline  PT Serif (bold, italic)      Copyright ParaType Ltd.
//   small     PT Sans (regular, bold)      Copyright ParaType Ltd.
//   mono      Courier Prime (regular, bold) Copyright The Courier Prime Project Authors
// Loaded once when this module is first imported in a browser; a render waits for them. In Node (tests,
// the beats command) nothing happens.
const FILES: [family: string, file: URL, weight: string, style: string][] = [
  ['PT Serif', new URL('../../assets/fonts/PT_Serif-Web-Bold.ttf', import.meta.url), '700', 'normal'],
  ['PT Serif', new URL('../../assets/fonts/PT_Serif-Web-Italic.ttf', import.meta.url), '400', 'italic'],
  ['PT Sans', new URL('../../assets/fonts/PT_Sans-Web-Regular.ttf', import.meta.url), '400', 'normal'],
  ['PT Sans', new URL('../../assets/fonts/PT_Sans-Web-Bold.ttf', import.meta.url), '700', 'normal'],
  ['Courier Prime', new URL('../../assets/fonts/CourierPrime-Regular.ttf', import.meta.url), '400', 'normal'],
  ['Courier Prime', new URL('../../assets/fonts/CourierPrime-Bold.ttf', import.meta.url), '700', 'normal'],
];
export const FONT_FAMILIES = ['PT Serif', 'PT Sans', 'Courier Prime'] as const;

if (typeof document !== 'undefined' && typeof FontFace !== 'undefined') {
  const handle = delayRender('Loading lettering fonts');
  Promise.all(FILES.map(([family, file, weight, style]) => new FontFace(family, `url(${file.href})`, {weight, style}).load().then((face) => (document.fonts as unknown as Set<FontFace>).add(face))))
    .then(() => continueRender(handle))
    .catch((e) => cancelRender(e));
}
