# Animated story Shorts: the workflow

## HOW TO BUILD THE PICTURE: read `SHORT_METHOD.md` first (owner approved 10 Nov 2026)
Every shot shows exactly what the voice says, complete and readable, nothing else. Calm wide camera, things pop in on their spoken word, words live in the world as signs and cards. Reference: Short 15 v5.

## QUICKSTART (read this first, do not go searching the repo)

Status (4 Nov 2026): Shorts 1 to 4 are built and shipped. Short 5 is "What If the Moon Vanished" (script approved 4 Nov; voice take 1 aligned; picture built and sound mixed, owner said the sound is good on 4 Nov; owner said the edit is final and the 2K render is in the Short's final/ folder, not uploaded yet). `CLAUDE.md` section 4 (Shorts cut from the long video) is unchanged: this is a second, separate kind of Short.

**Where everything is. Use these paths; do not search.**

| What | Path |
|---|---|
| Rules, benchmark, look gaps | `paige_studio/agents/animated/` (`WORKFLOW.md` this file, `RICK_BENCHMARK.md`, `LOOK_GAPS.md`, `benchmark/*.json`) |
| Code package (own `package.json`, React 19, three.js) | `paige_studio/animated/` |
| One video's code | `animated/src/videos/<name>/` (`story.ts` shots and camera, `stage.ts`, `sets.ts`, `cast.ts`, `grade.ts`, `words.ts` generated). Newest and best template: `realmoney/` (Short 4). Older: `salad/`, `rats/`, `poyais/`. |
| Compositions are registered in | `animated/src/Root.tsx` (add one line per Short) |
| Script and sources | `01_ACTIVE_PRODUCTION/Animated Shorts/NN - Title/` (`SCRIPT.md` or `script.md` + `sources.md`; `final/` holds the MP4 and `shorts_upload.md`) |
| Voice, aligned words, levels | `paige_studio/projects/<project>/audio/` (`voice.tight.wav`, `voice.tight.words.json`) |
| Per-video scripts | `animated/scripts/<name>_words.py` (words.ts and captions from the aligned voice), `<name>_mix.py` (voice, music, effects to -14 LUFS) |
| Shared scripts | `animated/scripts/`: `voice_takes.py` (voice several takes and score them), `render.mjs`, `stills.mjs`, `short_qa.py`, `measure.py`, `bench_short.py`, `bench_voice.py` |

**Camera rule (owner, 6 Nov 2026: "keep the camera angles on the subject or what we are talking about at that moment", "the camera is slow to reach it", "camera going inside the buildings"):**
- Every people shot lists **beats** in `story.ts` (`BEATS[shotId]`): the frame a phrase starts on, who it is about (role ids from `CAST` in `stage.ts`) or a fixed point, and a size (`close`, `med`, `wide`, or `d` and `fov`). `animated/src/videos/autocam.ts` computes the camera from them: it starts moving 46 frames before the phrase, has arrived 8 frames before it, and holds with a very slow push in. `world.ts` calls `autoCam`; the hand-placed `CAMS` are only the fallback before the first beat and for shots without beats.
- Hand-placed `G()` glides now arrive a quarter of a second BEFORE the word (they used to arrive half a second after it), and the orbit in `dolly` is capped at 0.9 m (an orbit round a far look point swung the camera through the walls at 9 s in Short 9).
- Never put the camera on a line through something that moves (a streetcar, a crowd): fix the look point instead of following the actors when they run toward the lens.
- Two flat floors at the same height flicker (Short 11's track and field): raise the top one by 3 cm.
- **After every Short run `python scripts/review_frames.py <Composition> <project> out/review/<name> 0.3`** and look at the sheets: one frame per phrase with the words under it. For each frame ask: is what the narrator is talking about in the middle of the picture, in focus, with nothing between it and the lens? Fix, re-run, and only then send the preview.

**To make a new Short (copy Short 4, do not start from nothing):**
1. Facts and script into `01_ACTIVE_PRODUCTION/Animated Shorts/NN - Title/`. ✋ owner approves the script.
2. Voice: `python scripts/voice_takes.py <script_tts.txt> <out folder> [takes] [speed]` from `paige_studio/animated`. **Speed 1.4 from Short 7 on (owner, 6 Nov 2026: Shorts must sound natural, with pauses like the long videos); 1.5 was Shorts 1 to 6.** Profile hope. At 1.4 with natural pauses expect about 3.1 words a second, so write 150 to 185 words for a 50 to 62 s Short. Voice Studio (the desktop app) must be open: the API is http://127.0.0.1:3900. Align with `agents/align`. Output goes to `paige_studio/projects/<project>/audio/`.
3. Copy `src/videos/realmoney/` to `src/videos/<name>/`, copy `scripts/realmoney_words.py` and `realmoney_mix.py` to `<name>_words.py` and `<name>_mix.py`, rename inside, register in `Root.tsx`. Run the words script, then rewrite `story.ts` (shots, camera keys, lens) and the sets and cast it needs.
4. Check with stills (`node scripts/stills.mjs`) and a 1 to 2 minute clip, never a long render: `node scripts/render.mjs <CompositionId> <out.mp4> [scale] [fromFrame] [toFrame]`. Run `python scripts/bench_short.py <label> <video.mp4> <out.json>` and `bench_voice.py` and compare with `RICK_BENCHMARK.md`.
5. Owner signs off the edit ✋, then the final render (2K, bundles on `D:/remotion-tmp`), `short_qa.py`, mix, publish the MP4 to the Short's `final/` folder with `shorts_upload.md`.

**Current targets for new Shorts (owner, 4 Nov 2026: Short 4's camera is too fast and the colours need work):**
- Camera: median 4 to 5 px a frame (Short 4 was 6.6, Rick 9.2), fewer than 7 moves per 10 s (Short 4: 9.1), glides 36 to 48 frames, `ORBIT` in `story.ts` about a third of 0.0035. Get variety from shot size at the cuts, not from fast motion.
- Colour: shadows warm plum (Rick black point 38, 15, 28; ours 16, 8, 22 blue-black), very dark pixels under 3 % (Short 4 had 12.7 %, Rick 1.3 %), azure in the highlights (Rick), lit-surface chroma near 38.
- Voice: 3.4 to 3.6 words a second, median sentence 9 to 13 words, no pause over 0.4 s (Rick longest 0.32 s). Pace and counts are in `RICK_BENCHMARK.md`.

**Rejected reference:** `kelano86/what-if-animation` (2D SVG engine, 15 to 25 s, ElevenLabs) was cloned and removed on 4 Nov 2026. Not usable here. Ideas taken from it: slow small camera drifts, variety by shot size at the cuts, a pace check that warns on held shots.

**Topic bank (future Shorts; none researched until picked, every fact needs a source):**
- Shorts 14 and 15 (9 Nov 2026, owner: "choose any 2 and save other for next 2", topics chosen by the original test, not only survival stories): 14 Stanislav Petrov (1983 false alarm, sunlight on clouds) and 15 Operation Mincemeat (1943). SAVED for Shorts 16 and 17: Hiroo Onoda (fought until 1974; why leaflets and news looked like tricks) and the Dancing Plague of 1518 (cause still debated, say so). Facts not yet checked for the saved two. Built 9 Nov: folders `14 - The Man Who Ignored the Alarm` (project `petrov_alarm`, 26 shots, `PetrovShort`, 58.5 s) and `15 - The Corpse That Fooled Hitler` (`mincemeat_corpse`, 29 shots, `MincemeatShort`, 61.5 s); voices final at 1.4, mixes made (`scripts/petrov_mix.py`, `mincemeat_mix.py`), contact sheets checked, NOT rendered. Short 15 v3 (10 Nov, owner said v2 was too fast, too close, too many cuts): 16 shots, wider framing, no push-in, camera 6.5 px a frame, picture change 6.4, held 2.6 %, detail 5.9 (benchmark/s15c.json); v1 static and v2 too-fast kept in final/. Rule: Rick's numbers are a ceiling to stay under, not a target to exceed; keep cuts under about one per 3 s. Short 15 REBUILT 10 Nov 2026 after the owner rejected the static first version (kept as final/..._v1_static.mp4): nine places, 6 to 16 people in most scenes, a hand-placed travelling camera per shot (story.ts CAMS), writing in the world; bench vs Rick (benchmark/s15b.json): picture change 10.8 (Rick 11.8), camera 11.9 px (9.2), held 0.2 %, lit chroma 38.9 (38.6), dark 1.3 % (1.3), luma .464 (.458); still short on detail (5.1 vs 9.0) and sound range (LRA 1.5 vs 3.2). Short 15 open: the 'boring details made it believable' line is our reading, check against Macintyre/Montagu; names (Glyndwr, Cholmondeley) not listened to.
- Shorts 16 and 17 (10 Nov 2026, owner approved the scripts): 16 The Soldier Who Never Got the Order (Hiroo Onoda; folder `16 - ...`, project `onoda_holdout`, take 2 voiced at 1.4, 62.7 s) and 17 The Town That Could Not Stop Dancing (Dancing Plague 1518; project `dancing_plague`, take 3, 57.5 s). Built 10 Nov to `SHORT_METHOD.md`: pictures in `animated/src/videos/onoda/` (14 shots, composition OnodaShort) and `dance/` (12 shots, DanceShort), shot lists in each Short folder (`shotlist.md`), sound mixed (`scripts/onoda_mix.py`, `dance_mix.py`, -14.5 LUFS). Checked on stills only; NOT rendered, owner has not seen them moving. Sources are Wikipedia only (Britannica blocked); names to listen to: Onoda, Lubang, Suzuki, Taniguchi, Troffea, Vitus, Waller.
- What if the Moon vanished: Short 5, in progress.
- What if everyone jumped at once (no person; Earth would move by far less than an atom; keep for later).
- What if you never slept: Short 6, told as the true story of Randy Gardner (1963 to 1964), script approved 4 Nov 2026, voice take 1 aligned (63.3 s); picture built in animated/src/videos/awake (copy of Short 4 people engine, new rooms), sound mixed (scripts/awake_mix.py), final 2K MP4 and shorts_upload.md rendered 4 Nov in the Short's final/ folder (owner said "render it"), not uploaded yet.
- Shorts 7 to 11 (6 Nov 2026): scripts written and approved by the owner's proxy ("approve scripts on my behalf"), folders `01_ACTIVE_PRODUCTION/Animated Shorts/07 - Tuvalu Sold Two Letters`, `08 - The Flight Attendant Who Fell`, `09 - The Molasses Flood`, `10 - The Man Who Sold the Eiffel Tower`, `11 - The Emu War`; projects `tuvalu_dot_tv`, `vulovic_fall`, `molasses_flood`, `eiffel_tower`, `emu_war`; voice takes at speed 1.4 in `projects/<project>/audio/takes/`; voices FINAL for all five, speed 1.4 (6 Nov 2026, owner: "finalise it on your own"): `projects/<project>/audio/voice.tight.wav` + `voice.tight.words.json`; lengths 44.9, 56.2, 55.9, 55.6, 59.4 s; Short 8 was re-voiced after the helper's name "Honke" was read as "honky" (name removed from the spoken text). Picture status 6 Nov: Short 11 (Emu War) built in `animated/src/videos/emuwar/` (3D emus that walk, scatter and split into groups; top-down explanation shot; preview 6 sent 6 Nov; open gaps: warmth 0.34 against 0.11, picture change 5 against 11.8). **Focus and framing rule (owner, 6 Nov 2026: "camera focusing away from the newspaper"):** every shot has a subject (the first role in `CAST[id]` in `stage.ts`, exported as `subjectAt`); `world.ts` leans the camera look point toward it when it is within 6 m and puts it in the upper half of the frame, so the lens focuses on the subject and held cards stay above the captions. Shorts 9, 10, 11 have it; Short 6 does not. Short 9 (molasses) built in `animated/src/videos/molasses/` (preview 4 sent 6 Nov: dark pixels 1.2 %, saturation 0.51, brightness 0.46 against Rick 1.3 %, 0.50, 0.46; warmth 0.02 against 0.11 is the open colour gap; picture change 4.2 against 11.8 is the open movement gap). Short 10 (Eiffel) built in `animated/src/videos/eiffel/` (copy of the Awake engine; composition `EiffelShort`, scripts `eiffel_words.py`, `eiffel_mix.py`), preview 1 sent, no sign-off, no final render. Shorts 7, 8, 9, 11 not built. Open source checks are listed at the top of each `sources.md`. The newest template for new Shorts is `awake/` (soft textures, shutter blur via `MB=2`, roll and shut support in `stage.ts`).
- Shorts 12 and 13 (8 Nov 2026, owner: Short 8 is the format that works, bring in more like it): 12 The Girl Who Landed in the Jungle (Juliane Koepcke, LANSA 508) and 13 The Man Who Survived Both Bombs (Tsutomu Yamaguchi). Scripts fact-checked against Wikipedia; voices final at 1.4 (56.1 s and 56.0 s); picture built in `animated/src/videos/koepcke/` (29 shots) and `yamaguchi/` (27 shots), compositions `KoepckeShort`, `YamaguchiShort`; mixes made (`scripts/koepcke_mix.py`, `yamaguchi_mix.py`); contact sheets checked; NOT rendered (owner has not said render). Pattern that worked: one person, an unbelievable true survival, a card for every fact, then "You see" and the mechanism.
- Rejected: teleportation and brain storage (Rick's Clips already did it).
- Format rule for "what if" topics: a real-science story, not fiction. Rick's pure-fiction Short did worst (422,000 views against a 6.7 million median).

This is a second kind of Short: an original 40 to 65 second cartoon story, drawn from code, with 2D characters in a 3D world. It is not cut from a long video.

The method comes from Mr Omni's free skill: https://github.com/mromidev/claude-animated-shorts (MIT code; its reference frames are for style study only). The look it measures is the Rick's Clips channel (https://www.youtube.com/@RicksClips3000). Read the repo's `SKILL.md`, `references/STYLE_BIBLE.md` and `references/reports/` before building. Where the style bible and `reports/motion.md` disagree on the camera, `motion.md` is the corrected one.

Copy the method, the formula and the look. Topics, scripts, characters, shots and voice are always our own. Never publish his frames or name his channel in a video or description.

## What the numbers say (yt-dlp, 1 Nov 2026)

Rick's Clips: 146 Shorts, about 344 million views, 126,000 subscribers.

| Group | Shorts | Median views |
|---|---|---|
| Newest 24 (7 Oct to 1 Nov 2026) | 24 | 6.7 million |
| All older Shorts | 122 | 489,000 |

The newest 24 hold about 171 million views, half the channel, at close to one upload a day.

| Length (newest 24) | Shorts | Median views |
|---|---|---|
| Under 40 s | 3 | 293,000 |
| 40 to 49 s | 5 | 7.9 million |
| 50 to 59 s | 5 | 6.8 million |
| 60 to 69 s | 10 | 7.2 million |
| 70 s or more | 1 | 422,000 |

Small sample: read it as a pattern, not a law. Target 45 to 65 s.

## How to choose a topic

Winners are a true-sounding mechanism wrapped in a person with stakes:

- The Ancient Jar That Warned an Empire: 30.4 million
- The Job Nobody Wants in Japan: 15.6 million
- The Window That Breaks Japan's Gambling Law: 13.0 million
- Your Brain's Secret Idea Zone: 12.9 million
- Why Humans Can't Pick Random Numbers: 7.9 million

Weakest of the 24:

- The Science Behind Slot Machines: 100,000 (plain explainer, no person with stakes, no paradox)
- How Painkillers Actually Work: 293,000 (opens on a question, no story)
- Every Memory Has a Price: 422,000 (pure fiction, 78 s)

A topic passes only if all of these are true:

1. The first sentence can state a paradox as plain fact, with no setup.
2. There is one physical cause and effect that can be shown on screen.
3. One everyday analogy explains the mechanism.
4. It ends on a twist that fits in one or two short sentences.
5. The facts have sources (`CLAUDE.md` section 2).
6. His channel has not told it. Check his full list first, as the tutorial's author did when he threw out a topic that one of the 20 reference Shorts had already covered.

## Script formula

- Length: about 3.7 words a second, so 170 to 240 words. No intro, no outro, no call to action. The voice starts on frame 1 to 4 and the video ends on the last word.
- Beats: paradox hook, setting in one or two lines, three to six beats of escalation (others doubt or mock), a mystery beat, the pivot "You see," into the real mechanism with an everyday analogy, then an ironic payoff.
- The best joke should be a researched fact, such as "Luckily the river was only two feet deep. Unluckily the river was only two feet deep."
- Modes: story (third person, present tense) or "Imagine you're..." (second person).

### Our fact rule on top

Rick's stories include invented scenes and at least some look made up outright. Ours do not. Every event, number, date and named person must be sourced. An unnamed bystander may be illustrative. A real person never gets invented lines.

## Pipeline

Each step is from the repo's `SKILL.md`. ✋ marks a stop for the owner.

1. Topic and facts, with sources at the top of `SCRIPT.md`. ✋
2. Script. ✋
3. Voice and word timings, hand-fixed, because everything is timed to the words.
4. Shot plan in `story.ts`: shots, light per beat, camera keys, impact kicks, lens blur. Reactions land 0 to 3 frames before their word.
5. World: lights, painted textures, buildings and props.
6. Characters: flat drawn cards lit by the scene light, about 3.5 heads tall, thin limbs, frequent blinks.
7. Post: ink, lens blur, bloom, tone map, grade.
8. Sound: synthesised effects and original music ducked under the voice. Lock picture timing first.
9. Stills beside reference frames, scored by a fresh agent with numbers and a fix list. Fix, then repeat. ✋
10. Final render, frame-by-frame QA (`short_qa.py`), mux with the mix. ✋

To match a look, follow his loop: measure the reference first, give one agent one topic, give each building agent its own files, merge, verify. Measure, never give opinions.

## Where this differs from the repo

| Item | Repo | Ours | Why |
|---|---|---|---|
| Captions | None (its author's own rule) | One word at a time, white bold with a black outline, lower middle | Rick's Shorts all use them, and matching Rick is the goal |
| Sound | Its effect set | Check against the owner's removed sounds: no thud, stamp, game blips, or sound on slam text | Owner's earlier decision on Paige videos; ask if a story needs an impact sound |
| Final check | Opus max agents | Short clips first, no long renders | Owner's rule |

## Where this differs from our cut-down Shorts (`agents/shorts/SHORTS.md`)

No hook title band, no progress bar and no end card, because Rick's have none. The link back to a long video goes in YouTube Studio's Related video setting.

## Checklist from the tutorial's transcript

Check each point on every Short. Where the tutorial and `references/reports/motion.md` disagree, the report's measurement wins; the tutorial says so itself.

**Topic and script**
- Check the channel has not already told the story.
- Check every fact before writing a word. The depth of the river became the best joke in his short ("Luckily... Unluckily..."), so look for a researched fact that lands as a joke.
- First line is a paradox, with no intro or setup. Then it escalates, then the pivot, then the payoff. 14 of his 20 flip into the explanation with "You see".
- Almost four words a second, basically no dead air.

**Picture**
- Flat characters, but lit like they exist in the world: they catch the key light and cast shadows.
- Real 3D world traced with black ink lines, on almost three out of four edges.
- Heavily saturated colour, warm highlights, cool blue shadows. No pure black anywhere. Sunset shadows are purple, never brown.
- The light follows the story: warm and bright for the setup, deep night blue right as the explanation begins.
- The camera almost never cuts. 12 of his 20 have one hard cut or none: the camera travels into the next moment.
- Camera glides take about 23 frames, slow in and slow out, and it is moving in 65% of frames, slowly pushing in.
- Backgrounds blur so the eye goes to the character. Wood and stone look hand painted, with grain and dark gaps.
- Bodies 3.5 heads tall, thin arms and legs.
- His world used 37 free 3D models plus textures painted by code, and his cast had 14 faces. Detail comes from real props, not just paint.

**Method**
- Tiny things make it feel real: micro animations, small camera moves, shading. They only show when you study every frame at 30 fps.
- Measure, never ask for an opinion: "You can't recreate an opinion. You can recreate a number." `scripts/measure.py` does this for tone and colour.
- Check stills before any video. His stills caught a camera inside a house, teal trees and a chain across faces.
- Put a frame beside the original and say plainly what looks cheap.
- His look pass: 7 agents measuring (colour, ink, light and shadow, textures, characters, depth and framing, motion), 1 on sound, 4 rebuilding (camera, world, characters, final look), each with its own copy and its own files. "Don't just split the jobs, split the files."
- Check your own notes. His first measuring tool was wrong about the camera, and his note about egg-shaped heads was backwards.

**Claims that do not match what he shipped**
- He says the repository has 5,000 reference images. It has 38 frames and 20 contact sheets (1,200 frames).
- He calls the result as polished as it gets. His own final scores in `SKILL.md` are 5 to 7 out of 10.

## Mistakes from the pilot

- Shots the camera travels through must share one camera key list and one sun, or the picture snaps at the join. Run `scripts/short_qa.py` and look at the frames either side of every flagged jump.
- Shots tied to words: if a word is spoken twice, name which time (`at("capital", 2)`). A glide tied to the first time pushed the camera past the whole cast in Short 3.
- Listen for holes, not only missing words. Whisper heard every word at 1:08 while the owner heard one missing: a 0.55 s gap followed by a rushed "two and a half". Scan word gaps, and re-voice the sentence rather than trust the transcript.
- Whisper showing a word with zero length (the opening "A") means it was swallowed.
- No sound effect on a word, and none under a fast phrase.
- After any splice, compare the whole voice with the script again. A cut clipped "card" to "car" the first time.
- Never wave away a flagged jump as intended without looking at the frames each side of it. In Short 3 the walking card dropped the dress and the case, and a shot with no sky snapped instead of dissolving.
- Before the final render, look at every on-screen card at its peak, large enough to read: is the whole text inside its box, is the box inside the frame, and is anything in front of it? Short 3 had all of these: one card off the top of the frame with text too wide for its box, one behind a character, a sign cut off at the side, and a loan card with coins across its text.
- Whisper can invent a repeat on the whole mix ("anything, thing" at a low score). Cut the phrase out and run it again, on the voice alone as well, before re-voicing.

- Short 5 (4 Nov 2026): flat skies and a flat sea give almost no picture change (0.85 against Rick's 11.8), and `bench_short.py` camera speed is unreliable on flat backgrounds (read 21 px a frame on a slow camera). Slow the camera, but put the movement into the picture: drifting cloud and nebula layers, textured sea, dust with parallax, spinning planet. Preview 3 reached 2.0 with those. Preview 4 added a drifting rock field, Sun rays, a pier, boat, gulls, palms and a lighthouse beam and reached only 2.2: small moving objects barely move the whole-frame number, so on a slow camera the picture change stays low (Short 4's fast camera over detailed surfaces gave 8.6). The owner must choose between a calmer Short and a camera nearer 4 to 5 px a frame. Raw numbers: `benchmark/s5_preview1.json` to `s5_preview3.json`.

- Short 6 (4 Nov 2026): the background "flickered" while the camera moved. Cause: fine, high-contrast texture (floor boards with nails and grain, rug diamonds, wood panelling) strobes when it moves several pixels a frame. Fixes: soft textures (wide boards, faint gaps, no nails, rug without diamonds, flat panelling), slower glides (56 to 64 frames), and shutter blur: `MB=2 node scripts/render.mjs <comp> <out.mp4> <scale>` renders at 60 fps and blends frame pairs back to 30 fps (only for compositions that read `useStoryFrame`, i.e. Awake). `STILL_FMT=png` in `scripts/stills.mjs` gives lossless stills; `CRF=n` sets render quality. To find flicker: count pixels that swing up then down by more than 8 levels in consecutive frames and map where they are.

## Known gaps before the first render

- **Code location:** `paige_studio/animated/` is a separate package, because the skill's 3D packages need React 19 and the long-video engine is on React 18. The repo's clone is in `animated/reference/`, not committed. The bridge template renders stills there at about 3 s each on the RTX 5070 (tested 1 Nov 2026). `tsc` reports type errors at `Bridge.tsx` lines 68 to 72 (React 19 types); rendering is not affected.
- **Props:** the 26 Kenney CC0 models are not in the repo and not downloaded. `loadKit` in `world.ts` swallows a failed load, so a missing prop disappears with no error, though the browser log shows a 404.
- **Disk:** each Remotion bundle copies `public/` into temp, and the author reached 110 GB over 4 rounds. C: has 62 GB free, so `animated/scripts/stills.mjs` keeps bundles in `D:/remotion-tmp` (174 GB free). Final renders must do the same.
- **Voice speed:** this format uses 1.5 (owner, 1 Nov 2026, by ear), about 3.47 words a second, profile hope, 64 steps. Long videos stay at 1.1. Do not change it to hit a length: write a 45 to 65 second Short at 155 to 225 spoken words, counting numbers as they are said.
- **Worlds:** the template only contains a bridge and a town. Each new setting needs new sets, so build sets that can be reused.
- **Expect less than a perfect match:** the author's final self-scores were 5 to 7 out of 10 in each area after 4 rounds, and he allowed 10 hours for the first short. Rick's look also includes things the template doesn't have, such as full ships and storm seas.

- 7 Nov 2026: Short 11 (Emu War) PARKED, not for upload (owner: dam reads as a lake). Shorts 7 and 8 pictures built from the Eiffel engine in `animated/src/videos/tuvalu/` (island, office; composition `TuvaluShort`) and `animated/src/videos/vulovic/` (sky, cabin, snowy wood, ward; `VulovicShort`); words and mix scripts `tuvalu_*.py`, `vulovic_*.py`, `public/<name>/mix.wav` made; stills reviewed, NOT rendered. Short 8 lying-down scenes use the sit pose. Studio: delivered projects now have Clear files / Remove buttons (`npm run clean <name> --purge [--apply]`, `--purge-all`).

## Before any animated Short goes to the owner (rules from the owner, 7 Nov 2026, after Short 7)

1. **Look at the whole Short first.** Run `python scripts/contact.py <Comp> out/review/<name> <frames> 15 0.25` (from `animated/`; a still every half second with its time) and read every sheet. Not a sample: every part. Fix, re-check, only then hand over.
2. **The camera frames what the words are about, not the face by default.** If the narrator says letters, a sign, a map, a screen or a number, that thing is inside the frame (use `at:` and `d:` beats on the board or screen, `lift:` to keep it out of the caption band). Do not zoom in on the character every time. A close-up on the face is only for a reaction.
3. **No translucent cards.** Cards and boards are opaque cut-outs (never `soft: true`): nothing from behind may show through them. Words live in the world on boards on poles, signs, screens, never floating in front of a face.
4. **Nobody holds something invisible.** Pose `show` (both hands up holding a sheet) is only used when a real item is drawn in the hands (`prop: ["hold", name]`). Otherwise use `pockets`, `hips` or `shrug`.
5. **Many shots.** Rick cuts constantly; our nine-shot Shorts were too still. Target 15 to 20 shots in 45 to 65 s (a new shot about every 2 to 4 s), each a different angle, place or subject. Pick topics that have several places, objects or scenes to cut between; a topic that can only show one person standing is not chosen. Plain cuts, no cross-fade (it ghosts).
6. **Colour.** Check it against `RICK_BENCHMARK.md` (lit chroma 38.6, warm plum darks, azure in the brights). If a Short is already at the benchmark, push the colour further. Set new benchmarks: experiment each Short with one new thing and write down what it measured.
7. **Read `rules/MISTAKES.md` and this list before planning**, and add every new mistake there the same day.
