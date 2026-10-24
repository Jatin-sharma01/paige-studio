// The review page: Claude on the left, the live preview and the scene cards in
// the middle, comments / assets / checks / sign-off on the right. With no
// project open (or after "Projects"), the projects page instead.
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import type {EpisodeProps, Scene} from '../../engine/src/schema';
import type {Comment, Mark} from '../shared/types';
import {call, fmt, useReview} from './api';
import {Chat} from './Chat';
import {Assets} from './panels/Assets';
import {Checks} from './panels/Checks';
import {Comments} from './panels/Comments';
import {SignOff} from './panels/SignOff';
import {Preview, ShapeIcon, type PreviewHandle, type Tool} from './Preview';
import {Projects} from './Projects';
import {SceneStrip} from './SceneStrip';

type Tab = 'comments' | 'assets' | 'checks' | 'signoff';

const TOOLS: {tool: Tool; name: string; key: string}[] = [
  {tool: 'pen', name: 'Pen', key: 'P'},
  {tool: 'rect', name: 'Square', key: 'S'},
  {tool: 'ellipse', name: 'Circle', key: 'O'},
];
const shapeName = (m: Mark) => (m.shape === 'pen' ? 'Pen' : m.shape === 'ellipse' ? 'Circle' : 'Square');

export const App: React.FC = () => {
  const {state, home, refreshHome, connected, live, toasts, toast, send} = useReview();
  const [showProjects, setShowProjects] = useState(false);
  const preview = useRef<PreviewHandle>(null);
  const [frame, setFrame] = useState(0);
  const [tab, setTab] = useState<Tab>('comments');
  const [tool, setTool] = useState<Tool | null>(null);
  const [pending, setPending] = useState<{frame: number; mark?: Mark} | null>(null);
  const [note, setNote] = useState('');
  // what goes with the next chat message: the selection on the video, picked comments
  const [attached, setAttached] = useState<{mark?: Mark; markFrame?: number; comments: string[]}>({comments: []});
  const [draft, setDraft] = useState('');
  const [focusChat, setFocusChat] = useState(0);

  // the server sends a fresh object on every change; only re-render the video when scenes.json really changed
  const propsKey = state?.props ? JSON.stringify(state.props) : '';
  const props = useMemo<EpisodeProps | null>(() => (propsKey ? JSON.parse(propsKey) : null), [propsKey]);
  const fps = props?.fps ?? 30;
  // the scene on a frame, by the same rounding the video uses (engine/src/Episode.tsx), so a click on a scene
  // whose start falls between two frames lands on that scene and not on the one before
  const sceneAt = useCallback((f: number) => props?.scenes.find((s) => f >= Math.round(s.start * fps) && f < Math.round(s.end * fps)), [props, fps]);
  const time = frame / fps;
  const scene = sceneAt(frame);

  const onFrame = useCallback((f: number) => setFrame(f), []);
  const seek = useCallback((f: number) => preview.current?.seek(f), []);
  const pick = useCallback((s: Scene) => seek(Math.round(s.start * fps)), [seek, fps]);

  const counts = useMemo(() => {
    const out: Record<string, {errors: number; warns: number; comments: number}> = {};
    for (const s of props?.scenes ?? []) out[s.id] = {errors: 0, warns: 0, comments: 0};
    for (const i of state?.issues ?? []) {
      if (!i.scene || !out[i.scene]) continue;
      if (i.level === 'error') out[i.scene].errors++;
      if (i.level === 'warn') out[i.scene].warns++;
    }
    for (const c of state?.comments ?? []) if (c.scene && out[c.scene] && c.status !== 'done') out[c.scene].comments++;
    return out;
  }, [props, state?.issues, state?.comments]);

  // a comment on this moment, with the selection if it was made here
  const startComment = useCallback(() => {
    preview.current?.pause();
    const f = preview.current?.frame() ?? 0;
    setPending({frame: f, mark: attached.mark && Math.abs((attached.markFrame ?? -9) - f) <= 1 ? attached.mark : undefined});
    setNote('');
    setTool(null);
  }, [attached]);

  const toggleTool = useCallback((t: Tool) => setTool((now) => (now === t ? null : t)), []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT' || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      // Space plays and pauses, wherever the focus is (a focused scene card would otherwise be clicked again)
      if (e.key === ' ') {
        e.preventDefault();
        preview.current?.toggle();
        return;
      }
      if (k === 'p') toggleTool('pen');
      if (k === 's' || k === 'b') toggleTool('rect');
      if (k === 'o') toggleTool('ellipse');
      if (k === 'c') {
        e.preventDefault();
        startComment();
      }
      if (e.key === 'Escape') {
        setTool(null);
        setPending(null);
      }
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [startComment, toggleTool]);

  const toastList = (
    <div className="toasts">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.level}`}>
          {t.text}
        </div>
      ))}
    </div>
  );
  if (home && (showProjects || (!state && home.open === null))) {
    return (
      <>
        <Projects projects={home.projects} open={home.open} where={home.folder} onBack={state ? () => setShowProjects(false) : undefined} refresh={refreshHome} toast={toast} />
        {toastList}
      </>
    );
  }
  if (!state) return <div className="loading">{connected ? 'Loading…' : 'Connecting to the review server… (is start.bat still running?)'}</div>;

  const saveComment = async (andAsk: boolean) => {
    if (!pending || !note.trim()) return;
    const t = pending.frame / fps;
    const sc = sceneAt(pending.frame);
    try {
      const m = pending.mark;
      const c = await call<Comment>('POST', '/api/comments', {scene: sc?.id, frame: pending.frame, time: t, box: m?.box, shape: m?.shape, points: m?.points, text: note.trim()});
      if (andAsk) ask(c);
      setPending(null);
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  };

  // put a comment in the chat box, with its frame and selection attached
  const ask = (c: Comment) => {
    seek(c.frame);
    setAttached({mark: c.box ? {box: c.box, shape: c.shape, points: c.points} : undefined, markFrame: c.frame, comments: [c.id]});
    setDraft(`Please fix ${c.id}: ${c.text}`);
    setFocusChat((n) => n + 1);
  };

  // a finished selection goes straight into the chat (or a comment when Claude is off)
  const onMark = (f: number, mark: Mark) => {
    setTool(null);
    if (!state.claude.available) {
      setPending({frame: f, mark});
      setNote('');
      return;
    }
    setAttached((a) => ({...a, mark, markFrame: f}));
    setFocusChat((n) => n + 1);
  };
  const markScene = attached.mark ? sceneAt(attached.markFrame ?? 0) : undefined;
  const markLabel = attached.mark ? `${shapeName(attached.mark)} selection · ${markScene ? `${markScene.id} ` : ''}${fmt((attached.markFrame ?? 0) / fps)}` : undefined;

  const waiting = (['plan', 'preview', 'final'] as const).filter((s) => state.status[s]?.state === 'waiting');
  const errors = state.issues.filter((i) => i.level === 'error').length;
  const openComments = state.comments.filter((c) => c.status === 'open').length;
  const needed = state.requests.filter((r) => r.status === 'open').length;

  return (
    <div className="app">
      <Chat
        state={state}
        live={live}
        where={{frame, scene: scene?.id, time}}
        attached={{...attached, label: markLabel}}
        onClearAttached={() => setAttached({comments: []})}
        onClearMark={() => setAttached((a) => ({...a, mark: undefined, markFrame: undefined}))}
        onSeek={seek}
        focus={focusChat}
        onSend={(text, context) => send({type: 'chat', text, context})}
        onStop={() => send({type: 'chat-stop'})}
        onLimits={() => send({type: 'limits'})}
        onNew={() => confirm('Start a new conversation with Claude?') && send({type: 'chat-new'})}
        draft={draft}
        setDraft={setDraft}
      />

      <main>
        <header className="top">
          <button className="ghost" onClick={() => setShowProjects(true)} title="All your videos">
            ← Projects
          </button>
          <h1>{props?.title ?? state.name}</h1>
          <span className="muted">projects/{state.name}</span>
          <span className={`dot ${connected ? 'on' : 'off'}`} title={connected ? 'Live' : 'Reconnecting'} />
          <span className="spacer" />
          {(['plan', 'preview', 'final'] as const).map((s) => (
            <button key={s} className={`pill ${state.status[s]?.state ?? 'none'}`} onClick={() => setTab('signoff')}>
              {s}
            </button>
          ))}
        </header>
        {waiting.length ? (
          <div className="banner" onClick={() => setTab('signoff')}>
            An agent asks you to check: <b>{waiting.join(', ')}</b>. Open Sign-off.
          </div>
        ) : null}
        {state.error ? <div className="banner error">scenes.json: {state.error}</div> : null}

        <div className="select-bar">
          <span className="muted">Select on the video</span>
          {TOOLS.map((t) => (
            <button key={t.tool} className={tool === t.tool ? 'tool on' : 'tool'} onClick={() => toggleTool(t.tool)} title={`${t.name} selection (${t.key})`}>
              <ShapeIcon shape={t.tool} /> {t.name} <kbd>{t.key}</kbd>
            </button>
          ))}
          <span className="spacer" />
          {tool ? (
            <span className="hint">{tool === 'pen' ? 'Draw round it on the video' : 'Drag on the video'}{tool !== 'pen' ? ' (Shift: perfect shape)' : ''}. Esc cancels.</span>
          ) : attached.mark ? (
            <span className="hint">
              In the chat: {markLabel}{' '}
              <button className="ghost small" onClick={() => setAttached((a) => ({...a, mark: undefined, markFrame: undefined}))}>
                Clear
              </button>
            </span>
          ) : null}
        </div>

        {props ? (
          <Preview
            ref={preview}
            props={props}
            tool={tool}
            selection={pending?.mark ? {frame: pending.frame, mark: pending.mark} : attached.mark ? {frame: attached.markFrame ?? 0, mark: attached.mark} : null}
            comments={state.comments}
            onFrame={onFrame}
            onMark={onMark}
          />
        ) : (
          <div className="preview empty">No preview until scenes.json loads.</div>
        )}

        <div className="toolbar">
          <span className="where">
            {fmt(time)} · frame {frame}
            {scene ? (
              <>
                {' '}
                · <b>{scene.id}</b> {scene.layout}
                {scene.template ? ` · ${scene.template}` : ''}
              </>
            ) : null}
          </span>
          <span className="spacer" />
          <button className="ghost" onClick={() => startComment()} title="C">
            Comment here (C)
          </button>
        </div>

        {pending ? (
          <div className="composer">
            <div className="muted">
              {fmt(pending.frame / fps)}
              {pending.mark ? ` · ${shapeName(pending.mark).toLowerCase()} selection` : ''}
            </div>
            <textarea
              autoFocus
              placeholder="What should change here?"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) saveComment(false);
                if (e.key === 'Escape') setPending(null);
              }}
            />
            <div className="row">
              <button onClick={() => saveComment(false)} disabled={!note.trim()}>
                Save comment
              </button>
              <button onClick={() => saveComment(true)} disabled={!note.trim() || !state.claude.available}>
                Save and ask Claude
              </button>
              {state.claude.available ? (
                <button
                  className="ghost"
                  onClick={() => {
                    if (pending.mark) setAttached((a) => ({...a, mark: pending.mark, markFrame: pending.frame}));
                    setDraft(note);
                    setPending(null);
                    setFocusChat((n) => n + 1);
                  }}
                >
                  Just ask Claude
                </button>
              ) : null}
              <button className="ghost" onClick={() => setPending(null)}>
                Cancel
              </button>
            </div>
          </div>
        ) : null}

        {props ? <SceneStrip props={props} active={scene?.id} counts={counts} onPick={pick} /> : null}
      </main>

      <aside className="side">
        <nav className="tabs">
          <button className={tab === 'comments' ? 'on' : ''} onClick={() => setTab('comments')}>
            Comments{openComments ? ` (${openComments})` : ''}
          </button>
          <button className={tab === 'assets' ? 'on' : ''} onClick={() => setTab('assets')}>
            Assets{needed ? ` (${needed})` : ''}
          </button>
          <button className={tab === 'checks' ? 'on' : ''} onClick={() => setTab('checks')}>
            Checks{errors ? ` (${errors})` : ''}
          </button>
          <button className={tab === 'signoff' ? 'on' : ''} onClick={() => setTab('signoff')}>
            Sign-off
          </button>
        </nav>
        {tab === 'comments' ? <Comments comments={state.comments} onSeek={seek} onAsk={ask} toast={toast} /> : null}
        {tab === 'assets' ? <Assets requests={state.requests} files={state.files} toast={toast} /> : null}
        {tab === 'checks' ? <Checks issues={state.issues} props={props} onScene={(id) => {
          const s = props?.scenes.find((x) => x.id === id);
          if (s) pick(s);
        }} /> : null}
        {tab === 'signoff' ? <SignOff state={state} toast={toast} /> : null}
      </aside>

      {toastList}
    </div>
  );
};
