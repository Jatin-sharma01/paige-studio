import {useMemo, useState} from 'react';
import type {Scene} from '../../engine/src/schema';
import {groupChapters} from './panels/Chapters';

export const Timeline = ({scenes, frame, fps, onSeek}: {scenes: Scene[]; frame: number; fps: number; onSeek: (frame: number) => void}) => {
  const [zoom, setZoom] = useState(1);
  const chapters = useMemo(() => groupChapters(scenes), [scenes]);
  const end = Math.max(0, ...scenes.map(s => s.end));
  if (!end) return null;
  const seek = (seconds: number) => onSeek(Math.max(0, Math.min(Math.round(end * fps) - 1, Math.round(seconds * fps))));
  return <section aria-label="Video timeline" style={{flexShrink: 0, padding: '8px 12px', borderTop: '1px solid #555'}}>
    <label>Timeline zoom <input aria-label="Timeline zoom" type="range" min="1" max="16" step="1" value={zoom} onChange={e => setZoom(Number(e.target.value))} /></label>
    <div style={{overflowX: 'auto'}}>
      <div style={{width: `${zoom * 100}%`, position: 'relative'}}>
        <input aria-label="Seek video" type="range" min="0" max={Math.max(0, Math.round(end * fps) - 1)} value={frame} onChange={e => onSeek(Number(e.target.value))} style={{width: '100%', margin: 0}} />
        <div style={{height: 24, position: 'relative'}}>{chapters.map((c, i) => <button key={c.id} title={c.title} onClick={() => seek(c.scenes[0].start)} style={{position: 'absolute', left: `${100 * c.scenes[0].start / end}%`, width: `${100 * ((chapters[i + 1]?.scenes[0].start ?? end) - c.scenes[0].start) / end}%`, overflow: 'hidden', whiteSpace: 'nowrap', height: 24, fontSize: 11}}>{c.title}</button>)}</div>
        <div style={{height: 36, position: 'relative'}}>{scenes.map(s => <button key={s.id} title={`${s.id} · ${s.start.toFixed(1)}s · ${s.note}`} onClick={() => seek(s.start)} aria-label={`Jump to scene ${s.id}`} style={{position: 'absolute', left: `${100 * s.start / end}%`, width: `${100 * (s.end - s.start) / end}%`, height: 36, padding: 0, overflow: 'hidden', fontSize: 10, background: s.layout === 'stage' ? '#514678' : s.layout === 'kinetic' ? '#354d64' : '#36564b'}}>{s.id}</button>)}</div>
        <div aria-hidden style={{position: 'absolute', top: 20, bottom: 0, left: `${100 * frame / fps / end}%`, width: 2, background: '#ffcb64', pointerEvents: 'none'}} />
      </div>
    </div>
  </section>;
};
