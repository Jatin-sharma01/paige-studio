import {useCurrentFrame,useVideoConfig} from 'remotion';
import {HistoricalSetting} from '../../environments/HistoricalSetting';
import {CrateHandling} from './CrateHandling';
export const CrateCounterProof=()=>{
  const t=useCurrentFrame()/useVideoConfig().fps;
  return <svg viewBox={t>1.05 && t<4.75?'450 260 700 393.75':'0 0 1600 900'} width="100%" height="100%">
    <HistoricalSetting kind="workshop" foreground={false}><CrateHandling t={t}/></HistoricalSetting>
  </svg>;
};
