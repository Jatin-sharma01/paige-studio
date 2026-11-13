# T01 palette and expression revision

Status: owner approved this palette and character revision and authorized next tasks. Claude technical review remains pending. Commit: this T01 revision commit.

Files: engine/src/history/theme.ts (recipe palette only), engine/src/history/Cast.tsx (recipe face/hat art only), engine/previews/history_rig_v2.tsx (worker costume and expression).

Changes: brighter coral, lavender, teal, sky blue, sage and gold clothing; warmer skin and hair palette; cream highlights. Worker now wears teal overalls with a gold hard hat. Mirrored angry and sad brows correctly; crying uses sad brows and downturned closed eyelids. Simplified mouth shapes, softer neutral face, subtle cheeks, laughing tongue detail, distinct sideways worried gaze and tense lip, asymmetric smirk brow. Raised recipe helmet to expose eyes.

Validation: local tsc --noEmit -p . and scoped git diff --check pass. Existing stills_props.mjs rendered all 12 expressions and group; local Remotion still rendered full-size group. Chromium used approved escalation and workspace TEMP/TMP. No video render, download, push or next task.

Visual check: viewed all 12 character crops individually (color_01.png through color_12.png), all 12 expressions at 320 and 120 pixels, and group at 320 pixels. Head/chest/leg connections remain intact in this group. Helmet eyes now visible. Sad and worried initially looked too similar; revised worried gaze/mouth and inspected again.

Stills: out/history_format/t01_cute/group_color.png, group_320.jpg, faces_320.jpg, faces_120.jpg, color_01.png through color_12.png.

Not done / unsure: overall cuteness and reference standard require owner approval. At 320 px group width, buttons and face detail are too small to read; silhouettes and costume colors carry identification. This pass does not certify every view, pose or animated frame, and did not rerun the full T01 acceptance suite. Legacy drawing code and C palette unchanged; no new pixel-compare claim.
