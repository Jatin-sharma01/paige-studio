// The three times the owner signs off: the scene plan (in words, before any
// animation), the live preview, and the exported MP4.
import {useState} from 'react';
import type {ReviewState, Stage, StageState} from '../../shared/types';
import {call, fmt} from '../api';
import {Markdown} from '../markdown';

type Props = {state: ReviewState; toast: (t: string, l?: 'info' | 'error') => void};

const Label: Record<StageState['state'], string> = {waiting: 'waiting for you', approved: 'approved', changes: 'changes asked'};

const Verdict: React.FC<{stage: Stage; st?: StageState; stale?: boolean; toast: Props['toast']; approve?: string}> = ({stage, st, stale, toast, approve = 'Approve'}) => {
  const [note, setNote] = useState('');
  const set = (state: StageState['state']) =>
    call('POST', '/api/status', {stage, state, note: note || undefined})
      .then(() => setNote(''))
      .catch((e) => toast(e.message, 'error'));
  return (
    <div className="verdict">
      <div className="row">
        <span className={`state ${st?.state ?? 'none'}`}>{st ? Label[st.state] : 'not reviewed yet'}</span>
        {st ? <span className="muted">{new Date(st.at).toLocaleString()}</span> : null}
      </div>
      {stale ? <div className="warn">scenes.json changed after this approval. Look again and re-approve.</div> : null}
      {st?.note ? <p className="muted">“{st.note}”</p> : null}
      <textarea placeholder="Note for the agent (what to change, or anything to keep in mind)" value={note} onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => e.stopPropagation()} />
      <div className="row">
        <button onClick={() => set('approved')}>{approve}</button>
        <button className="ghost" onClick={() => set('changes')} disabled={!note}>
          Ask for changes
        </button>
      </div>
    </div>
  );
};

export const SignOff: React.FC<Props> = ({state, toast}) => {
  const {status, props, render} = state;
  const previewOk = status.preview?.state === 'approved' && status.preview.scenesHash === state.scenesHash;
  const theme = typeof props?.theme === 'string' ? props.theme : props?.theme ? `${props.theme.base ?? 'custom'} (with changes)` : 'ledger-night (default)';
  return (
    <div className="panel signoff">
      <section>
        <h3>1. Scene plan</h3>
        <p className="muted">The scenes in words, before animation: what each one shows, which template, the look of the video.</p>
        <p>
          Theme: <b>{theme}</b>
        </p>
        {state.plan ? (
          <details open={status.plan?.state !== 'approved'}>
            <summary>plan.md</summary>
            <Markdown text={state.plan} />
          </details>
        ) : null}
        {props ? (
          <table className="plan">
            <tbody>
              {props.scenes.map((s) => (
                <tr key={s.id}>
                  <td>{s.id}</td>
                  <td>{fmt(s.start)}</td>
                  <td>
                    {s.layout}
                    {s.template ? <div className="muted">{s.template}</div> : null}
                  </td>
                  <td>{s.note ?? <span className="muted">no note</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
        <Verdict stage="plan" st={status.plan} toast={toast} approve="Approve plan" />
      </section>

      <section>
        <h3>2. Live preview</h3>
        <p className="muted">Watch it, leave comments, let the agents fix them. Approve when nothing is left.</p>
        {state.comments.some((c) => c.status !== 'done') ? <div className="warn">{state.comments.filter((c) => c.status !== 'done').length} comment(s) not done yet.</div> : null}
        <Verdict stage="preview" st={status.preview} stale={status.preview?.state === 'approved' && !previewOk} toast={toast} approve="Approve preview" />
      </section>

      <section>
        <h3>3. Final MP4</h3>
        <p className="muted">Exports the video ({props ? fmt(Math.max(...props.scenes.map((s) => s.end))) : '?'}) on this computer. Needs an approved preview and no checker errors.</p>
        <div className="row">
          <button
            disabled={!previewOk || render?.state === 'running'}
            onClick={() =>
              call('POST', '/api/render')
                .then(() => toast('Export started.'))
                .catch((e) => toast(e.message, 'error'))
            }
          >
            Export MP4
          </button>
          {render?.state === 'running' ? (
            <button className="ghost" onClick={() => call('POST', '/api/render/stop')}>
              Stop
            </button>
          ) : null}
        </div>
        {render ? (
          <div className="render">
            <div className="bar">
              <div style={{width: `${Math.round(render.progress * 100)}%`}} />
            </div>
            <span className="muted">
              {render.state} · {Math.round(render.progress * 100)}%
            </span>
            {render.state === 'failed' ? <pre>{render.log.slice(-12).join('\n')}</pre> : null}
            {render.file ? <video src={render.file} controls style={{width: '100%', marginTop: 8}} /> : null}
          </div>
        ) : null}
        {render?.state === 'done' ? <Verdict stage="final" st={status.final} toast={toast} approve="Final looks right" /> : null}
      </section>
    </div>
  );
};
