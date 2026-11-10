// The page's line to the review server: one websocket for live state and the
// chat stream, plain fetch for actions.
import {useCallback, useEffect, useRef, useState} from 'react';
import type {ChatTool, ClientEvent, ProjectInfo, ReviewState, ServerEvent} from '../shared/types';

export type Live = {
  text: string; // the reply being written right now
  tools: ChatTool[];
  busy: boolean;
  phase?: string;
};

export type Toast = {id: number; text: string; level: 'info' | 'error'};
export type Home = {projects: ProjectInfo[]; open: string | null; folder: string};

export const useReview = () => {
  const [state, setState] = useState<ReviewState | null>(null);
  const [home, setHome] = useState<Home | null>(null);
  const [connected, setConnected] = useState(false);
  const [live, setLive] = useState<Live>({text: '', tools: [], busy: false});
  const [toasts, setToasts] = useState<Toast[]>([]);
  const ws = useRef<WebSocket | null>(null);

  const toast = useCallback((text: string, level: Toast['level'] = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, {id, text, level}]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), level === 'error' ? 9000 : 4000);
  }, []);

  useEffect(() => {
    let stopped = false;
    let retry: ReturnType<typeof setTimeout>;
    const open = () => {
      const s = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
      ws.current = s;
      s.onopen = () => setConnected(true);
      s.onclose = () => {
        setConnected(false);
        if (!stopped) retry = setTimeout(open, 1500); // the server restarted: come back by ourselves
      };
      s.onmessage = (m) => {
        const e = JSON.parse(m.data) as ServerEvent;
        if (e.type === 'home') setHome({projects: e.projects, open: e.open, folder: e.folder});
        // a different project was opened (here or in another tab): start fresh on it
        if (e.type === 'opened') location.reload();
        if (e.type === 'state') {
          setState(e.state);
          setLive((l) => ({...l, busy: e.state.claude.busy}));
        }
        if (e.type === 'chat-delta') setLive((l) => ({...l, text: l.text + e.text}));
        if (e.type === 'chat-tool') setLive((l) => ({...l, tools: [...l.tools, e.tool]}));
        if (e.type === 'chat-busy') setLive((l) => (e.busy ? {...l, busy: true, phase: e.phase} : {text: '', tools: [], busy: false}));
        if (e.type === 'chat-entry') {
          setState((st) => (st ? {...st, chat: [...st.chat, e.entry]} : st));
          if (e.entry.role !== 'owner') setLive((l) => ({...l, text: '', tools: []}));
        }
        if (e.type === 'limits') setState((st) => (st ? {...st, claude: {...st.claude, limits: e.limits}} : st));
        if (e.type === 'render') setState((st) => (st ? {...st, render: e.job} : st));
        if (e.type === 'shorts-jobs') setState((st) => (st ? {...st, shorts: {...st.shorts, jobs: e.jobs}} : st));
        if (e.type === 'toast') toast(e.text, e.level);
      };
    };
    open();
    return () => {
      stopped = true;
      clearTimeout(retry);
      ws.current?.close();
    };
  }, [toast]);

  const send = useCallback((e: ClientEvent) => ws.current?.send(JSON.stringify(e)), []);
  // the projects list again (after a change made outside the page)
  const refreshHome = useCallback(() => call<Home>('GET', '/api/projects').then(setHome), []);
  return {state, home, refreshHome, connected, live, toasts, toast, send};
};

export const call = async <T = unknown>(method: string, path: string, data?: unknown): Promise<T> => {
  const r = await fetch(path, {
    method,
    headers: data instanceof Blob ? {} : {'content-type': 'application/json'},
    body: data === undefined ? undefined : data instanceof Blob ? data : JSON.stringify(data),
  });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(out.error ?? `${method} ${path} failed (${r.status})`);
  return out as T;
};

export const upload = (file: File, opts: {request?: string; cutout?: boolean; source?: string} = {}) => {
  const q = new URLSearchParams({name: file.name});
  if (opts.request) q.set('request', opts.request);
  if (opts.cutout) q.set('cutout', '1');
  if (opts.source) q.set('source', opts.source);
  return call<{note: string}>('POST', `/api/upload?${q}`, file);
};

// A portrait for the library: the server takes the background off and draws the thumbnails that need it.
export const uploadPortrait = (file: File, person: string, name: string, facing: string) => {
  const q = new URLSearchParams({file: file.name, person, name, facing});
  return call<{ok: boolean}>('POST', `/api/thumbs/portrait?${q}`, file);
};

export const uploadMapPicture = (file: File, id: string, country: string) => {
  const q = new URLSearchParams({file: file.name, id, country});
  return call<{ok: boolean}>('POST', `/api/thumbs/mappicture?${q}`, file);
};

export const uploadSwap = (file: File, id: string, slot: number, name: string) => {
  const q = new URLSearchParams({file: file.name, id, slot: String(slot), name});
  return call<{ok: boolean}>('POST', `/api/thumbs/swap?${q}`, file);
};

export const uploadScene = (file: File, id: string) => {
  const q = new URLSearchParams({file: file.name, id});
  return call<{ok: boolean}>('POST', `/api/thumbs/scene?${q}`, file);
};

export const fmt = (t: number) => {
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return `${m}:${s.toFixed(1).padStart(4, '0')}`;
};

// A setting the page remembers in this browser (which view, what is hidden). Never needed: it falls back.
export const usePref = <T,>(key: string, start: T) => {
  const [v, setV] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(`paige.${key}`);
      return raw === null ? start : (JSON.parse(raw) as T);
    } catch {
      return start;
    }
  });
  const set = useCallback(
    (next: T | ((now: T) => T)) =>
      setV((now) => {
        const n = typeof next === 'function' ? (next as (now: T) => T)(now) : next;
        try {
          localStorage.setItem(`paige.${key}`, JSON.stringify(n));
        } catch {
          // private window: just not remembered
        }
        return n;
      }),
    [key],
  );
  return [v, set] as const;
};
