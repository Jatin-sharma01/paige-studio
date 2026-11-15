import {useCurrentFrame,useVideoConfig} from 'remotion';
import {BankLobby} from '../../environments/BankLobby';
import {PaperReview} from './PaperReview';
export const ReadingProof=()=>{
  const t=useCurrentFrame()/useVideoConfig().fps;
  return <svg viewBox="0 0 1600 900" width="100%" height="100%"><BankLobby><PaperReview t={t}/></BankLobby></svg>;
};
