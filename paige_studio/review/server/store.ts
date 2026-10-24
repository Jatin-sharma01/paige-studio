// The review files inside a project folder. Everything is read from disk each
// time, because other agents edit the same files while the page is open.
import {existsSync, mkdirSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync} from 'node:fs';
import {dirname, extname, join, relative, sep} from 'node:path';
import {assetIndex, scenesHash, type AssetEntry} from '../../cli/project';
import {formatJson} from '../../cli/format';
import type {AssetFile, AssetRequest, ChatEntry, Comment, Stage, StageState, Status} from '../shared/types';

export class Store {
  constructor(readonly dir: string) {
    mkdirSync(join(dir, 'review'), {recursive: true});
  }

  path = (...p: string[]) => join(this.dir, ...p);

  read<T>(rel: string, fallback: T): T {
    const p = this.path(rel);
    if (!existsSync(p)) return fallback;
    try {
      return JSON.parse(readFileSync(p, 'utf8')) as T;
    } catch {
      return fallback; // half-written by another agent; the watcher sends the next version
    }
  }

  // Write to a temp file and rename, so a reader never sees half a file.
  write(rel: string, data: unknown) {
    const p = this.path(rel);
    mkdirSync(dirname(p), {recursive: true});
    const tmp = `${p}.tmp`;
    writeFileSync(tmp, formatJson(data));
    renameSync(tmp, p);
  }

  scenesText = () => readFileSync(this.path('scenes.json'), 'utf8');
  scenesHash = () => scenesHash(this.dir);

  plan = () => (existsSync(this.path('plan.md')) ? readFileSync(this.path('plan.md'), 'utf8') : undefined);

  // ---- comments ----
  comments = () => this.read<{comments: Comment[]}>('review/comments.json', {comments: []}).comments ?? [];
  addComment(c: Omit<Comment, 'id' | 'status' | 'at' | 'by'> & {by?: string}) {
    const list = this.comments();
    const id = `c${1 + Math.max(0, ...list.map((x) => Number(x.id.slice(1)) || 0))}`;
    const full: Comment = {id, status: 'open', by: c.by ?? 'owner', at: new Date().toISOString(), ...c};
    this.write('review/comments.json', {comments: [...list, full]});
    return full;
  }
  updateComment(id: string, patch: Partial<Comment>) {
    const list = this.comments();
    const c = list.find((x) => x.id === id);
    if (!c) throw new Error(`No comment ${id}`);
    Object.assign(c, patch);
    this.write('review/comments.json', {comments: list});
    return c;
  }
  deleteComment(id: string) {
    this.write('review/comments.json', {comments: this.comments().filter((x) => x.id !== id)});
  }

  // ---- asset requests ----
  requests = () => this.read<{requests: AssetRequest[]}>('assets/requests.json', {requests: []}).requests ?? [];
  updateRequest(id: string, patch: Partial<AssetRequest>) {
    const list = this.requests();
    const r = list.find((x) => x.id === id);
    if (!r) throw new Error(`No asset request ${id}`);
    Object.assign(r, patch);
    this.write('assets/requests.json', {requests: list});
    return r;
  }

  // ---- uploads ----
  // Where a file the owner dropped on the page goes: assets/uploads/, named
  // after the request it answers (or its own name), never overwriting.
  uploadTarget(name: string, request?: string) {
    const ext = extname(name).toLowerCase() || '.bin';
    const req = request ? this.requests().find((r) => r.id === request) : undefined;
    const base = slug(req ? req.need : name.slice(0, name.length - extname(name).length)) || 'upload';
    let rel = `assets/uploads/${base}${ext}`;
    for (let i = 2; existsSync(this.path(rel)); i++) rel = `assets/uploads/${base}_${i}${ext}`;
    mkdirSync(this.path('assets/uploads'), {recursive: true});
    return {rel, abs: this.path(rel), req};
  }

  // Logs the upload so the checker and the credits know where it came from.
  finishUpload(rel: string, name: string, opts: {request?: string; source?: string} = {}) {
    const req = opts.request ? this.requests().find((r) => r.id === opts.request) : undefined;
    const entry: AssetEntry = {
      file: rel,
      title: req?.need ?? name,
      kind: req?.use ?? kindOf(extname(name).toLowerCase()),
      license: 'owner-provided',
      // the owner knows where it came from; the page asks for the link
      source: opts.source || '[VERIFY] uploaded on the review page; add the page it came from',
      downloaded: new Date().toISOString().slice(0, 10),
      by: 'owner',
    };
    this.logAsset(entry);
    if (req) this.updateRequest(req.id, {status: 'uploaded', file: rel});
    return entry;
  }

  logAsset(entry: AssetEntry) {
    const index = this.read<{assets: AssetEntry[]}>('assets/index.json', {assets: []});
    index.assets = [...(index.assets ?? []).filter((a) => a.file !== entry.file), entry];
    this.write('assets/index.json', index);
  }

  updateAsset(file: string, patch: Partial<AssetEntry>) {
    const index = this.read<{assets: AssetEntry[]}>('assets/index.json', {assets: []});
    const a = index.assets.find((x) => x.file === file);
    if (!a) throw new Error(`${file} is not in assets/index.json`);
    Object.assign(a, patch);
    this.write('assets/index.json', index);
  }

  // Every file under assets/, with what the index says about it.
  files(): AssetFile[] {
    const root = this.path('assets');
    if (!existsSync(root)) return [];
    const logged = new Map(assetIndex(this.dir).map((a) => [a.file, a]));
    const out: AssetFile[] = [];
    const walk = (d: string) => {
      for (const f of readdirSync(d, {withFileTypes: true})) {
        const p = join(d, f.name);
        if (f.isDirectory()) walk(p);
        else if (!f.name.endsWith('.json') && !f.name.endsWith('.tmp') && !f.name.startsWith('.')) {
          const rel = relative(this.dir, p).split(sep).join('/');
          const a = logged.get(rel);
          out.push({file: rel, size: statSync(p).size, logged: !!a, license: a?.license, credit: a?.credit, kind: a?.kind});
        }
      }
    };
    walk(root);
    return out.sort((a, b) => a.file.localeCompare(b.file));
  }

  // ---- sign-offs ----
  status = () => this.read<Status>('review/status.json', {});
  setStage(stage: Stage, s: Omit<StageState, 'at'>) {
    const all = this.status();
    all[stage] = {...s, at: new Date().toISOString(), scenesHash: s.state === 'approved' ? this.scenesHash() : undefined};
    this.write('review/status.json', all);
    return all;
  }

  // ---- chat ----
  chat = () => this.read<{session?: string; entries: ChatEntry[]}>('review/chat.json', {entries: []});
  saveChat(session: string | undefined, entries: ChatEntry[]) {
    this.write('review/chat.json', {session, entries: entries.slice(-300)});
  }
}

export const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, '_')
    .slice(0, 60)
    .replace(/_+$/, '');

const kindOf = (ext: string) =>
  ['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(ext)
    ? 'image'
    : ['.mp4', '.webm', '.mov', '.m4v'].includes(ext)
      ? 'video'
      : ['.mp3', '.wav', '.m4a', '.ogg', '.aac'].includes(ext)
        ? 'audio'
        : ext === '.pdf'
          ? 'document'
          : 'upload';
