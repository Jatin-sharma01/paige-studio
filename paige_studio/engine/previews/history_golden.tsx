import {Composition,registerRoot} from 'remotion';
import {HistoryPlayer} from '../src/history/Player';
registerRoot(()=> <Composition id="Golden" component={HistoryPlayer} defaultProps={{shots:[]}} width={1920} height={1080} fps={30} durationInFrames={180}/>);
