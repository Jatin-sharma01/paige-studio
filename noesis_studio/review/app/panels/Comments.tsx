// The owner's notes on the video. Any agent can pick these up from
// review/comments.json; Claude here can be asked to fix one straight away.
import {useState} from 'react';
import type {Comment} from '../../shared/types';
import {call, fmt} from '../api';

type Props = {
  comments: Comment[];
  onSeek: (frame: number) => void;
  onAsk: (c: Comment) => void;
  toast: (t: string, l?: 'info' | 'error') => void;
};

export const Comments: React.FC<Props> = ({comments, onSeek, onAsk, toast}) => {
  const [show, setShow] = useState<'open' | 'all'>('open');
  const list = [...comments].filter((c) => show === 'all' || c.status !== 'done').sort((a, b) => a.frame - b.frame);
  const patch = (c: Comment, p: Partial<Comment>) => call('PATCH', `/api/comments/${c.id}`, p).catch((e) => toast(e.message, 'error'));
  return (
    <div className="panel">
      <div className="row">
        <span className="muted">
          {comments.filter((c) => c.status === 'open').length} open · {comments.filter((c) => c.status === 'fixed').length} to check
        </span>
        <button className="ghost" onClick={() => setShow(show === 'open' ? 'all' : 'open')}>
          {show === 'open' ? 'Show done' : 'Hide done'}
        </button>
      </div>
      {list.length === 0 ? <p className="muted">No comments. Pause the video and press C to comment on that moment; select something first (Pen, Square or Circle) to comment on it.</p> : null}
      {list.map((c) => (
        <div key={c.id} className={`comment ${c.status}`}>
          <div className="row">
            <button className="time" onClick={() => onSeek(c.frame)}>
              {c.id} · {c.scene ?? '?'} · {fmt(c.time)}
              {c.box ? ` · ${c.shape === 'pen' ? 'pen' : c.shape === 'ellipse' ? 'circle' : 'box'} selection` : ''}
            </button>
            <span className={`state ${c.status}`}>{c.status === 'fixed' ? 'fixed, check it' : c.status}</span>
          </div>
          <p>{c.text}</p>
          {c.reply ? (
            <p className="reply">
              <b>{c.fixedBy ?? 'agent'}:</b> {c.reply}
            </p>
          ) : null}
          <div className="row actions">
            {c.status === 'open' ? <button onClick={() => onAsk(c)}>Ask Claude to fix</button> : null}
            {c.status === 'fixed' ? <button onClick={() => patch(c, {status: 'done'})}>Looks right</button> : null}
            {c.status !== 'open' ? (
              <button className="ghost" onClick={() => patch(c, {status: 'open'})}>
                Reopen
              </button>
            ) : (
              <button className="ghost" onClick={() => patch(c, {status: 'done'})}>
                Done
              </button>
            )}
            <button className="ghost" onClick={() => confirm(`Delete ${c.id}?`) && call('DELETE', `/api/comments/${c.id}`).catch((e) => toast(e.message, 'error'))}>
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
