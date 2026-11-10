import {useCurrentFrame,useVideoConfig} from 'remotion';
import {HistoricalSetting} from '../../environments/HistoricalSetting';
import {CrateCarry} from './CrateCarry';
export const CarryProof=({mode='steady'}:{mode?:'steady'|'journey'})=> <svg viewBox="0 0 1600 900" width="100%" height="100%">
  <HistoricalSetting kind="market" foreground={false}><CrateCarry t={useCurrentFrame()/useVideoConfig().fps} mode={mode}/></HistoricalSetting>
</svg>;
