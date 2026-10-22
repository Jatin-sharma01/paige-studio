// One entry point for every Noesis Studio command:
//   npm run new <name>          start a project from projects/_template
//   npm run review <name>       review page: live preview, comments, uploads, Claude chat
//   npm run check <name>        the rules checker (run before every review and render)
//   npm run studio <name>       Remotion Studio for the project
//   npm run still <name> <sec>  one frame as a PNG
//   npm run sheet <name>        one still per scene on a page, for a quick review
//   npm run render <name>       the final MP4 (only after the owner approves)
//   npm run catalog             rebuild library/CATALOG.md
import {spawnSync} from 'node:child_process';
import {cpSync, existsSync} from 'node:fs';
import {join} from 'node:path';
import {loadProps, previewApproved, PROJECTS, projectDir, ROOT, writeProps} from './project';

const [cmd, name, ...rest] = process.argv.slice(2);

const remotion = (args: string[]) => {
  const browser = process.env.NOESIS_BROWSER ? [`--browser-executable=${process.env.NOESIS_BROWSER}`] : [];
  const r = spawnSync('npx', ['remotion', ...args, ...browser], {cwd: ROOT, stdio: 'inherit', shell: process.platform === 'win32'});
  process.exit(r.status ?? 1);
};

const run = (script: string, args: string[]) => {
  const r = spawnSync('npx', ['tsx', script, ...args], {cwd: ROOT, stdio: 'inherit', shell: process.platform === 'win32'});
  return r.status ?? 1;
};

const check = (n: string) => run('rules/check/index.ts', [n]);

switch (cmd) {
  case 'new': {
    if (!name || !/^[a-z0-9][a-z0-9_-]*$/.test(name)) throw new Error('Name the project in lowercase with - or _, e.g. npm run new ep04_gold_standard');
    const dir = join(PROJECTS, name);
    if (existsSync(dir)) throw new Error(`projects/${name} already exists.`);
    cpSync(join(PROJECTS, '_template'), dir, {recursive: true});
    console.log(`Made projects/${name}. Next: put the script in script.md, then follow agents/planner/PLANNER.md.`);
    break;
  }
  case 'studio':
    projectDir(name);
    remotion(['studio', `--public-dir=projects/${name}`, `--props=${writeProps(name)}`]);
    break;
  case 'still': {
    projectDir(name);
    const props = loadProps(name);
    const sec = Number(rest[0] ?? 0);
    const out = join('out', name, `still_${sec}s.png`);
    remotion(['still', 'Episode', out, `--public-dir=projects/${name}`, `--props=${writeProps(name)}`, `--frame=${Math.round(sec * (props.fps ?? 30))}`]);
    break;
  }
  case 'render': {
    const dir = projectDir(name);
    const force = rest.includes('--force');
    if (!force && check(name) !== 0) {
      console.error('\nThe checker found errors. Fix them first (or add --force to render anyway).');
      process.exit(1);
    }
    // the owner signs off on the live preview before any MP4 is made
    const ok = previewApproved(dir);
    if (!force && !ok.ok) {
      console.error(`\n${ok.why} Open the review page (npm run review ${name}), check the preview, and approve it on the Sign-off tab. Or add --force.`);
      process.exit(1);
    }
    remotion(['render', 'Episode', join('out', name, `${name}.mp4`), `--public-dir=projects/${name}`, `--props=${writeProps(name)}`, ...rest.filter((a) => a !== '--force')]);
    break;
  }
  case 'sheet':
    process.exit(run('cli/sheet.ts', [name]));
  case 'check':
    process.exit(check(name));
  case 'review':
    process.exit(run('review/server/index.ts', [name, ...rest]));
  case 'catalog':
    process.exit(run('library/build_catalog.ts', []));
  default:
    console.log('Commands: new, review, check, studio, still, sheet, render, catalog. See README.md.');
}
