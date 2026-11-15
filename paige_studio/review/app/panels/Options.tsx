// Three other pictures for the shot under the playhead (owner, 6 Nov 2026: "click a shot and pick from 3 options").
// plan_scenes.py writes them to review/alternatives.json; a pick goes to review/choices.json and is used the next
// time the plan is rebuilt (the Rebuild button here), so picks survive every later rebuild.
import type {Scene} from '../../../engine/src/schema';
import type {ReviewState, ShotOptions} from '../../shared/types';
import {call} from '../api';

type Props = {
  scene: Scene | undefined;
  options: ReviewState['options'];
  choices: ReviewState['choices'];
  rebuild: ReviewState['rebuild'];
  toast: (t: string, l?: 'info' | 'error') => void;
};

const thumb = (file: string | null) => (file ? `/project/${file}` : null);

export const Options: React.FC<Props> = ({scene, options, choices, rebuild, toast}) => {
  const original = scene?.layout === 'stage' ? scene.originalStage : undefined;
  const o: ShotOptions | undefined = scene && !original ? options[scene.id] : undefined;
  const picked = o ? choices[o.key]?.pic : undefined;
  const choose = (pic: string | null) => o && call('POST', '/api/choices', {key: o.key, pic}).catch((e) => toast(e.message, 'error'));
  const waiting = Object.keys(choices).length;
  return (
    <div className="panel options">
      {!scene ? <p className="muted">Pause on a shot to see other pictures for it.</p> : null}
      {scene && !o && !original ? <p className="muted">Shot {scene.id} has no other options (a chapter card, or a shot built by hand).</p> : null}
      {original ? <div className="opt-current"><div className="opt-panel">Original animation</div><span>
        <b>{scene!.id} · {original.setting} set</b><br/>
        Own cast: {original.cast.map(i=>i+1).join(', ')}. Positions, gestures and timed labels come from the authored scene plan.<br/>
        Use the Animations workspace to preview, save and assign a recipe clip as an alternative.
      </span></div> : null}
      {o ? (
        <>
          <p className="muted">
            <b>{scene!.id}</b> · “{o.sentence}”
          </p>
          <div className="opt-current">
            {thumb(o.current.file) ? <img src={thumb(o.current.file)!} alt="" /> : <div className="opt-panel">{o.kind}</div>}
            <span>
              Now: {o.current.label}
              {o.chosen ? ' (your pick)' : ''}
            </span>
          </div>
          <div className="opt-grid">
            {o.options.map((x) => (
              <button key={x.id} className={`opt${picked === x.pic ? ' on' : ''}`} onClick={() => choose(x.pic)} title={x.pic}>
                <img src={thumb(x.file)!} alt="" />
                <span>{x.label}</span>
                <b>{picked === x.pic ? 'Picked' : 'Use this'}</b>
              </button>
            ))}
          </div>
          {picked ? (
            <button className="ghost" onClick={() => choose(null)}>
              Undo my pick for this shot
            </button>
          ) : null}
        </>
      ) : null}
      <div className="row opt-foot">
        <span className="muted">
          {waiting} pick{waiting === 1 ? '' : 's'} saved
          {rebuild.state === 'running' ? ' · rebuilding…' : rebuild.state === 'error' ? ` · rebuild failed: ${rebuild.note ?? ''}` : rebuild.state === 'done' ? ' · rebuilt' : ''}
        </span>
        <button disabled={rebuild.state === 'running' || waiting === 0} onClick={() => call('POST', '/api/rebuild').catch((e) => toast(e.message, 'error'))}>
          Rebuild with my picks
        </button>
      </div>
    </div>
  );
};
