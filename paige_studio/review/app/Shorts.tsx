// The Shorts view: every Short planned for this video (projects/<name>/shorts.json),
// a live 9:16 preview built from the long MP4 (the same layout and captions the
// renderer burns in), the edit form, and the render queue. Rendering is ffmpeg on
// this PC, a few seconds a Short; nothing in the long video is rendered again.
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {captionLines, cutOf, layoutOf, LOOKS, sentences, TAIL, W, type CaptionLine, type Short, type ShortLook, type ShortsPlan, type Word} from '../../cli/shortsCore';
import type {ReviewState, ShortJob} from '../shared/types';
import {call, fmt} from './api';
import {Icon} from './Icons';

type Props = {
  state: ReviewState;
  toast: (text: string, level?: 'info' | 'error') => void;
  onAskClaude?: (text: string) => void;
};

const LOOK_INFO: Record<ShortLook, string> = {
  frame: 'Whole picture, title band above',
  zoom: 'Closer, the sides cut',
  fill: 'Full screen, the hook leaves after 4 s',
};
const STATUS_LABEL = {idea: 'Idea', approved: 'Approved', rendered: 'Rendered', posted: 'Posted'} as const;
// the label a Short shows: a file on disk means it is rendered (unless already posted); unknown values fall back to Idea
const statusOf = (s: Short): keyof typeof STATUS_LABEL => {
  const st = s.status && s.status in STATUS_LABEL ? (s.status as keyof typeof STATUS_LABEL) : 'idea';
  return s.file && (st === 'idea' || st === 'approved') ? 'rendered' : st;
};
const secs = (n: number) => `${Math.round(n)} s`;
const nextId = (plan: ShortsPlan) => `s${String(plan.shorts.reduce((m, s) => Math.max(m, Number(s.id.slice(1)) || 0), 0) + 1).padStart(2, '0')}`;

// ---- the live 9:16 preview: the long MP4 placed as the renderer places it ----
const Phone: React.FC<{
  src: string;
  short: Short;
  words: Word[];
  fixes?: Record<string, string>;
  videoTitle: string;
  seekRef?: React.MutableRefObject<((t: number) => void) | null>; // the subtitle list jumps the preview to a line
  onLine?: (key: string | null) => void; // the subtitle line on screen now
}> = ({src, short, words, fixes, videoTitle, seekRef, onLine}) => {
  const box = useRef<HTMLDivElement>(null);
  const fg = useRef<HTMLVideoElement>(null);
  const bg = useRef<HTMLVideoElement>(null);
  const [k, setK] = useState(0.3);
  const [t, setT] = useState(0); // seconds in the long video
  const [playing, setPlaying] = useState(false);
  const {from, dur} = cutOf(short);
  const L = layoutOf(short.look);
  const focus = short.focus ?? 0.5;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setK(el.clientWidth / W));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // a new Short (or a moved start): back to its first frame
  useEffect(() => {
    for (const v of [fg.current, bg.current]) if (v) v.currentTime = from;
    setT(from);
  }, [from, short.id]);

  // follow the video, loop inside the Short, keep the blurred copy in step
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const v = fg.current;
      if (v) {
        if (v.currentTime >= from + dur || v.currentTime < from - 0.5) v.currentTime = from;
        setT(v.currentTime);
        const b = bg.current;
        if (b && Math.abs(b.currentTime - v.currentTime) > 0.2) b.currentTime = v.currentTime;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [from, dur]);

  const toggle = () => {
    const v = fg.current;
    if (!v) return;
    if (v.paused) {
      void v.play();
      void bg.current?.play();
    } else {
      v.pause();
      bg.current?.pause();
    }
  };

  useEffect(() => {
    if (!seekRef) return;
    seekRef.current = (time) => {
      for (const v of [fg.current, bg.current]) if (v) v.currentTime = time;
      setT(time);
    };
    return () => void (seekRef.current = null);
  }, [seekRef]);

  // Space plays and pauses, as on the Video view
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (e.key !== ' ' || tag === 'INPUT' || tag === 'TEXTAREA' || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      toggle();
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, []);

  const lines = useMemo(() => (short.captions === false ? [] : captionLines(short, words, fixes).filter((l) => l.words.length)), [words, short, fixes]);
  const speechEnd = short.end;
  const line = lines.find((c, i) => t >= c.start && t < (lines[i + 1]?.start ?? c.end + 0.4) && t < speechEnd);
  const active = line ? [...line.words].reverse().find((w) => w.start <= t) : undefined;
  const lineKey = line?.key ?? null;
  useEffect(() => onLine?.(lineKey), [lineKey, onLine]);
  const card = t > speechEnd + 0.05;
  const showHook = L.hookStays ? !card : t - from < 4;
  const progress = Math.min(1, Math.max(0, (t - from) / (dur - TAIL)));
  const vid = short.look === 'zoom' || short.look === 'fill' ? {w: (L.video.h * 16) / 9, h: L.video.h} : {w: W, h: (W * 9) / 16};

  return (
    <div className="phone-wrap">
      <div className="phone" ref={box} onClick={toggle}>
        <div className="stage" style={{transform: `scale(${k})`}}>
          <video ref={bg} className="ph-bg" src={src} muted playsInline preload="auto" />
          <div className="ph-fg" style={{top: L.video.y, height: L.video.h}}>
            <video ref={fg} src={src} playsInline preload="auto" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} style={{width: vid.w, height: vid.h, left: -(vid.w - W) * focus}} />
          </div>
          {showHook ? (
            <div className="ph-hook" key={short.id + short.hook} style={{top: L.hookY}}>
              {short.hook}
            </div>
          ) : null}
          {line && !card ? (
            <div className="ph-cap" style={{top: L.capY}}>
              {line.words.map((w, i) => (
                <span key={i} className={w === active ? 'on' : ''}>
                  {w.word}{' '}
                </span>
              ))}
            </div>
          ) : null}
          {card ? (
            <div className="ph-card">
              <div className="small">THE FULL STORY</div>
              <div className="title">{videoTitle}</div>
              <div className="small gold">Tap the video link below</div>
              <div className="arrow" />
            </div>
          ) : null}
          <div className="ph-bar">
            <div style={{width: `${progress * 100}%`}} />
          </div>
        </div>
        {!playing ? (
          <div className="ph-play">
            <Icon name="play" size={34} />
          </div>
        ) : null}
      </div>
      <div className="phone-time muted">
        {fmt(Math.max(0, t - from))} / {fmt(dur)} · live preview from the long video
      </div>
    </div>
  );
};

// ---- the view ----
export const ShortsView: React.FC<Props> = ({state, toast, onAskClaude}) => {
  const {shorts: sh} = state;
  const words = useMemo(() => (Array.isArray(state.props?.words) ? (state.props!.words as Word[]) : []), [state.props]);
  const said = useMemo(() => sentences(words), [words]);

  // the plan as edited here; saved half a second after the last change. A change made elsewhere
  // (Claude, an agent, a render) replaces it unless an edit here is still waiting to be saved.
  const serverKey = JSON.stringify(sh.plan);
  const [plan, setPlan] = useState<ShortsPlan>(sh.plan);
  const saved = useRef(serverKey);
  const dirty = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => {
    if (serverKey !== saved.current && !dirty.current) {
      setPlan(JSON.parse(serverKey));
      saved.current = serverKey;
    }
  }, [serverKey]);
  const save = useCallback(
    (next: ShortsPlan) => {
      dirty.current = true;
      clearTimeout(timer.current);
      timer.current = setTimeout(async () => {
        try {
          await call('PUT', '/api/shorts', next);
          saved.current = JSON.stringify(next);
        } catch (e) {
          toast((e as Error).message, 'error');
        }
        dirty.current = false;
      }, 500);
    },
    [toast],
  );
  const edit = (fn: (p: ShortsPlan) => void) =>
    setPlan((p) => {
      const n: ShortsPlan = JSON.parse(JSON.stringify(p));
      fn(n);
      save(n);
      return n;
    });
  const editShort = (id: string, patch: Partial<Short>) =>
    edit((p) => {
      const s = p.shorts.find((x) => x.id === id);
      if (s) Object.assign(s, patch);
    });

  const [pick, setPick] = useState<string | null>(plan.shorts[0]?.id ?? null);
  const short = plan.shorts.find((s) => s.id === pick) ?? plan.shorts[0];
  const [view, setView] = useState<'live' | 'mp4'>('live');
  const [settings, setSettings] = useState(false);

  const job = (id: string): ShortJob | undefined => sh.jobs[id];
  const stale = new Set(sh.stale);
  const toRender = plan.shorts.filter((s) => s.status === 'approved' || stale.has(s.id)).map((s) => s.id);
  const total = plan.shorts.reduce((n, s) => n + (s.end - s.start), 0);
  const counts = {approved: plan.shorts.filter((s) => s.status === 'approved').length, rendered: plan.shorts.filter((s) => s.file).length};

  const render = async (ids: string[]) => {
    if (!ids.length) return;
    try {
      // the edit waiting to be saved goes first, so the render uses it
      if (dirty.current) {
        clearTimeout(timer.current);
        await call('PUT', '/api/shorts', plan);
        saved.current = JSON.stringify(plan);
        dirty.current = false;
      }
      await call('POST', '/api/shorts/render', {ids});
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  };

  // move a start or end to the neighbouring sentence boundary
  const nudge = (s: Short, edge: 'start' | 'end', dir: -1 | 1) => {
    const at = edge === 'start' ? said.findIndex((x) => Math.abs(x.start - s.start) < 0.06) : said.findIndex((x) => Math.abs(x.end - s.end) < 0.06);
    const i = at < 0 ? said.findIndex((x) => (edge === 'start' ? x.start > s.start : x.end > s.end)) - (dir < 0 ? 1 : 0) : at + dir;
    const target = said[Math.max(0, Math.min(said.length - 1, i))];
    if (!target) return;
    const patch = edge === 'start' ? {start: target.start} : {end: target.end};
    if ((patch.start ?? s.start) >= (patch.end ?? s.end)) return;
    editShort(s.id, patch);
  };

  const add = () => {
    const after = plan.shorts.reduce((m, s) => Math.max(m, s.end), 0);
    const first = said.find((x) => x.start >= after) ?? said[0];
    if (!first) return toast('There are no aligned words for this video yet.', 'error');
    const last = said.slice(first.i, first.i + 6).filter((x) => x.end - first.start <= 50).pop() ?? first;
    const id = nextId(plan);
    edit((p) => {
      p.shorts.push({id, start: first.start, end: last.end, hook: 'New hook', title: '', look: 'frame', status: 'idea'});
      p.shorts.sort((a, b) => a.start - b.start);
    });
    setPick(id);
  };

  const transcript = short ? said.filter((x) => x.start >= short.start - 0.05 && x.end <= short.end + 0.05) : [];
  const renderedUrl = short?.file ? `/final/${short.file}` : null;
  useEffect(() => setView('live'), [pick]);

  // the subtitle list: every line of this Short, editable, following the preview
  const subLines = useMemo(() => (short ? captionLines(short, words, plan.fixes) : []), [short, words, plan.fixes]);
  const subsEdited = subLines.filter((l) => short?.captionEdits?.[l.key] !== undefined).length;
  const seekRef = useRef<((t: number) => void) | null>(null);
  const linesBox = useRef<HTMLDivElement>(null);
  const [liveLine, setLiveLine] = useState<string | null>(null);
  const seek = (t: number) => {
    if (seekRef.current) seekRef.current(t);
    else setView('live');
  };
  useEffect(() => {
    if (linesBox.current) linesBox.current.scrollTop = 0;
  }, [pick]);
  useEffect(() => {
    const box = linesBox.current;
    if (!box || !liveLine || box.contains(document.activeElement)) return;
    const el = box.querySelector<HTMLElement>(`[data-key="${liveLine}"]`);
    if (el) box.scrollTop = el.offsetTop - box.clientHeight / 2 + el.offsetHeight / 2;
  }, [liveLine]);
  const setLine = (id: string, l: CaptionLine, text: string) =>
    edit((p) => {
      const s = p.shorts.find((x) => x.id === id);
      if (!s) return;
      const e = {...s.captionEdits};
      if (text === l.auto) delete e[l.key];
      else e[l.key] = text;
      s.captionEdits = Object.keys(e).length ? e : undefined;
    });
  const moveLine = (from: HTMLElement, dir: 1 | -1) => {
    const row = from.closest('.sub-line');
    const to = dir > 0 ? row?.nextElementSibling : row?.previousElementSibling;
    to?.querySelector('input')?.focus();
  };
  const ideas = plan.shorts.filter((s) => (s.status ?? 'idea') === 'idea');
  const approve = (s: Short) => {
    editShort(s.id, {status: 'approved'});
    // on to the next one still waiting, so a run of Shorts takes one click each
    const next = ideas.find((x) => x.id !== s.id && x.start > s.start) ?? ideas.find((x) => x.id !== s.id);
    if (next) setPick(next.id);
  };

  const hookWords = short ? short.hook.trim().split(/\s+/).filter(Boolean).length : 0;
  const findPrompt = `Read agents/shorts/SHORTS.md and pick the Shorts for this video. Write projects/${state.name}/shorts.json${plan.shorts.length ? ' (keep the Shorts already there and their ids; add new ones)' : ''}.`;

  if (!sh.source) {
    return (
      <div className="shorts-empty">
        <Icon name="shorts" size={40} />
        <h2>Shorts come from the finished video</h2>
        <p className="muted">
          Every Short is cut from the published long MP4, so nothing is rendered twice. Export {state.name} first (Sign-off, step 3); its Shorts appear here after.
        </p>
      </div>
    );
  }

  return (
    <div className="shorts">
      <section className="sh-list">
        <div className="sh-list-head">
          <div>
            <h2>Shorts</h2>
            <div className="muted small-text">
              {plan.shorts.length} planned · {counts.approved} approved · {counts.rendered} rendered · {Math.round(total / 60)} min in all
            </div>
          </div>
          <span className="spacer" />
          <button className="ghost icon-btn" onClick={() => setSettings((v) => !v)} title="Link, hashtags and caption spellings for every Short">
            <Icon name="link" />
          </button>
          <button className="ghost icon-btn" onClick={add} title="Add a Short after the last one">
            <Icon name="plus" />
          </button>
        </div>
        <div className="sh-actions">
          {onAskClaude ? (
            <button className="ghost" onClick={() => onAskClaude(findPrompt)} title="Puts the request in the Claude chat; press Enter to send it">
              <Icon name="sparkle" /> Find Shorts with Claude
            </button>
          ) : null}
          <button onClick={() => render(toRender)} disabled={!toRender.length} title="Every approved Short, and rendered ones changed since">
            <Icon name="render" /> Render {toRender.length || ''}
          </button>
          {ideas.length ? (
            <button
              className="ghost"
              title="Approve every Short still marked Idea"
              onClick={() => {
                if (!confirm(`Approve all ${ideas.length} Shorts still marked Idea?`)) return;
                edit((p) => p.shorts.forEach((s) => void ((s.status ?? 'idea') === 'idea' && (s.status = 'approved'))));
              }}
            >
              Approve all {ideas.length}
            </button>
          ) : null}
          {Object.values(sh.jobs).some((j) => j.state === 'queued' || j.state === 'running') ? (
            <button className="ghost" onClick={() => call('POST', '/api/shorts/stop').catch((e) => toast(e.message, 'error'))}>
              Stop
            </button>
          ) : null}
        </div>

        {settings ? (
          <div className="sh-settings">
            <label>
              <span className="lbl">Long video link <span className="muted">(goes in every description)</span></span>
              <input type="text" placeholder="https://youtu.be/…" value={plan.video ?? ''} onChange={(e) => edit((p) => void (p.video = e.target.value || undefined))} />
            </label>
            <label>
              <span className="lbl">Hashtags</span>
              <input type="text" placeholder="history, eastindiacompany" value={(plan.tags ?? []).join(', ')} onChange={(e) => edit((p) => void (p.tags = e.target.value.split(',').map((x) => x.trim()).filter(Boolean)))} />
            </label>
            <label>
              <span className="lbl">Caption spellings <span className="muted">(one per line: spoken = shown)</span></span>
              <textarea
                rows={3}
                placeholder={'eighteen-oh-three = 1803\nme =   (hides a stray word)'}
                defaultValue={Object.entries(plan.fixes ?? {})
                  .map(([a, b]) => `${a} = ${b}`)
                  .join('\n')}
                onKeyDown={(e) => e.stopPropagation()}
                onBlur={(e) =>
                  edit(
                    (p) =>
                      void (p.fixes = Object.fromEntries(
                        e.target.value
                          .split('\n')
                          .map((l) => l.split('=').map((x) => x.trim()))
                          .filter((x) => x.length === 2 && x[0]), // "me =" (nothing after =) hides a stray word
                      )),
                  )
                }
              />
            </label>
          </div>
        ) : null}

        <div className="sh-cards">
          {plan.shorts.length === 0 ? (
            <p className="muted pad">No Shorts planned yet. {onAskClaude ? 'Ask Claude to find them, or add one by hand.' : 'An agent writes them by following agents/shorts/SHORTS.md.'}</p>
          ) : null}
          {plan.shorts.map((s) => {
            const j = job(s.id);
            const st = statusOf(s);
            const num = plan.shorts.indexOf(s) + 1; // matches the 01_ prefix on the rendered file
            return (
              <button key={s.id} className={`sh-card${s.id === short?.id ? ' active' : ''}`} onClick={() => setPick(s.id)}>
                <div className="sh-card-top">
                  <span className="sh-id">{String(num).padStart(2, '0')}</span>
                  <span className="muted">
                    {fmt(s.start)} · {secs(s.end - s.start)}
                  </span>
                  <span className="spacer" />
                  {s.captions === false ? <span className="tag">no subs</span> : null}
                  {stale.has(s.id) ? <span className="tag warn">changed</span> : null}
                  <span className={`tag ${st}`}>{STATUS_LABEL[st]}</span>
                </div>
                <div className="sh-hook">{s.title || s.hook}</div>
                {j && j.state !== 'done' ? (
                  <div className={`sh-job ${j.state}`} title={j.error}>
                    {j.state === 'failed' ? `Failed: ${j.error}` : j.state === 'queued' ? 'Waiting to render' : <div className="bar"><div style={{width: `${j.progress * 100}%`}} /></div>}
                  </div>
                ) : null}
              </button>
            );
          })}
        </div>
      </section>

      {short ? (
        <>
          <section className="sh-preview">
            <div className="seg">
              <button className={view === 'live' ? 'on' : ''} onClick={() => setView('live')}>
                Live
              </button>
              <button className={view === 'mp4' ? 'on' : ''} onClick={() => setView('mp4')} disabled={!renderedUrl} title={renderedUrl ? 'The rendered MP4' : 'Not rendered yet'}>
                Rendered{stale.has(short.id) ? ' (old)' : ''}
              </button>
            </div>
            {view === 'mp4' && renderedUrl ? (
              <div className="phone-wrap">
                <video className="phone mp4" key={renderedUrl + (short.renderedHash ?? '')} src={`${renderedUrl}?v=${short.renderedHash ?? ''}`} controls autoPlay playsInline />
                <div className="phone-time muted">{short.file}</div>
              </div>
            ) : (
              <Phone src={sh.source} short={short} words={words} fixes={plan.fixes} videoTitle={sh.videoTitle} seekRef={seekRef} onLine={setLiveLine} />
            )}
          </section>

          <section className="sh-edit">
            <div className="sh-edit-head">
              <h3>Short {String(plan.shorts.indexOf(short) + 1).padStart(2, '0')}</h3>
              <span className={`tag ${statusOf(short)}`}>{STATUS_LABEL[statusOf(short)]}</span>
              <span className="spacer" />
              <button
                className="ghost icon-btn"
                title="Delete this Short"
                onClick={() => {
                  if (!confirm(`Delete ${short.id} from the plan? (A rendered MP4 stays in final/shorts.)`)) return;
                  edit((p) => void (p.shorts = p.shorts.filter((x) => x.id !== short.id)));
                  setPick(null);
                }}
              >
                <Icon name="trash" />
              </button>
            </div>

            <label>
              <span className="lbl">Hook <span className={hookWords < 4 || hookWords > 9 ? 'warn' : 'muted'}>({hookWords} words, 4 to 9 on screen)</span></span>
              <textarea rows={2} value={short.hook} onChange={(e) => editShort(short.id, {hook: e.target.value})} onKeyDown={(e) => e.stopPropagation()} />
            </label>
            <label>
              <span className="lbl">YouTube title <span className={short.title.length > 60 ? 'warn' : 'muted'}>{short.title.length}/60</span></span>
              <input type="text" value={short.title} onChange={(e) => editShort(short.id, {title: e.target.value})} onKeyDown={(e) => e.stopPropagation()} />
            </label>
            <label>
              <span className="lbl">Description <span className="muted">(the full-video link is added)</span></span>
              <textarea rows={2} value={short.description ?? ''} onChange={(e) => editShort(short.id, {description: e.target.value || undefined})} onKeyDown={(e) => e.stopPropagation()} />
            </label>

            <div className="field">
              <span>Look</span>
              <div className="seg wide">
                {LOOKS.map((l) => (
                  <button key={l} className={(short.look ?? 'frame') === l ? 'on' : ''} onClick={() => editShort(short.id, {look: l})} title={LOOK_INFO[l]}>
                    {l}
                  </button>
                ))}
              </div>
              <span className="muted small-text">{LOOK_INFO[short.look ?? 'frame']}</span>
            </div>
            {short.look === 'zoom' || short.look === 'fill' ? (
              <label>
                <span className="lbl">Keep <span className="muted">{(short.focus ?? 0.5) < 0.4 ? 'the left' : (short.focus ?? 0.5) > 0.6 ? 'the right' : 'the middle'}</span></span>
                <input type="range" min={0} max={1} step={0.05} value={short.focus ?? 0.5} onChange={(e) => editShort(short.id, {focus: Number(e.target.value)})} />
              </label>
            ) : null}

            <div className="field">
              <span>
                Cut <span className="muted">· {secs(short.end - short.start)} of speech, on whole sentences</span>
              </span>
              <div className="cut">
                <div>
                  <span className="muted">Starts</span>
                  <div className="row">
                    <button className="ghost small" onClick={() => nudge(short, 'start', -1)} title="One sentence earlier">
                      −1
                    </button>
                    <b>{fmt(short.start)}</b>
                    <button className="ghost small" onClick={() => nudge(short, 'start', 1)} title="One sentence later">
                      +1
                    </button>
                  </div>
                </div>
                <div>
                  <span className="muted">Ends</span>
                  <div className="row">
                    <button className="ghost small" onClick={() => nudge(short, 'end', -1)} title="One sentence earlier">
                      −1
                    </button>
                    <b>{fmt(short.end)}</b>
                    <button className="ghost small" onClick={() => nudge(short, 'end', 1)} title="One sentence later">
                      +1
                    </button>
                  </div>
                </div>
              </div>
              {short.end - short.start > 90 ? <span className="warn">Over 90 s: keep it only if the whole concept really needs it.</span> : null}
              {short.end - short.start < 35 ? <span className="warn">Under 35 s: add sentences until the concept is told in full.</span> : null}
            </div>

            <div className="subs">
              <div className="subs-head">
                <span>Subtitles</span>
                {short.captions !== false ? (
                  <span className="muted small-text">
                    {subLines.length} lines{subsEdited ? ` · ${subsEdited} edited` : ''}
                  </span>
                ) : null}
                <span className="spacer" />
                {subsEdited ? (
                  <button className="ghost small" title="Put every line back as spoken" onClick={() => editShort(short.id, {captionEdits: undefined})}>
                    Reset
                  </button>
                ) : null}
                <div className="seg" title="Burn subtitles into this Short, or not">
                  <button className={short.captions !== false ? 'on' : ''} onClick={() => editShort(short.id, {captions: undefined})}>
                    On
                  </button>
                  <button className={short.captions === false ? 'on' : ''} onClick={() => editShort(short.id, {captions: false})}>
                    Off
                  </button>
                </div>
              </div>
              {short.captions === false ? (
                <div className="transcript">
                  {transcript.map((x) => (
                    <p key={x.i}>{x.text}</p>
                  ))}
                </div>
              ) : (
                <div className="sub-lines" ref={linesBox}>
                  {subLines.map((l) => {
                    const changed = short.captionEdits?.[l.key] !== undefined;
                    return (
                      <div key={l.key} data-key={l.key} className={`sub-line${liveLine === l.key ? ' live' : ''}${changed ? ' changed' : ''}`}>
                        <button className="sub-time" tabIndex={-1} title="Jump the preview to this line" onClick={() => seek(l.start)}>
                          {fmt(l.start - short.start)}
                        </button>
                        <input
                          type="text"
                          value={l.text}
                          placeholder="Hidden on screen"
                          title={changed ? `As spoken: ${l.auto}` : 'Type to change this line. Empty hides it. Enter goes to the next line.'}
                          onFocus={() => seek(l.start)}
                          onChange={(e) => setLine(short.id, l, e.target.value)}
                          onKeyDown={(e) => {
                            e.stopPropagation();
                            if (e.key === 'Enter' || e.key === 'ArrowDown') {
                              e.preventDefault();
                              moveLine(e.currentTarget, 1);
                            }
                            if (e.key === 'ArrowUp') {
                              e.preventDefault();
                              moveLine(e.currentTarget, -1);
                            }
                          }}
                        />
                        {changed ? (
                          <button className="sub-undo" tabIndex={-1} title={`Back to: ${l.auto}`} onClick={() => setLine(short.id, l, l.auto)}>
                            ↺
                          </button>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            {short.why ? <p className="muted small-text">Why: {short.why}</p> : null}

            <div className="sh-buttons">
              {(short.status ?? 'idea') === 'idea' ? (
                <button onClick={() => approve(short)} title="Approve, then go to the next Short still waiting">
                  Approve
                </button>
              ) : short.status === 'approved' ? (
                <button className="ghost" onClick={() => editShort(short.id, {status: 'idea'})}>
                  Back to idea
                </button>
              ) : null}
              <button className={short.status === 'approved' || stale.has(short.id) ? '' : 'ghost'} onClick={() => render([short.id])} disabled={job(short.id)?.state === 'running'}>
                <Icon name="render" /> Render
              </button>
              {short.file ? (
                <button className="ghost" onClick={() => editShort(short.id, {status: short.status === 'posted' ? 'rendered' : 'posted'})}>
                  {short.status === 'posted' ? 'Not posted' : 'Mark posted'}
                </button>
              ) : null}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
};

