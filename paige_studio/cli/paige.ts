// One entry point for every Paige Studio command:
//   npm run new <name> [title] [--channel <c>|none]  start a project from projects/_template
//   npm run review [name]       review page: your projects, live preview, comments, uploads, Claude chat
//   npm run check <name>        the rules checker (run before every review and render)
//   npm run studio <name>       Remotion Studio for the project
//   npm run still <name> <sec>  one frame as a PNG
//   npm run sheet <name>        one still per scene on a page, for a quick review
//   npm run render <name>       the final MP4 (only after the owner approves)
//   npm run catalog             rebuild library/CATALOG.md
import {spawnSync} from 'node:child_process';
import {existsSync, renameSync} from 'node:fs';
import {join} from 'node:path';
import {loadProps, newProject, previewApproved, projectDir, readJson, ROOT, writeProps} from './project';

const [cmd, name, ...rest] = process.argv.slice(2);

const remotion = (args: string[]) => {
  const browser = process.env.PAIGE_BROWSER ? [`--browser-executable=${process.env.PAIGE_BROWSER}`] : [];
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
    // npm run new <name> ["Title of the video"] [--channel <name>|none]
    const at = rest.indexOf('--channel');
    const channel = at >= 0 ? rest[at + 1] : undefined;
    const title = rest.filter((_, i) => at < 0 || (i !== at && i !== at + 1)).join(' ');
    newProject(name, title, {channel});
    const made = readJson<{channel?: string}>(join(projectDir(name), 'scenes.json')).channel;
    console.log(`Made projects/${name}${made ? ` on the "${made}" channel` : ''}. Next: put the script in script.md, then follow agents/planner/PLANNER.md.`);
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
    // The finished file replaces the last export at the very end. When that one is open in a video player Windows
    // refuses, and the export failed at 99% (owner, 24 Oct). So move the old one aside first; if it is locked,
    // write this export under a new name instead.
    let target = join('out', name, `${name}.mp4`);
    if (existsSync(join(ROOT, target))) {
      try {
        renameSync(join(ROOT, target), join(ROOT, 'out', name, `${name}.previous.mp4`));
      } catch {
        target = join('out', name, `${name}.${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.mp4`);
        console.log(`The last export is open in another program, so this one is saved as ${target}`);
      }
    }
    remotion(['render', 'Episode', target, `--public-dir=projects/${name}`, `--props=${writeProps(name)}`, ...rest.filter((a) => a !== '--force')]);
    break;
  }
  case 'sheet':
    process.exit(run('cli/sheet.ts', [name]));
  case 'check':
    process.exit(check(name));
  case 'review':
    // no name (or only options): the page opens on the projects list
    process.exit(run('review/server/index.ts', [name, ...rest].filter((a) => a !== undefined)));
  case 'catalog':
    process.exit(run('library/build_catalog.ts', []));
  default:
    console.log('Commands: new, review, check, studio, still, sheet, render, catalog. See README.md.');
}
