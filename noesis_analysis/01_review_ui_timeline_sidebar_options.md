# Noesis review app: App.tsx, SceneStrip, Projects, and the right-side panels

Source files (all under the extracted copy's `review/app/`): `App.tsx`, `SceneStrip.tsx`, `Projects.tsx`,
`panels/Assets.tsx`, `panels/Checks.tsx`, `panels/SignOff.tsx`, plus `Preview.tsx`/`Chat.tsx` referenced but not
deep-dived (Chat.tsx is explicitly out of scope — cloud/collab).

## 1. App.tsx — overall layout and routing

It is a **three-column single page**, no router: `<Chat/>` (left) — `<main>` (center: header, selection toolbar,
video preview, scene strip) — `<aside className="side">` (right: tabbed panels). There is no "page" concept beyond
one boolean flip to a full-screen `<Projects/>` view:

```tsx
const [showProjects, setShowProjects] = useState(false);
...
if (home && (showProjects || (!state && home.open === null))) {
  return (<><Projects .../>{toastList}</>);
}
if (!state) return <div className="loading">...</div>;
return (
  <div className="app">
    <Chat .../>
    <main>
      <header className="top">...</header>
      {waiting.length ? <div className="banner" onClick={() => setTab('signoff')}>...</div> : null}
      <div className="select-bar">...</div>           {/* pen/rect/ellipse selection tools over the video */}
      <Preview ref={preview} props={props} .../>
      <div className="toolbar">...</div>              {/* time readout + "Comment here (C)" */}
      {pending ? <div className="composer">...</div> : null}
      <SceneStrip props={props} active={scene?.id} counts={counts} onPick={pick} />
    </main>
    <aside className="side">
      <nav className="tabs">{/* comments / assets / checks / signoff buttons */}</nav>
      {tab === 'comments' ? <Comments .../> : null}
      {tab === 'assets' ? <Assets .../> : null}
      {tab === 'checks' ? <Checks .../> : null}
      {tab === 'signoff' ? <SignOff .../> : null}
    </aside>
  </div>
);
```

**State shape worth copying as-is:**
- `pending: {frame: number; mark?: Mark} | null` — an in-progress comment draft (where on the video, what shape was
  drawn).
- `attached: {mark?: Mark; markFrame?: number; comments: string[]}` — what rides along with the next chat message
  (out of scope to port, but shows the pattern: a video-frame selection becomes a typed payload attached to a text
  action).
- `counts: Record<sceneId, {errors, warns, comments}>` computed once with `useMemo`, by walking `state.issues` and
  `state.comments` and bucketing by `i.scene`. This is exactly the shape you'd want to badge scene cards or a
  timeline with problem markers.
- Live status pills in the header: `(['plan','preview','final'] as const).map(s => <button className={pill ${state.status[s]?.state ?? 'none'}}>{s}</button>)` — three sign-off stage buttons double as both status display and a shortcut to the Sign-off tab. Clicking any of them calls `setTab('signoff')`.
- A `<div className="banner">` appears whenever any stage is `state.status[s]?.state === 'waiting'`, i.e. an agent
  is explicitly asking the owner to look. This is a good "needs your attention" affordance paige's App.tsx may or
  may not already surface as prominently.

Keyboard shortcuts are wired globally (`P`/`S`/`B`/`O` for tool pick, `C` for comment-here, `Esc` to cancel), guarded
so they don't fire while a `<textarea>`/`<input>` has focus or a modifier key is held.

## 2. SceneStrip.tsx — is this "the timeline"? Yes, in a specific, cheap form

It is **not** a scrubbable waveform/zoomable timeline. It's a horizontal strip of **scene cards**, one per scene in
`props.scenes`, each showing a lazily-rendered thumbnail, its id, start–end time range, layout+template, note, and
badge counts for errors/warnings/open comments. Clicking a card seeks the video to that scene's start.

```tsx
type Props = {
  props: EpisodeProps;
  active?: string;                                   // the currently-playing scene's id, to highlight its card
  counts: Record<string, {errors: number; warns: number; comments: number}>;
  onPick: (s: Scene) => void;
};

export const SceneStrip: React.FC<Props> = ({props, active, counts, onPick}) => {
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // keep the playing scene's card in view as the video plays
    strip.current?.querySelector('.card.active')?.scrollIntoView({block: 'nearest', inline: 'nearest', behavior: 'smooth'});
  }, [active]);
  return (
    <div className="strip" ref={strip}>
      {props.scenes.map((s) => <Card key={s.id} scene={s} props={props} active={s.id === active} count={counts[s.id]} onPick={onPick} />)}
    </div>
  );
};
```

The thumbnail trick is the most reusable piece: each card lazily renders a **real Remotion `<Thumbnail>`** of the
scene (not a pre-baked image), cropped to just that one scene, paused at 60% of its duration, only once it has
scrolled near the viewport:

```tsx
const Thumb: React.FC<{scene: Scene; props: EpisodeProps}> = ({scene, props}) => {
  const box = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), {rootMargin: '200px'});
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, []);
  const dur = scene.end - scene.start;
  const one = useMemo<EpisodeProps>(
    () => ({...props, audio: undefined, words: undefined, review: undefined, scenes: [{...scene, start: 0, end: dur, sfx: []} as Scene]}),
    [JSON.stringify([scene, look(props)])], // look(props) = [theme, px, places, assets] — only re-render the thumb if these actually changed
  );
  return (
    <div className="thumb" ref={box}>
      {seen ? (
        <Thumbnail component={Episode} inputProps={one} compositionWidth={W} compositionHeight={H}
          durationInFrames={Math.max(1, Math.ceil(dur * fps))} fps={fps}
          frameToDisplay={Math.min(Math.ceil(dur * fps) - 1, Math.round(dur * 0.6 * fps))}
          style={{width: '100%', aspectRatio: '16 / 9'}} />
      ) : null}
    </div>
  );
};
```

This is how a 150-scene, 40-60-minute video stays fast: only cards actually scrolled into view (plus a 200px
margin) ever mount a `<Thumbnail>`; everything else is an empty placeholder div. Memoization on the `Card` itself
compares `active`, `count`, and a cheap JSON fingerprint of `[scene, look(props)]` so unrelated state changes
(comments elsewhere, chat messages) don't force a re-render of every card.

**Verdict for the "timeline feature" the owner wants**: noesis's version is a cheap, lazy, badge-annotated **scene
card strip**, not a scrubbing waveform timeline with zoom. If the owner specifically wants a frame-accurate
scrubber/waveform, that is not here — SceneStrip only supports click-to-jump-to-scene-start. Worth checking what
`Preview.tsx` does for scrubbing before assuming this is "the timeline" in the sense the owner meant.

## 3. Projects.tsx — is this "the sidebar with chapters"? No — it's the top-level video list, not a chapter sidebar

`Projects.tsx` is **not embedded as a sidebar inside the review page**; it's a full-page view you land on when no
project is open, or after clicking "← Projects" in the header. It lists every folder in `projects/` as a card grid
(`videos` vs `demos`, split by a `p.demo` flag), each card showing scene count, duration, theme, whether audio is in
yet, pills for plan/preview/final sign-off state, and an "Open" button. It also has the "new video" form (title +
auto-slugged folder name + Create-and-open button).

```tsx
type Props = {
  projects: ProjectInfo[];
  open: string | null;
  where: string;            // the projects/ folder path on disk, shown for clarity ("your videos in <code>")
  onBack?: () => void;
  refresh: () => void;
  toast: (text: string, level?: 'info' | 'error') => void;
};
```

Card facts line: `${p.scenes} scenes · ${fmt(p.duration)}${theme}${audio-in/no-voice-yet}`; stage pills reuse the
same `plan/preview/final` vocabulary as the main app header. Nothing here groups scenes by *chapter* — "chapters" in
noesis only exist as a **scene-level concept inside one video's `scenes.json`** (the `full-chapter-card` template,
and `script.md`'s own chapter headings), never as a navigational UI tree. There is no component anywhere in noesis
that lists "Chapter 1 / Chapter 2 / ..." as clickable sidebar entries jumping within one video.

**Implication**: if the owner wants "a sidebar with chapters" (i.e. click Chapter 3 to jump straight to it inside
one long video, the way YouTube's own chapter list works), **noesis does not have this built** — it would need to
be invented fresh (grouping `SceneStrip`'s cards by detecting `full-chapter-card`/`ChapterLayer` scenes and
inserting chapter dividers/anchors). That's a real, specific, buildable feature — just not one to copy from noesis
line-for-line. See `06_feature_candidates_for_fable.md`.

## 4. panels/SignOff.tsx — the three-stage approval flow

Three `<section>`s, one per stage, each rendering a `<Verdict>` sub-component:

```tsx
const Verdict: React.FC<{stage: Stage; st?: StageState; stale?: boolean; toast; approve?: string}> = ({stage, st, stale, toast, approve = 'Approve'}) => {
  const [note, setNote] = useState('');
  const set = (state: StageState['state']) =>
    call('POST', '/api/status', {stage, state, note: note || undefined}).then(() => setNote('')).catch(e => toast(e.message, 'error'));
  return (
    <div className="verdict">
      <div className="row"><span className={`state ${st?.state ?? 'none'}`}>{st ? Label[st.state] : 'not reviewed yet'}</span>...</div>
      {stale ? <div className="warn">scenes.json changed after this approval. Look again and re-approve.</div> : null}
      <textarea placeholder="Note for the agent..." value={note} onChange={...} />
      <div className="row">
        <button onClick={() => set('approved')}>{approve}</button>
        <button className="ghost" onClick={() => set('changes')} disabled={!note}>Ask for changes</button>
      </div>
    </div>
  );
};
```

Stage 1 ("Scene plan") shows `plan.md` collapsed in a `<details>` once approved, plus a plain `<table>` of every
scene (id / start / layout+template / note). Stage 2 ("Live preview") just shows outstanding-comment count and the
Verdict. Stage 3 ("Final MP4") gates the Export button on `previewOk` (preview approved **and** its recorded
`scenesHash` still matches the current `scenes.json` — i.e. a hash-based staleness check that forces re-approval
after any edit), shows a progress bar driven by `render.progress`, and only shows the final Verdict once
`render.state === 'done'`.

**Pattern worth copying**: the `scenesHash` staleness check — an approval remembers the hash of `scenes.json` at
the moment it was given, and the UI flags "this changed since you approved it" rather than silently treating a
stale approval as still valid. If paige's Sign-off tab doesn't already do this, it's a small, high-value add.

## 5. panels/Assets.tsx — asset requests + upload, not "options"

Two independent lists: **Needed** (`AssetRequest[]` with status `open`, each showing what's needed, why, Google
search terms to copy, candidate source links, a "remove background" checkbox for cutouts, and a file-drop/upload
control that posts to `/api/requests/<id>` or a generic upload endpoint) and **Files** (every file in
`assets/index.json`, flagged if not logged or missing a licence, with an inline credit-line editor for
owner-provided files). A page-wide drag-and-drop zone also exists. This maps closely to paige_studio's own
`panels/Assets.tsx` and `research_requests.md`/asset-request workflow — not a new concept to import, more a UI
polish reference (inline "copy this search term" chips, drag-and-drop anywhere in the panel).

## 6. panels/Checks.tsx — the checker results list, not "options" either

Groups `Issue[]` by scene id (or "whole video" for scene-less issues), sorted by scene order then severity
(error > warn > note), with a `{n('error')} errors (block the export) · {n('warn')} warnings · {n('note')} notes`
summary line and a click-to-jump per scene heading. Straightforward; nothing paige doesn't already have in spirit.

## 7. So what *is* "a better options feature"?

Noesis has **no component anywhere named Options, and no settings/options panel of any kind** in the review app.
There is no per-project or per-scene "options" UI distinct from the three panels above. Paige_studio, by contrast,
already has its own `review/app/panels/Options.tsx` — a shot-alternatives picker ("three other pictures for the
shot under the playhead," pick one, Rebuild with your picks) that has no noesis equivalent at all. If the owner's
mental model of "noesis's options feature" is based on something else (a different build of noesis, a verbal
description from the collaborator, or a misremembering), that should be clarified before any work starts — see the
clarifying questions in the final report. Nothing in the extracted `noesis_studio` tree supports "noesis has a
better options panel."
