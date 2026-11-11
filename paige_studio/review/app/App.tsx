// The review page: a sidebar (views, panels, the Claude toggle), the open view in
// the middle (the video with its scene cards, or the Shorts), the chosen panel
// (comments, assets, checks, sign-off) beside it, and the Claude chat docked on
// the right, hidden when not needed. With no project open (or after "Projects"),
// the projects page instead.
import {lazy,Suspense,useCallback, useEffect, useMemo, useRef, useState} from 'react';
import type {EpisodeProps, Scene} from '../../engine/src/schema';
import type {Comment, Mark} from '../shared/types';
import {call, fmt, usePref, useReview} from './api';
import {Chat} from './Chat';
import {Icon, type IconName} from './Icons';
import {Assets} from './panels/Assets';
import {Checks} from './panels/Checks';
import {Comments} from './panels/Comments';
import {SignOff} from './panels/SignOff';
import {Options} from './panels/Options';
import {Chapters} from './panels/Chapters';
import {Timeline} from './Timeline';
import type {PreviewHandle, Tool} from './Preview';
import {ShapeIcon} from './PreviewDecorations';
import {WorkspaceBoundary} from './WorkspaceBoundary';
const Preview=lazy(()=>import('./Preview').then(m=>({default:m.Preview}))); 
import {Projects} from './Projects';
const SceneStrip=lazy(()=>import('./SceneStrip').then(m=>({default:m.SceneStrip}))); 
const ShortsView=lazy(()=>import('./Shorts').then(m=>({default:m.ShortsView}))); 
const ThumbsView=lazy(()=>import('./Thumbs').then(m=>({default:m.ThumbsView}))); 
const Animations=lazy(()=>import('./Animations').then(m=>({default:m.Animations}))); 
const Music=lazy(()=>import('./Music').then(m=>({default:m.Music}))); 
const Storage=lazy(()=>import('./Storage').then(m=>({default:m.Storage}))); 
import {ReviewNotice} from './ReviewNotice';
const Templates=lazy(()=>import('./Templates').then(m=>({default:m.Templates}))); 
const Metadata=lazy(()=>import('./Metadata').then(m=>({default:m.Metadata}))); 
const ScenePlanning=lazy(()=>import('./ScenePlanning').then(m=>({default:m.ScenePlanning}))); 

type Tab = 'comments' | 'options' | 'assets' | 'checks' | 'signoff' | 'chapters';
type View = 'video' | 'shorts' | 'thumbs' | 'animations' | 'music' | 'storage' | 'templates' | 'metadata' | 'planning';
type NavItem<T> = {id: T; icon: IconName; label: string; count?: number; alert?: boolean};

const STAGES = [
  ['plan', 'Plan'],
  ['preview', 'Preview'],
  ['final', 'Final'],
] as const;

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
  const [collapsed, setCollapsed] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('paige.reviewPanels') ?? '{}');
      return {timeline: saved?.timeline === true, shots: saved?.shots === true};
    } catch {
      return {timeline: false, shots: false};
    }
  });
  const togglePanel = (panel: 'timeline' | 'shots') => setCollapsed(current => ({...current, [panel]: !current[panel]}));
  useEffect(() => {
    try { localStorage.setItem('paige.reviewPanels', JSON.stringify(collapsed)); } catch { /* optional preference */ }
  }, [collapsed]);
  // what is shown, remembered in this browser
  const [tab, setTab] = usePref<Tab | null>('panel', 'comments');
  const [view, setView] = usePref<View>('view', 'video');
  const [chatOpen, setChatOpen] = usePref('chat', true);
  const [narrow, setNarrow] = usePref('narrow', false);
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

  // a panel always opens on the video view, which is where its scenes and times are
  const openPanel = useCallback(
    (t: Tab) => {
      setView('video');
      setTab(t);
    },
    [setView, setTab],
  );

  const toggleTool = useCallback((t: Tool) => setTool((now) => (now === t ? null : t)), []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        setChatOpen((v) => !v);
        return;
      }
      const t = e.target as HTMLElement;
      if (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.isContentEditable || e.ctrlKey || e.metaKey || e.altKey) return;
      if (view !== 'video') return; // the Shorts view has its own player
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
  }, [startComment, toggleTool, setChatOpen, view]);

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

  // text into the chat box, the chat shown, the cursor in it
  const askClaude = (text: string) => {
    setDraft(text);
    setChatOpen(true);
    setFocusChat((n) => n + 1);
  };

  // put a comment in the chat box, with its frame and selection attached
  const ask = (c: Comment) => {
    seek(c.frame);
    setAttached({mark: c.box ? {box: c.box, shape: c.shape, points: c.points} : undefined, markFrame: c.frame, comments: [c.id]});
    askClaude(`Please fix ${c.id}: ${c.text}`);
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
    setChatOpen(true);
    setFocusChat((n) => n + 1);
  };
  const markScene = attached.mark ? sceneAt(attached.markFrame ?? 0) : undefined;
  const markLabel = attached.mark ? `${shapeName(attached.mark)} selection · ${markScene ? `${markScene.id} ` : ''}${fmt((attached.markFrame ?? 0) / fps)}` : undefined;

  const waiting = STAGES.map(([s]) => s).filter((s) => state.status[s]?.state === 'waiting');
  const errors = state.issues.filter((i) => i.level === 'error').length;
  const openComments = state.comments.filter((c) => c.status === 'open').length;
  const needed = state.requests.filter((r) => r.status === 'open').length;
  const shortsBusy = Object.values(state.shorts.jobs).some((j) => j.state === 'queued' || j.state === 'running');
  const thumbsWanted = state.thumbs.needs.filter((n) => !n.have).length;

  const views: NavItem<View>[] = [
    {id: 'video', icon: 'video', label: 'Video'},
    {id: 'animations', icon: 'sparkle', label: 'Animations'},
    {id: 'templates', icon: 'options', label: 'Scene templates'},
    {id: 'planning', icon: 'options', label: 'Scene planning'},
    {id: 'metadata', icon: 'options', label: 'Titles & description'},
    {id: 'music', icon: 'play', label: 'Music'},
    {id: 'storage', icon: 'assets', label: 'Storage'},
    {id: 'shorts', icon: 'shorts', label: 'Shorts', count: state.shorts.plan.shorts.length || undefined, alert: shortsBusy},
    {id: 'thumbs', icon: 'thumbs', label: 'Thumbnails', count: thumbsWanted || undefined},
  ];
  const panels: NavItem<Tab>[] = [
    {id: 'comments', icon: 'comments', label: 'Comments', count: openComments || undefined},
    {id: 'options', icon: 'options', label: 'Options', count: Object.keys(state.choices ?? {}).length || undefined},
    {id: 'chapters', icon: 'options', label: 'Chapters'},
    {id: 'assets', icon: 'assets', label: 'Assets', count: needed || undefined},
    {id: 'checks', icon: 'checks', label: 'Checks', count: errors || undefined, alert: errors > 0},
    {id: 'signoff', icon: 'signoff', label: 'Sign-off', alert: waiting.length > 0},
  ];
  const panelOn = view === 'video' && tab !== null;

  return (
    <div className={`shell${narrow ? ' narrow' : ''}${chatOpen ? ' with-chat' : ''}${panelOn ? ' with-panel' : ''}`}>
      <nav className="rail">
        <div className="brand" title="Paige Studio">
          <span className="logo">P</span>
          <span className="label">Paige Studio</span>
        </div>
        <button className="rail-item" onClick={() => setShowProjects(true)} title="All your videos">
          <Icon name="projects" />
          <span className="label">Projects</span>
        </button>
        <div className="rail-sep" />
        {views.map((n) => (
          <button key={n.id} className={`rail-item${view === n.id ? ' on' : ''}`} onClick={() => setView(n.id)} title={n.label}>
            <Icon name={n.icon} />
            <span className="label">{n.label}</span>
            {n.alert ? <span className="ping busy" /> : n.count ? <span className="count">{n.count}</span> : null}
          </button>
        ))}
        <div className="rail-sep" />
        <div className="rail-title label">Panels</div>
        {panels.map((n) => {
          const on = view === 'video' && tab === n.id;
          return (
            <button key={n.id} className={`rail-item${on ? ' on' : ''}`} onClick={() => (on ? setTab(null) : openPanel(n.id))} title={on ? `Hide ${n.label}` : n.label}>
              <Icon name={n.icon} />
              <span className="label">{n.label}</span>
              {n.count ? <span className={`count${n.alert ? ' alert' : ''}`}>{n.count}</span> : n.alert ? <span className="ping" /> : null}
            </button>
          );
        })}
        <span className="spacer" />
        <button className={`rail-item${chatOpen ? ' on' : ''}`} onClick={() => setChatOpen((v) => !v)} title={chatOpen ? 'Hide Claude (Ctrl+J)' : 'Show Claude (Ctrl+J)'}>
          <Icon name="claude" />
          <span className="label">Claude</span>
          {live.busy ? <span className="ping busy" /> : null}
        </button>
        <button className="rail-item" onClick={() => setNarrow((v) => !v)} title={narrow ? 'Show labels' : 'Icons only'}>
          <Icon name={narrow ? 'expand' : 'collapse'} />
          <span className="label">Collapse</span>
        </button>
      </nav>

      <section className="work">
        <header className="topbar">
          <div className="title-block">
            <h1 title={props?.title ?? state.name}>{props?.title ?? state.name}</h1>
            <span className="muted mono">projects/{state.name}</span>
          </div>
          <span className={`dot ${connected ? 'on' : 'off'}`} title={connected ? 'Live: changes show as they are saved' : 'Reconnecting to the review server'} />
          <span className="spacer" />
          <div className="steps">
            {STAGES.map(([k, label], i) => (
              <button key={k} className={`step ${state.status[k]?.state ?? 'none'}`} onClick={() => openPanel('signoff')} title={`${label}: ${state.status[k]?.state ?? 'not signed off yet'}`}>
                <span className="n">{state.status[k]?.state === 'approved' ? '✓' : i + 1}</span>
                {label}
              </button>
            ))}
          </div>
        </header>
        {waiting.length ? (
          <ReviewNotice key={state.name+JSON.stringify(state.status)} stages={waiting} onOpen={()=>openPanel('signoff')}/>
        ) : null}
        {state.error ? <div className="banner error">scenes.json: {state.error}</div> : null}

        <WorkspaceBoundary key={`${state.name}:${view}`}><Suspense fallback={<div className="preview empty" role="status">Loading workspace…</div>}>
        {view === 'shorts' ? (
          <ShortsView state={state} toast={toast} onAskClaude={state.claude.available ? askClaude : undefined} />
        ) : view === 'thumbs' ? (
          <ThumbsView key={state.name} state={state} toast={toast} onAskClaude={state.claude.available ? askClaude : undefined} />
        ) : view === 'animations' && props ? (
          <Animations key={state.name} project={state.name} scenes={props.scenes} active={scene?.id} toast={toast} />
        ) : view === 'music' ? (
          <Music key={state.name} project={state.name}/>
        ) : view === 'storage' ? (
          <Storage onProjects={() => setShowProjects(true)}/>
        ) : view === 'templates' && props ? (
          <Templates key={state.name} episode={props}/>
        ) : view === 'metadata' ? (
          <Metadata key={state.name} state={state}/>
        ) : view === 'planning' ? (
          <ScenePlanning key={state.name} state={state}/>
        ) : (
          <div className={`editor${collapsed.timeline ? ' timeline-collapsed' : ''}${collapsed.shots ? ' shots-collapsed' : ''}`}>
            <div className="select-bar">
              <span className="muted">Select on the video</span>
              {TOOLS.map((t) => (
                <button key={t.tool} className={tool === t.tool ? 'tool on' : 'tool'} onClick={() => toggleTool(t.tool)} title={`${t.name} selection (${t.key})`}>
                  <ShapeIcon shape={t.tool} /> {t.name} <kbd>{t.key}</kbd>
                </button>
              ))}
              <span className="spacer" />
              {tool ? (
                <span className="hint">
                  {tool === 'pen' ? 'Draw round it on the video' : 'Drag on the video'}
                  {tool !== 'pen' ? ' (Shift: perfect shape)' : ''}. Esc cancels.
                </span>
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
              <button className="ghost" onClick={() => startComment()} title="Comment on this moment (C)">
                <Icon name="comments" /> Comment here <kbd>C</kbd>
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
                        askClaude(note);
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

            {props ? <Timeline key={state.name} scenes={props.scenes} frame={frame} fps={fps} onSeek={seek} collapsed={collapsed.timeline} onToggle={() => togglePanel('timeline')} /> : null}
            {props ? <section className="shots-panel" aria-label="Shot strip">
              <button className="ghost small review-collapse" aria-expanded={!collapsed.shots} aria-controls="review-shots-body"
                onClick={() => togglePanel('shots')}><span aria-hidden>{collapsed.shots ? '▸' : '▾'}</span> Shots</button>
              <div id="review-shots-body" hidden={collapsed.shots}>
                {!collapsed.shots && <SceneStrip props={props} active={scene?.id} counts={counts} onPick={pick} />}
              </div>
            </section> : null}
          </div>
        )}
        </Suspense></WorkspaceBoundary>
      </section>

      {panelOn ? (
        <aside className="side">
          <header className="side-head">
            <h2>{panels.find((p) => p.id === tab)?.label}</h2>
            <span className="spacer" />
            <button className="ghost icon-btn" onClick={() => setTab(null)} title="Hide this panel">
              <Icon name="close" />
            </button>
          </header>
          {tab === 'comments' ? <Comments comments={state.comments} onSeek={seek} onAsk={ask} toast={toast} /> : null}
          {tab === 'options' ? <Options scene={scene} options={state.options ?? {}} choices={state.choices ?? {}} rebuild={state.rebuild ?? {state: 'idle'}} toast={toast} /> : null}
          {tab === 'chapters' && props ? <Chapters key={state.name} scenes={props.scenes} active={scene?.id} onPick={pick} /> : null}
          {tab === 'assets' ? <Assets requests={state.requests} files={state.files} toast={toast} /> : null}
          {tab === 'checks' ? (
            <Checks
              issues={state.issues}
              props={props}
              onScene={(id) => {
                const s = props?.scenes.find((x) => x.id === id);
                if (s) pick(s);
              }}
            />
          ) : null}
          {tab === 'signoff' ? <SignOff state={state} toast={toast} /> : null}
        </aside>
      ) : null}

      {chatOpen ? (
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
          onClose={() => setChatOpen(false)}
        />
      ) : null}

      {toastList}
    </div>
  );
};
