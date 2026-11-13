import {readFileSync,existsSync,writeFileSync} from 'node:fs';
import {dirname,resolve,relative,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';

export type OriginalEntry={id:string;category:string;label:string;flag:string;composition:string;output:string;
  source:string;parts:string[];tests:string[];limits:string;status:string;previewFrames?:number};
export type OriginalCatalog={version:number;sourceRoot:string;outputRoot:string;entries:OriginalEntry[]};
export const ORIGINAL_ROOT=resolve(dirname(fileURLToPath(import.meta.url)),'..');
export const ORIGINAL_CATALOG=JSON.parse(readFileSync(resolve(ORIGINAL_ROOT,'library/original/catalog.json'),'utf8')) as OriginalCatalog;

export function originalCatalogErrors() {
  const errors:string[]=[],entrySource=readFileSync(resolve(ORIGINAL_ROOT,'engine/previews/original_entry.tsx'),'utf8');
  for(const key of ['id','flag','composition','output'] as const) {
    const values=ORIGINAL_CATALOG.entries.map(e=>e[key]);
    if(new Set(values).size!==values.length) errors.push(`Duplicate ${key}`);
  }
  for(const e of ORIGINAL_CATALOG.entries) {
    for(const path of [e.source,...e.parts,...e.tests]) {
      const rel=relative(ORIGINAL_ROOT,resolve(ORIGINAL_ROOT,path));
      if(isAbsolute(path) || rel.startsWith('..') || !existsSync(resolve(ORIGINAL_ROOT,path))) errors.push(`${e.id}: invalid/missing source ${path}`);
    }
    if(!entrySource.includes(`id="${e.composition}"`)) errors.push(`${e.id}: composition not registered`);
    if(!/^--[a-z-]+$/.test(e.flag) || !/^[a-z0-9_]+\.mp4$/.test(e.output)) errors.push(`${e.id}: invalid flag/output`);
  }
  for(const id of entrySource.matchAll(/id="([^"]+)"/g)) {
    if(!ORIGINAL_CATALOG.entries.some(e=>e.composition===id[1])) errors.push(`Composition absent from catalogue: ${id[1]}`);
  }
  return errors;
}
export function originalIndex(entries=ORIGINAL_CATALOG.entries) {
  const lines=['# Original animation catalogue','','Generated from `library/original/catalog.json`. Run `npm run animationcatalog -- --write-index` after changing the catalogue.',
    '','Entries are prototype/study assets with documented limits. Reviewed clips can be installed and assigned through existing production video layers; no new scene schema is required. Source files are permanent shared code; MP4 previews are regenerable output.',
    '','Find by category: `npm run animationcatalog -- --category transport`. Search: `npm run animationcatalog -- --search paper`. Validate: `npm run animationcatalog -- --check`.',
    '','## Folder map','','| Category | Source folder |','|---|---|',
    '| Characters | `engine/src/original/characters/` |','| Clothing/outfits | `engine/src/original/wardrobe/` |',
    '| Actions | `engine/src/original/actions/` (locomotion, social, props, performance) |',
    '| Props | `engine/src/original/props/` (documents, hands, furniture, vehicles) |',
    '| Backgrounds | `engine/src/original/environments/` |','| Composed scenes | `engine/src/original/scenes/` (interactions, transport, environments, studies) |',
    '| Shared motion/contact math | `engine/src/original/rig/` |',
    '| Tests | Next to the module they verify; run all with `npm run animationtest` |',
    '| Preview entry / runner | `engine/previews/original_entry.tsx` / `cli/previewOriginal.ts` |',''];
  for(const category of [...new Set(entries.map(e=>e.category))].sort()) {
    lines.push(`## ${category}`,'');
    for(const e of entries.filter(e=>e.category===category)) {
      lines.push(`### ${e.label} (${e.id})`,'',`- Scene: [${e.source}](${e.source})`,
        `- Parts: ${e.parts.map(p=>`[${p}](${p})`).join(', ')}`,
        `- Preview: \`npm run animationpreview -- ${e.flag}\``,
        `- Output: [${e.output}](${ORIGINAL_CATALOG.outputRoot}/${e.output})`,
        `- Checks: ${e.tests.length?e.tests.map(p=>`\`npx tsx ${p}\``).join('; '):'Visual fixture; no dedicated numeric test.'}`,
        `- Limits: ${e.limits}`,'');
    }
  }
  lines.push('## Adding an animation','','Put source in its category; keep tests beside motion logic. Add a scene/composition and one catalogue entry with sources, flag, output, tests and limits. Run catalogue check, typecheck, animationtest and the new short preview. Update docs/log/ANIMATION_HANDOFF.md. Never add shared source to disposable project scratch.',
    '','Older handoff entries use old flat filenames. `library/original/relocations.json` maps them to current files. Extracted contact math is in rig/contact.ts; transforms in rig/geometry.ts; document art in props/documents/DocumentProp.tsx; cast preview in scenes/studies/CharacterProof.tsx.','');
  return lines.join('\n');
}

if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const args=process.argv.slice(2),errors=originalCatalogErrors();
  if(errors.length) {console.error(errors.join('\n'));process.exitCode=1;}
  else if(args.includes('--check')) console.log(`Catalogue valid: ${ORIGINAL_CATALOG.entries.length} registered previews, source/test paths checked.`);
  else if(args.includes('--write-index')) {writeFileSync(resolve(ORIGINAL_ROOT,'docs/ANIMATION_CATALOG.md'),originalIndex());console.log('Updated docs/ANIMATION_CATALOG.md');}
  else {
    const value=(flag:string)=>{const i=args.indexOf(flag);return i<0?undefined:args[i+1];};
    const category=value('--category'),search=value('--search')?.toLowerCase();
    const entries=ORIGINAL_CATALOG.entries.filter(e=>(!category || e.category===category) && (!search || JSON.stringify(e).toLowerCase().includes(search)));
    console.log(args.includes('--json')?JSON.stringify(entries,null,2):originalIndex(entries));
  }
}
