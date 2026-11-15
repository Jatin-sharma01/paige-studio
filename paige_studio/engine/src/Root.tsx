import {Composition} from 'remotion';
import {Episode, calculateEpisodeMetadata} from './Episode';
import type {EpisodeProps} from './schema';
// the project template, until the tools pass a real project's props
import demo from '../../projects/_template/scenes.json';

export const Root: React.FC = () => (
  <Composition
    id="Episode"
    component={Episode}
    defaultProps={demo as unknown as EpisodeProps}
    calculateMetadata={calculateEpisodeMetadata}
    width={1920}
    height={1080}
    fps={30}
    durationInFrames={300}
  />
);
