// npm run review <project> [--port 4321] [--allow-engine] [--no-claude] [--model <id>]
//
// One local server for the review page: the page itself (Vite, so engine edits
// show up live too), the project's files, the review API and a websocket that
// pushes every change to scenes.json, comments and requests to the page.
import {spawn} from 'node:child_process';
import {createReadStream, createWriteStream, existsSync, statSync, unlinkSync, watch} from 'node:fs';
import {createServer, type IncomingMessage, type ServerResponse} from 'node:http';
import {extname, join, normalize, resolve, sep} from 'node:path';
import {pipeline} from 'node:stream/promises';
import react from '@vitejs/plugin-react';
import {createServer as createVite} from 'vite';
import {WebSocketServer, type WebSocket} from 'ws';
import {loadProps, projectDir, ROOT} from '../../cli/project';
import {checkProject} from '../../rules/check/check';
import type {ClientEvent, ReviewState, ServerEvent, Shape, Stage} from '../shared/types';
import {ClaudeChat} from './claude';
import {Render} from './render';
import {Stills} from '../../cli/stills';
import {Store} from './store';

const args = process.argv.slice(2);
const name = args[0];
const flag = (f: string) => args.includes(f);
const option = (f: string) => (args.includes(f) ? args[args.indexOf(f) + 1] : undefined);
const port = Number(option('--port') ?? process.env.NOESIS_PORT ?? 4321);

const dir = projectDir(name);
const store = new Store(dir);
const stills = new Stills(name, dir);
const sockets = new Set<WebSocket>();
const broadcast = (e: ServerEvent) => {
  const msg = JSON.stringify(e);
  for (const s of sockets) if (s.readyState === s.OPEN) s.send(msg);
};
const chat = new ClaudeChat(name, store, stills, broadcast, {allowEngine: flag('--allow-engine'), model: option('--model')});
if (flag('--no-claude')) {
  chat.available = false;
  chat.reason = 'Started with --no-claude.';
}
const render = new Render(name, (job) => broadcast({type: 'render', job}));
const mp4 = join(ROOT, 'out', name, `${name}.mp4`);
// an MP4 from an earlier export still gets its quick look
if (existsSync(mp4)) render.job = {state: 'done', progress: 1, log: [], file: `/out/${name}.mp4?t=${statSync(mp4).mtimeMs}`, started: statSync(mp4).mtime.toISOString()};

const state = (): ReviewState => {
  let props = null;
  let error: string | undefined;
  try {
    props = loadProps(name);
  } catch (e) {
    error = (e as Error).message;
  }
  let issues: ReviewState['issues'] = [];
  try {
    issues = checkProject(name);
  } catch (e) {
    issues = [{level: 'error', rule: 'S00', msg: `The checker crashed: ${(e as Error).message}`}];
  }
  return {
    name,
    props,
    error,
    issues,
    comments: store.comments(),
    requests: store.requests(),
    status: store.status(),
    scenesHash: store.scenesHash(),
    plan: store.plan(),
    files: store.files(),
    chat: chat.history(),
    claude: {available: chat.available, busy: chat.busy, reason: chat.reason},
    render: render.job,
  };
};
const push = () => broadcast({type: 'state', state: state()});

// ---- watching: any file in the project, debounced ----
let timer: NodeJS.Timeout | null = null;
watch(dir, {recursive: true}, (_ev, file) => {
  const f = String(file ?? '');
  if (f.endsWith('.tmp') || f.startsWith(`review${sep}chat.json`)) return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(push, 200);
});

// ---- http helpers ----
const json = (res: ServerResponse, data: unknown, code = 200) => {
  res.writeHead(code, {'content-type': 'application/json'});
  res.end(JSON.stringify(data));
};
const body = async (req: IncomingMessage) => {
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  const text = Buffer.concat(chunks).toString('utf8');
  return text ? JSON.parse(text) : {};
};
const TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.json': 'application/json',
  '.md': 'text/markdown; charset=utf-8',
  '.pdf': 'application/pdf',
};
// Video and audio need range requests, or the preview can't seek in them.
const sendFile = (req: IncomingMessage, res: ServerResponse, file: string) => {
  if (!existsSync(file) || !statSync(file).isFile()) return json(res, {error: 'not found'}, 404);
  const size = statSync(file).size;
  const type = TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream';
  const range = req.headers.range?.match(/bytes=(\d*)-(\d*)/);
  if (range) {
    const start = range[1] ? Number(range[1]) : size - Number(range[2]);
    const end = range[1] && range[2] ? Math.min(size - 1, Number(range[2])) : size - 1;
    res.writeHead(206, {'content-type': type, 'content-range': `bytes ${start}-${end}/${size}`, 'accept-ranges': 'bytes', 'content-length': end - start + 1, 'cache-control': 'no-cache'});
    createReadStream(file, {start, end}).pipe(res);
    return;
  }
  res.writeHead(200, {'content-type': type, 'content-length': size, 'accept-ranges': 'bytes', 'cache-control': 'no-cache'});
  createReadStream(file).pipe(res);
};
// A path inside base, or null if the request tries to climb out of it.
const within = (base: string, rel: string) => {
  const p = resolve(base, normalize(decodeURIComponent(rel)).replace(/^([/\\])+/, ''));
  return p === base || p.startsWith(base + sep) ? p : null;
};

const python = process.env.NOESIS_PYTHON ?? (process.platform === 'win32' ? 'python' : 'python3');
const cutout = (rel: string) =>
  new Promise<void>((ok, fail) => {
    const p = spawn(python, ['agents/cutout/cutout.py', join('projects', name, rel), '--project', name], {cwd: ROOT, shell: process.platform === 'win32'});
    let err = '';
    p.stderr.on('data', (d) => (err += d));
    p.stdout.on('data', (d) => (err += d));
    p.on('error', (e) => fail(new Error(`Could not start ${python}: ${e.message}. Set NOESIS_PYTHON to your Python.`)));
    p.on('close', (code) => (code === 0 ? ok() : fail(new Error(err.trim().split('\n').slice(-3).join(' ') || `cutout.py exited with ${code}`))));
  });

// ---- the API ----
const api = async (req: IncomingMessage, res: ServerResponse, url: URL) => {
  const route = `${req.method} ${url.pathname}`;
  try {
    if (route === 'GET /api/state') return json(res, state());

    if (route === 'POST /api/comments') {
      const c = store.addComment(await body(req));
      push();
      return json(res, c);
    }
    const cm = url.pathname.match(/^\/api\/comments\/(c\d+)$/);
    if (cm && req.method === 'PATCH') {
      const c = store.updateComment(cm[1], await body(req));
      push();
      return json(res, c);
    }
    if (cm && req.method === 'DELETE') {
      store.deleteComment(cm[1]);
      push();
      return json(res, {ok: true});
    }

    const rm = url.pathname.match(/^\/api\/requests\/(r\d+)$/);
    if (rm && req.method === 'PATCH') {
      const r = store.updateRequest(rm[1], await body(req));
      push();
      return json(res, r);
    }

    // POST /api/upload?name=photo.jpg&request=r2&cutout=1&source=https://...  (body: the file)
    if (route === 'POST /api/upload') {
      const fileName = url.searchParams.get('name') ?? 'upload.bin';
      const request = url.searchParams.get('request') ?? undefined;
      const {rel, abs, req: asked} = store.uploadTarget(fileName, request);
      try {
        await pipeline(req, createWriteStream(abs));
      } catch (e) {
        if (existsSync(abs)) unlinkSync(abs);
        throw e;
      }
      const entry = store.finishUpload(rel, fileName, {request, source: url.searchParams.get('source') ?? undefined});
      let note = `Saved as ${rel}.`;
      if (url.searchParams.get('cutout') === '1' || asked?.use === 'cutout') {
        try {
          await cutout(rel);
          note += ' Cutout made in assets/cutouts/.';
        } catch (e) {
          note += ` The cutout failed: ${(e as Error).message}`;
        }
      }
      push();
      return json(res, {entry, note});
    }

    const am = url.pathname.match(/^\/api\/assets$/);
    if (am && req.method === 'PATCH') {
      const {file, ...patch} = await body(req);
      store.updateAsset(file, patch);
      push();
      return json(res, {ok: true});
    }

    if (route === 'POST /api/status') {
      const {stage, state: s, note} = (await body(req)) as {stage: Stage; state: 'approved' | 'changes' | 'waiting'; note?: string};
      if (!['plan', 'preview', 'final'].includes(stage)) return json(res, {error: `Unknown stage ${stage}`}, 400);
      store.setStage(stage, {state: s, note, by: 'owner'});
      push();
      return json(res, {ok: true});
    }

    // GET /api/still?frame=120&box=10,20,300,200&shape=ellipse&scale=1  -> a JPEG
    if (route === 'GET /api/still') {
      const box = url.searchParams.get('box')?.split(',').map(Number) as [number, number, number, number] | undefined;
      const shape = (url.searchParams.get('shape') ?? undefined) as Shape | undefined;
      const jpg = await stills.frame(Number(url.searchParams.get('frame') ?? 0), {mark: box ? {box, shape} : undefined, scale: Number(url.searchParams.get('scale') ?? 0.5)});
      res.writeHead(200, {'content-type': 'image/jpeg'});
      return res.end(jpg);
    }

    if (route === 'POST /api/render') {
      const st = store.status().preview;
      if (st?.state !== 'approved' || st.scenesHash !== store.scenesHash()) return json(res, {error: 'Approve the preview first (scenes.json changed since the last approval).'}, 409);
      return json(res, render.start());
    }
    if (route === 'POST /api/render/stop') {
      render.stop();
      return json(res, {ok: true});
    }
    return json(res, {error: `No route ${route}`}, 404);
  } catch (e) {
    return json(res, {error: (e as Error).message}, 500);
  }
};

// ---- the server ----
const server = createServer();
const vite = await createVite({
  configFile: false,
  root: join(ROOT, 'review', 'app'),
  plugins: [react()],
  appType: 'spa',
  logLevel: 'warn',
  server: {middlewareMode: true, hmr: {server}, fs: {allow: [ROOT]}},
  optimizeDeps: {include: ['react', 'react-dom', 'react-dom/client', 'remotion', '@remotion/player']},
});

server.on('request', (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  if (url.pathname.startsWith('/api/')) return void api(req, res, url);
  if (url.pathname.startsWith('/project/')) {
    const file = within(dir, url.pathname.slice('/project/'.length));
    return file ? sendFile(req, res, file) : json(res, {error: 'outside the project'}, 403);
  }
  if (url.pathname === `/out/${name}.mp4`) return sendFile(req, res, mp4);
  vite.middlewares(req, res);
});

const wss = new WebSocketServer({noServer: true});
server.on('upgrade', (req, socket, head) => {
  if (new URL(req.url ?? '/', 'http://localhost').pathname !== '/ws') return; // Vite's own socket
  wss.handleUpgrade(req, socket, head, (ws) => {
    sockets.add(ws);
    ws.on('close', () => sockets.delete(ws));
    ws.send(JSON.stringify({type: 'state', state: state()} satisfies ServerEvent));
    ws.on('message', async (raw) => {
      let e: ClientEvent;
      try {
        e = JSON.parse(String(raw));
      } catch {
        return;
      }
      if (e.type === 'chat-stop') chat.stop();
      if (e.type === 'chat-new') {
        chat.reset();
        push();
      }
      if (e.type === 'chat') {
        if (!chat.available) return ws.send(JSON.stringify({type: 'toast', level: 'error', text: chat.reason ?? 'Claude is off.'} satisfies ServerEvent));
        chat.send(e.text, e.context).catch((err) => ws.send(JSON.stringify({type: 'toast', level: 'error', text: (err as Error).message} satisfies ServerEvent)));
      }
    });
  });
});

server.listen(port, '127.0.0.1', () => {
  console.log(`\nNoesis review: http://localhost:${port}  (project ${name})`);
  console.log(`Claude chat: ${chat.available ? 'on' : `off (${chat.reason})`}. Engine edits from chat: ${flag('--allow-engine') ? 'allowed' : 'off'}.`);
  console.log('Press Ctrl+C to stop.\n');
  if (chat.available) stills.warm(); // Claude's frame pictures need the bundle
});
