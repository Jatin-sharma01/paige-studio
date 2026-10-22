// The review page: Claude on the left, the live preview and the scene cards in
// the middle, comments / assets / checks / sign-off on the right.
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import type {EpisodeProps, Scene} from '../../engine/src/schema';
import type {Comment} from '../shared/types';
import {call, fmt, useReview} from './api';
import {Chat} from './Chat';
import {Assets} from './panels/Assets';
import {Checks} from './panels/Checks';
import {Comments} from './panels/Comments';
import {SignOff} from './panels/SignOff';
import {Preview, type Box, type PreviewHandle} from './Preview';
import {SceneStrip} from './SceneStrip';

type Tab = 'comments' | 'assets' | 'checks' | 'signoff';

export const App: React.FC = () => {
  const {state, connected, live, toasts, toast, send} = useReview();
  const preview = useRef<PreviewHandle>(null);
  const [frame, setFrame] = useState(0);
  const [tab, setTab] = useState<Tab>('comments');
  const [drawing, setDrawing] = useState(false);
  const [pending, setPending] = useState<{frame: number; box?: Box} | null>(null);
  const [note, setNote] = useState('');
  const [attached, setAttached] = useState<{box?: Box; boxFrame?: number; comments: string[]}>({comments: []});
  const [draft, setDraft] = useState('');

  // the server sends a fresh object on every change; only re-render the video when scenes.json really changed
  const propsKey = state?.props ? JSON.stringify(state.props) : '';
  const props = useMemo<EpisodeProps | null>(() => (propsKey ? JSON.parse(propsKey) : null), [propsKey]);
  const fps = props?.fps ?? 30;
  const time = frame / fps;
  const scene = props?.scenes.find((s) => time >= s.start && time < s.end);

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

  const startComment = useCallback((box?: Box) => {
    preview.current?.pause();
    const f = preview.current?.frame() ?? 0;
    setPending({frame: f, box});
    setNote('');
    setDrawing(false);
  }, []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT') return;
      if (e.key === 'b' || e.key === 'B') setDrawing((d) => !d);
      if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        startComment();
      }
      if (e.key === 'Escape') {
        setDrawing(false);
        setPending(null);
      }
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [startComment]);

  if (!state) return <div className="loading">{connected ? 'Loading…' : 'Connecting to the review server…'}</div>;

  const saveComment = async (andAsk: boolean) => {
    if (!pending || !note.trim()) return;
    const t = pending.frame / fps;
    const sc = props?.scenes.find((s) => t >= s.start && t < s.end);
    try {
      const c = await call<Comment>('POST', '/api/comments', {scene: sc?.id, frame: pending.frame, time: t, box: pending.box, text: note.trim()});
      if (andAsk) ask(c);
      setPending(null);
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  };

  // put a comment in the chat box, with its frame and box attached
  const ask = (c: Comment) => {
    seek(c.frame);
    setAttached({box: c.box, boxFrame: c.frame, comments: [c.id]});
    setDraft(`Please fix ${c.id}: ${c.text}`);
  };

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
        attached={attached}
        onClearAttached={() => setAttached({comments: []})}
        onSend={(text, context) => send({type: 'chat', text, context})}
        onStop={() => send({type: 'chat-stop'})}
        onNew={() => confirm('Start a new conversation with Claude?') && send({type: 'chat-new'})}
        draft={draft}
        setDraft={setDraft}
      />

      <main>
        <header className="top">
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

        {props ? (
          <Preview ref={preview} props={props} drawing={drawing} pending={pending?.box ? {frame: pending.frame, box: pending.box} : null} comments={state.comments} onFrame={onFrame} onBox={(f, b) => {
            setPending({frame: f, box: b});
            setNote('');
            setDrawing(false);
          }} />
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
          <button className={drawing ? 'on' : 'ghost'} onClick={() => setDrawing(!drawing)} title="B">
            {drawing ? 'Drag on the video…' : 'Draw a box (B)'}
          </button>
          <button className="ghost" onClick={() => startComment()} title="C">
            Comment here (C)
          </button>
        </div>

        {pending ? (
          <div className="composer">
            <div className="muted">
              {fmt(pending.frame / fps)}
              {pending.box ? ` · box ${pending.box.join(', ')}` : ''}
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
              {pending.box ? (
                <button
                  className="ghost"
                  onClick={() => {
                    setAttached({box: pending.box, boxFrame: pending.frame, comments: []});
                    setDraft(note);
                    setPending(null);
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

      <div className="toasts">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.level}`}>
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
};
