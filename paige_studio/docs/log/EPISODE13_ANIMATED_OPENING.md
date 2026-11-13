# Episode 13 animated opening

The Bailout starts with three purpose-built illustrated sets in the existing
stage layout. Episode assets, exact shot edits, narration pickups and exports
live with the local project. Only the renderer and its documentation belong in
Git.

| Setting | Motion and staging |
| --- | --- |
| `west-wing` | The profile rig uses its planted four-step walk against a perspective corridor. Place each actor at the start of their travel. |
| `meeting-room` | Seated pose, matched chair geometry, and a foreground chair arm. Two actors use the wide composition. A single actor gets a tighter composition. |
| `election-night` | Window-lit skyline, light beams, layered distant crowd and foreground character rig. Use different cast, scale, direction and gestures to vary the audience. |

The normal `stage` scene carries `originalStage: {setting, cast}` and the
matching `characters` list. Background, locomotion and chair occlusion come from
the setting. Only the existing stage gestures apply. Author unsupported props,
contact and new motion explicitly before reusing a set. Each shot carries the
illustration label. The formal profile has a narrow collar aperture and
an optional glimpse of tie to maintain the side view.

## Local Episode 13 handoff

Read `projects/obama_bailout/review/FINAL_EDIT.md` for the shot list, source
choices, checks, render log and rollback. `finish_voice.py` preserves the original
timeline when fitting the Voice Studio takes. `finish_edit.py` writes the exact
editorial blocks against the aligned voice and records its inputs under
`out/obama_bailout/final_edit/`. Run the scene checker and sync audit after changing
the cut. Use short clips to check changes before an export.

The renderer work is self-contained. Reuse these sets when they fit a future
episode's narration and evidence.
