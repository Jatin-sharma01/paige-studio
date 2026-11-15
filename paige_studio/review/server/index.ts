import {ProjectWriteConflict} from '../../cli/projectWrite';
// npm run review [project] [--port 4331] [--open] [--allow-engine] [--no-claude] [--model <id>]
//
// One local server for the review page: the page itself (Vite, so engine edits
// show up live too), the projects list, the open project's files, the review
// API and a websocket that pushes every change to the page. Without a project
// name the page starts on the projects list.
import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {createReadStream, createWriteStream, existsSync, readFileSync, statSync, unlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {createServer, type IncomingMessage, type ServerResponse} from 'node:http';
import {extname, join, normalize, resolve, sep} from 'node:path';
import {pipeline} from 'node:stream/promises';
import react from '@vitejs/plugin-react';
import {createServer as createVite} from 'vite';
import {WebSocketServer, type WebSocket} from 'ws';
import {listProjects, newProject, projectDir, PROJECTS, ROOT, setDelivery} from '../../cli/project';
import {finalDir, purge} from '../../cli/release';
import {shortsDir, sourceMp4} from '../../cli/shorts';
import type {ClientEvent, ServerEvent, Shape, Stage, ThumbMapChange} from '../shared/types';
import {readLimits} from './limits';
import {Session} from './session';
import {readAnimationDrafts,saveAnimationDraft,AnimationDraftConflict} from './animationDrafts';
import {readAnimationChoices,changeAnimationChoice} from './animationChoices';
import {storageAudit} from '../../cli/storageAudit';
import {readThumbnailBuilder,saveThumbnailBuilder,ThumbnailConflict} from './thumbnailBuilder';
import {templateCatalog} from '../../cli/templateCatalog';
import {readMetadata,saveMetadata,exportMetadata,MetadataConflict} from './metadata';
import {readScenePlan,evaluatePlanning,saveScenePlan,resetScenePlan,PlanningConflict} from './scenePlan';

const args = process.argv.slice(2);
const flag = (f: string) => args.includes(f);
const option = (f: string) => (args.includes(f) ? args[args.indexOf(f) + 1] : undefined);
let port = Number(option('--port') ?? process.env.PAIGE_PORT ?? 4331); // moves up when another program has it
// the project name is the first word that isn't an option or an option's value
const valued = new Set(['--port', '--model']);
const first = args.find((a, i) => !a.startsWith('--') && !valued.has(args[i - 1]));
const opts = {allowEngine: flag('--allow-engine'), model: option('--model'), noClaude: flag('--no-claude')};

const sockets = new Set<WebSocket>();
const broadcast = (e: ServerEvent) => {
  const msg = JSON.stringify(e);
  for (const s of sockets) if (s.readyState === s.OPEN) s.send(msg);
};

let session: Session | null = first ? new Session(first, opts, broadcast) : null;
const push = () => session && broadcast({type: 'state', state: session.state()});
const home = (): ServerEvent => ({type: 'home', projects: listProjects(), open: session?.name ?? null, folder: PROJECTS});

// Switch the page to another project (every open page reloads onto it).
const openProject = (name: string) => {
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(name)) throw new Error(`"${name}" is not a project folder name.`);
  if (session?.name === name) return;
  const why = session?.busy();
  if (why) throw new Error(why);
  const next = new Session(name, opts, broadcast); // throws for a missing project, leaving the old one open
  session?.close();
  session = next;
  console.log(`Opened projects/${name}`);
  broadcast({type: 'opened', name});
};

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

// ---- the API ----
const api = async (req: IncomingMessage, res: ServerResponse, url: URL) => {
  const route = `${req.method} ${url.pathname}`;
  try {
    // which Paige Studio this is, so a second start can tell its own server from another copy's
    if (route === 'GET /api/whoami') return json(res, {app: 'paige-studio', root: ROOT, open: session?.name ?? null});
    if (route === 'GET /api/projects') return json(res, home());
    if(route==='GET /api/storage') return json(res,{rows:storageAudit(ROOT,7),scannedAt:new Date().toISOString()});
    if(route==='GET /api/templates')return json(res,{templates:templateCatalog()});
    if (route === 'POST /api/projects') {
      const {name, title} = (await body(req)) as {name: string; title?: string};
      newProject(name, title);
      openProject(name);
      return json(res, {ok: true, name});
    }
    if (route === 'POST /api/delivery') {
      const {name, delivered, note} = (await body(req)) as {name: string; delivered: boolean; note?: string};
      if (!listProjects().some((p) => p.name === name)) return json(res, {error: `No project ${name}`}, 404);
      setDelivery(name, Boolean(delivered), note);
      return json(res, {ok: true});
    }
    if (route === 'POST /api/purge') {
      const {name, level, apply} = (await body(req)) as {name: string; level: 'files' | 'all'; apply?: boolean};
      if (!listProjects().some((p) => p.name === name)) return json(res, {error: `No project ${name}`}, 404);
      if (session?.name === name) return json(res, {error: `${name} is open. Open another project first.`}, 409);
      const r = purge(name, level === 'all' ? 'all' : 'files', Boolean(apply));
      return r.ok ? json(res, r) : json(res, {error: r.message}, 400);
    }
    if (route === 'POST /api/open') {
      openProject(String((await body(req)).name ?? ''));
      return json(res, {ok: true});
    }

    if (!session) return json(res, {error: 'No project is open. Pick one on the projects page.'}, 409);
    const cur = session; // this request finishes on the project it started on
    const {store, stills, render} = cur;
    if (route === 'GET /api/state') return json(res, cur.state());
    if(url.pathname.startsWith('/api/scene-plan')) {
      const data=req.method==='POST'?await body(req):null;
      if((data?.project ?? url.searchParams.get('project'))!==cur.name || session!==cur)return json(res,{error:'Open project changed'},409);
      try {
        const dir=projectDir(cur.name);
        if(route==='GET /api/scene-plan')return json(res,readScenePlan(dir));
        if(route==='POST /api/scene-plan/evaluate')return json(res,evaluatePlanning(dir,data as never));
        if(route==='POST /api/scene-plan'){const result=saveScenePlan(dir,data as never);push();return json(res,result);}
        if(route==='POST /api/scene-plan/reset'){const result=resetScenePlan(dir,data as never);push();return json(res,result);}
        return json(res,{error:'Unknown scene-planning operation'},404);
      } catch(error){return json(res,{error:(error as Error).message},error instanceof PlanningConflict || error instanceof ProjectWriteConflict?error.status:400);}
    }
    if(url.pathname==='/api/metadata' || url.pathname==='/api/metadata/export') {
      const data=req.method==='POST'?await body(req):null;
      if((data?.project ?? url.searchParams.get('project'))!==cur.name || session!==cur)return json(res,{error:'Open project changed'},409);
      try {
        if(route==='GET /api/metadata/export')return json(res,{markdown:exportMetadata(projectDir(cur.name),url.searchParams.get('revision') ?? '')});
        if(route==='GET /api/metadata')return json(res,readMetadata(projectDir(cur.name)));
        if(route==='POST /api/metadata'){const result=saveMetadata(projectDir(cur.name),data as never);push();return json(res,result);}
        return json(res,{error:'Unsupported method'},405);
      } catch(error){return json(res,{error:(error as Error).message},error instanceof MetadataConflict || error instanceof ProjectWriteConflict?error.status:400);}
    }
    if(url.pathname==='/api/thumbs/builder') {
      const data=req.method==='POST'?await body(req):null;
      if((data?.project ?? url.searchParams.get('project'))!==cur.name || session!==cur)return json(res,{error:'Open project changed'},409);
      try {
        if(req.method==='GET')return json(res,readThumbnailBuilder(projectDir(cur.name)));
        if(req.method==='POST') {const result=saveThumbnailBuilder(projectDir(cur.name),data as never);push();return json(res,result);}
        return json(res,{error:'Unsupported method'},405);
      } catch(error) {return json(res,{error:(error as Error).message},error instanceof ThumbnailConflict || error instanceof ProjectWriteConflict?error.status:400);}
    }
    if(req.method==='POST' && url.pathname.startsWith('/api/thumbs/')) {
      const release=join(projectDir(cur.name),'release.json');
      if(existsSync(release) && JSON.parse(readFileSync(release,'utf8')).delivery?.state==='delivered')return json(res,{error:'Delivered project is frozen; reopen before changing thumbnails'},423);
    }
    if(url.pathname==='/api/music') {
      const data=req.method==='POST'?await body(req):null;
      if((data?.project ?? url.searchParams.get('project'))!==cur.name || session!==cur)return json(res,{error:'Open project changed'},409);
      if(req.method==='GET')return json(res,cur.music.state());
      if(req.method==='POST') {
        if(!['generate','enable'].includes(data.action) || (data.action==='enable' && typeof data.enabled!=='boolean'))return json(res,{error:'Choose generate or enable with valid music settings'},400);
        if(cur.animations.busy() || cur.render.job?.state==='running' || cur.shorts.busy())return json(res,{error:'Wait for the active render before changing music'},409);
        return json(res,data.action==='generate'?cur.music.generate(data.settings):cur.music.enable(Boolean(data.enabled)));
      }
    }
    if(url.pathname.startsWith('/api/animation-preview')) {
      const data=req.method==='POST'?await body(req):null;
      if((data?.project ?? url.searchParams.get('project'))!==cur.name || session!==cur) return json(res,{error:'Open project changed; reload the animation workspace.'},409);
      try {
        if(route==='GET /api/animation-preview') return json(res,cur.animations.job);
        if(route==='POST /api/animation-preview') return json(res,cur.animations.start(data.sceneId,data.revision));
        if(route==='POST /api/animation-preview/stop'){cur.animations.stop();return json(res,cur.animations.job);}
        if(route==='POST /api/animation-preview/install') return json(res,cur.animations.install(data.id));
        if(route==='POST /api/animation-preview/assign') {const result=cur.animations.assign(data.id,data.reason,data.from ?? 0);push();return json(res,result);}
        if(route==='GET /api/animation-preview/file') return sendFile(req,res,cur.animations.files(url.searchParams.get('id') ?? '').file);
        if(route==='GET /api/animation-preview/package') return sendFile(req,res,cur.animations.files(url.searchParams.get('id') ?? '').packageFile);
      } catch(e){if(e instanceof AnimationDraftConflict) return json(res,{error:e.message},e.status);throw e;}
    }
    if (route === 'GET /api/animation-drafts') {
      if(url.searchParams.get('project')!==cur.name) return json(res,{error:'Open project changed; reload animation drafts.'},409);
      return json(res,readAnimationDrafts(cur.dir,cur.state().props?.scenes ?? []));
    }
    if(route==='GET /api/animation-choices') {
      if(url.searchParams.get('project')!==cur.name) return json(res,{error:'Open project changed'},409);
      return json(res,readAnimationChoices(cur.dir));
    }
    if(route==='POST /api/animation-choices/remove') {
      const data=await body(req);
      if(data.project!==cur.name || session!==cur) return json(res,{error:'Open project changed'},409);
      const result=changeAnimationChoice(cur.dir,'remove',{sceneId:data.sceneId});push();return json(res,result);
    }
    if (route === 'POST /api/animation-drafts') {
      const data=await body(req);
      if(data.project!==cur.name || session!==cur) return json(res,{error:'Open project changed; reload animation drafts.'},409);
      try {return json(res,saveAnimationDraft(cur.dir,cur.state().props?.scenes ?? [],data));}
      catch(e){if(e instanceof AnimationDraftConflict) return json(res,{error:e.message},e.status);throw e;}
    }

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
          await cur.cutout(rel);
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

    if (route === 'POST /api/choices') {
      const {key, pic} = (await body(req)) as {key: string; pic: string | null};
      if (!/^\d+:\d+$/.test(String(key))) return json(res, {error: 'Bad shot key'}, 400);
      cur.choose(key, pic ? String(pic) : null);
      push();
      return json(res, {ok: true});
    }
    if (route === 'POST /api/rebuild') {
      cur.rebuild(push);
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
      if (st?.state !== 'approved' || st.scenesHash !== store.scenesHash()) return json(res, {error: 'Preview approval is needed for the current edit and audio.'}, 409);
      return json(res, render.start());
    }
    if (route === 'PUT /api/shorts') {
      cur.shorts.save(await body(req));
      push();
      return json(res, {ok: true});
    }
    if (route === 'POST /api/shorts/render') {
      const {ids} = (await body(req)) as {ids: string[]};
      cur.shorts.render(ids ?? []);
      return json(res, {ok: true});
    }
    if (route === 'POST /api/shorts/stop') {
      cur.shorts.stop();
      return json(res, {ok: true});
    }
    if (route === 'POST /api/thumbs/draw') {
      const {ids,project} = (await body(req)) as {ids: string[];project?:string};
      if(session!==cur || (project && project!==cur.name))return json(res,{error:'Open project changed'},409);
      cur.thumbs.draw(ids ?? []);
      return json(res, {ok: true});
    }
    if (route === 'POST /api/thumbs/edit') {
      const {id, words} = (await body(req)) as {id: string; words: {layer: number; text: string}[]};
      cur.thumbs.edit(id, words ?? []);
      return json(res, {ok: true});
    }
    if (route === 'POST /api/thumbs/template') {
      const id = cur.thumbs.useTemplate(((await body(req)) as {key: string}).key ?? '');
      push();
      return json(res, {ok: true, id});
    }
    if (route === 'POST /api/thumbs/remove') {
      cur.thumbs.remove(((await body(req)) as {id: string}).id ?? '');
      return json(res, {ok: true});
    }
    // POST /api/thumbs/swap?file=x.jpg&id=a&slot=3&name=Donald Trump  (body: the picture)
    if (route === 'POST /api/thumbs/swap') {
      const q = url.searchParams;
      const ext = extname(q.get('file') ?? '').toLowerCase();
      if (!['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) return json(res, {error: 'A picture has to be a PNG, JPG or WEBP file.'}, 400);
      const tmp = join(tmpdir(), `paige-swap-${randomUUID()}${ext}`);
      await pipeline(req, createWriteStream(tmp));
      await cur.thumbs.swapPicture(tmp, q.get('id') ?? '', Number(q.get('slot')), q.get('name') ?? '');
      push();
      return json(res, {ok: true});
    }
    if (route === 'POST /api/thumbs/pick') {
      cur.thumbs.pick(((await body(req)) as {ids: string[]}).ids ?? []);
      return json(res, {ok: true});
    }
    if (route === 'POST /api/thumbs/map') {
      const {id, change} = (await body(req)) as {id: string; change: ThumbMapChange};
      cur.thumbs.setMap(id, change ?? {});
      return json(res, {ok: true});
    }
    // POST /api/thumbs/mappicture?file=x.jpg&id=a&country=Saudi Arabia  (body: the picture)
    if (route === 'POST /api/thumbs/mappicture') {
      const q = url.searchParams;
      const ext = extname(q.get('file') ?? '').toLowerCase();
      if (!['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) return json(res, {error: 'A map has to be a PNG, JPG or WEBP picture.'}, 400);
      const tmp = join(tmpdir(), `paige-map-${randomUUID()}${ext}`);
      await pipeline(req, createWriteStream(tmp));
      await cur.thumbs.addMapPicture(tmp, q.get('id') ?? '', q.get('country') ?? '');
      push();
      return json(res, {ok: true});
    }
    // POST /api/thumbs/scene?file=x.jpg&id=moscow_fire  (body: the picture)
    if (route === 'POST /api/thumbs/scene') {
      const q = url.searchParams;
      const ext = extname(q.get('file') ?? '').toLowerCase();
      if (!['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) return json(res, {error: 'A scene has to be a PNG, JPG or WEBP picture.'}, 400);
      const tmp = join(tmpdir(), `paige-scene-${randomUUID()}${ext}`);
      await pipeline(req, createWriteStream(tmp));
      await cur.thumbs.addScene(tmp, q.get('id') ?? '');
      push();
      return json(res, {ok: true});
    }
    // POST /api/thumbs/portrait?file=x.jpg&person=xi_jinping&name=Xi Jinping&facing=right  (body: the picture)
    if (route === 'POST /api/thumbs/portrait') {
      const q = url.searchParams;
      const ext = extname(q.get('file') ?? '').toLowerCase();
      if (!['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) return json(res, {error: 'A portrait has to be a PNG, JPG or WEBP picture.'}, 400);
      const tmp = join(tmpdir(), `paige-portrait-${randomUUID()}${ext}`);
      await pipeline(req, createWriteStream(tmp));
      await cur.thumbs.addPortrait(tmp, q.get('person') ?? '', q.get('name') ?? '', q.get('facing') ?? 'right');
      push();
      return json(res, {ok: true});
    }
    if (route === 'POST /api/render/stop') {
      render.stop();
      return json(res, {ok: true});
    }
    return json(res, {error: `No route ${route}`}, 404);
  } catch (e) {
    return json(res, {error: (e as Error).message}, e instanceof ProjectWriteConflict?409:500);
  }
};

// ---- the server ----
const server = createServer();
// React and Remotion run in production mode by default: the development build of the Player re-renders every frame
// several times slower (the preview played at a few frames a second). PAIGE_DEV=1 brings the development build back.
const dev = process.env.PAIGE_DEV === '1';
const vite = await createVite({
  configFile: false,
  root: join(ROOT, 'review', 'app'),
  mode: dev ? 'development' : 'production',
  cacheDir: join(ROOT, 'node_modules', dev ? '.vite' : '.vite-prod'),
  define: {'process.env.NODE_ENV': JSON.stringify(dev ? 'development' : 'production')},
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
    if (!session) return json(res, {error: 'no project open'}, 404);
    const file = within(session.dir, url.pathname.slice('/project/'.length));
    return file ? sendFile(req, res, file) : json(res, {error: 'outside the project'}, 403);
  }
  if (session && url.pathname === `/out/${session.name}.mp4`) return sendFile(req, res, session.mp4);
  // the long video the Shorts are cut from, and the rendered Shorts
  if (session && url.pathname === '/final/source.mp4') {
    const src = sourceMp4(session.name);
    return src ? sendFile(req, res, src) : json(res, {error: 'no finished MP4'}, 404);
  }
  // the drawn thumbnails, their feed test, and the portrait library
  if (session && url.pathname === '/final/thumbs/feed.jpg') return sendFile(req, res, join(ROOT, 'out', session.name, 'thumb_feed.jpg'));
  if (session && url.pathname.startsWith('/final/thumbs/thumbnail_')) {
    const dir = finalDir(session.name);
    const file = dir && within(dir, url.pathname.slice('/final/thumbs/'.length));
    return file ? sendFile(req, res, file) : json(res, {error: 'outside the final folder'}, 403);
  }
  // the thumbnail template previews (library/thumb_templates)
  if (url.pathname.startsWith('/library/thumb_templates/')) {
    const file = within(join(ROOT, 'library', 'thumb_templates'), decodeURIComponent(url.pathname.slice('/library/thumb_templates/'.length)));
    return file ? sendFile(req, res, file) : json(res, {error: 'outside the template library'}, 403);
  }
  if (url.pathname.startsWith('/library/portraits/')) {
    const file = within(join(ROOT, 'library', 'portraits'), url.pathname.slice('/library/portraits/'.length));
    return file ? sendFile(req, res, file) : json(res, {error: 'outside the portrait library'}, 403);
  }
  if (url.pathname.startsWith('/library/map_pictures/')) {
    const file = within(join(ROOT, 'library', 'map_pictures'), url.pathname.slice('/library/map_pictures/'.length));
    return file ? sendFile(req, res, file) : json(res, {error: 'outside the map library'}, 403);
  }
  if (session && url.pathname.startsWith('/final/shorts/')) {
    const file = within(shortsDir(session.name), url.pathname.slice('/final/shorts/'.length));
    return file ? sendFile(req, res, file) : json(res, {error: 'outside the shorts folder'}, 403);
  }
  vite.middlewares(req, res);
});

const wss = new WebSocketServer({noServer: true});
server.on('upgrade', (req, socket, head) => {
  if (new URL(req.url ?? '/', 'http://localhost').pathname !== '/ws') return; // Vite's own socket
  wss.handleUpgrade(req, socket, head, (ws) => {
    sockets.add(ws);
    ws.on('close', () => sockets.delete(ws));
    ws.send(JSON.stringify(home()));
    if (session) ws.send(JSON.stringify({type: 'state', state: session.state()} satisfies ServerEvent));
    ws.on('message', async (raw) => {
      let e: ClientEvent;
      try {
        e = JSON.parse(String(raw));
      } catch {
        return;
      }
      if (!session) return;
      const {chat} = session;
      if (e.type === 'chat-stop') chat.stop();
      if (e.type === 'limits' && chat.available) readLimits(true).then((limits) => broadcast({type: 'limits', limits}));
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

// Opens the page in the default browser (start.bat passes --open).
const openBrowser = (url: string) => {
  // on Windows: cmd /c start "" <url> (the empty title keeps start from taking the URL as one)
  const [cmd, cargs] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  spawn(cmd, cargs, {stdio: 'ignore', detached: true}).on('error', () => {}).unref();
};
const pageUrl = () => `http://localhost:${port}`;

// What is already on a port: this folder's own server, another copy of Paige Studio (or Noesis Studio)
// Studio (an older one, or one in another folder), or some other program.
const whoIs = async (p: number): Promise<'same' | 'other-copy' | 'other'> => {
  try {
    const r = await fetch(`http://127.0.0.1:${p}/api/whoami`, {signal: AbortSignal.timeout(1500)});
    const j = (await r.json().catch(() => null)) as {app?: string; root?: string; error?: string} | null;
    if (j?.app === 'paige-studio') return j.root === ROOT ? 'same' : 'other-copy';
    if (j?.error?.startsWith('No route')) return 'other-copy'; // a Paige Studio from before /api/whoami
    return 'other';
  } catch {
    return 'other';
  }
};

let moves = 0;
server.on('error', async (e: NodeJS.ErrnoException) => {
  if (e.code !== 'EADDRINUSE') throw e;
  const who = await whoIs(port);
  if (who === 'same') {
    // double-clicked start.bat twice: the first one is already serving this folder
    console.log(`\nPaige Studio is already running at ${pageUrl()} (in another window). Opening it.`);
    if (flag('--open')) openBrowser(pageUrl());
    process.exit(0);
  }
  if (++moves > 10) {
    console.error(`\nPorts ${port - 10} to ${port} are all taken. Close other Paige Studio windows, or pick a port: start.bat --port 5000`);
    process.exit(1);
  }
  console.log(
    who === 'other-copy'
      ? `\nPort ${port} is used by another copy of Paige Studio (an older one, or one from another folder), not this one in ${ROOT}. Using port ${port + 1} instead. Close the other one's window to free ${port}.`
      : `\nPort ${port} is used by another program. Using port ${port + 1} instead.`,
  );
  port += 1;
  server.listen(port, '127.0.0.1');
});

server.on('listening', () => {
  console.log(`\nPaige Studio: ${pageUrl()}  (${session ? `project ${session.name}` : 'projects list'})`);
  console.log(`Projects folder: ${PROJECTS}`);
  console.log(`Claude chat: ${opts.noClaude ? 'off (--no-claude)' : 'on'}. Engine edits from chat: ${opts.allowEngine ? 'allowed' : 'off'}.`);
  console.log('Everything you do on the page is saved in the project folder as you go. Close this window (or Ctrl+C) to stop.\n');
  if (flag('--open')) openBrowser(pageUrl());
});
server.listen(port, '127.0.0.1');
