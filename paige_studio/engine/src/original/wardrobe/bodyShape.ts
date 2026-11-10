/** Shared broad profile anatomy. Garment hem/drape can change without
 * restoring the earlier hunched back or disconnected shoulder shelf.
 */
export function broadTorsoPath(garment:'coat'|'shirt'|'tunic') {
  const [left,hem,curve,right,frontHem]=garment==='coat'?[-40,536,550,47,533]:
    garment==='tunic'?[-48,582,597,43,579]:[-38,535,550,43,532];
  return `M-14 367C-26 370-37 382-40 405C-43 432-40 458-38 483L${left} ${hem}Q2 ${curve} ${right} ${frontHem}L41 442C38 404 27 380 12 367Z`;
}
export const sleeveCapDepth=(build:'tailored'|'broad'|'longcoat')=>build==='broad'?14:0;
