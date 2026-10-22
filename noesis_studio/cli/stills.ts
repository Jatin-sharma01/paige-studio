// Renders single frames on the server, the same way the final MP4 is rendered,
// so Claude sees exactly what the owner sees (with the owner's selection drawn on).
// The bundle is built once and rebuilt only when engine/ or library/ change.
import {cpSync, existsSync, mkdirSync, readdirSync, statSync} from 'node:fs';
import {join, relative} from 'node:path';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {loadProps, ROOT} from './project';
import type {EpisodeProps} from '../engine/src/schema';

const newest = (dir: string, skip: (p: string) => boolean = () => false): number => {
  let t = 0;
  if (!existsSync(dir)) return t;
  for (const f of readdirSync(dir, {withFileTypes: true})) {
    const p = join(dir, f.name);
    if (skip(p)) continue;
    t = Math.max(t, f.isDirectory() ? newest(p, skip) : statSync(p).mtimeMs);
  }
  return t;
};

export class Stills {
  private serveUrl: Promise<string> | null = null;
  private codeTime = 0;
  private copied = new Map<string, number>(); // project file -> mtime copied into the bundle

  constructor(
    private name: string,
    private dir: string,
  ) {}

  private codeStamp = () => Math.max(newest(join(ROOT, 'engine')), newest(join(ROOT, 'library')));

  private async ready(): Promise<string> {
    const stamp = this.codeStamp();
    if (!this.serveUrl || stamp > this.codeTime) {
      this.codeTime = stamp;
      this.copied.clear();
      this.serveUrl = bundle({
        entryPoint: join(ROOT, 'engine', 'src', 'index.ts'),
        rootDir: ROOT,
        publicDir: this.dir,
        outDir: join(ROOT, 'out', this.name, '.bundle'),
        enableCaching: true,
      }).catch((e) => {
        this.serveUrl = null;
        throw e;
      });
    }
    const url = await this.serveUrl;
    this.syncPublic(url);
    return url;
  }

  // Files the owner uploaded after the bundle was built are copied into it.
  private syncPublic(serveUrl: string) {
    const pub = join(serveUrl, 'public');
    const walk = (d: string) => {
      for (const f of readdirSync(d, {withFileTypes: true})) {
        const p = join(d, f.name);
        if (f.isDirectory()) {
          if (f.name !== 'review') walk(p);
          continue;
        }
        const m = statSync(p).mtimeMs;
        const rel = relative(this.dir, p);
        if (this.copied.get(rel) === m) continue;
        const to = join(pub, rel);
        if (!existsSync(to) || statSync(to).mtimeMs < m) {
          mkdirSync(join(to, '..'), {recursive: true});
          cpSync(p, to);
        }
        this.copied.set(rel, m);
      }
    };
    if (existsSync(pub)) walk(this.dir);
  }

  // A JPEG of one frame, half size unless asked otherwise.
  // `mark` is the owner's selection, drawn on in magenta.
  async frame(frame: number, opts: {mark?: Omit<NonNullable<EpisodeProps['review']>, 'frame'>; scale?: number} = {}): Promise<Buffer> {
    const serveUrl = await this.ready();
    const props: EpisodeProps = {...loadProps(this.name), ...(opts.mark ? {review: {frame, ...opts.mark}} : {})};
    const inputProps = props as unknown as Record<string, unknown>;
    const browserExecutable = process.env.NOESIS_BROWSER || null;
    const composition = await selectComposition({serveUrl, id: 'Episode', inputProps, browserExecutable});
    const {buffer} = await renderStill({
      serveUrl,
      composition,
      frame: Math.max(0, Math.min(composition.durationInFrames - 1, frame)),
      inputProps,
      imageFormat: 'jpeg',
      jpegQuality: 82,
      scale: opts.scale ?? 0.5,
      output: null,
      browserExecutable,
    });
    if (!buffer) throw new Error('The still came back empty.');
    return buffer;
  }

  // Many frames with one browser, for the contact sheet.
  async many(frames: number[], opts: {scale?: number; onFrame?: (i: number, jpg: Buffer) => void} = {}): Promise<Buffer[]> {
    const serveUrl = await this.ready();
    const inputProps = loadProps(this.name) as unknown as Record<string, unknown>;
    const browserExecutable = process.env.NOESIS_BROWSER || null;
    const browser = await openBrowser('chrome', {browserExecutable});
    try {
      const composition = await selectComposition({serveUrl, id: 'Episode', inputProps, browserExecutable, puppeteerInstance: browser});
      const out: Buffer[] = [];
      for (const [i, f] of frames.entries()) {
        const {buffer} = await renderStill({
          serveUrl,
          composition,
          frame: Math.max(0, Math.min(composition.durationInFrames - 1, f)),
          inputProps,
          imageFormat: 'jpeg',
          jpegQuality: 85,
          scale: opts.scale ?? 0.5,
          output: null,
          browserExecutable,
          puppeteerInstance: browser,
        });
        out.push(buffer!);
        opts.onFrame?.(i, buffer!);
      }
      return out;
    } finally {
      await browser.close({silent: true});
    }
  }

  // Start bundling in the background so the first still is quick.
  warm() {
    this.ready().catch((e) => console.error(`[stills] bundling failed: ${e.message}`));
  }
}
