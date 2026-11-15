# Brief: write one chapter of the Video 13 beat sheet (15 Nov 2026)

Work in `paige_studio/`. Project: `projects/obama_bailout`. You write the shots for ONE chapter (named in your task) into your own file. Do not edit `beats.json`, engine code, or any other agent's file. Do not render or draw stills. Do not commit.

## Read first (only these)
1. `rules/SCENE_WRITING.md` (65 lines): the method. Follow it.
2. Shots 18 to 100 of `projects/obama_bailout/beats.json` (Chapter 1): the owner approved these ("95% perfect"). Copy their style, density and field usage exactly. Read with a small Python script, not the whole file.
3. Your chapter's text in `projects/obama_bailout/script.md` and its aligned words in `projects/obama_bailout/audio/voice.nopause.clean.words.json` (list of `{word,start,end}`). `from` and `at: "@..."` anchors must be exact spoken words from the words file, in order.
4. `engine/schema/beatsheet.schema.json` only when you need a field's shape.

## Owner rules for these chapters
- Fewer character scenes than Chapter 1, but not none: roughly one shot in four may be a `scene` with actors. The rest: `studio` boards, `explain`, `card`, `map`. Reason: every character shot is something to fix later.
- In a scene: at most 2 or 3 actors, all standing. No `sit`, no sitting actions, no walking or marching (`walk`, `march`, `x` keys that move an actor across the frame). Actors are already in place when the shot starts.
- Only hand-made looks: names in `CAST` in `engine/src/history/Cast.tsx`. Never a `pack:` look, never `voter` or `voter_f`. If a named person has no look, do not use a stand-in stranger: show a card, board or explainer with the name instead.
- No crowds of identical people. Prefer a figure on a board, a map or an explainer to a crowd.
- No box room: never `kind: "interior"`. Use the drawn room kinds in `engine/src/history/roomRecipes.ts` (`ROOMS`) or the exterior kinds already used in the sheet's `sets`. Same named set at most 6 times in the chapter.
- Never type `x`/`y` for labels or lettering: the engine places text. At most 3 pieces of lettering per shot.
- The thing being talked about is on screen in the first second: cut just before the word; anchors (`at`) early in the shot.
- `spotlight` on every date change; `focus` plus name on a named person (see how Chapter 1 does it).
- No two near-identical shots in a row; no two text-only shots in a row; shot length 3 to 9 s, never over 12 s; about 11 shots a minute.
- Only use picture files that exist under `projects/obama_bailout/assets/` (check with a listing). No picture twice.
- Text on screen is the script's own words and figures. Never invent a fact, number, date or quote.

## Output
Write `projects/obama_bailout/scratch/ch<N>.json`: a full standalone sheet with the same top-level keys as `beats.json` (`audio`, `words`, `levels`, `terrains`, `sets`, `shots`, `until`). Copy `audio`, `words`, `levels`, `terrains` and the whole `sets` object from `beats.json`; add new named sets you need (new names only, never change an existing one). `shots` holds only your chapter, starting with its `chapter` template shot (copy the `chapters` array from an existing chapter shot; `index` = chapter number minus 1; title from the script heading). `until` = the first few spoken words after your chapter ends (omit for the last chapter).

Check it compiles: `npm run -s beats -- obama_bailout scratch/ch<N>.json 2>&1 | tail -40`. Fix every ERROR. If the compiler demands the sheet start at the first word of the voice, tell me in your report instead of hacking around it. Warnings about real-picture share may stay.

## Report (short, under 150 words)
Shot count, share of scenes with actors, compile result, named people who had no look, anything you could not do.

## Correction (added later): which looks are allowed
`CAST` mixes eras. For this 2008 story the ONLY allowed looks are: `obama`, `trump`, `staffer`, `staffer_f`, `businessman`, `gentleman`, `lady`, `townsman`, `townswoman`, `worker`, `builder`, `police`, `doctor`, `cook`. Never `senator` (it is a Roman), never any other historical look. McCain, Palin, Bush, Paulson, Bernanke, Pelosi, Biden and the rest have no look: show them with a photo card, a board with the name, or an explainer, not with a stand-in body.
