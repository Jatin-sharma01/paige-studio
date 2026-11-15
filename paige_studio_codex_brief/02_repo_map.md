# Where things live

Repo root: `C:\Users\user\Documents\GitHub\MS-paint-Video-Workflow` (git, branch `paige` is the working branch — **never push `main`, only ever push/commit to `paige`**).

| Path | What it is | In scope for this round? |
|---|---|---|
| `CLAUDE.md` | Top-level production rules file (channel-wide). Read it. | Reference, don't edit casually |
| `paige_studio/` | **The code.** Remotion engine, CLI, Python agents, review web app, rules, look library. This is almost all of what you'll touch. | **Yes — primary work area** |
| `paige_studio/engine/` | The Remotion/TypeScript rendering engine: scene schema, layouts, the drawn-character paint/rig animation system, map/globe layers. | **Yes** |
| `paige_studio/agents/` | Python agents: voice (TTS), align (Whisper word timing), downloader (asset fetch), builder (`scenekit.py`, `director.py` — the plan→scenes.json compiler and auto-polish pass), sound, globe (3D globe video pre-render). | **Yes** |
| `paige_studio/projects/<name>/` | Per-video working folders: `script.md`, `plan_outline.py` (hand-authored scene plan), `plan_scenes.py` (compiles it), `scenes.json` (compiled output), `review/` (sign-off state), `assets/`. | **Only `obama_bailout`, `obama_firestorm`, `why_us_rich_latin_america_poor`, `mincemeat_corpse`, `motion_lab`, `paige_sample_reel`, `_template` still exist** — everything else was deleted this round, see `08_do_not_touch.md`. Focus on `obama_bailout` first. |
| `paige_studio/review/` | The local review web app (http://localhost:4331) — scene strip, sign-off panels, checks panel, etc. This is a real target for UI improvements (timeline, chapters). | **Yes** |
| `paige_studio/rules/` | `RULES.md`, `WRITING.md`, `LONGFORM.md`, `MISTAKES.md`, and `check/check.ts` (the automated checker). | **Yes — read before writing any new content or rule** |
| `paige_studio/out/<name>/` | Rendered preview clips and render logs. Gitignored media. | Build artifacts only, not source |
| `01_ACTIVE_PRODUCTION/NN - Title/` | **The videos.** Final published MP4s, thumbnails, `youtube_upload.md`, `final/shorts/`. This is where a finished video and its upload metadata live. | Read-only reference for what's already published. **Do not delete or edit anything here** — these are the real, already-uploaded deliverables. |
| `02_UPCOMING_PIPELINE/` | Ideas/research for future videos. | Out of scope unless asked |
| `planning_and_docs/`, `resources/` | Channel-level planning and writing-research material. | Out of scope unless asked |
| `04_ARCHIVE/` | Old legacy MS-Paint workflow and old uploaded episodes. Explicitly read-only/historical. | **Out of scope — do not touch** |
| `tools/` | The owner's own local helper scripts. Not tracked in git. | **Never create, move, or edit anything here** |
| `.claude/skills/` | YouTube-related agent skills (titles, SEO, chapters, retention, etc.) for a different assistant (Claude Code). Not part of the video engine. | Out of scope |
| `noesis_studio/` | A **collaborator's separate, sibling project** living on the git `main` branch (not on `paige`, not checked out in this working tree). It's a different implementation of basically the same kind of pipeline. We pulled specific ideas from it — see `10_noesis_reference_summary.md` and the `noesis_analysis/` folder (sibling to this one) for the full technical teardown. **Don't edit `noesis_studio` itself — it's not ours to change, it's reference material only**, and it is not even checked out on this branch. |
| `noesis_analysis/` | A separate folder of 8 markdown files (written earlier) with a line-by-line technical comparison of `noesis_studio` against `paige_studio`, covering UI, maps, the character/animation system, and the checker. Treat it as supporting reference, not the primary brief — this folder (`paige_studio_codex_brief/`) is the primary one. | Reference |

## The two codebases are NOT the same project

`paige_studio` is ours and is the one to improve. `noesis_studio` belongs to a collaborator, lives on a different git branch, and is purely a source of ideas to selectively borrow (see `07_decisions_already_made.md` for exactly which ideas were approved and which were explicitly rejected). Never try to merge the two codebases wholesale, and never port noesis's cloud/comments/multi-user-collaboration features — the owner explicitly does not want those.
