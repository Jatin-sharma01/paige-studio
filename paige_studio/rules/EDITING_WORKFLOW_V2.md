# Editing workflow v2 (proposal, 6 Nov 2026)

Status: proposal for the owner. Built so far (6 Nov 2026): the scene check (`projects/midterm_results/scratch/verify_scenes.py`) and four templates, `flipmap`, `seats`, `called`, `post` (engine/src/layers/Election.tsx; scene kinds in agents/builder/scenekit.py; state shapes made by agents/flipmap/make_states.py into library/flipmap). Used in Video 12's cold open and chapter 1. Not built yet: race2, yearflip, split, the shot-list stage. Written after Video 12 showed the same problems the owner keeps catching: pictures repeated, pictures that do not match the words, panels a sentence early, intros built from the usual templates, and a timeline told in photos instead of shown as a timeline.

## What goes wrong today, and why

| Problem | Cause in the workflow |
|---|---|
| Pictures repeat (Capitol at night 70 times before the fix) | Pictures are hunted by category before the plan exists, then the plan fills gaps from a small pool. |
| Picture does not match the sentence (Reagan on a "1982" line, Merz while Pistorius speaks, a skyline for the Georgia governor) | The plan picks pictures by keyword rules, not by deciding what the viewer should see. |
| Panel a sentence early (shot 79) | Panels are anchored on the lead-in sentence; nothing checked the timing against the words. |
| Intro looks like every other video | The cold open is built from the same rows as the body. |
| A timeline told as photos (shots 30 to 33) | No template shows time passing; the narration's shape is ignored. |

## 1. A shot list before anything is built (new sign-off 0)

After the voice is aligned and before any picture hunt, write `shotlist.md`: one row per sentence (or per idea), with

- **what the viewer sees** in plain words ("Texas fills blue on the map, a SENATE stamp lands on it"),
- **the shape of the idea**, which decides the visual (table below),
- **the exact picture or panel**, named, or "build" if it is a template,
- **the word it lands on**.

The owner reads it like a storyboard (a table, five minutes per chapter) and marks rows. Only then are pictures hunted and scenes built. This replaces the keyword rules in `plan_scenes.py`; the plan is written from the shot list.

| The sentence is... | Show it as |
|---|---|
| a person acting | that person: a portrait once, then the person doing the thing (speaking, signing, at the podium) |
| a place | the place on a map (pin, state filling), then the place itself |
| a time sequence ("at 10:15... at 11:44...") | a clock or a running timeline with the events landing on it |
| a count of seats or votes | seats that change colour (hemicycle), not a number on a card |
| a share or a margin | split bar, donut, or two counters racing |
| a quote | the quote on its real medium: the post, the podium, the letter, the paper |
| a rule or a law | the real document page, the clause marked |
| a comparison | split screen, left against right |
| a cause and effect | domino, flow |
| an aside to the viewer | Paige, close, talking |

## 2. Picture research from the shot list, not by category

- The Antigravity prompt is generated from the shot list: one brief per row ("James Talarico speaking at his election-night party, 3 November 2026"), so every picture has a home before it is downloaded.
- Each picture is used at most 3 times in a video; generic scenery (a skyline, a flag) is never a stand-in for a named person or place. If the named picture cannot be found, the row becomes a map, a document or a panel, not a random photo.
- Every round's prompt lives in the project folder (`ANTIGRAVITY_ASSETS_ROUNDn.md`).

## 3. A check before every sign-off

- `verify_scenes.py` moves to `agents/verify/` and runs with `npm run check`: a panel's first figure must be spoken within 2.5 s of it appearing; a named person's or place's picture must be named in its scene; no picture more than 3 times.
- `npm run sheet` contact sheet of every scene, read by me, chapter by chapter, before I ask for any sign-off. I report what I looked at.

## 4. Intros are designed, not assembled

- Every video's cold open gets its own shot-by-shot storyboard (8 to 12 shots, about 75 s), approved before the cold open is voiced.
- At least half the cold open uses custom animation in the Paige 2D look (maps that fill, seats that flip, stamps, a clock, a phone post), not the body's image and stats rows. No three.js (rejected 3 Nov).

## 5. New templates (build 2 or 3 per video, keep them)

| Template | What it does | First use |
|---|---|---|
| `flipmap` | US map in the Paige style; states fill with a paint-bucket pour on their word; optional clock in the corner ticking through a night | Video 12 cold open and chapter 1 (shots 30 to 33) |
| `seats` | Hemicycle of 100 or 435 seats; seats change colour on the words; a two-thirds line can be drawn | Senate 53-47 to 54+, House 215 to about 255, veto override gap |
| `called` | A newsroom-style "PROJECTED" banner with the race and winner (no network logos) | election calls |
| `post` | A social post card (no real logo): name, handle, text typed on | Trump's Truth Social post |
| `race2` | Two counters racing to a tiny margin | Mississippi 1,764 votes, Kansas |
| `yearflip` | A calendar flipping back through years | "first in 32 years", "since 1932" |
| `split` | Winner and loser side by side, the loser fading | each flipped seat |

## Proposed Video 12 cold open (storyboard, to approve)

1. Black. A blank Paige-style US map draws in. "Texas elected a Democrat to the Senate" Texas pours blue; a SENATE stamp lands on it. "and a Democrat as governor" a GOVERNOR stamp lands beside it.
2. "No Democrat had won any statewide race there in 32 years" `yearflip` from 2026 back to 1994, stops with a thud-free stamp "32 YEARS".
3. "Then Maine fell, and North Carolina, and Ohio" the three states pour blue, one on each name.
4. "seven Republican Senate seats had flipped" `seats` hemicycle, 100 seats, seven red seats flip blue one by one.
5. "CBS News projected the House... the Senate an hour and a half later" two `called` banners, HOUSE then SENATE, with a clock in the corner jumping 10:15 to 11:44.
6. "He posted that if he had been, 'we would have won IN A LANDSLIDE!'" a `post` card types the text.
7. "Then he told CBS: 'congratulations to the Democrats...'" a phone-call card with the quote.
8. "38 percent ... the lowest approval" gauge needle drops to 38.
9. "I'll veto everything" a giant VETO stamp slams onto a bill page.
10. "What can they actually do with that?" Capitol at night, the question typed, title drop.

Chapter 1 (the night, shots 30 to 33 now) becomes one continuous `flipmap` with the clock running from 7:43 p.m. to 4:22 a.m., each state filling as it is called and a small race card for each call, instead of separate photos.

## Effort

- `flipmap`, `seats`, `called`, `post`: about a working session (3 to 4 hours of my time) to build, test with a clip and add to the catalog; then they are reused in every election or Congress video.
- Shot list for Video 12 (the whole video, about 400 sentences): about an hour, then the owner's read.
- This slows the next video by roughly half a day the first time and saves the rework the owner is doing now.
