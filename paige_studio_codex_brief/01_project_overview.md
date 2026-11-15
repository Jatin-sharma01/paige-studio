# What this project is

This is **Paige's channel**: faceless, long-form (40-60 minute) history and money explainer videos on YouTube, hosted by "Paige," an MS-Paint-style drawn character narrating over real public-domain pictures, maps and clips. One long video goes up at a time; every long video also gets cut into vertical Shorts (10-18 per video) that link back to it. There is also a separate, standalone series of short (40-75s) fully-animated story Shorts (not cut from a long video) — see `02_repo_map.md` for where that lives.

Everything is built with **Paige Studio** (`paige_studio/`), a from-scratch Remotion (React/TypeScript video-rendering framework) pipeline, with Python agents for voice, alignment, asset download, and scene-building, plus a local review web app for sign-off.

## Current production state (read this, it changes — always check `release.json` per project, don't trust this file blindly)

- The channel's first run of long videos (numbered 1-12 in `paige_studio/projects/*/release.json`) covered varied one-off history/finance topics (East India Company, Napoleon, the 2008-era "Golden Fetters," AI bubbles, Dollar Deal, Trump's first term, the 2026 midterms, etc.). Most of these are **delivered and frozen** — already uploaded, do not touch.
- The channel is now mid-way through a **5-part "Obama to Trump" documentary series**, numbered 13-17:
  - 13 — "The Bailout" (project `obama_bailout`) — **active, the current focus**
  - 14 — "The Firestorm" (project `obama_firestorm`) — active
  - 15 — "The Grand Bargain" — not yet started as a project
  - 16 — "The Fever Doesn't Break" — not yet started
  - 17 — "The Insurgency" — not yet started
- Project `why_us_rich_latin_america_poor` (numbered 1, but currently `"active"` not delivered) is a separate, currently-in-progress long video outside the Obama-to-Trump series. It is **in scope**, not an old project to ignore.
- There is a separate standalone animated-Shorts series (own art style, own topics — plane crashes, disasters, odd history) numbered independently from the long videos. The channel is now only working on **short #15 ("mincemeat_corpse") and onward**; shorts 1-14 of that series are done/delivered and their project folders have been removed from this repo (see `08_do_not_touch.md`).
- `motion_lab` is not a video — it's the owner-approved reference/demo project for the "motion lab" editing style (director pass, story panels, kinetic text, transitions) that every video since #06 must follow. Treat it as a style reference, not something to ship.
- `paige_sample_reel` is a demo/showcase project, not a real video.

## The owner's current direction (why this brief exists)

The owner wants to **reduce reliance on plain B-roll photos and repetitive templates, and lean much harder into animation** — custom 2D (or 3D only if it's genuinely easy and high quality) animated content, building on top of the drawn-character "Paige" system that already exists, rather than copying anyone else's art style. Concretely in scope for this round:

1. **More and better animation, less static B-roll/template reliance.** See `06_current_animation_vs_broll.md` for the current baseline and concrete technical options.
2. **A real music feature** (planning, review, mixing) — currently there is almost none; see `04_engine_architecture.md` and the noesis reference material for what a working version looks like elsewhere.
3. **Adopt a satellite-tile-based flat map system**, replacing/extending the current flat `MapLayer`. See `07_decisions_already_made.md` and `noesis_analysis/08_maps_and_globes_deep_dive.md`.
4. **As many other genuine workflow improvements as make sense** — timeline/chapter navigation in the review app, anything else surfaced by comparing against a collaborator's sibling project (`noesis_studio`, analyzed separately — see `10_noesis_reference_summary.md`).
5. **Focus the first round of changes on Episode 13 (`obama_bailout`)** as the test case, verify it actually looks better, then carry the proven changes forward into Episode 14 (`obama_firestorm`), the not-yet-built episodes 15-17, and future videos generally. Don't spread thin across every project at once.

Read `08_do_not_touch.md` before changing anything — several whole areas of this repo are explicitly off-limits for this round of work.
