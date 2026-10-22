// Claude Code, on the left of the page. Every message carries where the owner
// is looking: the playhead, the scene, a selection they drew, comments they picked.
import {useEffect, useRef, useState} from 'react';
import type {ChatContext, ChatEntry, ChatTool, Mark, ReviewState} from '../shared/types';
import {fmt, type Live} from './api';
import {Markdown} from './markdown';
import {ShapeIcon} from './Preview';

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
  draft: string;
  setDraft: (s: string) => void;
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

const Entry: React.FC<{e: ChatEntry}> = ({e}) => (
  <div className={`msg ${e.role}`}>
    {e.context ? <div className="ctx">{e.context}</div> : null}
    {e.role === 'claude' ? <Tools tools={e.tools ?? []} /> : null}
    {e.role === 'owner' ? <p>{e.text}</p> : <Markdown text={e.text} />}
  </div>
);

export const Chat: React.FC<Props> = ({state, live, where, attached, onClearAttached, onClearMark, onSeek, focus, onSend, onStop, onNew, draft, setDraft}) => {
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
  return (
    <aside className="chat">
      <header>
        <h2>Claude</h2>
        <button className="ghost" onClick={onNew} disabled={live.busy} title="Start a new conversation (the old one stays in Claude Code's history)">
          New chat
        </button>
      </header>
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
          <span className="cost">{costLine(state.chat)}</span>
        </div>
      </div>
    </aside>
  );
};

const costLine = (chat: ChatEntry[]) => {
  const total = chat.reduce((s, e) => s + (e.cost ?? 0), 0);
  return total ? `about $${total.toFixed(2)} of usage in this chat` : '';
};
