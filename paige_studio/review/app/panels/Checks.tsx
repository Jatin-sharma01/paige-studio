// The rules checker's findings, by scene. Click one to jump to its scene.
import type {EpisodeProps} from '../../../engine/src/schema';
import type {Issue} from '../../shared/types';

export const Checks: React.FC<{issues: Issue[]; props: EpisodeProps | null; onScene: (id: string) => void}> = ({issues, props, onScene}) => {
  const order = props?.scenes.map((s) => s.id) ?? [];
  const groups = new Map<string, Issue[]>();
  const rank = {error: 0, warn: 1, note: 2};
  for (const i of [...issues].sort((a, b) => (a.scene ? order.indexOf(a.scene) : -1) - (b.scene ? order.indexOf(b.scene) : -1) || rank[a.level] - rank[b.level])) {
    const k = i.scene ?? 'whole video';
    groups.set(k, [...(groups.get(k) ?? []), i]);
  }
  const n = (l: Issue['level']) => issues.filter((i) => i.level === l).length;
  return (
    <div className="panel">
      <p className="muted">
        {n('error')} errors (block the export) · {n('warn')} warnings · {n('note')} notes. Each rule is explained in rules/RULES.md.
      </p>
      {[...groups].map(([scene, list]) => (
        <div key={scene} className="issues">
          <h3>{scene !== 'whole video' ? <button className="link" onClick={() => onScene(scene)}>{scene}</button> : scene}</h3>
          {list.map((i, k) => (
            <div key={k} className={`issue ${i.level}`}>
              <b>{i.rule}</b> {i.msg}
              {i.where ? <span className="muted"> [{i.where}]</span> : null}
              {i.fix ? <div className="muted">fix: {i.fix}</div> : null}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};
