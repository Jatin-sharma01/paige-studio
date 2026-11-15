This is the literal prompt text to paste into Codex (or any other coding assistant) to start this work. Everything it refers to is in this folder and in the sibling `noesis_analysis/` folder at the repo root.

---

You're working in `paige_studio/`, inside the repo at `C:\Users\user\Documents\GitHub\MS-paint-Video-Workflow` (git branch `paige` — never push or commit to `main`). This is a Remotion-based pipeline that produces faceless, long-form documentary videos narrated by a drawn host character over real public-domain pictures, maps and clips.

Before doing anything else, **read every file in `paige_studio_codex_brief/` in the order listed in its `00_START_HERE.md`.** That folder is a complete, self-contained brief written specifically for you — it covers the repo layout, the full build pipeline and CLI commands, the engine/animation architecture, the content/writing rules, a measured baseline of how much of a current video is static B-roll vs. real animation, decisions the owner has already made (don't re-ask about these), and an explicit list of what's off-limits.

Your overall goal this round: **reduce reliance on plain B-roll photos and repetitive templates, and build out more real animation** (2D by default; 3D only where it's genuinely easy and high-quality, as judged against what's already in this repo) on top of the existing drawn-character system — our own style, not a copy of anyone else's. Alongside that: add a working music feature, port a satellite-tile-based map improvement, and whatever review-app UI improvements (timeline, chapter navigation) genuinely help, per the specifics in `paige_studio_codex_brief/07_decisions_already_made.md`.

Work against `paige_studio/projects/obama_bailout/` (Episode 13, "The Bailout") first, as the concrete test case — see `paige_studio_codex_brief/09_video13_case_study.md`. Verify every change with the project's standard workflow (`npm run check`, `npm run syncaudit`, a `npm run clip` preview — **never a full render** unless explicitly told). Once a change genuinely improves that episode, carry it forward into `obama_firestorm` (Episode 14) and future videos.

Read `paige_studio_codex_brief/08_do_not_touch.md` before touching anything you're unsure about — several whole areas of this repo (other projects that were deleted on purpose, already-delivered/frozen videos, the `noesis_studio` sibling codebase on a different git branch, the owner's local `tools/` folder) are explicitly off-limits.

If you hit a decision that's expensive, irreversible, or changes the data schema (a breaking `scenes.json` migration, a large one-time asset/tile download, inventing a brand-new scene type) — stop and ask rather than guessing. Otherwise, work incrementally, verify each step with the checker/syncaudit/clip workflow, and don't render or push anything without being told to.
