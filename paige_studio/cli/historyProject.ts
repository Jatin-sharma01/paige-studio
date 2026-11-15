// The normal Paige Studio project/scene interface, backed by a history beat sheet.
import {existsSync, readFileSync, statSync} from 'node:fs';
import {join, resolve, sep} from 'node:path';
import type {EpisodeProps, Scene} from '../engine/src/schema';
import {compileBeats, visemes, type BeatSheet, type Word} from '../engine/src/history/beats';

const cache = new Map<string, {key: string; props: EpisodeProps}>();
const json = <T>(file: string): T => JSON.parse(readFileSync(file, 'utf8'));
export const historyProject = (dir: string, manifest: EpisodeProps): EpisodeProps => {
  const source = manifest.beatSheet ?? 'beats.json';
  const file = resolve(dir, source);
  if (!file.startsWith(resolve(dir) + sep)) throw new Error('The beat sheet must be inside the project.');
  const sheet = json<BeatSheet>(file);
  const paths = [file, ...[sheet.words, sheet.levels, sheet.audio, 'audio/history_mix.wav'].filter((p): p is string => !!p).map(p => join(dir, p))];
  const key = JSON.stringify([manifest.title, manifest.channel, ...paths.map(p => existsSync(p) ? [p, statSync(p).mtimeMs, statSync(p).size] : [p, null])]);
  const saved = cache.get(file);
  if (saved?.key === key) return saved.props;
  const words = json<Word[]>(join(dir, sheet.words));
  const built = compileBeats(sheet, words);
  if (built.errors.length) throw new Error(built.errors.join('\n'));
  const missing: string[] = [];
  const files = (value: unknown) => {
    if (Array.isArray(value)) return value.forEach(files);
    if (!value || typeof value !== 'object') return;
    for (const [key, v] of Object.entries(value)) {
      if (key === 'file' && typeof v === 'string' && !existsSync(join(dir, v))) missing.push(v);
      else files(v);
    }
  };
  files(built.shots);
  for (const audio of [sheet.audio, sheet.levels]) if (audio && !existsSync(join(dir, audio))) missing.push(audio);
  if (missing.length) throw new Error('Missing history files: ' + [...new Set(missing)].join(', '));
  const mix = join(dir, 'audio/history_mix.wav');
  // Never play the previous edit's buffered effects while a new mix is being rebuilt.
  const mixed = existsSync(mix) && statSync(mix).mtimeMs >= statSync(file).mtimeMs;
  const audio = mixed ? 'audio/history_mix.wav' : sheet.audio;
  const scenes: Scene[] = built.shots.map((shot, i) => ({
    id: `h${String(i + 1).padStart(3, '0')}`, start: built.starts[i], end: built.starts[i] + shot.dur,
    layout: 'full', layers: [], transition: 'cut', template: `history-${shot.template}`,
    note: `Shot ${i + 1} · ${sheet.shots[i].from}${sheet.shots[i].note ? ' — ' + sheet.shots[i].note : ''}`,
    ...(shot.template === 'chapter' ? {chapterTitle: `Chapter ${shot.index + 1}: ${shot.title}`} : {}),
  }));
  const props: EpisodeProps = {...manifest, fps: 30, scenes, audio, words, music: undefined, chapterTag: false,
    historyWarnings: [...built.warnings, ...(!mixed ? ['The history sound mix needs rebuilding; preview is using narration without stale effects.'] : [])],
    history: {shots: built.shots, visualRevision: key, audio, audioRevision: mixed ? String(statSync(mix).mtimeMs) : String(statSync(sheet.audio ? join(dir, sheet.audio) : file).mtimeMs), // the voice file, not the sheet: a sheet edit must not restart the sound
      levels: sheet.levels ? json(join(dir, sheet.levels)) : undefined, visemes: visemes(words)},
  };
  cache.set(file, {key, props});
  return props;
};
