// What the video still needs, with an upload button on each request, and every
// file in assets/ with its licence. Dropped files land in assets/uploads/.
import {useState} from 'react';
import type {AssetFile, AssetRequest} from '../../shared/types';
import {call, upload} from '../api';

type Props = {
  requests: AssetRequest[];
  files: AssetFile[];
  toast: (t: string, l?: 'info' | 'error') => void;
};

export const Assets: React.FC<Props> = ({requests, files, toast}) => {
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const open = requests.filter((r) => r.status === 'open');
  const rest = requests.filter((r) => r.status !== 'open');

  const send = async (f: File, opts: Parameters<typeof upload>[1] = {}) => {
    setBusy(opts.request ?? f.name);
    try {
      const r = await upload(f, opts);
      toast(r.note);
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div
      className={`panel${over ? ' drop' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        for (const f of Array.from(e.dataTransfer.files)) send(f);
      }}
    >
      <h3>Needed ({open.length})</h3>
      {open.length === 0 ? <p className="muted">Nothing requested right now.</p> : null}
      {open.map((r) => (
        <Request key={r.id} r={r} busy={busy === r.id} onUpload={(f, cutout, source) => send(f, {request: r.id, cutout, source})} toast={toast} />
      ))}

      <h3>Upload anything</h3>
      <label className="dropzone">
        Drop files here or click to pick. They go to assets/uploads/ and get logged.
        <input type="file" multiple hidden onChange={(e) => Array.from(e.target.files ?? []).forEach((f) => send(f))} />
      </label>

      {rest.length ? <h3>Done requests</h3> : null}
      {rest.map((r) => (
        <div key={r.id} className="request done">
          <b>{r.id}</b> {r.need} <span className="muted">· {r.status}{r.file ? ` · ${r.file}` : ''}</span>
        </div>
      ))}

      <h3>Files ({files.length})</h3>
      {files.map((f) => (
        <FileRow key={f.file} f={f} toast={toast} />
      ))}
    </div>
  );
};

const Request: React.FC<{r: AssetRequest; busy: boolean; onUpload: (f: File, cutout: boolean, source?: string) => void; toast: Props['toast']}> = ({r, busy, onUpload, toast}) => {
  const [cutout, setCutout] = useState(r.use === 'cutout');
  const [source, setSource] = useState('');
  return (
    <div className="request">
      <div className="row">
        <b>
          {r.id}
          {r.scene ? ` · ${r.scene}` : ''}
          {r.use ? ` · ${r.use}` : ''}
        </b>
        <button className="ghost" onClick={() => call('PATCH', `/api/requests/${r.id}`, {status: 'skipped'}).catch((e) => toast(e.message, 'error'))}>
          Skip
        </button>
      </div>
      <p>{r.need}</p>
      {r.why ? <p className="muted">{r.why}</p> : null}
      {r.search?.length ? (
        <p className="muted">
          Search:{' '}
          {r.search.map((s) => (
            <code key={s} className="copy" title="Copy" onClick={() => navigator.clipboard?.writeText(s)}>
              {s}
            </code>
          ))}
        </p>
      ) : null}
      {r.sources?.length ? (
        <p className="links">
          {r.sources.map((s) => (
            <a key={s} href={s} target="_blank" rel="noreferrer">
              {s.replace(/^https?:\/\/(www\.)?/, '').slice(0, 48)}
            </a>
          ))}
        </p>
      ) : null}
      <input className="source" placeholder="Page you got it from (for the credits)" value={source} onChange={(e) => setSource(e.target.value)} />
      <div className="row">
        <label className="chip">
          <input type="checkbox" checked={cutout} onChange={(e) => setCutout(e.target.checked)} /> remove background
        </label>
        <label className={`button${busy ? ' disabled' : ''}`}>
          {busy ? 'Uploading…' : 'Upload'}
          <input type="file" hidden disabled={busy} onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0], cutout, source || undefined)} />
        </label>
      </div>
    </div>
  );
};

const FileRow: React.FC<{f: AssetFile; toast: Props['toast']}> = ({f, toast}) => {
  const [credit, setCredit] = useState('');
  const problem = !f.logged ? 'not logged in assets/index.json' : !f.license ? 'no licence' : null;
  return (
    <div className={`file${problem ? ' problem' : ''}`}>
      <a href={`/project/${f.file}`} target="_blank" rel="noreferrer">
        {f.file}
      </a>
      <span className="muted">
        {' '}
        {(f.size / 1e6).toFixed(1)} MB · {f.kind ?? '?'} · {f.license ?? '?'}
      </span>
      {problem ? <div className="warn">{problem}</div> : null}
      {f.logged && f.license === 'owner-provided' && !f.credit ? (
        <div className="row">
          <input placeholder="Credit line, if the source needs one" value={credit} onChange={(e) => setCredit(e.target.value)} />
          <button className="ghost" disabled={!credit} onClick={() => call('PATCH', '/api/assets', {file: f.file, credit}).catch((e) => toast(e.message, 'error'))}>
            Save
          </button>
        </div>
      ) : null}
    </div>
  );
};
