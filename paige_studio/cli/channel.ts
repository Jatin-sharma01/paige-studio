// Channel profiles: the defaults one YouTube channel shares across all its
// videos (host, theme, fps, how pictures and backgrounds are shown), kept in
// library/channels/<name>.json. A project opts in with "channel": "<name>" in
// its scenes.json; the profile then fills in whatever the scenes leave out.
// Projects without a channel get Paige and the theme and fps in their own scenes.json.
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {basename, dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import type {Background, CharacterInScene, EpisodeProps, Scene, ThemeOverride} from '../engine/src/schema';

const CHANNELS = join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'library', 'channels');

// The host when no channel says otherwise.
export const DEFAULT_HOST = 'paige';
// Write "look": "host" anywhere a character appears, and it becomes the channel's host.
export const HOST_ALIAS = 'host';

export type Channel = {
  name: string;
  description?: string;
  default?: boolean; // new videos join this channel when none is named
  host: Partial<CharacterInScene> & {look: string}; // defaults for the host in host scenes and full-scene corners
  theme?: string | ThemeOverride;
  fps?: number;
  px?: number;
  transition?: Scene['transition']; // how scenes meet when a scene doesn't say
  background?: Pick<Background, 'blur' | 'dim' | 'paper' | 'paperOpacity'>; // defaults for real-picture backgrounds
  kit?: string; // folder under library/channels/ copied into every new project (paper texture, logo...)
  locked?: Record<string, string>; // look decisions, in words, for agents and the planner
};

export const channelNames = (): string[] =>
  existsSync(CHANNELS) ? readdirSync(CHANNELS).filter((f) => f.endsWith('.json')).map((f) => basename(f, '.json')) : [];

export const channelOf = (name: string): Channel => {
  const p = join(CHANNELS, `${name}.json`);
  if (!existsSync(p)) throw new Error(`Unknown channel "${name}". Known: ${channelNames().join(', ') || 'none'} (library/channels/).`);
  return {name, ...JSON.parse(readFileSync(p, 'utf8'))} as Channel;
};

export const kitDir = (ch: Channel) => (ch.kit ? join(CHANNELS, ch.kit) : null);

// Fills in the channel's defaults. Values the project sets always win.
export const applyChannel = <T extends Partial<EpisodeProps>>(props: T): T => {
  const ch = props.channel ? channelOf(props.channel) : null;
  const hostLook = ch?.host.look ?? DEFAULT_HOST;
  const look = (c: {look?: string}) => (c.look === HOST_ALIAS ? {...c, look: hostLook} : c);
  const host = <H extends Partial<CharacterInScene>>(h: H): H => look(ch ? {...ch.host, ...h} : h) as H;
  const bg = (b?: Background) => (b?.image && ch?.background ? {...ch.background, ...b} : b);
  if (!Array.isArray(props.scenes)) return props;
  const scenes = props.scenes.map((s): Scene => {
    const base = ch?.transition && !s.transition ? {...s, transition: ch.transition} : s;
    switch (base.layout) {
      case 'host':
        return {...base, host: host(base.host ?? {}), background: bg(base.background)};
      case 'full':
        return {...base, ...(base.host ? {host: host(base.host)} : {}), background: bg(base.background)};
      case 'stage':
        return {...base, characters: (base.characters ?? []).map((c) => look(c) as CharacterInScene), background: bg(base.background)};
      default:
        return base;
    }
  });
  return {
    ...props,
    fps: props.fps ?? ch?.fps,
    px: props.px ?? ch?.px,
    theme: props.theme ?? ch?.theme,
    scenes,
  };
};

// The look the host has in this project, for the checker's host rules.
export const hostLookOf = (props: Partial<EpisodeProps>) => (props.channel ? channelOf(props.channel).host.look : DEFAULT_HOST);
