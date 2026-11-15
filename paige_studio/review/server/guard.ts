// What Claude in the review page may touch. It edits the video's own folder and
// the library; the engine only when the page was started with --allow-engine.
// Anything else is refused with a reason Claude can act on.
import {isAbsolute, relative, resolve, sep} from 'node:path';
import {ROOT} from '../../cli/project';

export type Verdict = {ok: true} | {ok: false; reason: string};

const READERS: Record<string, string> = {Read: 'file_path', Glob: 'path', Grep: 'path', LS: 'path'};
const SAFE = new Set(['TodoWrite', 'ToolSearch', 'WebFetch', 'WebSearch', 'Skill']);
const WRITERS: Record<string, string> = {Edit: 'file_path', Write: 'file_path', MultiEdit: 'file_path', NotebookEdit: 'notebook_path'};

// One plain command at a time. Pipes, chains and redirects are refused so a
// command can't do more than it says.
const COMMANDS: RegExp[] = [
  /^npm run (check|still|sheet|catalog)( [\w.\-/ ]+)?$/,
  /^npm run short [\w-]+( (list|sentences)( [\d.]+){0,2})?$/, // reading the voice for agents/shorts/SHORTS.md
  /^npx tsx (cli|rules\/check|library)\/[\w./-]+\.ts( [\w.\-/ ]+)?$/,
  /^(python3?|py) (-I )?agents\/[\w/]+\.py( [\w.\-/"': ]+)?$/,
  /^git (status|diff|log)( [\w.\-/ ]+)?$/,
  /^ls( [\w.\-/ ]+)?$/,
];

const inside = (file: string, dir: string) => {
  const r = relative(dir, file);
  return r === '' || (!r.startsWith('..') && !isAbsolute(r));
};

export const makeGuard = (project: string, opts: {allowEngine: boolean}) => {
  const projectDir = resolve(ROOT, 'projects', project);
  const repo = resolve(ROOT, '..'); // reading is fine anywhere in the repo (scripts, research, rules)
  const writable = [projectDir, resolve(ROOT, 'library'), resolve(ROOT, 'rules', 'MISTAKES.md')];
  if (opts.allowEngine) writable.push(resolve(ROOT, 'engine'), resolve(ROOT, 'rules', 'check'));

  return (tool: string, input: Record<string, unknown>): Verdict => {
    if (SAFE.has(tool)) return {ok: true};
    if (tool in READERS) {
      const raw = input[READERS[tool]];
      if (raw === undefined || inside(resolve(ROOT, String(raw)), repo)) return {ok: true};
      return {ok: false, reason: 'The review page reads files inside the repository only.'};
    }
    if (tool in WRITERS) {
      const raw = String(input[WRITERS[tool]] ?? '');
      const file = resolve(ROOT, raw);
      if (writable.some((d) => inside(file, d))) return {ok: true};
      const where = relative(ROOT, file).split(sep).join('/');
      return {
        ok: false,
        reason:
          `The review page lets you edit projects/${project}/, library/ and rules/MISTAKES.md` +
          (opts.allowEngine ? ', engine/ and rules/check/' : '') +
          `, not ${where}.` +
          (where.startsWith('engine') || where.startsWith('rules/check')
            ? ' Engine changes need the owner to restart the page with --allow-engine. Tell the owner what you would change instead.'
            : ''),
      };
    }
    if (tool === 'Bash') {
      const cmd = String(input.command ?? '').trim();
      if (/[;&|><`]|\$\(/.test(cmd)) return {ok: false, reason: 'Run one plain command, without pipes, chains or redirects.'};
      if (COMMANDS.some((re) => re.test(cmd))) return {ok: true};
      return {
        ok: false,
        reason: `The review page only runs: npm run check/still/sheet/catalog, npm run short <project> sentences, npx tsx on cli/ rules/check/ library/ scripts, python on agents/ scripts, git status/diff/log and ls. Not: ${cmd}`,
      };
    }
    return {ok: false, reason: `${tool} is not available on the review page.`};
  };
};
