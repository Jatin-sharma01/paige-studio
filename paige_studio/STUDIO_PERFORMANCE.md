# Deferred studio workspaces and measured bundle proof

Preview, scene strip, thumbnails, animation, planning, templates, metadata, music,
storage and Shorts now load through React.lazy when their view is requested.
Selection toolbar icons moved to PreviewDecorations.tsx, so the chat/toolbar no
longer eagerly imports the whole Episode renderer just for a small icon. Shared
Remotion/engine modules remain shared across the deferred video views. A loading
fallback and per-project/view error boundary leave navigation available after a
workspace load/render failure; reload is explicit and may lose unsaved form edits.

Run npm run studiobundle for a timestamped production-build report under
out/studio_bundle. No actual server deployment or media assets are changed.
Same code/dependencies, before and after this change:

| Measure | Before | After |
|---|---:|---:|
| Entry JS bytes |2629333|200729|
| Entry gzip bytes |854250|65353|

Reports:2026-11-10T22-03-32-280Z and2026-11-10T22-05-19-728Z.
Entry payload fell about92.4% compressed. Deferred engine code still contains a
large1.95MB chunk; total code was not eliminated. The live review server uses
Vite middleware rather than these static build outputs, so this demonstrates
module separation/build health, not a measured live load-time or playback gain.
Vite's large chunk warning remains visible. Actual browser performance/QA is
unavailable under current Work settings, and must still be measured later.
Typecheck and both production builds passed. Existing renderer proofs cover the
engine; no claim that a headless renderer tested lazy browser navigation.
