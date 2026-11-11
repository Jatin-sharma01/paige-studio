import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {PeriodWorkroom, type WorkroomLight} from '../../environments/PeriodWorkroom';
import {CrateHandling} from '../interactions/CrateHandling';

const camera = {
  wide: '0 0 1600 900',
  medium: '285 172 960 540',
  detail: '550 383 424 238.5',
} as const;

export const WORKROOM_SEQUENCE_SECONDS = 8;

// The tally is a symbolic state change. The worker keeps the crate in the same
// place through the insert and is not depicted writing the mark.
const CargoTally = ({checked}: {checked: boolean}) => (
  <g transform="translate(774 439) rotate(4 48 26)">
    <rect x={2} y={4} width={110} height={52} rx={3} fill="#392d22" opacity={.3}/>
    <rect width={110} height={52} rx={3} fill="#eee0ba" stroke="#806749" strokeWidth={2}/>
    <path d="M10 17h52m-52 9h42m-42 9h46" fill="none" stroke="#a99473" strokeWidth={1.5}/>
    <rect x={77} y={16} width={20} height={20} rx={2} fill="none" stroke="#806749" strokeWidth={1.5}/>
    {checked && <path d="M81 26l5 5 9-13" fill="none" stroke="#4d6444" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round"/>}
  </g>
);

export const WorkroomSequence = ({light}: {light: WorkroomLight}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const framing = t < 1.35 || t >= 6.4 ? 'wide' : t < 3.65 ? 'medium' : 'detail';
  return <AbsoluteFill style={{background: '#665743'}}>
    <svg viewBox={camera[framing]} width="100%" height="100%">
      <PeriodWorkroom light={light}>
        <CrateHandling t={t}/>
        <CargoTally checked={t >= 4.5}/>
      </PeriodWorkroom>
    </svg>
    <div style={{position: 'absolute', right: '3%', top: '4%', padding: '8px 14px',
      background: '#ece1c8', color: '#453625', font: '24px sans-serif'}}>
      Illustrated workroom
    </div>
  </AbsoluteFill>;
};
