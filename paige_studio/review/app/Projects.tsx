// The projects page: every video in projects/, newest work first, with how far
// along it is. Open one to review it, or start a new one from the template.
import {useEffect, useState} from 'react';
import type {ProjectInfo} from '../shared/types';
import {call, fmt} from './api';

type Props = {
  projects: ProjectInfo[];
  open: string | null;
  where: string; // the projects folder on disk, so it's clear which copy this is
  onBack?: () => void; // back to the open project
  refresh: () => void;
  toast: (text: string, level?: 'info' | 'error') => void;
};

const ago = (iso: string) => {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 90) return 'just now';
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400 * 2) return `${Math.round(s / 3600)} h ago`;
  return new Date(iso).toLocaleDateString();
};

// lowercase words joined with _, like the folders in projects/
const slug = (title: string) =>
  title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);

const STAGES = [
  ['plan', 'Plan'],
  ['preview', 'Preview'],
  ['final', 'Final'],
] as const;

const Card: React.FC<{p: ProjectInfo; isOpen: boolean; onOpen: () => void; busy: boolean; onDelivery: (d: boolean) => void; onPurge: (level: 'files' | 'all') => void}> = ({p, isOpen, onOpen, busy, onDelivery, onPurge}) => (
  <div className={`project${isOpen ? ' open' : ''}${p.delivery.state === 'delivered' ? ' delivered' : ''}`}>
    <div className="head">
      <h3>
        {p.number ? `${String(p.number).padStart(2, '0')} · ` : ''}
        {p.title}
      </h3>
      <code>{p.name}</code>
    </div>
    {p.error ? <div className="err">scenes.json can't be read: {p.error}</div> : null}
    <div className="facts">
      {p.scenes} scene{p.scenes === 1 ? '' : 's'} · {fmt(p.duration)}
      {p.theme ? ` · ${p.theme}` : ''}
      {p.audio ? ' · voice in' : ' · no voice yet'}
    </div>
    <div className="stages">
      {STAGES.map(([k, label]) => (
        <span key={k} className={`pill ${p.status[k] || 'none'}`} title={p.status[k] ? `${label}: ${p.status[k]}` : `${label}: not signed off`}>
          {label}
        </span>
      ))}
      {p.mp4 ? <span className="pill approved">MP4</span> : null}
      <span className={`pill ${p.delivery.state === 'delivered' ? 'approved' : 'none'}`} title={p.delivery.note ?? ''}>
        {p.delivery.state === 'delivered' ? `Delivered ${p.delivery.date ?? ''}` : 'In progress'}
      </span>
    </div>
    <div className="foot">
      <span className="muted">
        {ago(p.changed)}
        {p.comments ? ` · ${p.comments} open comment${p.comments === 1 ? '' : 's'}` : ''}
        {p.requests ? ` · ${p.requests} asset${p.requests === 1 ? '' : 's'} needed` : ''}
      </span>
      <span className="spacer" />
      <button
        className="ghost"
        disabled={busy}
        onClick={() => (p.delivery.state === 'delivered' ? confirm(`Reopen ${p.name} for changes?`) && onDelivery(false) : onDelivery(true))}
      >
        {p.delivery.state === 'delivered' ? 'Reopen' : 'Mark delivered'}
      </button>
      {p.delivery.state === 'delivered' && !isOpen ? (
        <>
          <button className="ghost" disabled={busy} title="Delete renders, audio and pictures; keeps script, scenes and the video in final/" onClick={() => onPurge('files')}>
            Clear files
          </button>
          <button className="ghost" disabled={busy} title="Delete the whole project folder; keeps the video in final/" onClick={() => onPurge('all')}>
            Remove
          </button>
        </>
      ) : null}
      {isOpen ? (
        <span className="muted">open now</span>
      ) : (
        <button onClick={onOpen} disabled={busy}>
          Open
        </button>
      )}
    </div>
  </div>
);

export const Projects: React.FC<Props> = ({projects, open, where, onBack, refresh, toast}) => {
  const [title, setTitle] = useState('');
  const [name, setName] = useState('');
  const [named, setNamed] = useState(false); // the folder name was typed, not made from the title
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const go = async (path: string, data: unknown) => {
    setBusy(true);
    try {
      await call('POST', path, data); // the page reloads onto the project when the server opens it
    } catch (e) {
      toast((e as Error).message, 'error');
      setBusy(false);
    }
  };

  const folder = named ? name : slug(title);
  const taken = projects.some((p) => p.name === folder);
  const [kind, setKind] = useState<'all' | 'long' | 'short' | 'other'>('long');
  const [state, setState] = useState<'active' | 'delivered' | 'all'>('active');
  const [q, setQ] = useState('');
  const delivery = (p: ProjectInfo, delivered: boolean) =>
    call('POST', '/api/delivery', {name: p.name, delivered})
      .then(refresh)
      .catch((e) => toast((e as Error).message, 'error'));
  const purgeIt = async (p: ProjectInfo, level: 'files' | 'all') => {
    try {
      const dry = (await call('POST', '/api/purge', {name: p.name, level})) as {message: string; items: string[]};
      const what = level === 'all' ? 'REMOVE the whole project folder' : 'CLEAR renders, audio and pictures';
      const lines = dry.items.join(String.fromCharCode(10));
      if (!confirm(`${what} for ${p.name}?` + String.fromCharCode(10, 10) + lines + String.fromCharCode(10, 10) + dry.message + ' This cannot be undone.')) return;
      await call('POST', '/api/purge', {name: p.name, level, apply: true});
      toast(`${p.name}: cleared`);
      refresh();
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  };
  // a project with no kind or delivery state in release.json counts as a long video, in progress
  const kindOf = (p: ProjectInfo) => (p.kind === 'short' || p.kind === 'other' ? p.kind : 'long');
  const stateOf = (p: ProjectInfo) => (p.delivery?.state === 'delivered' ? 'delivered' : 'active');
  const hit = (p: ProjectInfo) => !q.trim() || `${p.name} ${p.title} ${p.number ?? ''}`.toLowerCase().includes(q.trim().toLowerCase());
  const shown = projects
    .filter((p) => hit(p) && (kind === 'all' || kindOf(p) === kind))
    .filter((p) => state === 'all' || stateOf(p) === state)
    .sort((a, b) => (b.number ?? 0) - (a.number ?? 0) || b.changed.localeCompare(a.changed));
  const count = (k: string, st: string) => projects.filter((p) => hit(p) && (k === 'all' || kindOf(p) === k) && (st === 'all' || stateOf(p) === st)).length;

  return (
    <div className="projects-page">
      <header className="top">
        <span className="logo">P</span>
        <h1>Paige Studio</h1>
        <span className="muted" title={where}>
          your videos in <code>{where}</code>
        </span>
        <span className="spacer" />
        {onBack && open ? (
          <button className="ghost" onClick={onBack}>
            Back to {open}
          </button>
        ) : null}
      </header>

      <section className="new-project">
        <h2>New video</h2>
        <div className="row">
          <input placeholder="Title, e.g. The Gold Standard" value={title} onChange={(e) => setTitle(e.target.value)} />
          <input
            className="mono"
            placeholder="folder_name"
            value={folder}
            onChange={(e) => {
              setNamed(true);
              setName(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '_'));
            }}
          />
          <button disabled={busy || !folder || taken} onClick={() => go('/api/projects', {name: folder, title: title.trim() || folder})}>
            Create and open
          </button>
        </div>
        <p className="muted">
          {taken
            ? `projects/${folder} already exists. Pick another folder name.`
            : 'Made from projects/_template. Put the approved script in its script.md; the planner agent writes plan.md and the scenes from there. New videos join the default channel (library/channels/paige.json): Paige hosts, with the channel theme, fps and look already set.'}
        </p>
      </section>

      <section>
        <div className="row filters">
          {(['long', 'short', 'other', 'all'] as const).map((k) => (
            <button key={k} className={kind === k ? '' : 'ghost'} onClick={() => setKind(k)}>
              {k === 'long' ? 'Long videos' : k === 'short' ? 'Shorts' : k === 'other' ? 'Demos' : 'All'} ({count(k, state)})
            </button>
          ))}
          <input className="proj-search" type="search" placeholder="Search videos" value={q} onChange={(e) => setQ(e.target.value)} />
          <span className="spacer" />
          {(['active', 'delivered', 'all'] as const).map((st) => (
            <button key={st} className={state === st ? '' : 'ghost'} onClick={() => setState(st)}>
              {st === 'active' ? 'In progress' : st === 'delivered' ? 'Delivered' : 'Any'} ({count(kind, st)})
            </button>
          ))}
        </div>
        {shown.length ? null : <p className="muted">Nothing here with these filters.</p>}
        <div className="project-grid">
          {shown.map((p) => (
            <Card key={p.name} p={p} isOpen={p.name === open} busy={busy} onOpen={() => go('/api/open', {name: p.name})} onDelivery={(d) => delivery(p, d)} onPurge={(l) => purgeIt(p, l)} />
          ))}
        </div>
      </section>

      <p className="muted saved">
        Everything is saved as you work: each video is its own folder in <code>paige_studio/projects/</code> (scenes, comments, sign-offs, uploads, the chat). Pictures, clips and audio are not in git, so back up that folder with the rest of your video files.
      </p>
    </div>
  );
};
