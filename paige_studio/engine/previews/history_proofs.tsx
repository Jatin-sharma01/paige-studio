import {Composition, registerRoot, useCurrentFrame} from 'remotion';
import {Scene} from '../src/history/Scene';
import {proofs} from './history_proofs_data';
function Frame() {
  const row = proofs[useCurrentFrame()];
  return <Scene shot={{template:'scene', dur:5, set:row.set, actors:[]}} t={row.t} id="j2-proof"/>;
}
registerRoot(() => <Composition id="Proofs" component={Frame} width={1920} height={1080} fps={30} durationInFrames={proofs.length}/>);
