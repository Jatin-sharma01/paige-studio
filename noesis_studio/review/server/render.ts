// The final MP4, started from the page after the owner approves the preview.
// It runs the same `npm run render` command an agent would, so the checker and
// the approval gate apply here too.
import {spawn, type ChildProcess} from 'node:child_process';
import {ROOT} from '../../cli/project';
import type {RenderJob} from '../shared/types';

export class Render {
  job: RenderJob | null = null;
  private child: ChildProcess | null = null;

  constructor(
    private name: string,
    private emit: (job: RenderJob) => void,
  ) {}

  start() {
    if (this.job?.state === 'running') throw new Error('A render is already running.');
    const job: RenderJob = {state: 'running', progress: 0, log: [], started: new Date().toISOString()};
    this.job = job;
    const child = spawn('npx', ['tsx', 'cli/noesis.ts', 'render', this.name], {cwd: ROOT, shell: process.platform === 'win32', env: process.env});
    this.child = child;
    let last = 0;
    const onData = (buf: Buffer) => {
      for (const raw of buf.toString().split(/[\r\n]+/)) {
        const line = raw.replace(/\x1b\[[0-9;]*[A-Za-z]/g, '').trim();
        if (!line) continue;
        const m = line.match(/(Rendered|Encoded|Rendering)\D*(\d+)\s*\/\s*(\d+)/i);
        if (m) job.progress = Math.min(0.99, Number(m[2]) / Math.max(1, Number(m[3])));
        else job.log = [...job.log, line].slice(-40);
      }
      // at most a few updates a second
      if (Date.now() - last > 250) {
        last = Date.now();
        this.emit(job);
      }
    };
    child.stdout?.on('data', onData);
    child.stderr?.on('data', onData);
    child.on('close', (code) => {
      job.state = code === 0 ? 'done' : 'failed';
      if (code === 0) {
        job.progress = 1;
        job.file = `/out/${this.name}.mp4?t=${Date.now()}`;
      }
      this.child = null;
      this.emit(job);
    });
    this.emit(job);
    return job;
  }

  stop() {
    this.child?.kill();
  }
}
