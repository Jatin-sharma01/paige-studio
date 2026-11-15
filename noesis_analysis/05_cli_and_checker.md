# CLI and checker

## CLI (`cli/*.ts`, entry point `cli/noesis.ts`)

`noesis.ts` is a thin dispatcher over `process.argv`, no framework:

```
npm run new <name> [title]   -> newProject() from projects/_template
npm run review [name]        -> review/server/index.ts (review page; no name opens the projects list)
npm run check <name>         -> rules/check/index.ts (exit code gates render)
npm run studio <name>        -> npx remotion studio, with --public-dir/--props pointed at the project
npm run still <name> <sec>   -> one PNG frame, via `remotion still`
npm run sheet <name>         -> cli/sheet.ts
npm run render <name>        -> npx remotion render, gated by check() and previewApproved()
npm run catalog              -> library/build_catalog.ts (regenerates CATALOG.md from the JSON files)
```

- `cli/project.ts`: loads a project, turns `scenes.json` into the actual render props (resolves `words` file paths
  into inline arrays, builds the asset index map for credits), computes `writeProps()` (writes `out/<name>/
  props.json`, hashed for the sign-off staleness check seen in `01_review_ui...`'s SignOff section), and
  `previewApproved(dir)` — the gate `render` checks before ever producing an MP4.
- `cli/props.ts`: one-liner, just prints the written props path.
- `cli/sheet.ts`: renders one still per scene (60% through, same convention as `SceneStrip`'s thumbnails) onto a
  single `out/<name>/sheet.html` page plus individual JPGs in `out/<name>/sheet/<scene id>.jpg` — "for an agent
  without the review page to look at its work." This is a CLI-only, no-browser-needed review artifact.
  **Compare to paige_studio's own `npm run thumbs`/sheet-equivalent if one exists** — if paige doesn't have a
  single-page "every scene as a still" artifact for agents without browser access, this is cheap and useful to add.
- `cli/shots.ts`: renders **every scene as its own silent MP4** into `out/<name>/shots/`, "for editing in DaVinci
  Resolve (owner, 24 Oct: transitions are decided in Resolve)," plus a `.edl` file laying the clips on a timeline
  at their exact frame positions so they line up with the voice-over, and skips clips already rendered so a
  stopped run resumes. This is a genuinely different workflow assumption from paige_studio's (paige renders and
  assembles entirely inside Remotion/ffmpeg, not into an NLE) — noesis's owner apparently does final transition
  work by hand in Resolve. Not directly portable unless paige's owner wants that workflow too; worth flagging as a
  clarifying question rather than assuming it's wanted.
- `cli/stills.ts`: server-side single-frame rendering via `@remotion/renderer`, rebuilding the bundle only when
  `engine/`/`library/` changed (a `newest()` mtime scan) — this is what the review server uses to produce stills
  "the same way the final MP4 is rendered, so Claude sees exactly what the owner sees."
- `cli/format.ts`: a custom JSON pretty-printer — flattens short values onto one line, wraps long ones, used so
  `scenes.json` and review-server state files stay human-diffable instead of one-key-per-line. Small, worth copying
  verbatim if paige doesn't already format `scenes.json` this way (check `paige_studio/cli/format.ts` — if present,
  likely already shared).

## Checker (`rules/check/check.ts` + `fields.ts`)

**This is the strongest shared-lineage evidence in the whole analysis.** Every rule id noesis's checker emits
(`S01–S10, T01–T07, A01–A07, L01–L03, C01–C08, F01–F07, P01–P03, X01–X03`) is a **strict subset** of the rule ids
present in `paige_studio/rules/check/check.ts` (confirmed by grep: paige has `A01-07, B01, B02, C01-08, F01-07, J01,
L01-03, P01-09, S01-10, T01-07, X01-05`). Paige's checker already implements every rule family noesis has (same
letter+number scheme, same severity levels `error/warn/note`, same near-miss-name suggestion helper
`near()`/`unknown()` using Levenshtein distance), **and** has grown rules noesis has none of:
- **B01/B02**: background-repetition rules — "Same background as the shot before… Every host or stage shot gets
  its own background (MISTAKES.md, 29 Oct 2026)" and "no picture twice anywhere" (per the project memory log). This
  directly reflects a real production mistake paige's owner hit and fixed; noesis has no equivalent check at all.
- **J01**: flags a loud transition (whip/zoom/wipe/flash/paint/bucket/tear/shutter/pixel/slam/doors/scribble/film/
  glitch) joining two scenes of the same "family" (visual look), i.e. "don't use a flashy transition between two
  shots that already look similar — save it for an actual visual change." Noesis has nothing like this because it
  only has 3 transition types to begin with (fade/push/cut).
- **P04–P09**: paging through paige's check.ts, these cover things like story-panel spacing cadence ("one story
  panel every 30 to 45 s… RULES.md 'Editing style'") and a missing-sound-effects-pass note ("Run the sound pass:
  python agents/sound/sound.py…") — production-process rules, not structural ones. Noesis's equivalent pacing rule
  is only **P01** (fourth same-layout scene in a row) and **P02** (host-screen-time share), both of which paige
  also has (confirmed `P01`/`P02` in paige's rule id list).
- **X04/X05**: extra text-readability rules beyond noesis's X01–X03 (caption word count, size, off-frame).

**Net conclusion**: there is **no checker rule in noesis worth porting** — paige's checker already covers every
rule family noesis has, with a larger and more specific rule set grown from paige's own production mistakes. The
one noesis-specific detail worth double-checking rather than copying is rule **F07**: noesis explicitly warns when
a map uses `highlight`/`labels` on a historical-period story ("The map uses modern borders. If the story is about
an older empire or kingdom, say so or use a historical map image instead") — confirm paige's own map-layer checker
rules (likely under `L02`/`F0x`) cover the same historical-accuracy case, since paige's schema's `MapLayer.regions`
field (`03_engine_layouts_and_schema.md`) suggests it already has a *mechanism* for period-accurate borders; the
open question is whether the checker actually nudges toward using it the way noesis's F07 does.

### `fields.ts` — the allow-list mechanism

A flat `FIELDS`/`ENUMS` table (what keys are legal on each scene/layer/character/key type, and what values each
enum field may take) that `check.ts`'s `fields()` helper walks to flag any field not on the list as rule **S04**
("Unknown field... Did you mean...? Allowed here: ..."). This is the same allow-list-driven-by-a-table pattern
paige's own `fields.ts` almost certainly already uses (same rule id `S04` appears in both), just with noesis's
much smaller field vocabulary (6 layer kinds vs. paige's ~50). Nothing to port — the pattern is identical, the
content is naturally smaller because noesis's schema is smaller.
