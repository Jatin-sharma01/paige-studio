// The project open on the review page: its files, the chat, the export and a
// watcher that pushes every change. The server holds one at a time; opening
// another project closes this one (its files are already saved, always).
import {spawn} from 'node:child_process';
import {existsSync, statSync, watch, type FSWatcher} from 'node:fs';
import {join, sep} from 'node:path';
import {loadProps, projectDir, ROOT} from '../../cli/project';
import {exportPath} from '../../cli/release';
import {Stills} from '../../cli/stills';
import {checkProject} from '../../rules/check/check';
import type {ReviewState, ServerEvent} from '../shared/types';
import {ClaudeChat} from './claude';
import {Render} from './render';
import {Shorts} from './shorts';
import {limits, readLimits} from './limits';
import {Store} from './store';

export type SessionOptions = {allowEngine: boolean; model?: string; noClaude: boolean};

const python = process.env.PAIGE_PYTHON ?? (process.platform === 'win32' ? 'python' : 'python3');

export class Session {
  readonly dir: string;
  readonly store: Store;
  readonly stills: Stills;
  readonly chat: ClaudeChat;
  readonly render: Render;
  readonly shorts: Shorts;
  get mp4(): string {
    return exportPath(this.name);
  }
  private watcher: FSWatcher;
  private timer: NodeJS.Timeout | null = null;

  constructor(
    readonly name: string,
    opts: SessionOptions,
    broadcast: (e: ServerEvent) => void,
  ) {
    this.dir = projectDir(name);
    this.store = new Store(this.dir);
    this.stills = new Stills(name, this.dir);
    this.chat = new ClaudeChat(name, this.store, this.stills, broadcast, {allowEngine: opts.allowEngine, model: opts.model});
    if (opts.noClaude) {
      this.chat.available = false;
      this.chat.reason = 'Started with --no-claude.';
    }
    this.render = new Render(name, (job) => broadcast({type: 'render', job}));
    this.shorts = new Shorts(name, (jobs) => broadcast({type: 'shorts-jobs', jobs}));
    // an MP4 from an earlier export still gets its quick look
    if (existsSync(this.mp4)) {
      const st = statSync(this.mp4);
      this.render.job = {state: 'done', progress: 1, log: [], file: `/out/${name}.mp4?t=${st.mtimeMs}`, started: st.mtime.toISOString()};
    }
    // any file in the project, debounced
    const push = () => broadcast({type: 'state', state: this.state()});
    this.watcher = watch(this.dir, {recursive: true}, (_ev, file) => {
      const f = String(file ?? '');
      if (f.endsWith('.tmp') || f.startsWith(`review${sep}chat.json`)) return;
      if (this.timer) clearTimeout(this.timer);
      this.timer = setTimeout(push, 200);
    });
    if (this.chat.available) {
      this.stills.warm(); // Claude's frame pictures need the bundle
      readLimits().then((l) => broadcast({type: 'limits', limits: l}));
    }
  }

  // Why this project can't be closed right now, if it can't.
  busy(): string | null {
    if (this.render.job?.state === 'running') return `The MP4 for ${this.name} is still exporting. Wait for it, or stop it on the Sign-off tab.`;
    if (this.shorts.busy()) return `Shorts for ${this.name} are rendering. Wait for them, or stop them in the Shorts view.`;
    if (this.chat.busy) return `Claude is still working on ${this.name}. Wait for the answer, or press Stop.`;
    return null;
  }

  close() {
    if (this.timer) clearTimeout(this.timer);
    this.watcher.close();
    this.chat.stop();
    this.shorts.stop();
  }

  state(): ReviewState {
    let props = null;
    let error: string | undefined;
    try {
      props = loadProps(this.name);
    } catch (e) {
      error = (e as Error).message;
    }
    let issues: ReviewState['issues'] = [];
    try {
      issues = checkProject(this.name);
    } catch (e) {
      issues = [{level: 'error', rule: 'S00', msg: `The checker crashed: ${(e as Error).message}`}];
    }
    return {
      name: this.name,
      props,
      error,
      issues,
      comments: this.store.comments(),
      requests: this.store.requests(),
      status: this.store.status(),
      scenesHash: this.store.scenesHash(),
      plan: this.store.plan(),
      files: this.store.files(),
      chat: this.chat.history(),
      claude: {available: this.chat.available, busy: this.chat.busy, reason: this.chat.reason, limits: this.chat.available ? limits() : null},
      render: this.render.job,
      shorts: this.shorts.state(),
    };
  }

  // Background removal for an upload (agents/cutout).
  cutout(rel: string) {
    return new Promise<void>((ok, fail) => {
      const p = spawn(python, ['agents/cutout/cutout.py', join('projects', this.name, rel), '--project', this.name], {cwd: ROOT, shell: process.platform === 'win32'});
      let err = '';
      p.stderr.on('data', (d) => (err += d));
      p.stdout.on('data', (d) => (err += d));
      p.on('error', (e) => fail(new Error(`Could not start ${python}: ${e.message}. Set PAIGE_PYTHON to your Python.`)));
      p.on('close', (code) => (code === 0 ? ok() : fail(new Error(err.trim().split('\n').slice(-3).join(' ') || `cutout.py exited with ${code}`))));
    });
  }
}
