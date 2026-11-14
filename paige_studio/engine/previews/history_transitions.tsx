import {Composition, Sequence, registerRoot, useCurrentFrame} from 'remotion';
import {HistoryPlayer} from '../src/history/Player';
import {ALL_FRAMES} from './history_transitions_data';

// T15 proof. Frame n of this composition draws ALL_FRAMES[n] (a single frame, mid-transition where the fixture says so).
// Run: npx tsx engine/previews/history_transitions_render.ts. Stills only.
const Frame = () => {
  const f = useCurrentFrame(), x = ALL_FRAMES[Math.min(f, ALL_FRAMES.length - 1)];
  return <Sequence from={f - x.frame}><HistoryPlayer shots={x.shots} /></Sequence>;
};
registerRoot(() => <Composition id="Transitions" component={Frame} width={1920} height={1080} fps={30} durationInFrames={ALL_FRAMES.length} />);
