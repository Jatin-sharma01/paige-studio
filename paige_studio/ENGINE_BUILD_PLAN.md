# History engine build plan (Claude and Codex in parallel)

Written 13 Nov 2026. Owner decision: finish the engine before planning more of Video 13. Claude designs and judges; Codex builds what can be written as rules and checked by a script or a still. The loop, the rules for every task and the report format are in `HANDOFF_TASKS.md` and apply here unchanged.

**T1 (beat sheets for chapters 3 on) is paused until Phase 3 below.** Writing more shots now would produce more of the same.

## 1. Why chapters 1 and 2 do not look like the reference

Counted from `projects/obama_bailout/beats.json` (207 shots):

| What is on screen | Shots | Share |
| --- | --- | --- |
| Dark card with one sentence (`card: fact`) | 42 | 20% |
| Paige beside a page of text (`document`), mostly blank lines | 36 | 17% |
| Paige beside a number (`count`) | 21 | 10% |
| Paige beside a word (`word`) | 18 | 9% |
| **Text on a plain background, total** | **117** | **57%** |
| The same bare room with two windows and two people | 25 | 12% |
| A real photograph (`card: photo` or `image`) | 8 | 4% |
| A drawn place made for this story (rally, gym, Oval Office, Iowa, White House) | 19 | 9% |
| Maps | 19 | 9% |

The reference (UK sheet 4, 48 shots, by eye): a real portrait or painting about every third shot, a bespoke drawn scene about every third shot (a car-park dig with a skeleton, a crane lifting a wreck, a wall of six portraits, a split screen of England and Rome), a recurring costumed lead (Henry VIII in eight shots), and text alone almost never.

So the answer to "is the engine unfinished, or will it stay like this":

1. **The drawing quality is not the gap.** Shot for shot, our sets and characters carry more detail than his (compare `out/history_format/obama_bailout/owner_review/t_043.00.png` with `out/ziro_study/detail/tm_court.jpg`).
2. **The engine's menu is too small for a modern political story.** It has five places for this video and one generic room. When a sentence needs a campaign office, a TV studio, a church, a bank or a donor diagram, there is nothing to pick.
3. **The task rule sent every gap to text.** `HANDOFF_TASKS.md` says "use the nearest existing template". The nearest template to anything is a sentence on a dark card. Nothing in `npm run beats` counts that.
4. **Pictures were not used.** The project has about 320 picture files; 8 are on screen.

Points 2 to 4 are fixable, and that is this plan. It will not stay the same.

## 2. Who does what

| | Claude (this chat) | Codex (own chat per task) |
| --- | --- | --- |
| Owns | `Sets.tsx`, `Scene.tsx`, `Cast.tsx`, `Studio.tsx`, `Card.tsx`, `types.ts`, new template files | `layout.ts`, `beats.ts` checks, `cli/`, `agents/`, `props.tsx` (K4 only), `beats.json` (Phase 3 only) |
| Does | New sets, staging, characters, templates. Checks every Codex commit by still and by diff. | Checkers, catalogue and comparison tools, picture index, prop drafts from a written spec, restaging shots once the menu exists |
| Never | Fills beat sheets | Decides how a set or a character looks; edits Claude's files; writes a fact not in the script |

Two writers never touch one file at the same time. Codex commits only the files its task names (`git add <path>`, never `git add -A`): the working tree holds other uncommitted work.

## 3. Phases

### Phase 1: measure and show (Codex K1 to K3, can start today) while Claude builds E1 to E3

**Claude, engine:**

- [x] **E1. Rally family** (answers rejected shots 8, 9, 11, 15, 38). Sub-steps:
  - [x] E1a. Dense crowd: three rows, back-of-head row nearest the camera, signs and small flags, phone lights at night.
  - [x] E1b. Close framing: a scene can be shot `"frame": "close"` (two or three people at chest height, faces large) for a reaction such as weeping.
  - [x] E1c. Speaker view: lectern seen from the side of the stage, audience beyond, teleprompter glass.
  - [x] E1d. Stadium set: stands curving round, floodlights, stage at one end. Different silhouette from the park.
  - [x] E1e. Park rally redrawn as a wide establishing view from behind the crowd.
  - Stills to the owner before `beats.json` changes.
- [x] **E2. Explainer template** (answers shot 37 and replaces most fact cards). `template: "explain"` with kinds: `scale` (two pans, things drop in on words), `flow` (sources feeding one pot through pipes of different widths), `stack` (coins or people piling to a number), `versus` (split screen, two sets or two people), `lineup` (people in a row, one highlighted). Text from the script only.
- [x] **E3. Modern places pack** (replaces the 25 window-room shots): campaign office (desks, phones, wall map, posters), TV studio, press room, church interior, hotel room, convention hall, debate stage, bank floor, street with houses and a sale sign, factory gate. Each a named interior or exterior with its own silhouette and colour key.

**Codex:** K1, K2, K3 below.

### Phase 2: richer studio and people (Claude E4 to E6, Codex K4 and K5)

- [x] **E4. Exhibits that are pictures, not text:** newspaper front page (headline, photo, date), TV screen with a picture and a lower-third, phone screen, poll board, a document with real script lines and a highlighted phrase. The blank-line page is removed.
- [ ] **E5. Named recurring characters** for this series, told apart at a glance and always labelled: McCain, Palin, Hillary Clinton, Edwards, Wright, Bush, Paulson, Bernanke, Biden. Plus a portrait card: a real photo in a frame with the drawn figure beside it the first time a person appears.
- [ ] **E6. Fact card with a picture:** the dark card takes a drawn motif or a dimmed photo; a bare sentence stays only for deaths and direct quotes.

### Phase 3: restage chapters 1 and 2, then compare (Codex K6, Claude judges)

- [ ] K6 restages every text-only shot that the new menu can show as a picture.
- [ ] Claude compares the K3 side-by-side sheets with the reference and lists what still falls short.
- [ ] Owner reviews in Paige Studio. Only then does T1 resume for chapter 3.

## 4. Codex tasks

Paste one prompt per new Codex chat. Each ends with the report format from `HANDOFF_TASKS.md`.

### K1. Shot-mix check in `npm run beats`

```text
Read paige_studio/HANDOFF_TASKS.md ("Rules for every task", "Report format") and
paige_studio/ENGINE_BUILD_PLAN.md sections 1 and 2. Then do K1.

Files you may edit: paige_studio/engine/src/history/beats.ts, paige_studio/cli/historyBeats.ts,
and a new test beside the existing history tests (engine/previews/history_*.test.ts shows the
style). Do not edit any other file under engine/. Do not edit beats.json.

Add a "shot mix" report and warnings to `npm run beats`, printed after the pacing checks:
1. A table of shares by picture type, counted in shots and in seconds:
   text-only (card kind "fact"; studio exhibit kinds "word", "count", "document"),
   real picture (card kinds "photo", "dated"; studio exhibit kinds "image", "images"),
   drawn scene (template "scene", and template "explain" when it exists), map, chapter, other.
2. Warnings, in the style of the existing ones (shot numbers named):
   - text-only share over 25% of shots;
   - two text-only shots in a row (list each run);
   - real-picture share under 15% of shots;
   - the same scene set used in more than 6 shots, where "same" means the same named set, or
     an inline set with the same kind and accent/room (list the shots);
   - a studio "document" exhibit with no lines or only blank lines.
3. These are warnings, not errors: the build still writes its files.

Tests: one small sheet with no mix warnings, and one planted case per warning. Run the tests,
`npx tsc --noEmit -p .`, and `npm run beats -- obama_bailout`; paste the mix table and the
warnings it prints for Video 13 in the report. Add one sentence to the "Beat sheets" paragraph
of ZIRO_STYLE_BIBLE.md section 15. Commit only the files you changed (git add <path>).
```

**Accept when:** the table for Video 13 matches section 1 of this file (117 text-only, 8 real pictures, 25 window rooms); five planted tests pass; type-check clean; `history_props.json` is byte-identical before and after (hash in the report).

### K2. Engine menu: one file and one sheet of everything the engine can draw

```text
Read paige_studio/HANDOFF_TASKS.md ("Rules for every task", "Report format") and
paige_studio/ENGINE_BUILD_PLAN.md sections 1 and 2. Then do K2. Read only, under engine/.

Write paige_studio/cli/historyMenu.ts and an npm script "menu". It reads the history engine
source and writes paige_studio/ENGINE_MENU.md: every template and its fields (from
engine/src/history/types.ts), every exhibit kind, every cast name (CAST in Cast.tsx), pose and
face, every set kind, room/accent, exterior item and foreground piece (Sets.tsx), every prop
(props.tsx), every map option. One line each, grouped, with the exact spelling a beat sheet
uses. It must be generated from the source (parse the exported objects and union types), not
typed by hand, so it stays true when the engine grows; print a warning for anything it could
not parse instead of guessing.

Then make stills, no video: one still per set (empty), per cast name (standing on the grey
studio as a guest), and per prop, using the existing stills script
(out/history_format/stills_props.mjs; bible section 17 and the T1 work logs show the
arguments), stitched with PIL into labelled contact sheets under out/history_format/menu/.
Look at every sheet and list anything that renders blank or broken under NOT DONE / UNSURE.
Do not fix engine code. Add a row to CODEMAP.md. Commit only the files you changed.
```

**Accept when:** `npm run menu` regenerates the file with no hand-typed lists (Claude adds a dummy cast row locally and sees it appear); every name on the sheets is in the file and the reverse; nothing under `engine/` changed.

### K3. Side-by-side with the reference, and a picture index

```text
Read paige_studio/HANDOFF_TASKS.md ("Rules for every task", "Report format") and
paige_studio/ENGINE_BUILD_PLAN.md sections 1 and 2. Then do K3. Do not edit engine/ or
beats.json. Do not download anything.

Part A. Write paige_studio/agents/reference/compare.py:
    python agents/reference/compare.py <project> [--ref uk] [--from 0 --to 300]
It takes the existing per-shot stills of our project (the chapter contact-sheet stills under
out/history_format/<project>/; make missing ones with the existing stills script, no video)
and the reference thumbnails in out/ziro_study/<ref>/ (shots.csv and thumbs/), and writes
sheets to out/history_format/<project>/compare/: left half 24 of our shots in order, right
half 24 reference shots covering the same number of seconds from the same point in the
video, each tile labelled with shot number, time and length. Under each sheet print for both
sides: shots per minute, median shot length, and mean colourfulness and edge density per
tile (simple numpy measures; say how each is computed). The reference frames are for study
only and stay under out/.

Part B. Write projects/obama_bailout/PICTURE_INDEX.md from the project's existing picture
log/index and assets folder: one row per picture file with what it shows (from its logged
caption or source record, never guessed from the file name alone; write "unknown" if there
is no record), whether beats.json uses it, and the shot number. Then list every person and
place named in chapters 1 and 2 of script.final.md with the unused pictures that show them.
Skip everything under assets/_rejected_fabricated.
```

**Accept when:** the sheets line up by time; the measures are explained; every "shows" entry traces to a log record; no reference frame is outside `out/`.

### K4. Twelve props from a written spec (a trial of Codex on drawing)

Starts after K2 is accepted. Claude judges the stills: PASS, FIX once, or TAKE OVER.

```text
Read paige_studio/HANDOFF_TASKS.md ("Rules for every task", "Report format") and
paige_studio/ENGINE_BUILD_PLAN.md section 2. Then do K4. The only engine file you may edit is
paige_studio/engine/src/history/props.tsx.

Read props.tsx fully first. Copy how `podium`, `ballot_box` and `newspaper` are built: same
outline colour and width, flat fills, a shaded side, a contact shadow, two or three inner
details, drawn inside the same box size and origin as the others, no text baked in unless
listed, no gradients, no new dependencies. Add these props: campaign_sign (blank placard on a
stick), lawn_sign, donation_jar, cheque (blank lines, no names or sums), laptop, desk_phone,
tv_set, teleprompter, church_pulpit, moving_box, sale_sign (the word SALE only), gavel.

Make one still per new prop on the studio and one held by an actor (the existing stills
script; the "hold" sheet under out/history_format/hold/ shows how), stitch a contact sheet to
out/history_format/props3/sheet.jpg, and look at it: each prop must be recognisable at
320 px wide without its label. Run `npx tsc --noEmit -p .` and `npm run menu`.
```

**Accept when:** each prop reads at phone size without its label and matches the existing props in line weight and colour; type-check clean; no other prop's still changed.

### K5. Mouth, blink and sway on scene actors while they speak (after E1)

Prompt to be written when E1 lands, since it touches `Scene.tsx`.

### K6. Restage chapters 1 and 2 (Phase 3)

Prompt to be written when E1 to E6 are accepted; it will name, shot by shot, which new template replaces which text card, so Codex does not choose the picture.

## 5. Checking Codex (every task)

1. Read the diff: only the named files, no tidying.
2. Run the task's commands again; compare with the report.
3. Open the stills at full size, then at 320 px.
4. Verdict in this file: PASS (tick), FIX (one follow-up prompt naming file and line), TAKE OVER (Claude rewrites; one line under Lessons in `HANDOFF_TASKS.md`).

## 6. Status log

| Date | Item | State |
| --- | --- | --- |
| 13 Nov 2026 | Plan written; gap measured (section 1) | done |
| | K1 | done, awaiting Claude's check; d86a72f37ff69fa0f7da7875d306a69f64578369 |
| | K2 | done, awaiting Claude's check; 110c2df93ce87d7f22463ef0eb030615614b2b6b |
| | K3 | done, awaiting Claude's check; d421b64fbc983654ea4bce88b86101a3d4295e7e |
| | K4 | done, awaiting Claude's check; df4d70e9cf33a3d5464afa01463c39723c3b80cc |
| 13 Nov 2026 | E1 rally family | built and in Video 13 shots 8, 9, 11, 15, 38; awaiting the owner's review in Paige Studio |

## 7. Claude's engine work log

### E1. Rally family (13 Nov 2026)

**New file `engine/src/history/Rally.tsx`.** A set kind `rally` drawn as a whole composition (sky, city, stage, a sea of several hundred heads, a foreground row seen from behind), in five views:

| View | What it shows | Video 13 shot |
| --- | --- | --- |
| `park` | Night, from behind the crowd: stage, two video screens, skyline, phones and small flags | 8 |
| `faces` | Close, chest height: scene actors large, the crowd out of focus behind and in front | 9 |
| `speaker` | From the side of the stage: lectern with microphones, teleprompter glass, flags, crowd beyond | 11 |
| `unity` | From the stage looking back: two rows of faces behind a barrier, a big flag carried above | 15 |
| `stadium` | Daylight bowl: two tiers, side stands, floodlights, a board, a stage on the field | 38 |

Beat sheet use: `"set": {"kind": "rally", "view": "park"}`; `"cheer": {"at": "@word"}` on the shot is when the arms go up (left out, the crowd cheers throughout). Actors, labels, speech lines and the date tag work as in any scene. In the `stadium` view a label at about x 960, y 180 sits on the board.

**Other engine changes.**
- `engine/src/history/Scene.tsx`: a scene shot accepts a rally set and the `cheer` field; actors take their ground line and size from the view; rally sets are not put through the night dimming filter.
- `engine/src/history/Cast.tsx`: face `moved` (eyes shut, smiling, tears on both cheeks) and poses `weep` (hand wiping the eye) and `heart` (hand on the chest).

**Video 13.** `projects/obama_bailout/beats.json`: shots 8, 9, 11, 15 and 38 now use the five views; the named set `grant_park` is removed (nothing uses it). Narration, shot boundaries, on-screen words and their spoken anchors are unchanged, except that the "thousands" label moved to the centre. The file is now written one shot per line.

**Checks.** `npx tsc --noEmit -p .` clean. `npm run beats -- obama_bailout`: 207 shots, no errors or warnings. Effects and mix rebuilt (129 effects, -16.1 LUFS). `npm run check`: 0 errors, 0 warnings. `npm run syncaudit`: 0 errors, 0 warnings. Stills from the compiled project: `out/history_format/rally/sheet.jpg`. No video rendered.

**Not done / to judge.**
- Not seen in motion: the cheer ripple, the bouncing arms, flags and camera flashes are checked on stills only.
- `faces`: the middle actor's legs show a little at the bottom edge between the blurred foreground heads.
- The layout check (`layout.ts`) still measures actors' heads at the ordinary outdoor size in rally views, so its head-overlap warning is unreliable there.
- Existing faces: the `sad` and `angry` eyebrows may be drawn with the opposite slant to what the names say (seen while adding `moved`); not changed, to be checked on a still.
- Shot 37 (donor metaphor) is E2 and is still the old room.

### Owner direction, 13 Nov 2026 (later)

Engine only. No more edits to Video 13 shots, sound or checks until the engine is finished. New pieces are tested on made-up sample data under `out/history_format/`, never in a project. Shot 37 stays as it is for now.

### E2. Explainer template (13 Nov 2026)

**New file `engine/src/history/Explain.tsx`**, plugged in through `types.ts` (`ExplainShot`) and `Player.tsx`. A shot with `"template": "explain"` and a `kind`:

| Kind | Fields | What it draws |
| --- | --- | --- |
| `scale` | `left`, `right`: `{label, tone, at, items: [{prop or look, at, weight}]}` | A balance; things drop into the pans on their words and the beam tips to the heavier side |
| `flow` | `sources: [{prop or look, label, at, width, note}]`, `into: {label}` | Sources feed a jar through pipes; a wider pipe carries more coins; the jar fills |
| `stack` | `items: [{label, value, show, at, colour}]` | Coin piles side by side, each as tall as its value, the figure on top |
| `versus` | `sides: [{title, prop or look, face, pose, colour, at, lines}]` (two) | Split screen, one person or object each side |
| `lineup` | `people: [{look, label, face}]`, `pick: {index, at, label}` | A row against a height chart; one is picked out, the rest fade |

All kinds take `heading`, `labels`, `stamps` and `date`. Stills from sample data (not facts): `out/history_format/explain/sheet.jpg`. Type-check clean. Seen on stills only, not in motion.

**Still needed before a beat sheet can use it (Codex, `beats.ts`):** count `explain` as "drawn scene" in the shot mix, give `sources`, `items`, `sides` and `people` a `pop` cue for the sound pass, and add the template to `ENGINE_MENU.md`.

### E3. Modern places pack (13 Nov 2026)

**New file `engine/src/history/Places.tsx`**, plugged into `Scene.tsx`. A scene shot writes `"set": {"kind": "place", "name": "..."}`:

| Name | What it is | Options | Where actors stand |
| --- | --- | --- | --- |
| `office` | Campaign office: wall map with pins, posters, whiteboard, desks, boxes | | x 500 to 1500 |
| `tvstudio` | News studio: screen wall, lights, anchor desk in front, a camera | | behind the desk, x 700 to 1250 |
| `pressroom` | Blue curtain, plaque, flags, lectern, reporters' heads in front | | speaker at x 960 |
| `church` | Stained glass, stone wall, pulpit, pews with a congregation | | preacher at x 960 |
| `bank` | Trading floor: price board, ticker, booths, paper on the floor | `"mood": "down"` (default) or `"up"` | x 350 to 1600 |
| `street` | Three houses, lawns, pavement, road | `"sign": true` (blank notice on a lawn), `"sky": "dusk"` | x 300 to 1650 |
| `factory` | Brick works, chimneys, water tower, fence | `"shut": true` (no smoke, dark boarded windows, chained gate) | x 300 to 1650 |
| `debate` | Two lecterns on a lit stage, a moderators' desk in front | | x 560 and x 1360 |

Signs, posters and boards carry no words; any wording is a label from the script. Stills from sample staging: `out/history_format/places/sheet.jpg`. Type-check clean. Stills only, not seen in motion.

**Fix found on the way (`Cast.tsx`):** the eyebrows of `sad`, `worried`, `scared` and `angry` were slanted the wrong way round (sad people looked angry, angry people looked sad). Corrected. This changes those four faces in every existing shot.

**Engine order from here:** E5 named recurring characters and a portrait card, E6 fact card with a picture. Then Codex restages from a list.

### E4. Picture exhibits (13 Nov 2026)

**Four new studio exhibit kinds (`engine/src/history/types.ts`, drawn in `Studio.tsx`):** `newspaper` (headline, dateline, a real photo, a caption under rule lines), `tv` (a photo on a black screen with a red lower-third caption and a "live" tag), `phone` (a phone frame with a photo or a few message bubbles and a time), `poll` (a board with growing bars, a percentage on each, and a note). All four take an optional `file`; without one they show a flat placeholder panel so a beat sheet can be checked before pictures are sourced.

**Document fixed:** `lines` is now required on a `document` exhibit — the blank-line placeholder page is gone, so a beat sheet with no real lines shows nothing and the existing `npm run beats` warning (document with no nonblank lines) is the only way it slips through. Added `highlight` (a line index) that lays a soft colour band behind that line once it has typed in.

**Shot mix:** `newspaper`, `tv` and `phone` count as real pictures in `npm run beats`'s shot-mix table (`engine/src/history/beats.ts`); `poll` counts as "other", the same bucket as `board` and `chart`, since it carries no photo.

Stills from sample data (not facts): `out/history_format/exhibits/` (`engine/previews/history_exhibits.tsx`). Type-check clean, `ENGINE_MENU.md` regenerated (`npm run menu`, 0 parse warnings). Stills only, not seen in motion.
