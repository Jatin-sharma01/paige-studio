// Shorts on the review page: the plan (projects/<name>/shorts.json), the long MP4
// they are cut from, and a render queue (one ffmpeg at a time, a few seconds each).
import {readPlan, renderShort, shortHash, sourceMp4, videoTitle, writePlan, LOOKS, type ShortsPlan} from '../../cli/shorts';
import type {ShortJob, ShortsState} from '../shared/types';

export class Shorts {
  jobs: Record<string, ShortJob> = {};
  private queue: string[] = [];
  private running = false;
  private kill: (() => void) | null = null;

  constructor(
    private name: string,
    private emit: (jobs: Record<string, ShortJob>) => void,
  ) {}

  state(): ShortsState {
    const plan = readPlan(this.name);
    const title = videoTitle(this.name);
    // a rendered Short whose settings changed since is stale: the page offers to render it again
    const stale = plan.shorts.filter((s) => s.file && s.renderedHash && s.renderedHash !== shortHash(s, plan.fixes, title)).map((s) => s.id);
    return {plan, source: sourceMp4(this.name) ? `/final/source.mp4` : null, stale, jobs: this.jobs, videoTitle: title};
  }

  save(plan: ShortsPlan) {
    if (!plan || !Array.isArray(plan.shorts)) throw new Error('shorts.json needs a "shorts" list.');
    const ids = new Set<string>();
    for (const s of plan.shorts) {
      if (!/^s\d+$/.test(s.id)) throw new Error(`"${s.id}" is not a Short id (s01, s02, ...).`);
      if (ids.has(s.id)) throw new Error(`Two Shorts are called ${s.id}.`);
      ids.add(s.id);
      if (!(Number(s.end) > Number(s.start))) throw new Error(`${s.id}: the end must be after the start.`);
      if (s.look && !LOOKS.includes(s.look)) throw new Error(`${s.id}: look must be ${LOOKS.join(', ')}.`);
    }
    writePlan(this.name, plan);
  }

  render(ids: string[]) {
    if (!sourceMp4(this.name)) throw new Error('There is no finished MP4 yet. Shorts are cut from the published long video.');
    for (const id of ids) {
      if (this.queue.includes(id) || this.jobs[id]?.state === 'running') continue;
      this.queue.push(id);
      this.jobs[id] = {state: 'queued', progress: 0};
    }
    this.emit(this.jobs);
    void this.next();
  }

  stop() {
    for (const id of this.queue) delete this.jobs[id];
    this.queue = [];
    this.kill?.();
    this.emit(this.jobs);
  }

  busy() {
    return this.running;
  }

  private async next() {
    if (this.running) return;
    const id = this.queue.shift();
    if (!id) return;
    this.running = true;
    const job: ShortJob = {state: 'running', progress: 0};
    this.jobs[id] = job;
    let last = 0;
    try {
      await renderShort(
        this.name,
        id,
        (p) => {
          job.progress = p;
          if (Date.now() - last > 200) {
            last = Date.now();
            this.emit(this.jobs);
          }
        },
        (k) => (this.kill = k),
      );
      job.state = 'done';
      job.progress = 1;
    } catch (e) {
      job.state = 'failed';
      job.error = (e as Error).message;
    }
    this.kill = null;
    this.running = false;
    this.emit(this.jobs);
    void this.next();
  }
}
