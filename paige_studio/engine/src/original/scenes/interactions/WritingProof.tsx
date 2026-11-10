import {useCurrentFrame,useVideoConfig} from 'remotion';
import {BankLobby} from '../../environments/BankLobby';
import {PaperWriting} from './PaperWriting';
import type {WritingStyle} from '../../actions/props/writing';
export const WritingProof=({style='note',edited=true}:{style?:WritingStyle;edited?:boolean})=>{
  const t=useCurrentFrame()/useVideoConfig().fps,detail=edited && t>=1.05 && t<4.75;
  return <svg viewBox={detail?'640 400 480 270':'0 0 1600 900'} width="100%" height="100%">
    <BankLobby><PaperWriting t={t} style={style}/></BankLobby>
  </svg>;
};
