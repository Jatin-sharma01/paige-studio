import {CAST_PACK, CAST_SKINS, type CastEra} from './castPack';
// Preserve the historical meaning of colliding legacy names.
const legacyEras: Record<string, CastEra> = {senator:'ancient', farmer:'medieval', queen:'medieval', merchant:'early_modern', scribe:'ancient', doctor:'modern'};
const eras: CastEra[] = ['ancient','medieval','early_modern','1800s','1900s','modern'];
export function castPackWarnings(shots: readonly unknown[]): string[] {
  const warnings: string[] = [];
  shots.forEach((value, i) => {
    const s = value as {set?: {era?: string; accent?: string}; actors?: {look:string; skin?:string; build?:string; variant?:string}[]; crowd?: {look:string}; exhibits?: {kind:string;look?:string;skin?:string;build?:string;variant?:string}[]};
    const era = s.set?.era ?? ({egypt:'ancient',rome:'ancient',medieval:'medieval'} as Record<string,string>)[s.set?.accent ?? ''];
    if (era && !eras.includes(era as CastEra)) warnings.push(`shot ${i+1}: set.era ${era} is unknown`);
    const actors = [...(s.actors ?? []), ...(s.crowd ? [s.crowd] : []), ...(s.exhibits ?? []).filter(e => e.kind === 'guest')];
    actors.forEach((a, j) => {
      if (!a.look) return;
      const row = CAST_PACK[a.look.replace(/^pack:/,'')];
      const actorEra = a.look.startsWith('pack:') ? row?.era : legacyEras[a.look] ?? row?.era;
      if (era && actorEra && actorEra !== era && !(era === 'modern' && actorEra === '1900s')) warnings.push(`shot ${i+1}: era mismatch: actor ${j+1} ${a.look} (${actorEra}) in ${era} set`);
      const use = a as {skin?:string;build?:string;variant?:string};
      if (use.skin && !(use.skin in CAST_SKINS)) warnings.push(`shot ${i+1}: actor ${j+1} skin ${use.skin} is unknown`);
      if (use.build && !['slim','average','broad'].includes(use.build)) warnings.push(`shot ${i+1}: actor ${j+1} build ${use.build} is unknown`);
      if (use.variant && !['base','female','alternate'].includes(use.variant)) warnings.push(`shot ${i+1}: actor ${j+1} variant ${use.variant} is unknown`);
    });
  });
  return warnings;
}
