# Episode 13, "The Bailout" — the test case

**Project folder:** `paige_studio/projects/obama_bailout/`
**Published-output folder (once delivered):** `01_ACTIVE_PRODUCTION/13 - Obama to Trump Part 1 - The Bailout/`
**Series:** Part 1 of 5 of "Obama to Trump" (13 "The Bailout" → 14 "The Firestorm" → 15 "The Grand Bargain" → 16 "The Fever Doesn't Break" → 17 "The Insurgency")

## Why this is the one to work on first

The owner's instruction: improve Episode 13 first as the concrete test case for every idea in this brief (more animation/less B-roll, music, the new map system, any UI improvements that help review it), confirm the changes actually make the video better, and only then carry the proven changes into Episode 14 (`obama_firestorm`, already in progress) and the not-yet-built Episodes 15-17, and into future videos generally. Don't spread changes thin across every project simultaneously — land them here first.

## What already happened to this project (context, not further work needed)

Before this brief was written, the video's cold open (the first ~4 sentences / first ~54 seconds) was already reworked in response to the owner's feedback about repeated pictures and B-roll-heavy, templated intros:
- Sentence 0 (West Wing colonnade establishing line) and sentence 4 ("a reality TV billionaire... the birther claim") were converted from plain B-roll still (`B` kind) to animated host-close-talk beats (`HC` kind — no photo, uses the drawn character).
- Two B-roll stills were deliberately kept: the Oval Office walk-in (a genuine, important establishing shot) and the Grant Park election-night crowd photo (a deliberate callback used again later in the video).
- This was verified with the project's standard workflow (`npm run check`, `npm run syncaudit`, a `npm run clip` preview) with zero new errors.

This is a small, already-done example of exactly the direction the owner wants more of — read `plan_outline.py`'s `ROWS` block for this project as a real worked example of the row-text format described in `04_engine_architecture.md`.

## What's still open on this project

- The cold-open rework above only touched 2 of the video's many B-roll beats. `06_current_animation_vs_broll.md` has the actual full count of B-roll-vs-animated rows across the whole plan — use that as the baseline to improve from, not just the cold open.
- No story panel (domino/board/ticker-style "chain of cause and effect" or evidence-board scene) has ever been hand-placed in this project, despite the channel-wide rule (from `CLAUDE.md`/`rules/RULES.md`, "Editing style") requiring one every 30-45 seconds since Video 06. This is a real, pre-existing gap — worth fixing here as part of the animation push, but confirm with the owner before inventing a brand-new scene kind; an earlier attempt at a one-off "domino" scene kind hit a pacing-checker error (`P04`, scene ran too long) and was reverted rather than debugged further. If you pick this back up, make sure whatever row-splitting/auto-length logic exists in `plan_outline.py`'s `main()` is taught to handle the new kind, not just the existing `K`/`B`/`H` kinds.
- No music has been planned for this project yet (see `07_decisions_already_made.md`, item 2).
- Its `G` (map/globe) scenes, if any, use whichever map system is current at the time you read this — check whether the satellite-tile map port (item 1) has landed yet before assuming which one.

## How to verify changes here

Standard workflow, already proven in this project:
1. Edit `plan_outline.py` (and/or `plan_scenes.py` / `scenekit.py` if adding a new scene kind).
2. Rebuild: `python -I projects/obama_bailout/plan_scenes.py` (run with `-I` — isolated mode, don't trust the local directory for imports).
3. `npm run check obama_bailout` — must show 0 errors before moving on.
4. `npm run syncaudit obama_bailout` — check for any E1/E2 (content-mismatch) errors; pre-existing E3 (timing-only) warnings are expected and fine, don't try to "fix" those away.
5. `npm run clip obama_bailout <from_sec> <seconds>` — a short preview clip, never a full render, to visually confirm the change.
6. Only render (`npm run render`) if the owner explicitly says so.
