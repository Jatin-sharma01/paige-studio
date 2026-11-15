// Compile and check a history-format beat sheet.
//
//   npm run beats -- <project> [beats.json]
//
// Reads projects/<project>/beats.json (or the file named), times every shot from the narration's word file,
// checks pacing against ZIRO_STYLE_BIBLE.md, and writes:
//   out/<project>/history_props.json   what the HistoryEpisode composition renders
//   out/<project>/history_cues.json    every cut, pop, stamp and whip with its time, for the sound pass
// It renders nothing. Exit code 1 when there are errors.
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {compileBeats, shotMix, visemes, type BeatSheet, type Word} from '../engine/src/history/beats';
import {validateAuthoring, formatIssue, coverage} from '../engine/src/history/authoring';
import {sheetRuleErrors} from '../engine/src/history/sheetRules';

import {rhythmHints, rhythmReport} from '../engine/src/history/rhythm';
import {collectCredits, imageSize, sizeWarnings} from '../engine/src/history/treatmentChecks';
import {shotCost} from './historyStillCache';
import {durationCheck, pictureCredits, probeNarration} from './historyMediaAudit';

const args=process.argv.slice(2);
const [project, file = 'beats.json'] = args.filter(a=>!a.startsWith('--'));
if (!project) {
  console.error('Usage: npm run beats -- <project> [beats.json]');
  process.exit(2);
}
const dir = join('projects', project);
const sheetPath = join(dir, file);
if (!existsSync(sheetPath)) {
  console.error(`No beat sheet at ${sheetPath}`);
  process.exit(2);
}
function main() {
  const sheet = JSON.parse(readFileSync(sheetPath, 'utf8')) as BeatSheet;
  if(existsSync(join(dir,'standins.json'))) sheet.standins={...JSON.parse(readFileSync(join(dir,'standins.json'),'utf8')),...sheet.standins};
  const ruleErrors=sheetRuleErrors(sheet);
  const shapeIssues=validateAuthoring(sheet).filter(issue=>issue.severity==='error');
  if(shapeIssues.length){ruleErrors.forEach(e=>console.error('ERROR '+e));shapeIssues.forEach(issue=>console.error(formatIssue(issue,sheet)));if(!args.includes('--draft'))process.exit(1);console.log('DRAFT: the sheet has shape errors and is NOT renderable.');}
  const words = JSON.parse(readFileSync(join(dir, sheet.words), 'utf8')) as Word[];
  if(!words.length){console.error('Aligned words are empty');process.exit(1);}
  const out = compileBeats(sheet, words);
  out.errors.push(...ruleErrors.map(e=>'ERROR '+e));
  for(const issue of validateAuthoring(sheet,out,words,pictureCredits(dir))){
    (issue.severity==='error'?out.errors:out.warnings).push(formatIssue(issue,sheet));
  }
  if(sheet.audio){
    const duration=probeNarration(join(dir,sheet.audio));
    if(duration===undefined)out.warnings.push('Narration duration unavailable for '+sheet.audio);
    else {
      const seconds=out.shots.reduce((sum,shot)=>sum+shot.dur,0);
      const warning=durationCheck(duration,seconds,Boolean(sheet.until));
      console.log('Narration duration: '+duration.toFixed(2)+'s; compiled shots: '+seconds.toFixed(2)+'s'+(sheet.until?' (partial sheet)':''));
      if(warning)out.warnings.push(warning);
    }
  }
  if(args.includes('--coverage'))console.log(coverage(sheet,out,words).join('\n'));

  for (const s of out.shots) {
    for (const f of [(s as {terrain?: {file: string}}).terrain?.file, ...(((s as {exhibits?: {file?: string; files?: string[]; items?: {file?: string}[]}[]}).exhibits ?? []).flatMap((e) => [e.file, ...(e.files ?? []), ...(e.items ?? []).map((i) => i.file)]))]) {
      if (f && !existsSync(join(dir, f))) out.errors.push(`missing file: ${f} (looked in ${dir})`);
    }
  }

  // T13: picture size checks (low resolution, pan across the short edge) and credits.json for the upload description
  out.warnings.push(...sizeWarnings(out.shots, (file) => {try {return imageSize(readFileSync(join(dir, file)));} catch {return undefined;}}));
  const keyOf = (x: string) => x.replaceAll('\\', '/').replace(/^\.\//, '');
  const ledger = existsSync(join(dir, 'assets', 'index.json')) ? (JSON.parse(readFileSync(join(dir, 'assets', 'index.json'), 'utf8')).assets as {file: string; source?: string; license?: string; credit?: string}[]) : [];
  const picked = collectCredits(out.shots, (file) => ledger.find((a) => keyOf(a.file) === keyOf(file)));
  if (picked.missing.length) out.warnings.push(`credits.json: ${picked.missing.length} picture(s) have no source or licence in assets/index.json (first: ${picked.missing[0]})`);

  console.log(`\n${project}: ${out.summary.shots} shots, ${out.summary.seconds} s`);
  for (const [k, v] of Object.entries(out.summary)) console.log(`  ${k.padEnd(28)} ${v}`);
  const costs = out.shots.map(shotCost);
  out.shots.forEach((s, i) => console.log(`  #${String(i + 1).padStart(3)} ${out.starts[i].toFixed(2).padStart(8)}s ${s.dur.toFixed(2).padStart(6)}s  ${s.template}  cost=${costs[i].tier}`));
  const ranked = costs.map((cost,i) => ({...cost,shot:i+1})).sort((a,b) => b.score-a.score).slice(0,5);
  console.log("Highest estimated cost (inspect actors and layer counts): " + ranked.map(r => "#" + r.shot + " " + r.tier).join(", "));
  if (out.warnings.length) console.log(`\nWarnings (${out.warnings.length}):\n` + out.warnings.map((w) => '  - ' + w).join('\n'));
  const mixReport = shotMix(out.shots, sheet.shots.map(row => ({set: row.set})));
  console.log('\nShot mix:\n' + mixReport.table.join('\n'));
  for (const warning of mixReport.warnings) console.log('  - ' + warning);
  const rhythm = rhythmReport(out.shots, out.cues, out.starts);
  console.log('\nRhythm (against the UK column):\n' + rhythm.table.join('\n'));
  for (const warning of rhythm.warnings) console.log('  - ' + warning);
  if (args.includes('--rhythm')) {
    const hints = rhythmHints(out.shots, out.cues, out.starts);
    console.log(`\nRhythm hints (${hints.length} stretches over 3 s with nothing new; suggestions only, the sheet is not changed):\n` + hints.map((h) => '  - ' + h).join('\n'));
  }
  if (out.errors.length) {
    console.log(`\nErrors (${out.errors.length}):\n` + out.errors.map((e) => '  - ' + e).join('\n'));
    if(!args.includes('--draft'))process.exit(1);
    console.log('\nDRAFT: history_props.json is written so review stills can be drawn, but the sheet is NOT renderable until these errors are fixed.');
  }
  const outDir = join('out', project);
  mkdirSync(outDir, {recursive: true});
  const levels = sheet.levels ? JSON.parse(readFileSync(join(dir, sheet.levels), 'utf8')) : undefined;
  // the effects track from `python agents/sound/history_sfx.py <project>`, when it has been built
  const sfx = existsSync(join(dir, 'audio', 'history_sfx.wav')) ? 'audio/history_sfx.wav' : undefined;
  // the levelled voice-plus-effects mix from `python agents/sound/history_mix.py <project>`, when it has been built
  const mix = existsSync(join(dir, 'audio', 'history_mix.wav')) ? 'audio/history_mix.wav' : undefined;
  writeFileSync(join(outDir, 'history_props.json'), JSON.stringify(mix ? {shots: out.shots, audio: mix, levels, visemes: visemes(words)} : {shots: out.shots, audio: sheet.audio, sfx, levels, visemes: visemes(words)}));
  if (mix) console.log('Using the final mix audio/history_mix.wav (rebuild effects and mix if timing changed).');
  writeFileSync(join(outDir, 'history_cues.json'), JSON.stringify(out.cues, null, 1));
  writeFileSync(join(outDir, 'credits.json'), JSON.stringify(picked.credits, null, 1));
  console.log(`\nWrote ${join(outDir, 'history_props.json')} and history_cues.json (${out.cues.length} cues). Nothing was rendered.`);
  console.log(sfx ? 'Effects track: audio/history_sfx.wav (rebuild it if cue times changed).' : 'No effects track yet: python agents/sound/history_sfx.py ' + project + ', then run this again.');
  console.log(`Clip (only when the owner asks):\n  npx remotion render engine/previews/history_episode.tsx HistoryEpisode ${join(outDir, 'history_clip.mp4')} --public-dir=${dir} --props=${join(outDir, 'history_props.json')} --scale=0.5`);
}
try { main(); } catch (error) {
  console.error(`Cannot compile ${sheetPath}: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
