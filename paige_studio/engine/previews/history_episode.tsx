import {Composition, registerRoot, type CalculateMetadataFunction} from 'remotion';
import {HistoryPlayer, totalSeconds, type HistoryProps} from '../src/history/Player';

// Renders a compiled beat sheet (npm run beats -- <project> writes the props file).
//   npx remotion render engine/previews/history_episode.tsx HistoryEpisode out/<project>/history_clip.mp4 --public-dir=projects/<project> --props=out/<project>/history_props.json --scale=0.5
const metadata: CalculateMetadataFunction<HistoryProps> = ({props}) => ({durationInFrames: Math.max(1, Math.round(totalSeconds(props.shots) * 30))});

registerRoot(() => <Composition id="HistoryEpisode" component={HistoryPlayer} defaultProps={{shots: []} as HistoryProps} width={1920} height={1080} fps={30} durationInFrames={30} calculateMetadata={metadata} />);
