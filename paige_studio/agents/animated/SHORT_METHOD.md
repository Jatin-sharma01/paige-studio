# The Short 15 method (owner approved, 10 Nov 2026: "brilliant, we need this kind of shorts from now onwards")

This is how every animated story Short is built from now on. Reference build: `paige_studio/animated/src/videos/mincemeat/` (Short 15, The Corpse That Fooled Hitler, file `final/..._v5.mp4`).

## The one rule
**Every shot shows exactly what the voice is saying at that moment, complete and readable, and nothing else.**
If a thing in the frame is not in the sentence being spoken, take it out. The owner judged earlier builds on this: an incomplete banner, a camera sweeping past a board just to show it, an unexplained crate, a flickering flame, scattered clutter, a wrong flag.

## What to consider before building a shot
1. **Read the sentence, list its nouns.** Each noun the viewer must understand becomes one object in the frame (a person, a document, a sign, a place). No noun, no object.
2. **One idea per shot, one cut per idea.** A cut lands on the spoken word that starts the idea (`at("word", nth)`). 12 to 16 shots for a 60 s Short, about one cut every 3.5 to 5 s. Never faster than one cut per 3 s.
3. **Put the words in the world.** Names, dates, places and documents are signs, nameplates, cards, boards, drawn as in-world planes (`sign(...)`, `item(...)` in `sets.ts`). They are complete (nothing cut by the frame edge), large (at least a quarter of the frame width), and have strong contrast. No floating subtitles for facts.
4. **Make each thing appear on its word.** A pop (scale 0 then a small overshoot to 1 over about 8 frames) on the spoken word: `pop(at("word"))`. Items are hidden until their word. This gives motion and tells the eye where to look, without moving the camera.
5. **Show the thing, not a stand-in.** The ring receipt shows a ring, the ID card shows the name written on it, the "?" bursts only where a question is asked. No generic filler (random coins, buoys, rocks, crates, lamp posts, flags of the wrong country).
6. **People are generic cartoons (no likenesses).** A nameplate carries the identity (HITLER, EWEN MONTAGU). Passers-by and crowds only when the sentence is about a crowd (soldiers marching, a street).
7. **Facts first.** Every sign text comes from the script and `sources.md`; do not add dates or names the voice does not say.

## Camera
- **Calm and wide.** Vertical fov 46 to 56. Never zoom in on a detail the sentence is not about.
- **Mostly still.** Two keys only, a small drift (push in 1 to 1.5 m or glide 1 m) with soft easing, no roll, no swoops. The motion comes from things appearing and people walking, not from the camera.
- **Frame the tableau, not the room.** Whole banner, whole document, whole stone. Check the frame edges: nothing the sentence names may be cut.
- **Where to put things (portrait 9:16).** Frame width is about 0.52 times the distance to the object and height about 0.93 times it. Aim the camera slightly high (look point above the subjects) so subjects sit in the lower 60 % of the frame and the caption band (about 65 % down) stays free.
- **Desk shots:** camera about 4 m above, looking down, at 50 fov; items laid out flat, one column or two, big. One shot per sentence about documents.
- **Street, beach, hills:** camera at eye height (1.2 to 1.8 m), far enough back that the person and the sign are both complete.
- **Convention:** camera looks along +z; +x appears on screen LEFT.

## How to build a Short (order)
1. Script, voice, words (`<name>_words.py`) as in `WORKFLOW.md`.
2. Write the shot list as a table: shot, the sentence, the nouns, the one tableau, the words that make things pop. Do this BEFORE any code.
3. Build the places in `sets.ts` with only the objects the list needs; one function `anim(id,f,a)` that shows or hides and pops things per shot.
4. Cast (`stage.ts`): only people the sentence needs, `from:` to delay arrivals.
5. Camera keys in `story.ts` (`CAMS`).
6. **Check with stills before any render:** `node scripts/stills.mjs <Comp> <prefix> <frames> 0.4` then `python scripts/montage.py`. Look at EVERY shot at the start, middle and end of the shot. Ask: is each noun there, complete, readable? Is anything in the frame that the voice does not say? Fix, repeat.
7. Only on the owner's say-so: full render `MB=2 CRF=12 node scripts/render.mjs <Comp> out/x.mp4 1.3333333333333333`, then `python scripts/bench_short.py <label> <mp4> ../agents/animated/benchmark/<label>.json`.

## Numbers (a guide, not a target)
Short 15 v5: camera median 1.2 px per frame, picture change 2.3, 12 cuts, 61.5 s. Rick's Clips is a ceiling for motion, not a target: do not chase his camera speed. Relevance beats motion.

## Pitfalls we hit
- Hidden objects declared after use (`const pop` used before it is defined inside the same closure) crash the render.
- Text planes need `alphaTest 0.5` or they show black squares; desk items need `rotation.x = -PI/2`, `rotation.z = PI` to read from the camera.
- The `crowd()` helper walks people through the frame; leave it out unless the sentence is about a crowd.
- Check that background clutter scatters (`SC(...)`) are not added to new sets: they were removed from the desk, sea and beach for relevance.

## Walking (added 11 Nov 2026, owner: "walking sideways, walking backwards")
- The person art has a front view, a side view and (since 11 Nov) a **back view** (`back: true` in `toon.ts` `bodyFront`: no face, hair or cap all round, no tie or buttons; `cast.ts` `viewOf` picks it when the walk is away from the lens). Before that, anyone walking away from the camera was drawn in side view and looked like they walked sideways or backwards.
- Choose the walk by direction: away from the lens = back view, toward the lens = front view, across the picture = side view facing the way they move.
- The walking cycle follows the ground covered (one cycle per 1.15 m), so feet do not skate. Use `goT(...)` (walk between two frames, standing before and after) for a walk that starts on a word; `go(...)` spreads the walk over the whole shot.
- Signs on posts: the board must be in front of its mast (put the board 0.15 m nearer the lens and end the mast at the board's bottom edge).
