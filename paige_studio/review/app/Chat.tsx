// Claude Code, docked on the right of the page (hidden from the sidebar). Every message carries where the owner
// is looking: the playhead, the scene, a selection they drew, comments they picked.
import {useEffect, useRef, useState} from 'react';
import type {ChatContext, ChatEntry, ChatTool, LimitWindow, Limits, Mark, ReviewState, Tokens} from '../shared/types';
import {fmt, type Live} from './api';
import {Icon} from './Icons';
import {Markdown} from './markdown';
import {ShapeIcon} from './PreviewDecorations';

type Props = {
  state: ReviewState;
  live: Live;
  where: {frame: number; scene?: string; time: number};
  attached: {mark?: Mark; markFrame?: number; label?: string; comments: string[]};
  onClearAttached: () => void;
  onClearMark: () => void;
  onSeek: (frame: number) => void;
  focus: number; // goes up when something lands in the chat, to put the cursor in the box
  onSend: (text: string, ctx?: ChatContext) => void;
  onStop: () => void;
  onNew: () => void;
  onLimits: () => void; // read the plan limits again
  draft: string;
  setDraft: (s: string) => void;
  onClose: () => void;
};

const verb: Record<string, string> = {Read: 'Read', Edit: 'Edited', Write: 'Wrote', MultiEdit: 'Edited', Bash: 'Ran', Glob: 'Looked for', Grep: 'Searched', WebFetch: 'Opened', WebSearch: 'Searched the web for', Skill: 'Used skill', TodoWrite: 'Planned'};

const Tools: React.FC<{tools: ChatTool[]}> = ({tools}) =>
  tools.length ? (
    <div className="tools">
      {tools.map((t, i) => (
        <div key={i} className={`tool${t.denied ? ' denied' : ''}`} title={t.denied}>
          {t.denied ? '✕ ' : ''}
          {verb[t.name] ?? t.name} <code>{t.summary}</code>
        </div>
      ))}
    </div>
  ) : null;

// 1234 -> 1.2k, 1234567 -> 1.2M
const tok = (n: number) => (n < 1000 ? String(n) : n < 1e6 ? `${(n / 1000).toFixed(n < 1e4 ? 1 : 0)}k` : `${(n / 1e6).toFixed(1)}M`);

// New tokens (what was sent for the first time, and Claude's answer) and the
// re-read ones (Claude Code's instructions and the conversation so far, read
// back from the cache at a much lower rate).
const tokenLine = (t: Tokens) => `${tok(t.input + t.cacheWrite + t.output)} tokens new, ${tok(t.cacheRead)} re-read`;
const tokenTitle = (t: Tokens) =>
  `${tok(t.input + t.cacheWrite)} sent new · ${tok(t.output)} written by Claude · ${tok(t.cacheRead)} re-read from the cache (the instructions and the conversation so far, which count for much less)`;

const sum = (chat: ChatEntry[]): Tokens | null => {
  const used = chat.filter((e) => e.tokens);
  if (!used.length) return null;
  const t = {input: 0, output: 0, cacheRead: 0, cacheWrite: 0};
  for (const e of used) for (const k of Object.keys(t) as (keyof Tokens)[]) t[k] += e.tokens![k];
  return t;
};

const Entry: React.FC<{e: ChatEntry}> = ({e}) => (
  <div className={`msg ${e.role}`}>
    {e.context ? <div className="ctx">{e.context}</div> : null}
    {e.role === 'claude' ? <Tools tools={e.tools ?? []} /> : null}
    {e.role === 'owner' ? <p>{e.text}</p> : <Markdown text={e.text} />}
    {e.tokens ? (
      <div className="tokens" title={tokenTitle(e.tokens)}>
        {tokenLine(e.tokens)}
      </div>
    ) : null}
  </div>
);

const USAGE = 'https://claude.ai/settings/usage';

// "3:10 pm" today, "Sat 9:00 am" later in the week
const resets = (iso: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  const time = d.toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'});
  return d.getTime() - Date.now() < 20 * 3600 * 1000 ? time : `${d.toLocaleDateString([], {weekday: 'short'})} ${time}`;
};

const Meter: React.FC<{label: string; w?: LimitWindow}> = ({label, w}) =>
  w ? (
    <div className={`meter${w.used >= 90 ? ' high' : w.used >= 70 ? ' mid' : ''}`} title={`${label}: ${w.used}% used${w.resets ? `, resets ${new Date(w.resets).toLocaleString()}` : ''}`}>
      <div className="meter-text">
        <span>
          {label} {Math.round(w.used)}%
        </span>
        <span className="muted">{w.resets ? `resets ${resets(w.resets)}` : ''}</span>
      </div>
      <div className="bar">
        <div style={{width: `${Math.min(100, Math.max(0, w.used))}%`}} />
      </div>
    </div>
  ) : null;

// The plan's 5-hour session window and weekly window, as Claude Code's /usage shows them.
const LimitBar: React.FC<{limits: Limits | null; onRefresh: () => void}> = ({limits, onRefresh}) => {
  const ago = limits ? Math.round((Date.now() - new Date(limits.checked).getTime()) / 60000) : 0;
  const checked = limits ? `Checked ${ago < 1 ? 'just now' : `${ago} min ago`}${limits.plan ? ` · ${limits.plan} plan` : ''}. Click ↻ to check again.` : '';
  return (
    <div className="limits">
      {limits && (limits.session || limits.week) ? (
        <div className="meters">
          <Meter label="Session (5 hours)" w={limits.session} />
          <Meter label="Week" w={limits.week} />
        </div>
      ) : (
        <span className="muted" title={limits?.none}>
          {limits ? 'Limits not available here: ' : 'Reading your limits… '}
          <a href={USAGE} target="_blank" rel="noreferrer">
            claude.ai usage
          </a>
        </span>
      )}
      <button className="ghost refresh" onClick={onRefresh} title={checked || 'Check the limits'}>
        ↻
      </button>
    </div>
  );
};

export const Chat: React.FC<Props> = ({state, live, where, attached, onClearAttached, onClearMark, onSeek, focus, onSend, onStop, onNew, onLimits, draft, setDraft, onClose}) => {
  const [withWhere, setWithWhere] = useState(true);
  const [picture, setPicture] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    list.current?.scrollTo({top: list.current.scrollHeight});
  }, [state.chat.length, live.text, live.tools.length]);
  useEffect(() => {
    if (focus) box.current?.focus();
  }, [focus]);

  const send = () => {
    const text = draft.trim();
    if (!text || live.busy) return;
    const m = attached.mark;
    const share = withWhere || m || attached.comments.length;
    // with a selection, the moment is the one it was drawn on, even if the video moved since
    const ctx: ChatContext | undefined = share ? {frame: m ? attached.markFrame ?? where.frame : where.frame, scene: m ? undefined : where.scene} : undefined;
    if (ctx && m) Object.assign(ctx, {box: m.box, shape: m.shape, points: m.points});
    if (ctx && attached.comments.length) ctx.comments = attached.comments;
    if (ctx && (picture || m)) ctx.picture = true;
    onSend(text, ctx);
    setDraft('');
    onClearAttached();
  };

  const off = !state.claude.available;
  const total = sum(state.chat);
  return (
    <aside className="chat">
      <header>
        <h2>
          <Icon name="claude" /> Claude
        </h2>
        <span className="spacer" />
        <button className="ghost small" onClick={onNew} disabled={live.busy} title="Start a new conversation (the old one stays in Claude Code's history)">
          New chat
        </button>
        <button className="ghost icon-btn" onClick={onClose} title="Hide the chat (Ctrl+J)">
          <Icon name="close" />
        </button>
      </header>
      {off ? null : <LimitBar limits={state.claude.limits} onRefresh={onLimits} />}
      <div className="msgs" ref={list}>
        {state.chat.length === 0 && !live.busy ? (
          <div className="hint">
            Tell Claude what to change. It sees the scene you're on. To point at something, pick Pen, Square or Circle above the video and draw round it: the selection lands here, and Claude gets a picture of that frame with your selection on it.
          </div>
        ) : null}
        {state.chat.map((e, i) => (
          <Entry key={i} e={e} />
        ))}
        {live.busy ? (
          <div className="msg claude live">
            <Tools tools={live.tools} />
            {live.text ? <Markdown text={live.text} /> : null}
            <div className="working">{live.phase ?? 'Working'}…</div>
          </div>
        ) : null}
      </div>
      {off ? <div className="off">{state.claude.reason ?? 'Claude is off.'}</div> : null}
      <div className="compose">
        <div className="chips">
          <label className="chip">
            <input type="checkbox" checked={withWhere} onChange={(e) => setWithWhere(e.target.checked)} />
            {where.scene ?? 'no scene'} at {fmt(where.time)}
          </label>
          <label className="chip" title="Send Claude a picture of this frame">
            <input type="checkbox" checked={picture || !!attached.mark} disabled={!!attached.mark} onChange={(e) => setPicture(e.target.checked)} />
            picture
          </label>
          {attached.mark ? (
            <span className="chip on selection">
              <button className="jump" onClick={() => onSeek(attached.markFrame ?? 0)} title="Show it on the video">
                <ShapeIcon shape={attached.mark.shape ?? 'rect'} /> {attached.label}
              </button>
              <button onClick={onClearMark} title="Remove the selection">
                ×
              </button>
            </span>
          ) : null}
          {attached.comments.map((c) => (
            <span key={c} className="chip on">
              {c}
              <button onClick={onClearAttached}>×</button>
            </span>
          ))}
        </div>
        <textarea
          ref={box}
          value={draft}
          disabled={off}
          placeholder={off ? 'Claude is off' : attached.mark ? 'What should change in your selection? (Enter to send)' : 'Ask for a change… (Enter to send, Shift+Enter for a new line)'}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              send();
            }
            e.stopPropagation(); // typing here shouldn't play the video
          }}
        />
        <div className="row">
          {live.busy ? (
            <button className="danger" onClick={onStop}>
              Stop
            </button>
          ) : (
            <button onClick={send} disabled={off || !draft.trim()}>
              Send
            </button>
          )}
          <span className="cost" title={total ? tokenTitle(total) : undefined}>
            {total ? `This chat: ${tokenLine(total)}` : 'Watching and exporting use no tokens; only messages here do.'}
          </span>
        </div>
      </div>
    </aside>
  );
};
