import {useCurrentFrame,useVideoConfig} from 'remotion';
import {DocumentExchange} from './DocumentExchange';
import {type DocumentKind} from '../../props/documents/DocumentProp';

export const ExchangeProof=({kind='folder'}:{kind?:DocumentKind})=>{
  const t=useCurrentFrame()/useVideoConfig().fps;
  return <svg viewBox="0 0 1280 900" width="100%" height="100%" style={{background:'#e6dfd3'}}>
    <text x={45} y={55} fontFamily="Georgia" fontSize={29} fill="#302b31">Original interaction · offer, take, release</text>
    <path d="M0 840H1280V900H0Z" fill="#b8b0a3"/>
    <DocumentExchange t={t} kind={kind}/>
  </svg>;
};
