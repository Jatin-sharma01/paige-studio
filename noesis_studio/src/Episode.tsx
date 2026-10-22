import {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, cancelRender, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {CalculateMetadataFunction} from 'remotion';
import type {Camera, EpisodeProps, Scene, Word} from './schema';
import {KineticScene} from './templates/KineticScene';
import {StickmanScene} from './templates/StickmanScene';

export const calculateEpisodeMetadata: CalculateMetadataFunction<EpisodeProps> = ({props}) => {
  const fps = props.fps ?? 30;
  const end = Math.max(1, ...props.scenes.map((s) => s.end));
  return {fps, durationInFrames: Math.ceil(end * fps)};
};

const useFont = () => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender('Loading Patrick Hand'));
  useEffect(() => {
    const face = new FontFace('Patrick Hand', `url(${staticFile('fonts/PatrickHand-Regular.ttf')})`);
    face
      .load()
      .then((f) => {
        (document.fonts as unknown as Set<FontFace>).add(f);
        setReady(true);
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [handle]);
  return ready;
};

const CameraMove: React.FC<{camera?: Camera; frames: number; children: React.ReactNode}> = ({camera, frames, children}) => {
  const frame = useCurrentFrame();
  if (!camera?.zoom) return <>{children}</>;
  const z = interpolate(frame, [0, Math.max(1, frames - 1)], camera.zoom, {extrapolateRight: 'clamp'});
  const [fx, fy] = camera.focus ?? [960, 540];
  return <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: `${fx}px ${fy}px`}}>{children}</AbsoluteFill>;
};

const SceneView: React.FC<{scene: Scene; px: number; words?: Word[]}> = ({scene, px, words}) => {
  if (scene.template === 'stickman') return <StickmanScene scene={scene} px={px} words={words} />;
  if (scene.template === 'kinetic') return <KineticScene scene={scene} px={px} words={words} />;
  throw new Error(`Unknown template "${(scene as Scene).template}" in scene ${(scene as Scene).id}`);
};

// The whole video: one Sequence per scene, cut on the frame.
export const Episode: React.FC<EpisodeProps> = ({scenes, audio, words, px = 2}) => {
  const {fps} = useVideoConfig();
  const fontReady = useFont();
  if (!fontReady) return null;
  return (
    <AbsoluteFill style={{backgroundColor: 'white', overflow: 'hidden'}}>
      {scenes.map((s) => {
        const from = Math.round(s.start * fps);
        const frames = Math.max(1, Math.round(s.end * fps) - from);
        // words shifted so 0 is the scene start
        const local = words?.filter((w) => w.end > s.start && w.start < s.end).map((w) => ({...w, start: w.start - s.start, end: w.end - s.start}));
        return (
          <Sequence key={s.id} from={from} durationInFrames={frames} name={`${s.id} ${s.template}`}>
            {s.template === 'stickman' ? (
              <SceneView scene={s} px={px} words={local} />
            ) : (
              <CameraMove camera={s.camera} frames={frames}>
                <SceneView scene={s} px={px} words={local} />
              </CameraMove>
            )}
          </Sequence>
        );
      })}
      {audio ? <Audio src={staticFile(audio)} /> : null}
    </AbsoluteFill>
  );
};
