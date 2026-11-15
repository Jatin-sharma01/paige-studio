# Explicitly out of scope for this round

## Projects that no longer exist in this repo (deleted by the owner, on purpose)

The owner had this repo's `paige_studio/projects/` and `paige_studio/out/` folders cleaned out of everything not needed for the current work, to keep this brief (and Codex) focused. These are **gone from disk, permanently, on purpose** — do not try to recreate them, reference their assets, or treat their absence as a bug:

**Deleted long-form video projects (numbers 2-12 of the main explainer series):**
`napoleon_life`, `east_india_company`, `midterms_2026_at_stake`, `boomer_houses_housing`, `china_ai_bubble`, `us_ai_bubble`, `dollar_deal`, `golden_fetters`, `trump_power`, `trump_family_business`, `midterm_results`

**Deleted standalone animated-Shorts projects (numbers 1-14 of that series):**
`awake_eleven_days`, `eiffel_tower`, `emu_war`, `molasses_flood`, `moon_vanished`, `poyais`, `rat_tail_bounty`, `real_fake_money`, `salad_oil_tanks`, `tuvalu_dot_tv`, `vulovic_fall`, `koepcke_jungle`, `yamaguchi_both`, `petrov_alarm`

All of these had already shipped (uploaded to YouTube); their published output still exists under `01_ACTIVE_PRODUCTION/` if you ever need to see what was actually delivered, but their working project folders (scripts, plans, scene data, local assets) are gone.

**What's left in `paige_studio/projects/`, and why each one matters:**
- `obama_bailout` (#13, "The Bailout") — **the current main focus, work here first**
- `obama_firestorm` (#14, "The Firestorm") — next in the Obama-to-Trump series, carry proven improvements here after `obama_bailout`
- `why_us_rich_latin_america_poor` (#1) — a separate, still-active video outside the Obama-to-Trump series; legitimately in scope, not old/stale despite the low number
- `mincemeat_corpse` (animated-Shorts #15) — the current/next item in the standalone Shorts series
- `motion_lab` — not a video, the owner-approved reference project for the current "motion lab" editing style; treat as a style reference, don't ship it
- `paige_sample_reel` — a demo/showcase project, not a real video
- `_template` — the blank template every new project is copied from

## `01_ACTIVE_PRODUCTION/`

This holds the actual published MP4s, thumbnails, and YouTube upload metadata for every video that's shipped. **Never delete or rewrite anything here.** Per `CLAUDE.md`/`release.json`, any project whose `delivery.state` is `"delivered"` is frozen — don't rebuild, re-render, or edit it without the owner reopening it first.

## `04_ARCHIVE/`

Old legacy MS-Paint workflow and old uploaded episodes before Paige Studio existed. Historical reference only. Don't touch.

## `tools/`

The owner's own local helper scripts, not tracked in git. Never create, move, or edit anything here.

## `noesis_studio/`

A collaborator's own separate codebase (lives on git branch `main`, not checked out on `paige`, not part of this working tree). It's reference material we analyzed and selectively borrowed ideas from — see `07_decisions_already_made.md` and the `noesis_analysis/` folder. **Never edit it, never try to merge it wholesale into paige_studio.** Specifically never port its comments/chat/multi-user-collaboration code (`Chat.tsx`, `panels/Comments.tsx`, `review/server/session.ts`, `door.ts`, `reviewers.ts`, `Share.tsx`) — the owner explicitly doesn't want that class of feature at all, regardless of how it's implemented.

## General rules that act as guardrails (see `03_pipeline_and_commands.md` for detail)

- **Never render** (`npm run render`, or any full preview render) without the owner explicitly asking. Quick clips (`npm run clip`) for verification are fine and expected.
- **Never push to `main`** — this repo's working branch is `paige`.
- Don't touch a project whose `release.json` says `"delivery": {"state": "delivered"}` without the owner reopening it.
- Don't invent historical facts, quotes, or statistics anywhere in script/plan content — see `05_writing_and_editing_rules.md`.
