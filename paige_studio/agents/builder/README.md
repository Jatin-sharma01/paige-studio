# agents/builder/

Builds a whole video's `scenes.json` in the Paige house style (the look of `projects/paige_sample_reel`) from a short plan, so a 35-minute video is one readable file instead of 300 hand-written scenes.

| File | What it does |
|---|---|
| `scenekit.py` | The kit. A plan row says where a scene starts (a sentence number, or a word in one), its type and its picture or numbers; the kit times everything from the voice, prepares the pictures (`agents/prep`), poses Paige, writes the globe shots (`agents/globe`) and reports the pacing. The scene types are listed at the top of the file. |
| `sentences.py` | `python agents/builder/sentences.py <project>`: the narration as numbered sentences with their times. Plan rows point at these numbers. |
| `animation_audit.py` | `npm run animationaudit <project>`: duration by template, stage shots without explicit character changes, and long shots to inspect. Writes `review/animation_audit.md`. Descriptive only: not a quality or retention score. |

## Making a video's scenes

1. Align the voice (`python agents/align/align.py <project>`), then list the sentences: `python agents/builder/sentences.py <project> > projects/<project>/scratch/sentences.txt`.
2. Look at every downloaded picture before using it (a contact sheet of `assets/images/`): file names lie. Video 01 had a kitchen filed as a textile mill, a book's contents page as a town meeting, and a Nobel slide reading "Chemistry".
3. Write `projects/<project>/plan_scenes.py`: one row per idea, in order. Copy `projects/why_us_rich_latin_america_poor/plan_scenes.py` as the starting point. Mix the types the way the reel does: globe for every place, the picture whole for people and events, a paper print for portraits, Paige beside a picture or a counter when she explains, a stage scene when people do something, kinetic text for the lines that matter. Every number on screen is said in the narration next to it.
4. `python projects/<project>/plan_scenes.py` writes `scenes.json` and `globe/shots.js`, and prints the scene count, the average length and any scene over 14 s (split those).
5. `python agents/globe/globe.py <project>` renders the globe clips (about an hour for 35 shots on the GPU with `PAIGE_GL=angle`; it re-renders only shots that changed).
6. `npm run check <project>`, then `npm run sheet <project>` and look at the stills chapter by chapter before asking for sign-off.

Mood: `('mood', 'serious')` before slavery, war and deaths keeps Paige's poses calm; no stage gags about victims there.

## Editing kit (30 Oct 2026)

Scene types added: `pile`, `board`, `bubble`, `ticker`, `domino`, `gauge`, `iceberg`, `race`, `stairs`, `jenga`, `nest`, `donut`, `funnel`, `loop`, `burn`, `flip`, `alerts`, `press`, `tug`, `scorecard`, `endcard`. Their arguments are listed at the top of `scenekit.py`. Every part lands on a word: `ats=['@word', ...]`.

`director.py` fills in what the rows leave unset (it never overrides them), and `agents/sound/sound.py` adds the effects. See `projects/china_ai_bubble/plan_scenes.py` for a full video that uses both, and `projects/motion_lab` to see each one.

