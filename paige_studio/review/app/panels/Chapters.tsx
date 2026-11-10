import {useEffect, useMemo, useState} from 'react';
import type {Scene} from '../../../engine/src/schema';

export function groupChapters(scenes: Scene[]) {
  const groups: {id: string; title: string; scenes: Scene[]}[] = [];
  for (const scene of scenes) {
    if (!groups.length || scene.template === 'full-chapter-card') {
      const layers = scene.layout === 'full' ? scene.layers : scene.layout === 'host' ? scene.screen : [];
      const chapter = layers.find(l => l.layer === 'chapter');
      const card = layers.find(l => l.layer === 'card');
      const title = chapter?.layer === 'chapter' ? chapter.title : card?.layer === 'card' ? card.text : scene.template === 'full-chapter-card' ? scene.note || scene.id : 'Opening';
      groups.push({id: scene.id, title, scenes: []});
    }
    groups[groups.length - 1].scenes.push(scene);
  }
  return groups;
}

export const Chapters = ({scenes, active, onPick}: {scenes: Scene[]; active?: string; onPick: (s: Scene) => void}) => {
  const groups = useMemo(() => groupChapters(scenes), [scenes]);
  const current = groups.find(g => g.scenes.some(s => s.id === active))?.id;
  const [opened, setOpened] = useState<string>();
  useEffect(() => setOpened(current), [current]);
  return <nav className="panel" aria-label="Chapters and scenes">
    {groups.map(g => <section key={g.id}>
      <div className="row">
        <button aria-expanded={opened === g.id} onClick={() => setOpened(opened === g.id ? undefined : g.id)}>{opened === g.id ? '−' : '+'}</button>
        <button className="ghost" onClick={() => onPick(g.scenes[0])}>{g.title}</button>
      </div>
      {opened === g.id && g.scenes.map(s => <button key={s.id} className="ghost" aria-current={s.id === active ? 'true' : undefined}
        style={{display: 'block', width: '100%', textAlign: 'left', fontWeight: s.id === active ? 'bold' : 'normal'}}
        onClick={() => onPick(s)}>
        {Math.floor(s.start / 60)}:{String(Math.floor(s.start % 60)).padStart(2, '0')} · {s.id} · {s.note || s.template}
      </button>)}
    </section>)}
  </nav>;
};
