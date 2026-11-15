import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {adviseBeat} from '../library/original/sceneChoice';
const file=process.argv.slice(2).find(a=>!a.startsWith('--'));
if(!file) throw new Error('Usage: npm run scenechoices -- <visual-intents.json> [--json]');
const input=JSON.parse(readFileSync(resolve(file),'utf8')) as {beats?:unknown[]};
if(!Array.isArray(input.beats)) throw new Error('Expected {beats: [...]}');
const advice=input.beats.map(adviseBeat);
if(process.argv.includes('--json')) console.log(JSON.stringify(advice,null,2));
else {
  console.log('# Scene-choice advice\n\nBased on declared editorial intent/capabilities. Ready means a suitable planning candidate, not production-ready. No claims, sources, assets or narration were automatically verified. No scenes rewritten.\n');
  for(const a of advice) {
    console.log(`## ${a.id}\n\nPreferred family: **${a.preferredFamily}**. Ready selection: **${a.selected?.family ?? 'none; resolve dependencies'}**.\n`);
    if(a.scope) console.log(`Verification/intent scope: ${a.scope}\n`);
    console.log('| Candidate | State | Reason | Recipes |\n|---|---|---|---|');
    for(const c of a.choices) console.log(`| ${c.family} | ${c.status} | ${c.reason} | ${c.recipes.join(', ') || '-'} |`);
    for(const w of a.warnings) console.log(`\n- ${w}`);
    if(a.sourceRefs.length) console.log(`\nDeclared sources: ${a.sourceRefs.map(url=>`[source](${url})`).join(', ')}`);
    console.log('');
  }
}
