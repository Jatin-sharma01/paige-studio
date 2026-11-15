import {Composition, registerRoot, useCurrentFrame} from 'remotion';
import {Card} from '../src/history/Card';
import {Studio} from '../src/history/Studio';
import type {StudioShot} from '../src/history/types';
import {FIXTURES} from './history_treatments_data';

// T13 proof. Frame n draws FIXTURES[n]. Run: npx tsx engine/previews/history_treatments_render.ts
const Frame = () => {
  const f = useCurrentFrame(), x = FIXTURES[Math.min(f, FIXTURES.length - 1)];
  return x.shot.template === 'card' ? <Card shot={x.shot as never} t={x.t} id={x.key} /> : <Studio shot={x.shot as StudioShot} t={x.t} id={x.key} />;
};
registerRoot(() => <Composition id="Treatments" component={Frame} width={1920} height={1080} fps={30} durationInFrames={FIXTURES.length} />);
