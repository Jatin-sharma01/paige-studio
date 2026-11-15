# Brief: use the engine kit in your chapters of Video 13 (15 Nov 2026, later)

Work in `paige_studio/`. You edit ONLY the chapter files named in your task, under `projects/obama_bailout/scratch/v2/` (standalone sheets, one chapter each). Edit with small Python scripts; never load a whole sheet into your context. Do not edit `beats.json`, engine code or other files. Do not render, do not commit, do not run `npm run golden`.

## Why
The owner reviewed these chapters. They are too plain: mostly word boards, empty rooms, a handful of generic people. He asked: "where is the stuff we made in tasks T01 to T24? we made a lot of stuff, use it." That kit is in the engine and is barely used:
- **Cast pack** (`engine/src/history/castPack.ts`, looks written `pack:<name>`, 89 recipes: senator, vice_president, cabinet_minister, central_banker, banker, congresswoman, governor, field_reporter, cameraman, investor, retiree, worker_blue_collar, student, columnist, aide_with_folder, civil_servant, voter_young, voter_old ...). These ARE the characters to use. An earlier brief wrongly banned them.
- **Stand-ins with name tags** (`standins.ts`, `StandinTags.tsx`): a named person with no own look (McCain, Palin, Bush, Paulson, Bernanke, Pelosi, Biden, Boehner, Cantor ...) is played by a fitting role look from the pack with the name tag shown once per scene. See how shots 34 to 100 of `projects/obama_bailout/beats.json` (approved Chapter 1) do it.
- **Actions** (`actions.ts`): queued actor actions (point, hand over, read_paper, shrug, argue ...).
- **162 props** (`props.tsx`, prop pack), **vehicles, animals, movers** (`Vehicles.tsx`, `Movers.tsx`), **28 named interiors and named exteriors with weather and flags** (`roomRecipes.ts`, `exteriorRecipes.ts`, `flags.tsx`).
- **Charts and diagrams as `explain` shots** (`Explain.tsx`, `Charts.tsx`), **picture treatments** on photo cards (`Treatments.tsx`), **transitions and camera** (`transitions.ts`: whip, push-in).
- `ENGINE_MENU.md` lists every name and field (2,590 lines: grep it, do not read it whole). `projects/_showcase/beats.json` has a working example of every menu name: copy shapes from there. `engine/schema/beatsheet.schema.json` is the field reference.

## What to do in each chapter file
1. Raise scenes with people to about one shot in three. Bring named people on screen as pack stand-ins with name tags, in the right drawn place (Senate floor, cabinet room, press room, trading floor, campaign HQ ...), 2 to 4 actors, with fitting actions and a prop from the prop pack where the words name a thing. One place, one cast in fixed spots per story scene; cut-ins (figure, map, quote) between.
2. Replace plain `word` boards where a richer piece fits the words: `explain` chart or diagram, a prop, a vehicle or mover, a document, newspaper, tv, poll, compare, icons. No exhibit kind twice in a row. No two text-only shots in a row.
3. Give photo cards a picture treatment from the menu (vary them). Add push-ins on about one shot in five longer than 2.5 s and 3 to 5 whip transitions per chapter at real changes of place or time.
4. Keep: every shot's `from` (timing) unless you split or merge shots on purpose (then check words exist in order in `projects/obama_bailout/audio/voice.nopause.clean.words.json`); shot length 3 to 9 s; the `chapter` shot first; `until` as it is.

## Hard rules
- People stand. No `sit`, no sitting actions, no walking or marching across the frame (the walk is being reworked).
- No `kind: "interior"` sets. No `voter` / `voter_f` looks. No crowd of identical people (use the crowd's mixed looks, or no crowd).
- Never type `x`/`y` for labels: the engine places text. At most 3 pieces of lettering per shot. First anchor within the shot's first three spoken words.
- No `tone: "yellow"` on studio shots.
- No picture twice (check against `projects/obama_bailout/scratch/v2/beats_before_kit_pass.json`, which holds all chapters). Only files that exist under `projects/obama_bailout/assets/`.
- On-screen words and figures come from the script (`projects/obama_bailout/script.md`). Never invent a fact, number, date or quote. A stand-in never gets a real person's name unless the script names that person in that passage.

## Check
`npm run -s beats -- obama_bailout scratch/v2/ch<N>.json 2>&1 | grep -A25 "^Errors" | cut -c1-260`. One error is expected and must be ignored: the first shot being "over the 25 s limit" (the file does not start at the first word of the voice). Fix every other error.

## Report (under 120 words)
Per chapter: shots, share of scenes with people, kinds of kit used (counts), compile result, what you could not do.
