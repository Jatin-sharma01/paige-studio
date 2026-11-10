// The Thumbnails view: what a video's thumbnails still need from the owner (a portrait, with the prompt to
// make it and a place to drop it), the thumbnails at full and at sidebar size, their words, their maps, and the picks.
// The words here are the file: projects/<name>/thumbnails.json. Drawing is agents/thumbs/thumbs.py.
import {useEffect, useState} from 'react';
import type {ReviewState, ThumbItem, ThumbMap, ThumbMapChange, ThumbNeed, ThumbSlot, ThumbsState, ThumbTemplate} from '../shared/types';
import {call, uploadMapPicture, uploadPortrait, uploadScene, uploadSwap} from './api';
import {Icon} from './Icons';
import {ThumbnailBuilder} from './ThumbnailBuilder';

type Props = {
  state: ReviewState;
  toast: (text: string, level?: 'info' | 'error') => void;
  onAskClaude?: (text: string) => void;
};

const PLAN_ASK =
  'Plan the thumbnails for this video in thumbnails.json, with a painted leader and one clear idea from this video (rules/RULES.md, Thumbnails). Every figure from the script. Then draw them.';

const Need: React.FC<{need: ThumbNeed; toast: Props['toast']}> = ({need, toast}) => {
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const send = async (f: File) => {
    setBusy(true);
    try {
      await (need.scene ? uploadScene(f, need.person) : uploadPortrait(f, need.person, need.name, need.facing));
      toast(`${need.name} is in the library. Drawing the thumbnails that use it.`);
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div
      className={`th-need${over ? ' over' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const f = e.dataTransfer.files[0];
        if (f) send(f);
      }}
    >
      <div className="row">
        <b>{need.name}</b>
        <span className="muted">{need.scene ? 'whole picture' : `facing ${need.facing}`}</span>
        <span className="spacer" />
        <button
          className="ghost small"
          onClick={() => {
            navigator.clipboard?.writeText(need.prompt);
            toast('Prompt copied.');
          }}
        >
          Copy prompt
        </button>
      </div>
      <p className="th-prompt">{need.prompt}</p>
      <label className={`dropzone${busy ? ' disabled' : ''}`}>
        {busy ? (need.scene ? 'Filing the picture…' : 'Cutting out the background…') : 'Drop the picture here, or click to pick it'}
        <input type="file" accept="image/*" hidden disabled={busy} onChange={(e) => e.target.files?.[0] && send(e.target.files[0])} />
      </label>
    </div>
  );
};

// One picture on a thumbnail, swapped for the owner's own: drop it on the slot.
const Slot: React.FC<{id: string; slot: ThumbSlot; toast: Props['toast']}> = ({id, slot, toast}) => {
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [name, setName] = useState(slot.name);
  const send = async (f: File) => {
    setBusy(true);
    try {
      await uploadSwap(f, id, slot.slot, name);
      toast(`New ${slot.kind === 'portrait' ? 'person' : 'picture'} on ${id}. Drawing it again.`);
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <label
      className={`th-slot dropzone${over ? ' over' : ''}${busy ? ' disabled' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const f = e.dataTransfer.files[0];
        if (f) send(f);
      }}
    >
      <span>{slot.kind === 'portrait' ? 'Person' : 'Scene'}</span>
      {slot.kind === 'portrait' ? <input value={name} onClick={(e) => e.preventDefault()} onChange={(e) => setName(e.target.value)} title="Who this is (files the picture under this name)" /> : <b>{slot.name}</b>}
      <span className="muted">{busy ? (slot.kind === 'portrait' ? 'Cutting out…' : 'Filing…') : 'drop to replace'}</span>
      <input type="file" accept="image/*" hidden disabled={busy} onChange={(e) => e.target.files?.[0] && send(e.target.files[0])} />
    </label>
  );
};

// Thumbnails of other videos to start from. Using one copies its layout here; then swap the pictures and words.
const Templates: React.FC<{list: ThumbTemplate[]; toast: Props['toast']; open: boolean}> = ({list, toast, open: startOpen}) => {
  const [open, setOpen] = useState(startOpen);
  const [busy, setBusy] = useState('');
  const projects = [...new Set(list.map((t) => t.project))];
  const [only, setOnly] = useState('');
  const use = async (key: string) => {
    setBusy(key);
    try {
      const r = await call<{ok: boolean; id: string}>('POST', '/api/thumbs/template', {key});
      toast(`Added as ${r.id}. Drop your own pictures on it, change the words, draw.`);
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setBusy('');
    }
  };
  return (
    <section>
      <div className="row">
        <h3>Templates ({list.length})</h3>
        <span className="spacer" />
        {open ? (
          <select value={only} onChange={(e) => setOnly(e.target.value)}>
            <option value="">All videos</option>
            {projects.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        ) : null}
        <button className="ghost small" onClick={() => setOpen((v) => !v)}>
          {open ? 'Hide' : 'Show'}
        </button>
      </div>
      {open ? (
        <>
          <p className="muted">Every thumbnail drawn for an earlier video. "Use this" copies its layout into this video; the earlier video is not touched.</p>
          <div className="th-templates">
            {list
              .filter((t) => !only || t.project === only)
              .map((t) => (
                <div key={t.key} className="th-template">
                  <img src={t.url} alt={t.key} loading="lazy" />
                  <div className="row">
                    <span className="muted mono">{t.key}</span>
                    <span className="spacer" />
                    <button className="small" disabled={!!busy} onClick={() => use(t.key)}>
                      {busy === t.key ? 'Adding…' : 'Use this'}
                    </button>
                  </div>
                  {t.pictures.length || t.map ? <span className="muted th-tpl-note">{[...t.pictures, ...(t.map ? ['map'] : [])].join(' · ')}</span> : null}
                </div>
              ))}
          </div>
        </>
      ) : null}
    </section>
  );
};

// Which map a thumbnail stands on: a drawn look, a painted picture from the library, the country, how close and where.
const MapPicker: React.FC<{id: string; map: ThumbMap; drawing: boolean; lib: ThumbsState; toast: Props['toast']}> = ({id, map, drawing, lib, toast}) => {
  const [country, setCountry] = useState(map.red.join(', '));
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  useEffect(() => setCountry(map.red.join(', ')), [map.red.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (change: ThumbMapChange) => call('POST', '/api/thumbs/map', {id, change}).catch((e) => toast((e as Error).message, 'error'));
  const send = async (f: File) => {
    setBusy(true);
    try {
      await uploadMapPicture(f, id, map.red[0] ?? 'map');
      toast('The map is in the library. Drawing this thumbnail on it.');
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };
  const saveCountry = () => {
    const red = country.split(',').map((c) => c.trim()).filter(Boolean);
    if (red.join(',') !== map.red.join(',')) set({red});
  };
  return (
    <div className="th-map">
      <div className="th-map-tiles">
        {lib.mapStyles.map((s) => (
          <button
            key={s.id}
            className={`th-map-tile${!map.picture && map.style === s.id ? ' on' : ''}`}
            style={{background: `linear-gradient(90deg, ${s.sea} 0 30%, ${s.land} 30% 100%)`}}
            disabled={drawing}
            title={`Draw this thumbnail on the ${s.name} map`}
            onClick={() => set({style: s.id})}
          >
            <i style={{background: s.hot}} />
            <span>{s.name}</span>
          </button>
        ))}
        {lib.mapPictures.map((m) => (
          <button key={m.id} className={`th-map-tile${map.picture === m.id ? ' on' : ''}`} style={{backgroundImage: `url("${encodeURI(m.url)}")`}} disabled={drawing} title={m.id} onClick={() => set({picture: m.id})}>
            <span>{m.country}</span>
          </button>
        ))}
      </div>
      {map.picture ? null : (
        <>
          <label className="th-word">
            <span className="muted">Country (more than one: separate with commas)</span>
            <input list="th-countries" value={country} onChange={(e) => setCountry(e.target.value)} onBlur={saveCountry} onKeyDown={(e) => e.key === 'Enter' && saveCountry()} />
          </label>
          <div className="row th-map-move">
            <button className="ghost small" disabled={drawing} title="Closer" onClick={() => set({zoom: 1.2})}>
              +
            </button>
            <button className="ghost small" disabled={drawing} title="Wider" onClick={() => set({zoom: 1 / 1.2})}>
              −
            </button>
            <button className="ghost small" disabled={drawing} title="Move the map left" onClick={() => set({nudge: [0.05, 0]})}>
              ←
            </button>
            <button className="ghost small" disabled={drawing} title="Move the map right" onClick={() => set({nudge: [-0.05, 0]})}>
              →
            </button>
            <button className="ghost small" disabled={drawing} title="Move the map up" onClick={() => set({nudge: [0, 0.05]})}>
              ↑
            </button>
            <button className="ghost small" disabled={drawing} title="Move the map down" onClick={() => set({nudge: [0, -0.05]})}>
              ↓
            </button>
            <button className="ghost small" disabled={drawing} title="Back to the automatic framing" onClick={() => set({reset: true})}>
              Reset
            </button>
          </div>
        </>
      )}
      <details className="th-map-paint">
        <summary>Paint a map instead</summary>
        <div
          className={`th-need${over ? ' over' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            const f = e.dataTransfer.files[0];
            if (f) send(f);
          }}
        >
          <button
            className="ghost small"
            onClick={() => {
              navigator.clipboard?.writeText(map.prompt);
              toast('Map prompt copied.');
            }}
          >
            Copy prompt
          </button>
          <p className="th-prompt">{map.prompt}</p>
          <label className={`dropzone${busy ? ' disabled' : ''}`}>
            {busy ? 'Filing the map…' : 'Drop the map here, or click to pick it'}
            <input type="file" accept="image/*" hidden disabled={busy} onChange={(e) => e.target.files?.[0] && send(e.target.files[0])} />
          </label>
        </div>
      </details>
    </div>
  );
};

const Card: React.FC<{item: ThumbItem; picked: boolean; onPick: () => void; toast: Props['toast']; lib: ThumbsState}> = ({item, picked, onPick, toast, lib}) => {
  const [words, setWords] = useState(item.words.map((w) => w.text));
  const key = item.words.map((w) => w.text).join('|');
  useEffect(() => setWords(item.words.map((w) => w.text)), [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const dirty = words.some((w, i) => w !== item.words[i]?.text);
  const save = () =>
    call('POST', '/api/thumbs/edit', {id: item.id, words: item.words.map((w, i) => ({layer: w.layer, text: words[i]}))}).catch((e) => toast((e as Error).message, 'error'));
  const redraw = () => call('POST', '/api/thumbs/draw', {ids: [item.id]}).catch((e) => toast((e as Error).message, 'error'));
  return (
    <div className={`th-card${picked ? ' picked' : ''}`}>
      <div className="th-shots">
        {item.url ? (
          <a href={item.url} target="_blank" rel="noreferrer" title="Open at full size">
            <img className="th-big" src={item.url} alt={`Thumbnail ${item.id}`} />
          </a>
        ) : (
          <div className="th-big th-blank">Not drawn yet</div>
        )}
        {item.drawing ? <span className="th-drawing">Drawing…</span> : null}
      </div>
      <div className="th-side">
        <div className="row">
          <b className="mono">{item.id}</b>
          <span className="muted th-slug">{item.slug}</span>
          <span className="spacer" />
          <button
            className="ghost small"
            title="Take it off this video's list"
            onClick={() => confirm(`Remove thumbnail ${item.id} from this video's list?`) && call('POST', '/api/thumbs/remove', {id: item.id}).catch((e) => toast((e as Error).message, 'error'))}
          >
            Remove
          </button>
          <button className={picked ? 'small' : 'ghost small'} onClick={onPick} title="Mark for upload or Test & Compare">
            {picked ? 'Picked' : 'Pick'}
          </button>
        </div>
        {item.url ? (
          <div className="th-feed" title="The size it has in the sidebar on a phone">
            <img src={item.url} alt="" />
            <span className="muted">{item.title}</span>
          </div>
        ) : null}
        {item.words.map((w, i) => (
          <label key={w.layer} className="th-word">
            <span className="muted">{w.kind === 'titlebar' ? 'Title bar' : w.kind === 'tag' ? 'Label' : 'Words'}</span>
            <input value={words[i] ?? ''} onChange={(e) => setWords((all) => all.map((x, k) => (k === i ? e.target.value : x)))} />
          </label>
        ))}
        <div className="row">
          {dirty ? (
            <button className="small" onClick={save}>
              Save and draw
            </button>
          ) : (
            <button className="ghost small" onClick={redraw} disabled={item.drawing}>
              Draw again
            </button>
          )}
        </div>
        {item.slots.length ? (
          <div className="th-slots">
            {item.slots.map((s) => (
              <Slot key={s.slot} id={item.id} slot={s} toast={toast} />
            ))}
          </div>
        ) : null}
        {item.map ? <MapPicker id={item.id} map={item.map} drawing={item.drawing} lib={lib} toast={toast} /> : null}
        {item.missing.length ? <p className="th-warn">Stand-in, not for upload, until the picture arrives: {item.missing.join(', ')}</p> : null}
        {item.notes.map((n) => (
          <p key={n} className="th-note">
            {n}
          </p>
        ))}
      </div>
    </div>
  );
};

export const ThumbsView: React.FC<Props> = ({state, toast, onAskClaude}) => {
  const t = state.thumbs;
  const [showOld, setShowOld] = useState(false);
  const missing = t.needs.filter((n) => !n.have);
  const leaders = t.items.filter((i) => i.leader);
  const others = t.items.filter((i) => !i.leader);
  const togglePick = (id: string) =>
    call('POST', '/api/thumbs/pick', {ids: t.picked.includes(id) ? t.picked.filter((x) => x !== id) : [...t.picked, id]}).catch((e) => toast((e as Error).message, 'error'));

  if (!t.planned) {
    return (
      <div className="thumbs">
        <ThumbnailBuilder state={state} toast={toast}/>
        <div className="shorts-empty">
          <h2>No thumbnails yet</h2>
          <p className="muted">Start from a template below: it copies the layout, then you drop in your own pictures and change the words.</p>
        </div>
        <Templates list={t.templates} toast={toast} open />
        {onAskClaude ? (
          <button onClick={() => onAskClaude(PLAN_ASK)}>
            <Icon name="sparkle" /> Ask Claude to plan them
          </button>
        ) : null}
      </div>
    );
  }
  return (
    <div className="thumbs">
      <ThumbnailBuilder state={state} toast={toast}/>
      {!t.episode ? <div className="banner error">This project has no release.json, so there is no final/ folder to draw into.</div> : null}
      {missing.length ? (
        <section>
          <h3>Needed from you ({missing.length})</h3>
          <p className="muted">Copy the prompt, make the picture, drop it here. A portrait's background comes off by itself, and every picture stays in the library for later videos.</p>
          <div className="th-needs">
            {missing.map((n) => (
              <Need key={n.person} need={n} toast={toast} />
            ))}
          </div>
        </section>
      ) : null}

      <section>
        <h3>Thumbnails ({leaders.length})</h3>
        {leaders.length === 0 ? <p className="muted">None with a leader yet.</p> : null}
        <div className="th-grid">
          {leaders.map((i) => (
            <Card key={i.id} item={i} picked={t.picked.includes(i.id)} onPick={() => togglePick(i.id)} toast={toast} lib={t} />
          ))}
        </div>
        <datalist id="th-countries">
          {t.countries.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </section>

      <Templates list={t.templates} toast={toast} open={t.items.length === 0} />

      {others.length ? (
        <section>
          <button className="ghost small" onClick={() => setShowOld((v) => !v)}>
            {showOld ? 'Hide' : 'Show'} the older style ({others.length})
          </button>
          {showOld ? (
            <div className="th-grid">
              {others.map((i) => (
                <Card key={i.id} item={i} picked={t.picked.includes(i.id)} onPick={() => togglePick(i.id)} toast={toast} lib={t} />
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      <section>
        <h3>Portrait library ({t.portraits.length})</h3>
        <div className="th-library">
          {t.portraits.map((p) => (
            <div key={p.id} className="th-portrait" title={`${p.id}, facing ${p.facing}`}>
              <img src={p.url} alt={p.name} />
              <span className="muted">{p.name}</span>
            </div>
          ))}
          {t.portraits.length === 0 ? <p className="muted">Empty so far.</p> : null}
        </div>
      </section>

      {t.feed ? (
        <section>
          <h3>In a YouTube feed</h3>
          <p className="muted">Every thumbnail at its real YouTube size, on the home page in dark mode. Judge them here, not at full size.</p>
          <a href={t.feed} target="_blank" rel="noreferrer">
            <img className="th-feed-sheet" src={t.feed} alt="All thumbnails at feed size" />
          </a>
        </section>
      ) : null}
    </div>
  );
};
