import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Player, type PlayerRef} from '@remotion/player';
import {HistoryPlayer, totalSeconds, type HistoryProps} from '../../../../engine/src/history/Player';
import data from '../../../../out/obama_bailout/history_props.json';
import beats from '../../beats.json';
import './style.css';

const props = data as unknown as HistoryProps;
let elapsed = 0;
const rows = props.shots.map((shot, index) => {
  const start = elapsed; elapsed += shot.dur;
  return {index, start, shot, words: beats.shots[index]?.from ?? ''};
});
const format = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function App() {
  const player = useRef<PlayerRef>(null);
  const [chapter, setChapter] = useState(new URLSearchParams(location.search).get('chapter') ?? '2');
  const chapterStarts = rows.filter((row) => row.shot.template === 'chapter');
  const start = chapter === 'all' ? 0 : chapterStarts.find((row) => row.shot.template === 'chapter' && String(row.shot.index + 1) === chapter)?.start ?? 0;
  const next = chapterStarts.find((row) => row.start > start)?.start ?? elapsed;
  const visible = chapter === 'all' ? rows : rows.filter((row) => row.start >= start && row.start < next);
  useEffect(() => {player.current?.seekTo(Math.round(start * 30));}, [start]);
  return <main>
    <header><div><p className="eyebrow">PAIGE STUDIO · VIDEO 13</p><h1>The Bailout &amp; The Secret Pact</h1><p className="summary">History edit · Chapters 1–2 · {rows.length} shots · {format(elapsed)}</p></div><span className="badge">Live preview</span></header>
    <nav aria-label="Chapter selection"><button aria-pressed={chapter === 'all'} onClick={() => setChapter('all')}>Full edit</button>{chapterStarts.map((row) => row.shot.template === 'chapter' && <button key={row.shot.index} aria-pressed={chapter === String(row.shot.index + 1)} onClick={() => setChapter(String(row.shot.template === 'chapter' ? row.shot.index + 1 : 1))}>Chapter {row.shot.index + 1} <small>{format(row.start)}</small></button>)}</nav>
    <div className="workspace"><section className="screen" aria-label="History video preview"><Player ref={player} component={HistoryPlayer} inputProps={props} compositionWidth={1920} compositionHeight={1080} durationInFrames={Math.round(totalSeconds(props.shots) * 30)} fps={30} controls acknowledgeRemotionLicense style={{width:'100%',aspectRatio:'16 / 9'}}/><p>Press play, drag the playback bar, or select a shot to jump to it. The preview uses the rebuilt narration and effects mix.</p></section>
    <aside><h2>{chapter === 'all' ? 'All shots' : `Chapter ${chapter} shots`} <span>{visible.length}</span></h2><div className="shots">{visible.map((row) => <button key={row.index} className="shot" onClick={() => {player.current?.pause(); player.current?.seekTo(Math.round((row.start + Math.min(.5, row.shot.dur / 2)) * 30));}}><span className="shot-number">{String(row.index + 1).padStart(3,'0')}</span><span className="shot-words">{row.words}<small>{row.shot.template} · {row.shot.dur.toFixed(2)}s</small></span><time>{format(row.start)}</time></button>)}</div></aside></div>
    <footer>This preview shows the current history beat sheet. The older Scenes page is a separate edit.</footer>
  </main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
