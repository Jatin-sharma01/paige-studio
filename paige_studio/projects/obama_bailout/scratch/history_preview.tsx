// Project-local preview of the new history beat sheet; the legacy scenes.json is separate.
import {Composition, Folder, registerRoot, Sequence} from 'remotion';
import {HistoryPlayer, totalSeconds, type HistoryProps} from '../../../engine/src/history/Player';
import data from '../../../out/obama_bailout/history_props.json';

const props = data as unknown as HistoryProps;
const frames = Math.round(totalSeconds(props.shots) * 30);
let elapsed = 0;
const chapters = props.shots.flatMap((shot) => {
  const start = Math.round(elapsed * 30);
  elapsed += shot.dur;
  return shot.template === 'chapter' ? [{start, number: shot.index + 1}] : [];
});
const Chapter: React.FC<HistoryProps & {offset: number}> = ({offset, ...rest}) => (
  <Sequence from={-offset}><HistoryPlayer {...rest} /></Sequence>
);
registerRoot(() => <>
  <Composition id="ObamaBailoutHistory" component={HistoryPlayer} defaultProps={props}
    width={1920} height={1080} fps={30} durationInFrames={frames} />
  <Folder name="Chapters">
    {chapters.map((chapter, i) => <Composition key={chapter.number} id={`Chapter${chapter.number}`}
      component={Chapter} defaultProps={{...props, offset: chapter.start}}
      width={1920} height={1080} fps={30}
      durationInFrames={(chapters[i + 1]?.start ?? frames) - chapter.start} />)}
  </Folder>
</>);
