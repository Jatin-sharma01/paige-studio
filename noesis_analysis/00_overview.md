# Noesis Studio — overview

This folder documents `noesis_studio`, a sibling Remotion-based "faceless documentary video" pipeline that lives
only on the `main` git branch of this repo (not on the `paige` branch we work on day to day). It was extracted
read-only to a temp scratch directory for this analysis; the paths below refer to that extracted copy unless marked
otherwise. It belongs to a friend/collaborator and is built on **the same underlying engine lineage as
`paige_studio`** — they share a surprising amount of code verbatim (see the big finding below). The goal of this
analysis is to find concrete, portable improvements for `paige_studio`, not to copy noesis wholesale.

## What noesis_studio is

A single-host ("the mascot") MS-Paint-style explainer pipeline, branded "Noesis Studio", for history/finance videos
(its demo projects are about the gold standard, debt and company history — compare to Paige's "Movie 101" money and
history angle). One project = one folder in `projects/<name>/`, containing `scenes.json` (the whole video's plan),
`script.md`/`plan.md`, `assets/`, `audio/`, and review-server state (comments, sign-off, chat with Claude). It is
driven by the same three-stage idea Paige Studio uses: **plan → preview → final**, each with an explicit owner
sign-off gate before the next step.

## Folder structure (video-making-relevant parts)

```
noesis_studio/
  engine/src/
    Episode.tsx, Root.tsx, schema.ts, library.ts   — the Remotion composition, prop types, library lookups
    layouts/        FullLayout, HostLayout, KineticLayout, StageLayout, shared.tsx
    layers/         Media.tsx, chart.ts, frame.ts, map.ts, places.ts
    paint/          PaintCanvas.tsx, backdrop, brush, camera, imagery, media, objects, palette, scenery
    rig/            animate.ts, draw.ts, props.ts        — the procedural character rig
  library/          poses.json, looks.json, gestures.json, faces.json, objects.json, props.json,
                    templates/*.json (18), themes/*.json (6), maps/, CATALOG.md (generated)
  cli/              noesis.ts (entry point), project.ts, props.ts, sheet.ts, shots.ts, stills.ts, format.ts
  rules/check/      check.ts, fields.ts, index.ts        — the scenes.json linter/checker
  review/
    app/            App.tsx, SceneStrip.tsx, Projects.tsx, Preview.tsx, Chat.tsx, panels/{Assets,Checks,
                    Comments,SignOff}.tsx, style.css
    server/         (not deep-dived except data-model notes — see 01_review_ui...)
  projects/         per-video folders (ep04_duel, midterms_eli5, midterms_trump, demo*)
```

## At-a-glance comparison with paige_studio

| | noesis_studio | paige_studio |
|---|---|---|
| Rendering engine | Remotion, canvas-drawn MS-Paint look | Same — **and much of `engine/src/rig/` and `engine/src/paint/` is byte-for-byte or near-identical code** (confirmed: `rig/animate.ts` diffs as identical; `rig/draw.ts`, `library/*.json` differ only in content, not mechanism) |
| Character system | Procedural skeleton rig (bones, poses, gestures, lip sync) over `library/looks.json`/`poses.json`/`gestures.json` | **Already has the same rig system** — same files exist (`engine/src/rig/animate.ts`, `draw.ts`, `props.ts`, `library/poses.json`, `looks.json`, `gestures.json`, `faces.json`, `objects.json`, `props.json`) |
| Scene layer vocabulary | ~6 layer kinds (`image`, `document`, `video`, `map`, `chart`, `card`) + 4 layouts | **Paige's schema is far larger**: ~50 layer kinds (quote, stats, list, timeline, versus, headline, receipt, cash, people, paycheck, units, scale, title, road, flow, trend, flap, myth, build, calendar, spread, bubble, ticker, domino, gauge, iceberg, race, stairs, chapter, jenga, nest, donut, funnel, loop, burn, flip, alerts, press, flipmap, seats, called, post, tug, scorecard, endcard, pile, board) plus transitions, stamps, scene marks, motion/camera punches |
| Templates library | 18 JSON scene templates in `library/templates/`, with a generated `CATALOG.md` | Paige has its own larger template set (114 files in `library/templates/`, 48 in `library/thumb_templates/`) |
| Review app tabs | Comments / Assets / Checks / Sign-off (+ Chat to Claude) | Comments / Assets / Checks / Sign-off / **Options** (pick alternate pictures for a shot) / **Shorts** / **Thumbs** — paige's review app already has more tabs than noesis's |
| Checker rules | S (scene/structure), T (timing), A (assets/licensing), L (library-name validation), C (character/camera), F (facts/claims), P (pacing notes), X (text/readability) | **Confirmed**: paige's checker uses the exact same rule-id scheme and is a strict superset of noesis's — every rule id noesis has, paige also has, plus paige-only rules (B01/B02 no-repeat-backgrounds, J01 loud-transition-between-lookalikes, P04-P09, X04/X05). See `05_cli_and_checker.md` |
| Chapters | **Not a UI feature** — `full-chapter-card` is a *scene template* (a title-card scene type), not a sidebar | Paige has `chapterTag` in `EpisodeProps` and a `ChapterLayer` panel; also not a UI sidebar |
| Cloud/collaboration | `review/app/Chat.tsx` (chat with Claude in the review page), `review/app/panels/Comments.tsx`, `review/server/session.ts` | Paige has an equivalent Comments panel + its own session/server code |

## What was deliberately excluded, and why

Per the owner's explicit instruction, this analysis does **not** deep-dive noesis's cloud/collaboration machinery:
`review/app/Chat.tsx` (in-page chat with a Claude agent), `review/app/panels/Comments.tsx` (threaded comments tied to
a video frame/selection), and `review/server/session.ts` (multi-user session state). These exist in noesis, work
roughly the way you'd expect (pick a point on the video → attach a comment or a free-hand mark → send to chat →
agent acts on it), and are out of scope because the owner does not want multi-person/cloud collaboration features
ported into paige_studio.

## The single biggest finding of this whole analysis

**The "animated-character system" is not something paige_studio needs to import — it already has it.**
`paige_studio/engine/src/rig/animate.ts` is byte-identical to noesis's version; `draw.ts` and the `library/*.json`
character-data files exist in both with the same shapes and only differ in their actual content (which poses/looks/
gestures/props are defined). The two projects clearly share a common engine ancestor. This means the real,
actionable gap is **not** "steal noesis's character mechanism" — it's narrower things: specific pose/gesture/prop
entries noesis has that paige doesn't (or vice versa), and UI/workflow patterns in noesis's review app. See
`06_feature_candidates_for_fable.md` for the honest, re-scoped priority list.

Also notable: noesis has **no** dedicated "Options" settings panel — paige_studio's own `panels/Options.tsx` (pick
one of three alternate pictures for a shot, owner request 6 Nov 2026) has no counterpart in noesis at all. If the
owner meant something specific by "a better options feature, ours is weak," it isn't visible in noesis's code as
extracted; see the clarifying questions in the final report.
