# Start here

This folder is a complete, self-contained brief on the `paige_studio` video-production codebase, written for an AI coding assistant (Codex) that has no other context on this project. Read every file in this folder, in order, before changing anything.

## Reading order

1. `01_project_overview.md` — what the channel/project is, current production state, the owner's goals for this round
2. `02_repo_map.md` — where everything lives in the repo, what's in scope vs. not
3. `03_pipeline_and_commands.md` — the exact command order and CLI/scripts for making a video
4. `04_engine_architecture.md` — the Remotion engine, scene schema, layouts, the drawn-character animation system, the checker rules
5. `05_writing_and_editing_rules.md` — script/editing content rules, anti-hallucination rules, past-mistakes checklist
6. `06_current_animation_vs_broll.md` — the measured current baseline of animation vs. static B-roll/templates, and honest technical options for improving it
7. `07_decisions_already_made.md` — **the authoritative list of what's already decided** — read this before proposing anything, to avoid re-litigating settled questions
8. `08_do_not_touch.md` — explicit out-of-scope list (deleted old projects, frozen delivered videos, the other codebase, general guardrails)
9. `09_video13_case_study.md` — the specific video (`obama_bailout`, Episode 13) to use as the first, concrete test case
10. `10_noesis_reference_summary.md` — how to use the separate `noesis_analysis/` folder (sibling folder at the repo root) as supporting reference

`CODEX_PROMPT.md` in this same folder is the actual prompt text the owner will paste to you to kick this off — it's a condensed pointer back into this folder, not new information.

## The one-paragraph version

This is a Remotion-based pipeline that turns a script into a long-form documentary video narrated by a drawn MS-Paint-style host character over real public-domain pictures, maps and clips. The owner wants this round of work to push the videos toward **more real animation and less reliance on static B-roll photos and repetitive templates** — building on the existing drawn-character system rather than copying anyone else's art — plus a working **music** feature, an upgraded **satellite-tile map**, and whatever review-app UI improvements (timeline, chapter navigation) genuinely help. Work against `paige_studio/projects/obama_bailout/` (Episode 13, "The Bailout") first, verify it, then carry proven changes forward. Several whole areas of the repo are explicitly off-limits — read `08_do_not_touch.md` before touching anything you're not sure about, and ask the owner rather than guessing on anything destructive, schema-breaking, or expensive (a full render, a large one-time asset download, a breaking data migration).
