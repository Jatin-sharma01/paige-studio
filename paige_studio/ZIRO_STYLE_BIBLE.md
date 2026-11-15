# Ziro-format style bible and production workflow

**Read this first if you are any AI or person working on Paige history videos.** It replaces guesswork about "the Ziro look" with measured numbers, a fixed catalogue of shot templates, and a station-by-station workflow. If a later section of this file and an older history doc disagree, this file wins. `CLAUDE.md` still wins over everything.

Owner's decision (11 Nov 2026): Paige history videos adopt this format wholesale. Existing templates and code may be replaced where they do not fit. Paige stays as the host. The goal is the same format, made better: better characters and more depth in scenes.

## 0. Ground rules

- **Copy the format, draw our own art.** Shot types, pacing, layout, palette logic, map treatment, rig design, transitions and sound placement are matched to the numbers here. Every character, set, prop and icon is our own drawing. No traced frames, no redraws of his scenes, none of his footage or audio in a shipped video. Study redraws stay in `out/` and never ship.
- **Paige replaces his presenter.** His host is a stick figure with a straw hat and spear. Ours is Paige, standing in the same place and doing the same job (section 4).
- **Facts follow `CLAUDE.md` section 2.** This file is about picture and sound only.
- **Who does what.** Design, templates, art and scene authoring: Claude. Research, script, filling the beat sheet, running checks: Codex. Sign-offs: the owner.

## 1. Reference pack (local, not in git)

| Video | File at repo root | Source | Study folder |
| --- | --- | --- | --- |
| Ancient Egypt, 51:35 | `The ENTIRE  History of Ancient Egypt in 51 minutes [NO AI].mp4` | 1080p30 | `out/ziro_study/egypt/` |
| Turkmenistan, 39:21 | `The ENTIRE History of TURKMENISTAN in 39 minutes.mp4` | 1440p60 | `out/ziro_study/turkmenistan/` |
| United Kingdom, 37:40 | `The Entire History of the United Kingdom in 37 minutes.mp4` | 1440p60 | `out/ziro_study/uk/` |

Each study folder holds `shots.csv` (one row per shot), `sheet_NN.jpg` (one thumbnail per shot, 48 per sheet), `thumbs/` (a 320×180 frame every 1/3 s), `frames.npz` (per-frame metrics), `summary.json`, and `audio.json` plus `transcript.txt` when the audio pass has run. `out/ziro_study/detail/` holds full-resolution frames and dense transition strips. Codex's earlier Egypt-only study is in `out/ziro_workflow/` and `out/obama_bailout/ziro_reference/`.

Re-run or add a video (from `paige_studio/`, about 2 minutes per video without audio):

```powershell
python agents/reference/study.py "..\<video>.mp4" out/ziro_study/<name> --audio
```

**Coverage and limits.** All three videos (128.6 minutes) were measured end to end by the script at 30 frames per second (shot boundaries, change events, colour). By eye: 7 of the 29 shot sheets (336 shots), plus Codex's 25 Egypt sheets, 3 full-resolution frames and 2 transition strips. Shot detection is automatic and will have some false cuts and misses. Type shares marked "by eye" are estimates from the sheets viewed, not counts. Anything marked **[UNVERIFIED]** must be checked before it is treated as a rule.

## 2. Measured numbers

| Measure | Egypt | Turkmenistan | UK | Our target |
| --- | --- | --- | --- | --- |
| Length (min) | 51.6 | 39.3 | 37.7 | 40+ |
| Shots | 465 | 402 | 467 | about 11 per minute |
| Shots per minute | 9.0 | 10.2 | 12.4 | 10 to 12 |
| Shot length, median (s) | 5.8 | 5.5 | 4.3 | 4.5 to 5.5 |
| Shot length, 10th to 90th percentile (s) | 1.6 to 12.4 | 2.0 to 9.9 | 1.4 to 8.4 | 1.5 to 9 |
| Longest shot (s) | 31 | 24 | 27 | 25, and only with changes inside |
| Shots over 12 s | 52 | 22 | 12 | under 15 per video |
| Shots under 1 s | 27 | 17 | 34 | fine as beats in a run |
| Seconds between any visible change (cut or in-shot pop) | 2.5 | 3.3 | 2.7 | 3 or less |
| Shots with no change inside | 46% | 61% | 66% | n/a |
| Hard cuts, share of all shot changes | 94% | 95% | 93% | 93 to 95% |
| Whip-blur transitions | 9 | 18 | 28 | 15 to 30 per video |
| Time on the grey studio | 26% | 34% | 30% | 30% |
| Studio blocks: median length (s) | 8.6 | 6.2 | 5.1 | 5 to 9 |
| Scene/map blocks between studio visits: median, 90th pct (s) | 22, 54 | 10, 34 | 10, 27 | 10 to 20, never over 60 |
| Slow push-ins on shots of 2.5 s or more | 15% | 9% | 25% | 15 to 25% |

Reading the table: the newer videos (UK is the fastest) cut quicker, hold long shots less, and visit the studio more often for shorter stays. Aim at the UK column.

**The camera is mostly locked.** Roughly 80% of shots do not move at all. When the camera moves it is a slow push-in of 1 to 2.5% per second, 4 to 14% in total over the shot, used mainly on maps, photographs and wide scenes. Pull-outs are rare (14 in Egypt, 1 in the other two together). There is no parallax and no handheld shake. Change comes from cutting and from things appearing inside the frame, not from camera moves.

## 3. The format in one paragraph

The video alternates between three "places". **The studio**: a flat grey screen with the host on the left and one exhibit on the right (a photo, a chart, a prop, a guest character, a word). **The map**: satellite terrain with a coloured region, pins and hand-lettered labels, often with the host's head in the bottom-right corner. **The scene**: a flat-colour cartoon set with two to twelve small characters acting out the sentence, with a hand-lettered label or speech line. Real paintings and photographs appear as full-frame cut-ins or as cards in the studio. Each sentence gets its own picture; a place is rarely held for more than 20 seconds without cutting away.

Shot mix, by eye from 336 shots: studio about 30% of time (measured), maps about 15 to 20%, cartoon scenes about 35 to 40%, real images full-frame about 5 to 8%, title/chapter/text cards about 3 to 5%.

## 4. Shot catalogue

Every shot in an episode must be one of these. A beat-sheet row names the template and fills its slots. New templates are added here first, by Claude, never invented in a beat sheet.

### Studio family (grey backdrop `#c3c3c3`, host on the left third)

| ID | Name | Slots | Seen in reference |
| --- | --- | --- | --- |
| S01 | Host alone | pose, expression, optional word | Host mid-left, often for under 1 s before an exhibit pops in |
| S02 | Host + image card | image, caption, optional date tag | Portrait or artefact on a rounded card right of centre, soft shadow, caption below in colour |
| S03 | Host + two cards | two images, two captions | Side by side, second pops after first |
| S04 | Host + prop | prop drawing, label | Single drawn object (standing stone, tooth, trophy, water drop) |
| S05 | Host + guest | guest character, name label | One or two scene characters standing on the grey, scaled to host |
| S06 | Host + chart | bars or scale, title, values | Hand-drawn bar chart with pastel bars; ranking bar; count with icon ("400 skilled craftsmen") |
| S07 | Host + document | parchment/scroll/newspaper/certificate, heading, stamp | "BANNED" list, "WORLD RECORD" certificate, treaty page, "Daily News" |
| S08 | Host + icon row | 2 to 4 icons, labels, optional red X | "gas money / marble", crossed-out items |
| S09 | Host + word | one phrase, colour | "REMEMBER THIS", "the ONE thing ?", "WEIRD" |
| S10 | Host + comparison | two panels or flags, labels | Scotland/England parliament cards, three flags, EU badge vs flag |
| S11 | Host + screen | TV, phone or blackboard frame with a mini scene inside | "State TV", chalkboard "THE SEA" |
| S12 | Mascot countries | country shapes with eyes and stick limbs, labels | Turkey and Turkmenistan talking |

### Map family (satellite terrain, section 7)

| ID | Name | Slots |
| --- | --- | --- |
| M01 | Locator | view, one label, optional date tag |
| M02 | Region highlight | view, polygon, colour, label |
| M03 | Pins | view, 1 to 6 pins, labels appearing in spoken order |
| M04 | Route | view, path, moving marker or arrow, label |
| M05 | Territory change | view, polygon states with dates |
| M06 | Map + host head | any of the above with the host's head and shoulders bottom-right, mouth open, about 16% of frame width |
| M07 | Map + inset | map with a picture card or character badge pinned on it |
| M08 | World overview | whole-globe view with several labels or pins popping |

### Scene family (cartoon sets, section 6)

| ID | Name | Slots |
| --- | --- | --- |
| C01 | Establishing set | set, time of day, label |
| C02 | Two-hander | set, two actors, action, optional speech line |
| C03 | Leader + crowd | set, lead, row of 5 to 12, shared reaction |
| C04 | Interior audience | room set, seated/standing ruler, visitor(s), guards |
| C05 | March/army row | ground, repeated soldiers or animals, direction |
| C06 | Sea/ships | water band, 1 to 20 ships, weather state |
| C07 | Object in landscape | sky + ground, one landmark (statue, monument, building), label |
| C08 | Night/dusk event | dark gradient, silhouettes, glow (fire, candles), text |
| C09 | Cross-section / diagram scene | cut-away ground, labels, counter |
| C10 | Spotlight | existing scene dimmed with a circular light on one actor, label |
| C11 | Same set, next beat | reuse of the previous set with one actor/prop state changed |

### Real-image and card family

| ID | Name | Slots |
| --- | --- | --- |
| R01 | Full-frame photograph or painting | image, slow push-in, small caption or date tag |
| R02 | Dark fact card | dark navy/charcoal screen, one white sentence, small drawn motif (candles) |
| R03 | Date-over-photo card | photo dimmed, dark rounded box with date and one line |
| T01 | Cold-open title | "THE ENTIRE HISTORY OF" small caps over a big coloured title, on a simple scene |
| T02 | Chapter scroll | chapter number, title, which medallion is lit (section 8) |

## 5. Host: how his presenter works and how Paige fills the role

Measured on 1440p frames, converted to 1080p.

- **Size and place.** In the studio the host is about 48% of frame height, centred near 19% from the left. On maps only the head and shoulders show, bottom-right, hat about 18% of frame width.
- **Build.** Stick limbs about 6 px thick at 1080p, round head with a 2 to 3 px outline, dot eyes, short brow strokes, a large open mouth while speaking. Dark warm outline `#28201c`, never pure black.
- **Signature items.** One big silhouette shape (the hat), one prop that anchors the hand (the spear), one diagonal accent colour (red strap).
- **Acting.** One arm points toward the exhibit; mouth alternates open and closed with speech; brows change with tone. He does not walk. Pose changes are instant swaps, not tweens.
- **Paige rules.** Paige stands in the same slot at the same scale, faces the exhibit, and points at it. She needs: mouth open/closed/wide, four brow states, point-right, shrug, both-arms-up, hand-to-chin, and a head-and-shoulders crop for maps. Keep her approved art; thicken or simplify only if she reads weaker than the reference at phone size.

## 6. Cast and sets

### Scene characters (not the host)

- A different build from the host: **large round head (about a third of body height), solid coloured tunic body, thin stick legs with oval feet, tube arms with round hands.** Outline about 4 px at 1080p.
- Identity comes from swappable parts: hair, beard, hat or helmet, tunic colour and trim, one held prop. Faces are dot eyes, brow strokes, a small nose stroke and a mouth shape.
- Standing height in a room set is about 35 to 40% of frame height; background guards are smaller to suggest depth.
- Crowds are the same rig repeated with varied tunic colours, in one or two rows, reacting together (arms up, turning).
- **Rig to build:** one body with slots `head / hair / facial hair / headwear / torso / trim / prop / arm pose (8) / expression (8) / facing (front, three-quarter, side)`. A character is a row of slot choices in a cast file, so a beat sheet can ask for "roman_soldier_02" by name.

### Sets

- Flat fills, a 2 to 3 px dark outline on structures, no texture, no gradients except skies and night scenes.
- **Exterior recipe:** sky gradient band, one or two soft hill/dune shapes, a ground band, 2 to 4 white puff clouds with a faint outline, a sun disc in a top corner, then the landmark.
- **Interior recipe:** one-point-perspective box: back wall, two side walls, ceiling and floor with a rug; one colour accent (window, banner, throne); a ceiling beam with a repeated ornament.
- A set is drawn once and reused across the episode with different actors and one changed prop (C11).
- Example room palette measured: side wall `#cfb994`, ceiling `#beaa89`, floor `#a8754a`, beam `#7a5133`, rug `#a8332c` with trim `#ecb348`, window `#2f7bb9`, niche `#c99f6f`, stud `#31a8a4`.

### Where we go further than the reference

His scenes are flat: one plane of actors against a backdrop, no shadows, little overlap. To be better without leaving the format:

1. **Three planes in every scene:** a foreground element cropped by the frame edge, the actor plane, the backdrop. Lower contrast on the backdrop.
2. **Contact shadows** under feet and props, and one soft light direction per set.
3. **Three-quarter and side views** for scene characters, so two people can face each other.
4. **Real pose transitions** of 4 to 6 frames for arm and head moves instead of instant swaps, with a settle.
5. **Small ambient motion** in every held shot: clouds drift, water moves, flags and flames loop, characters blink.
6. **Richer costume parts** per era, with a sourced reference for each.

Do not add parallax or camera shake (owner rule, 7 Nov 2026, and the reference does not use them).

## 7. Maps

- **Base:** photographic satellite terrain with shaded sea floor, no political borders, no baked-in labels. NASA Blue Marble with bathymetry matches the look and is public domain; our map layer already loads it (`docs/HISTORY_VISUAL_SPEC.md`).
- **Sea** reads saturated blue (`#0d5dc0` shallow, near-black navy in deep water); land is natural green and tan.
- **Region highlight:** flat semi-opaque fill over terrain (measured red `#ab3b27`), thin pale edge, terrain faintly visible through it. Other colours seen: teal-grey for an empire, pale green, dark grey for a lost territory.
- **Pins:** yellow teardrop with a dark outline. **Routes:** white or light-blue line, dashed for movement, with an arrowhead or moving marker. **Rivers:** light-blue hand-drawn line.
- **Labels:** white hand-lettering with a dark outline; place names in mixed case, the main idea in spaced capitals ("ROMAN BRITAIN"); small emphasis text in yellow.
- **Motion:** one slow push-in per map shot; labels and pins pop in on the spoken word.
- **Date tag** top-left when the year matters (section 8).

## 8. Text, tags and recurring devices

- **Lettering:** one rounded handwriting font for everything on screen. **[UNVERIFIED]** the exact font is not identified; test Patrick Hand, Gochi Hand and Indie Flower against `out/ziro_study/detail/tm_court.jpg` and pick the closest free one.
- **Label style in scenes:** white with a dark outline, or dark brown on light skies; lower case for asides ("a Seljuk chief", "thick walls"), spaced capitals for headline words ("STORMS", "A WALL").
- **Text arrives letter by letter** in time with speech, not as a block.
- **Colour-coded words:** red for danger or bans, green for money or approval, yellow for emphasis on dark, blue or purple for neutral captions.
- **Date tag:** small dark-grey rounded rectangle, top-left, white text ("3000 BC", "1972", "today"). It stays on screen through the block it dates.
- **Date spotlight (era change):** the whole frame dims to about half brightness while a circle of normal brightness shrinks onto the date tag in about 0.3 s, holds about 1.3 s while the new date shows, then opens back out in about 0.3 s. Used at jumps in time; several appear on every sheet reviewed.
- **Chapter scroll:** cut to dark brown (`#3a2c24` family); a rolled parchment stands in the centre for about 0.4 s; it unrolls sideways in about 0.35 s to show eight round medallions in two rows of four, one per chapter; the current one fills terracotta; "Chapter N: Title" types on below over about 0.7 s; hold about 1 s; hard cut. About 3.2 s in total. Seen at every chapter in the UK and Turkmenistan videos, with the same eight-medallion layout.
- **Rubber stamps:** red tilted outline stamp with rough edges ("LEGEND?", "BANNED", "REPORTED", "VOTED OUT"), slams in slightly oversized then settles.
- **Red X** over a thing that ended or was forbidden. **Question mark** for unknowns. **Small pill tags** for hedges ("around", "roughly", "probably") beside a number or claim.
- **Speech lines** float as plain lettering beside the speaker, no bubble.

## 9. Transitions and in-shot motion

- **Hard cut** is the default: 93 to 95% of shot changes.
- **Whip blur:** 2 to 4 frames at 30 fps (under 0.15 s) of horizontal smear, 9 to 28 per video. Used to leave a block or jump place.
- **Smoke puff:** a white cloud covers a prop or character for a few frames while it is swapped.
- **Pop-in:** exhibits, labels, pins and characters appear with a quick scale-up; most shots that change have one or two such events. Aim for a pop on the word that names the thing.
- **Date spotlight** and **chapter scroll** as in section 8.
- **No dissolves, no wipes, no zoom punches** were found in the sheets reviewed.

## 10. Colour

- Studio backdrop `#c3c3c3` in all three videos; it is the single most common colour (18 to 26% of all pixels).
- Outline `#28201c`. Host: hat `#d8ad61`, skin `#f6dabd`, strap `#c8372b`, cloth `#e5d4ad`, spear shaft `#856038`, tip `#cbd5db`, mouth `#4a1313`.
- Each video has one environment key that tints most scenes: sand and tan for Egypt and Turkmenistan, sea blue and grass green for the UK. Choose ours per topic and keep it.
- Scenes use mid-saturation flat colours; strong red is kept for rugs, banners, stamps and danger.
- Night and tragedy shots drop to navy/charcoal with small warm lights.

## 11. Sound and narration

Measured on all three videos. Transcripts are Whisper small.en on CPU, so word counts are approximate.

| Measure | Egypt | Turkmenistan | UK | Our target |
| --- | --- | --- | --- | --- |
| Loudness (integrated) | -14.1 LUFS | -16.0 LUFS | -16.0 LUFS | -16 LUFS |
| Loudness range | 3.0 LU | 2.9 LU | 2.8 LU | under 4 LU: heavily levelled, nothing quiet |
| Words | 7,006 | 5,808 | 5,355 | about 145 per minute of video |
| Words per minute, whole video | 136 | 148 | 142 | 140 to 150 |
| Words per minute while speaking | 164 | 165 | 160 | 160 to 165 |
| Pauses over 0.6 s | 511 | 305 | 306 | about 8 per minute |
| Pauses over 1.5 s | 75 | 9 | 9 | almost none |
| Longest pause | 4.8 s | 3.6 s | 3.5 s | chapter cards only |
| Words per shot | 15.1 | 14.4 | 11.5 | 11 to 14: one clause, one picture |
| Cuts with a sound onset within 0.12 s (random moments) | 64% (48%) | 62% (49%) | 62% (49%) | n/a |

Egypt is the outlier: louder, with 75 long pauses against 9 in each of the other two. The other two videos agree closely with each other, so they set the target.

- A 40-minute script at this pace is about 5,800 words.
- In the UK and Turkmenistan videos the voice almost never stops: nine gaps over 1.5 s each. **[UNVERIFIED]** that these are the chapter cards.
- A high-frequency sound onset lands on 62 to 64% of cuts, against 48 to 49% for random moments. So some cuts carry a sound, but most do not; effects are more likely tied to pops, stamps and whips than to every cut. **[UNVERIFIED]** by ear.
- Claude cannot listen. What the effects and the music bed actually sound like must come from the owner's ear (open item in section 14).

## 12. Production stations

Each station has one owner, a fixed input and output, and a pass check. A station never makes decisions that belong to an earlier one.

| # | Station | Owner | Input | Output | Pass check |
| --- | --- | --- | --- | --- | --- |
| 1 | Topic and promise | Owner | idea | one-line promise, 8 chapter names | owner says go |
| 2 | Research pack | Codex | topic | sourced facts per chapter, `research_requests.md` | `CLAUDE.md` section 2 |
| 3 | Script | Codex, owner sign-off | research pack | `script.md`, 8 chapters | `rules/WRITING.md`, length by word count |
| 4 | Voice and alignment | Codex | script | audio, word timings | existing voice and syncaudit rules |
| 5 | Beat sheet | Codex | script + timings + this file | one row per shot (schema below) | checker: pacing targets in section 2, every row uses a catalogue ID, every asset exists or is on the order list |
| 6 | Asset order | automatic | beat sheet + library index | list of missing sets, cast, props, maps, images | list is empty or accepted |
| 7 | Art | Claude | asset order | new sets, cast rows, props added to the library | phone-size review sheet, owner spot check |
| 8 | Real images and maps | Codex (downloads), Claude (map views) | asset order | logged pictures, map polygons and views | provenance logged, no picture used twice |
| 9 | Assembly | Codex | beat sheet + library | built project | `npm run check`, `npm run syncaudit` |
| 10 | Sound pass | Codex, owner by ear | built project | effects on pops/whips/stamps, music bed | owner listens to a 1 to 2 minute clip |
| 11 | Review | Owner | clips | the three sign-offs | existing rule: no render until told |

**Beat sheet row (station 5).** Codex fills these and nothing else:

`start_word | end_word | template_id | set_or_view | cast (names from cast file) | action (from the action list) | exhibit (image id / prop id / chart data) | on_screen_text | text_colour | date_tag | pops (word -> thing) | transition_out (cut / whip / puff / spotlight / chapter) | sfx`

Rules for filling it: one row per sentence or clause; target 4 to 6 seconds; never the same template three rows running; return to the studio at least every 20 seconds; a map row whenever a place is named for the first time; a date spotlight whenever the year jumps; a chapter scroll at each chapter.

## 13. Build order

1. Studio family S01 to S11 with Paige, date tag, date spotlight, chapter scroll, stamp, pop-in, whip. This is 30% of every video and needs no sets.
2. Map family M01 to M08 on the existing terrain layer, with the label and pin styles of section 7.
3. Scene-character rig and cast file.
4. Set kit: exterior recipe and interior recipe, then one era pack (chosen with the first topic).
5. Scene family C01 to C11.
6. Beat-sheet schema, checker rules for the section 2 targets, asset-order report.
7. A 90-second proof using all four families, compared shot for shot against a UK passage; then a full chapter; then an episode.

**Engine audit (11 Nov 2026).** The old host layout does not fit this format (tilted board, blurred photo backgrounds, pixel-snapped canvas, fades between scenes), so the format is a separate module, `engine/src/history/`, drawn as vector art with its own small shot schema. Kept for later steps: the terrain map layer (`engine/src/layers/map.ts`) for the map family, Voice Studio, alignment, the checker and sync audit. Not reused: `library/templates/*`, `HostLayout`, the `original/` documentary stages (they stay for the money videos).

## 14. Open items

- Review the remaining 22 shot sheets by eye and turn the "by eye" shares into counts.
- Identify the lettering font.
- Sound: owner to describe by ear what plays on pops, whips, stamps and under narration.
- More reference videos from other eras will tighten the catalogue; add each with the command in section 1.
- Daily cadence is not proven. Each reference video has 400 to 470 shots; measure our hands-on time on the first full chapter before promising a schedule.

## 15. Build status

| Step | State | Where |
| --- | --- | --- |
| Reference study, three videos | done | `agents/reference/study.py`, `out/ziro_study/` |
| Studio family S01 to S04, S06 to S11 | built, stills checked; vector Paige and the templates approved by the owner 11 Nov 2026 | `engine/src/history/` |
| S05 host + guest (exhibit kind `guest`), M07 map inset card (`insets`) | built, stills checked | `Studio.tsx`, `Map.tsx` |
| Date tag, date spotlight, chapter scroll, stamp, pill tag, red X, type-on lettering, pop-in, whip | built | `engine/src/history/devices.tsx`, `Player.tsx` |
| Map family M01 to M06, M09 to M12 | built, stills checked at full size on 80 px per degree terrain | `engine/src/history/Map.tsx` |
| M08 world overview | built, stills checked | `Map.tsx`, `theme.ts` (`WORLD_VIEW`) |
| M13 siege close-up | not built; needs its own terrain fetch per place | |
| Scene-character rig | built, stills checked | `engine/src/history/Cast.tsx` |
| Set kit (exterior and interior recipes, three planes) | built, stills checked | `engine/src/history/Sets.tsx` |
| Scene family C01 to C04, C07, C08, C10 to C12 | built, stills checked | `engine/src/history/Scene.tsx` |
| R01 full-frame photo, R02 dark fact card, R03 dated box over a photo, T01 title card | built, stills checked | `engine/src/history/Card.tsx` |
| C05 march row (`crowd.march`), C06 sea and ships (set kind `sea`, with `storm`), R04 held book (card kind `book`), S12 mascot countries (exhibit kind `mascots`) | built, stills checked | `Scene.tsx`, `Sets.tsx`, `Card.tsx`, `Studio.tsx`, `geo.ts` |
| C09 cross-section | not built | |
| Beat-sheet loader and pacing checker | built, tested on 55 s of real narration | `engine/src/history/beats.ts`, `cli/historyBeats.ts` (`npm run beats`) |
| Voice hookup (audio plays, Paige's mouth follows loudness) | built, checked on stills only | `engine/src/history/voice.tsx`, `Player.tsx` |
| Sound effects | built: an effects track is made from the cue list and plays under the voice; owner has not judged it by ear yet | `agents/sound/history_sfx.py` |
| Final mix to -16 LUFS | built | `agents/sound/history_mix.py` |
| Music bed | not built for this format | |

**How the module works.** A video is a list of shots (`engine/src/history/types.ts`); each shot names a template and fills its slots. `Player.tsx` plays them back to back with hard cuts, or a two-frame whip when a shot says `out: 'whip'`. `Studio.tsx` draws the grey studio with Paige (`Paige.tsx`) and one exhibit; exhibit kinds are `image`, `images`, `prop`, `chart`, `count`, `document`, `icons`, `word`, `compare`, `board`, `newspaper`, `tv`, `phone`, `poll`. Drawn props live in `props.tsx` and are named, never drawn inside a shot. Paige points at an exhibit when it arrives, moves between poses in about 0.2 s, blinks, and opens her mouth while a `talk` range is active.

**Proof.** `engine/previews/history_studio.tsx` is a 51-second silent reel of twelve shots. Stills from it are in `out/history_format/` (`sheet_a.jpg`, `sheet_b.jpg`, `sheet_c.jpg`). No video has been rendered. To render it (only when the owner asks):

```powershell
npx remotion render engine/previews/history_studio.tsx HistoryStudioProof out/history_format/studio_proof.mp4 --public-dir=projects/history_wright_chapter --scale=0.5
```

**Map shots.** A map shot gives a terrain file with its bounds, a start view and an optional end view (one slow push), then lists of `regions` (a modern country by ISO code from `library/maps/world.json`, or a sourced outline as points), `pins`, `routes` (dashed by default, with an arrow, or a `soldiers` or `ship` token that travels and stays parked), `labels`, and `events` (`fight`, `fire`, `stamp`, `say`). `grey` drops the terrain to black and white. A region can carry a `face` that changes mood. `host: true` puts Paige's head and shoulders bottom-right. Everything is placed by longitude and latitude and keeps its screen size while the map moves. Proof: `engine/previews/history_maps.tsx`, stills in `out/history_format/map_sheet.jpg` and `map_sheet2.jpg`.

**Terrain files.** `python agents/maps/terrain.py <name> <west> <south> <east> <north> --ppd <pixels per degree>` fetches NASA Blue Marble (public domain) from the GIBS server, stitches it, and writes the image plus a JSON with its bounds and credit into `out/terrain_public/assets/maps/` (git-ignored; pass `--out projects/<name>` to keep it with an episode). Rule of thumb: a view W degrees wide needs about 1920 / W pixels per degree. On disk now: `europe_med` (west -25, south 20, east 65, north 70, 80 px per degree, 7200 x 4000, 4.7 MB), sharp down to views about 24 degrees wide. Each episode fetches the areas it needs; closer views need a smaller area at a higher ppd (the source tops out near 240).

**Known gaps in the map family.** Historical territories need sourced outlines (only modern countries are built in). Labels are placed by hand, with no collision check. Token kinds are soldiers and ship only.

**Beat sheets (station 5).** `npm run beats` also reports shot and time shares by picture type and warns about excess text, text runs, too few photographs, reused sets and blank documents. `projects/<name>/beats.json` is what Codex fills in. It names the narration files and lists shots; each shot is a template with its slots plus `from`, the first words spoken over it. No times are typed by hand: a shot runs from its `from` words to the next shot's, and any `at` or `until` inside a shot can be `"@some spoken words"` (optionally `"@words+0.3"`), which becomes the moment those words are said. That is how a label, pin, pose or stamp lands on its word. Sets and terrains can be defined once at the top and used by name. `"gag": true` marks a gag row. `"until"` stops the build after a phrase so a part can be tried first.

```powershell
npm run beats -- <project>
```

compiles the sheet against the word-timing file from `agents/align/align.py`, prints every shot with its start and length, and checks pacing against section 2: shots over 25 s (error), shots over 12 s with fewer than two changes, median length outside 3.5 to 6.5 s, more than 6 s with nothing new on screen, more than 45 s away from the studio, the same layout three times running, and fewer than one gag per 90 s. It refuses words that are not spoken in that shot and files that do not exist. It writes `out/<name>/history_props.json` (what the `HistoryEpisode` composition in `engine/previews/history_episode.tsx` renders, with the voice) and `out/<name>/history_cues.json` (every cut, pop, stamp, type-on and whip with its time, for the sound pass). It renders nothing.

Worked example: `projects/history_wright_chapter/beats.json` covers the first 55 s of the existing Wright narration in ten shots (four scene, one map, five studio). Stills from it: `out/history_wright_chapter/beat_sheet_a.jpg` and `beat_sheet_b.jpg`.

**Sound effects.** `python agents/sound/history_sfx.py <project>` turns the cue list into `projects/<project>/audio/history_sfx.wav`, then `npm run beats -- <project>` again adds it to the props. The effects are the synthesised ones from `agents/sound/sound.py`. The mapping follows the owner's standing sound rules (30 Oct and 1 Nov 2026): cuts, typed lettering, stamps and actor moves are silent; things arriving in the frame (exhibits, props, pins, pills) get the paper-tap `pop`; a whip gets `whoosh` and a chapter scroll gets `page`, no more than one every 9 s; a date spotlight gets a quiet `whoosh_up`; a map region reveal gets `brush`; a map fight or fire gets `burst`. No two effects are closer than 0.55 s and the same pop is not repeated within 1.2 s. On the Wright test: 9 pops in 55 s, peaking 16 dB under the voice's peaks. Only the pop has been exercised in a rendered clip so far. The voiced test measures -19.4 LUFS; the reference sits at -16, so a final loudness step is still needed.

**Card shots.** `template: 'card'` with `kind`: `photo` (a real picture shown whole over a blurred copy of itself, slow push-in, optional caption), `dated` (the picture dimmed with a dark box holding a date and one line), `fact` (dark screen, one white sentence, optional `motif: 'candles'` for deaths only), `title` (kicker in small capitals over a big coloured title on a simple set). Proof: `engine/previews/history_cards.tsx`, stills in `out/history_format/card_sheet.jpg`.

**Order of commands for a voiced build.** `npm run beats -- <project>` (compile and check), `python agents/sound/history_sfx.py <project>` (effects), `python agents/sound/history_mix.py <project>` (voice plus effects at -16 LUFS), then `npm run beats -- <project>` once more so the props use the mix. Repeat the last three whenever timing changes. More proofs: `engine/previews/history_more.tsx`, stills in `out/history_format/more_sheet.jpg`.

**Colour (11 Nov 2026, owner asked for a colour pass).** Scene colours were retuned to the palette measured in the reference: day sky `#9cc6e6` to `#e1eff6` (reference about `#a4cce4`), grass `#9db85f` (reference `#9cb45c`), far hills grey-green `#9fbd94` (reference `#8cac7c` to `#a4c49c`), sand `#e4c58c` (reference `#e4c48c`), softer foliage and crowd tunics. Added: a light-to-shade gradient over the ground, darker ground patches, grass tufts or sand ripples, and a soft sun halo.

**Scene shots.** A scene shot names a `set`, lists `actors` by cast name with a start position, and gives each actor timed `keys` (a pose, a face, a new x to walk to). Optional: a `crowd` row that reacts in a ripple, drawn `props`, `labels`, `says` (a spoken line above an actor), `stamps`, `focus` (spotlight on one actor with a label), `aside` (the scene blurs and dims and Paige steps in front), and `push` (a slow push-in). `back: true` puts an actor on the far plane, smaller and slightly faded.

- **Cast** (`CAST` in `Cast.tsx`): soldier, guard, king, queen, farmer, farmer_f, merchant, priest, scribe, townsman, townswoman, gentleman, monk. A person is a row of parts: skin, hair (5 styles), beard (3), hat (8), tunic (colour, trim, length, belt), held prop (5). Add a person by adding a row.
- **Faces:** neutral, happy, worried, angry, shocked, sad, smug, scared, with sweat drop, tear, red face and blush where they apply. **Poses:** idle, point, cheer, shrug, hips, panic, hold, wave. Pose changes take about 0.2 s; everyone blinks; walking has a step cycle.
- **Sets:** exterior takes a sky (day, dusk, night), a ground (grass, sand, stone, snow) and named items (hut, tower, wall, tree, palm, tent, columns, hall, campfire, well), each near or far. Interior is a one-point room with an accent (window, banner, throne). Both take foreground pieces (bush, pot, pillar, crate, drape) cropped by the frame edge.
- **Beyond the reference, already in:** three depth planes, contact shadows, a light side and a shade side indoors, a fire glow at night, drifting clouds, birds, swaying palms, flickering fire with smoke, eased pose changes.
- Proof: `engine/previews/history_scenes.tsx`, stills in `out/history_format/scene_sheet_a.jpg`, `scene_sheet_b.jpg`, `scene_sheet_c.jpg`. The situations in it are made up to test staging; they are not history. One silent half-size clip of this reel was rendered on the owner's say-so (`out/history_format/scene_proof.mp4`, 30 s); the walk, pose change, crowd ripple and Paige's aside were checked on consecutive frames and move as intended.

**Known gaps in the scene family.** No side or three-quarter view yet (faces are front-on, mirrored for direction). No animals. Wardrobe: era packs exist (see "Era wardrobe packs" below) but are generic; an episode still checks story-critical costume against its sources. Only ten set items. Actors do not yet hold or pass props between them.

**Known gaps in the studio family.** Mouth movement is a fixed flap, not yet driven by the aligned words. The lettering font is Patrick Hand as a stand-in. Exhibits have no sound yet. Only eight props are drawn.

## 16. Additions from the Noesis review (`../improvementresearch.md`)

A second, independent study of the Egypt video and of an Ethos video in the same format (Crusades, 54 min). Its Egypt numbers agree with ours (about 6.6 s per shot, a visible change every 2.9 s, -14 LUFS). Its engine advice is about a different codebase and does not apply here; its observations do. Items below were **not seen in our own sheets yet** unless marked "confirmed", so check each against `out/ziro_study/` before building it.

**New templates to add to the catalogue (section 4)**

| ID | Name | What it is | Status |
| --- | --- | --- | --- |
| M09 | Marching token | A small group of characters on a base bar travels along a route while the dashed trail draws behind it, and stays parked at the end | to verify |
| M10 | Map event | A stamp, a fight cloud with swords and stars, flames, or a speech line placed at a spot on the map | stamp on map confirmed (Turkmenistan "REPORTED"); the rest to verify |
| M11 | Map with a face | A city or region shape with eyes and a mouth that reacts | mascot countries confirmed in the studio (S12); on-map version to verify |
| M12 | Greyscale base | Terrain drops to black and white so one coloured region stands out | confirmed (Codex, Egypt 37:46) |
| M13 | Siege close-up | Map pushes in to city scale with a drawn wall and tokens around it | to verify |
| C12 | Host aside | The scene blurs and dims and the host steps in sharp in the foreground to comment | confirmed in part (Codex noted a foreground host entrance at the Egypt dock) |
| R04 | Held book | A painting or recap shown inside an open book held by hands; pages turn | confirmed (Codex, Egypt 01:17) |

**Rules to add**

- **A gag or visual metaphor every 60 to 90 seconds.** The reference turns facts into jokes or objects (a height line-up, a scan monitor, a pun picture). The beat sheet gets a `gag` column and the checker counts them per chapter.
- **Scene characters must show feeling.** The rig needs wide eyes, half-lids, angry brows, wavy mouth, frown, shout, sweat drop, tear and a red face, not only neutral faces.
- **Ambient life in scenes:** smoke, fire flicker, birds, distant walkers, and a few animals. Already in our "better than him" list; this confirms the reference does some of it.
- **Hedges go on screen, not in the voice.** The reference keeps narration moving and shows uncertainty as a small pill ("around", "roughly", "probably") or a "LEGEND?" stamp. Our facts rules in `CLAUDE.md` section 2 stay in force: the script still may not invent or round; the pill and the sources list carry the caveat. **Owner decision needed** before the writing rules change.
- **Cold open on a strange concrete object or contradiction**, not a timeline summary.

**Not adopted**

- Parallax on scene layers: the owner dropped parallax on 7 Nov 2026, and our measurement shows the reference camera is locked in about 80% of shots.
- A globe opener: not seen in the sheets reviewed; to verify before considering.

## 17. First real test: Video 13 (obama_bailout), 11 Nov 2026

The owner chose Video 13 as the first episode to move to this engine ("change anything in video 13"). The old `scenes.json` plan is left in place and untouched; the new build lives beside it in `projects/obama_bailout/beats.json` and uses the same final voice (`audio/voice.final.wav`).

- **Built so far:** the cold open and the Iowa passage, 0:00 to 2:26, as 27 shots (scene 46%, studio 35%, map 11%, real photos the rest). Median shot 5.3 s, a visible change every 1.8 s on average, 2 gag rows. One pacing warning remains: a 6.4 s stretch with nothing new.
- **Sound:** 25 effects (24 pops, 1 whoosh) and the final mix at -16.1 LUFS.
- **Checked on:** 26 stills (`out/obama_bailout/v13_sheet_1.jpg` to `_3.jpg`, `v13_fix.jpg`). No clip rendered yet.
- **Added to the engine for it:** suits and ties, swept hair, cast rows `obama`, `trump`, `staffer`, `staffer_f`, `voter`, `voter_f`; an Oval Office and a school gym interior; a White House, a house, a city skyline and a stage as exterior items; snowfall.
- **Rule used for real people:** the drawn figures are told apart by hair, suit and tie only and are always named on screen; real faces come from the logged photographs.
- **Known problems:**
  - Fixed 12 Nov 2026: the old US terrain stopped at 96 degrees west, so Iowa and Chicago sat at the edge of the frame. A full US terrain is now in the project (`assets/maps/us.jpg`, bounds -128, 22, -64, 52, 80 px per degree, fetched with `python agents/maps/terrain.py us -128 22 -64 52 --ppd 80 --out projects/obama_bailout`) and the three maps are re-framed on it. The clip rendered before this still shows the old maps.
  - There is no chapter scroll in this passage: the narration has no pause long enough for the 3.2 s card. Future scripts need a spoken pause, or a short version of the card.
  - Nobody sits. The two presidents stand in front of their armchairs.
  - The remaining 45 minutes are not planned in the new format.

### 17.1 Set and object detail pass (12 Nov 2026, owner: "better background and detailing", maps and characters fine)

`engine/src/history/Sets.tsx` was redrawn. What every set object now carries, and what a new object must match:

- A contact shadow, an outline, and inner detail (window frames with mullions and sills, siding or brick lines, roof bands, door panels, a shaded side).
- Reaction to the set: `ground: "snow"` puts snow on roofs, sills, fences, shrubs and branches (trees go bare, pines get caps); `sky: "dusk"` or `"night"` lights windows and lamps.
- New items: `pine`, `fence`, `lamp`, `barn`. Redrawn: `house`, `tree`, `whitehouse`, `skyline` (two depth layers, named tower shapes), `stage` (truss, lights, flags, bunting, podium).
- Exterior backdrop: sun or moon with glow, shaded clouds, dusk cloud streaks, two hill ranges, a far tree line, horizon haze, graded ground, flowers or snow drifts, optional `path: <x>` that widens toward the camera, near and far snowflakes, and a soft vignette over the whole set.
- Interiors: floor boards, baseboard and cornice. `oval` has panelled walls, three garden windows with drapes and pelmets, flags, desk, detailed armchairs, a table and the oval rug; `gym` has block walls, mats, hoop, scoreboard, bleachers, doors, a table, court lines and ceiling lamps.
- Not yet redrawn to this level: `hut`, `tower`, `wall`, `tent`, `columns`, `hall`, `well` and the sea set.

### 17.2 Owner review of the Video 13 clip (12 Nov 2026) and what was done

Owner verdict after two half-size renders of the 2:26 opening: maps perfect, editing good, sound effects good, Paige good, redrawn backgrounds and objects good. **Do not render this clip again.** Changes made after the last render were checked in stills only.

| Item | State |
|---|---|
| Full US terrain (`projects/obama_bailout/assets/maps/us.jpg`) and re-framed maps | done, in the last render |
| Set and object detail pass (17.1) | done, in the last render |
| Paige's arms (`Paige.tsx`): own shoulder for each arm at the dress edge, both bones about 62 px in every pose, a smooth curve through the elbow, a round hand, finger and thumb when pointing, a small explaining gesture and sway at rest, hands-up pose clear of the head | done after the last render; owner approved from stills |
| Sitting: `"sit": true` on a scene actor seats it on a chair of the set (put `x` on the chair; Oval Office armchairs are at 700 and 1220) | done after the last render; the two presidents now sit |
| Crowd variety: `variant()` in `Cast.tsx` now varies hair style, hair colour and headwear for everyday people (bare-headed or plain cap); uniforms, helmets and crowns are left alone | done after the last render |
| Chapter card that fits a short pause | not built |
| One 6.4 s stretch with nothing new on screen | open |
| Older objects (`hut`, `tower`, `wall`, `tent`, `columns`, `hall`, `well`) and the sea set at the 17.1 detail level | not done |
| The other 45 minutes of Video 13 in the new format | not planned; wait for the new voice (below) |

### 17.3 Voice for Video 13: must be regenerated; clean-up script

Owner (12 Nov 2026): the Video 13 narration sounds bad and must be generated again. He does not want a silence cutter that removes normal pauses; he wants noise removed only.

What the files on disk measure (first 10 minutes each):

| File | Made | Noise in pauses | Pauses of 0.3 s or more, per minute |
|---|---|---|---|
| `audio/voice.final.wav` (what `beats.json` and the old `scenes.json` use) | 11 Nov 07:15 | -59 dB | 12 |
| `audio/voice.wav` (the later regeneration, speed 1.1) | 11 Nov 14:18 | -66 dB | 15 |
| `audio/voice.tight.wav` (the regeneration with long pauses shortened) | 11 Nov 14:18 | -66 dB | 15.5 |

So the new-engine test was built on the older, noisier take. Do not plan the rest of Video 13 until the owner has a voice he accepts. Beat sheets anchor on spoken words (`"@words"`), so the 27 shots already written move to a new voice by re-running align and `npm run beats`, as long as the wording is the same.

**`python agents/voice/clean.py <project> [--in audio/voice.wav] [--strength 14] [--seconds 150]`** removes hum, hiss and clicks and lowers the pauses by up to 10 dB without closing them. It cuts nothing: the output (`<name>.clean.wav`, or `.clean_test.wav` with `--seconds`) has exactly the same number of samples, so existing word timings and mouth levels still fit, and it prints noise, speech level and pause counts before and after. Measured on the first 150 s: `voice.final.wav` -59.8 to -64.6 dB, `voice.wav` -66.1 to -70.8 dB, speech level and pause counts unchanged. Order for a new voice: generate, clean, then align (use `--no-tighten` if the owner wants every pause kept), then beats, effects, mix.

### 17.4 Later the same day (12 Nov 2026): leftovers closed

- **Older objects redrawn to the 17.1 level:** `hut` (timber frame, thatch), `tower` (stone courses, slits, flag), `wall` (stone courses, merlons), `tent` (stripes, ropes, flag), `columns` (fluting, frieze, steps), `hall` (timber frame, shingles, banded door, smoke), `well` (stone ring, bucket, roof). All react to snow and to dusk or night. Checked in stills. The sea set is still the old drawing.
- **Chapter card in a short pause:** a `chapter` shot shorter than 3.2 s plays the same scroll faster (down to about 1.8 s), so it fits a short gap in the narration. Checked at 2 s.
- **Video 13 quiet stretch:** the caucus chart shot now names Edwards and Clinton as they are spoken; the longest stretch with nothing new is 5.1 s (limit 6) and the checker gives no warning. The effects track and mix were not rebuilt for these new cues; rebuild both (`history_sfx.py`, `history_mix.py`) with the new voice.
- Nothing was rendered as video after the owner's "do not re-render".

### 17.5 Video 13 voice regenerated (13 Nov 2026)

**SUPERSEDED (owner, 15 Nov 2026): no pauses are added to the narration. `paced.py` and `paced_join.py` were deleted; use `voice.py`, then `clean.py` (noise only), then `align.py --no-tighten`. The steps below are history.**

The owner compared three test voicings of the opening and said to go ahead; the paragraph method (the recommended one) was used for the whole video.

**Method, now the standard for history-format videos:**

1. `python agents/voice/paced.py <project> <chapter> --unit paragraph` for every chapter. Each paragraph is voiced on its own, the silence at its ends is trimmed, the pieces are brought to one loudness, and a fixed 0.85 s is laid after each paragraph. Sentence-by-sentence (`--unit sentence`, 0.45 s after each sentence) was tested and not used: single short sentences came out between 116 and 228 words a minute.
2. `python agents/voice/paced_join.py <project>` joins the chapters with 1.2 s between them into `audio/voice.paced.wav`. `voice.wav` is not touched.
3. `python agents/voice/clean.py <project> --in audio/voice.paced.wav` writes `voice.paced.clean.wav` (same length).
4. `python agents/align/align.py <project> --audio audio/voice.paced.clean.wav --no-tighten` times it without shortening any pause.
5. Point `beats.json` at `voice.paced.clean.*`, then `npm run beats`, `history_sfx.py`, `history_mix.py`, `npm run beats` again.

**Result for Video 13:** 49.8 minutes, 126 words a minute overall (134 counting each pause as at most 0.3 s), 637 pauses of 0.3 s or more, noise in the pauses -66.3 dB (from -59.7 dB before cleaning), mix -16.1 LUFS. The 27 opening shots compile on it with no warning or error: 11 shots a minute, median shot 5.5 s, longest stretch with nothing new 4.6 s; the opening now ends at 2:28.

**Wording.** The chapter text files (`voiceover_chunks/chapter_NN.txt`) still held four lines that `script.final.md` had replaced: the aides at the Rose Garden colonnade, the 240,000 crowd figure (twice), and the monthly job-loss figures. The first full voicing therefore spoke the old lines. The files now carry the final wording (originals in `voiceover_chunks/_before_final_wording/`) and chapters 1 and 5 were voiced again. **Before voicing any video, diff the chunk files against the final script.**

**To listen for** (Whisper heard these differently from the script; they may be the transcription, not the voice): 12:45 "chanting" heard as "enchanting", 13:46 "Couric", 15:25 "Gayle", 15:41 "ma'am" heard as "mom", 18:43 "insuring" heard as "ensuring". The other 500-odd report lines are punctuation, numbers written as digits, and the four corrected lines (the report still compares with the old `script.md`).

The old plan (`scenes.json`) and the delivered MP4 still use `voice.final.wav`; nothing there was changed. Nothing was rendered.


## 18. Engine work only from here (owner, 13 Nov 2026)

The expensive model works on `engine/src/history/` and nothing else. Production work (beat sheets, re-voicing, small tools) is listed with ready prompts in `HANDOFF_TASKS.md` for a cheaper model in another chat; that model logs what the engine could not draw under "Engine requests" there, and the engine chat reads that list first.

**Three-quarter view (built 13 Nov 2026, stills checked: `out/history_format/turn/sheet.jpg`).** Scene characters no longer only face the camera. A walker turns the way it is going and turns back on arrival, with no field needed: the face slides to that side, the far eye and brow narrow, the nose grows, an ear shows, the shoulders close up, the arms swing against the legs, the stride widens, the lifted foot leaves the ground and the body leans. A standing actor is turned with `"side": true` on the actor (towards its `facing`) or on a key (`{"at": "@words", "side": true}`; `false` turns back). Use it for two people talking to each other. Marching crowds turn too. Seated actors stay front-on.

**Engine backlog, in order.** Each is a gap against the reference or a thing the beat-sheet writer cannot do today:
1. Actors hand a prop to each other and hold named props from `props.tsx` (today only the five cast props).
2. Label collision check in `npm run beats` (text over text, text off the frame), so a beat sheet can be trusted without looking at every still.
3. Mouth shapes from the aligned words for Paige (today loudness only).
4. C09 cross-section, M08 world overview, M13 siege close-up.
5. Animals (horse, dog, birds on the ground) and vehicles for modern stories (car, bus, podium, camera crew).
6. Music bed for this format.
7. Era wardrobe packs and more set items; the sea set redrawn to the new detail level.

**Props in hands (built 13 Nov 2026, stills checked: `out/history_format/hold/sheet.jpg`).** A scene shot can put any drawn prop from `props.tsx` in an actor's hand and pass it on:

```json
"holds": [{"prop": "crown", "actor": 0, "at": "@the crown", "give": [{"at": "@handed it", "to": 1}]}]
```

`actor` and `to` are positions in the shot's `actors` list. The holder raises the hand with the prop from `at` (`until` puts it away). At each `give` both actors turn to each other and reach out, the prop crosses from hand to hand in 0.3 s, and the receiver keeps holding it; no pose keys are needed. Stand the two about 250 px apart (an actor can walk up first with an `x` key). `scale` sizes the prop (default 0.3). An actor with a `holds` entry does not show its look's own hand prop (scroll, sack, sword). The arrival of the prop gets the usual pop sound; the hand-over is silent. Backlog item 1 in the list above is done; next is the label collision check.

**Layout check (built 13 Nov 2026).** `npm run beats` now also checks where hand-placed text lands (`engine/src/history/layout.ts`): a scene label, spoken line or pill that runs off the frame, two that overlap while both are on screen, one that covers the date tag, a label that sits on an actor's head (where the actor stands when the label arrives and at the end of the shot), and a `says` or `holds` that names an actor number the shot does not have. Each is a warning naming the shot and the text. Text width is estimated from the letter count, so a warning can be a near miss; look at a still before dismissing it. Not checked: map labels (placed by longitude and latitude), stamps, and studio exhibits (they lay themselves out).

**Mouth shapes from the words (built 13 Nov 2026, stills checked: `out/history_format/mouth/sheet.jpg`).** `npm run beats` writes a list of mouth shapes into the props, made from the aligned words: each word's time is shared out over the shapes its letters make (closed for m, b, p; open for a; wide with teeth for e, i, y; round for o, u, w; a small neutral shape otherwise). Paige's mouth takes its shape from that list and how far it opens from the loudness, so her lips close on "m" and round on "o" on the right frame. Nothing to add in a beat sheet. Without word timings she falls back to loudness only.

**More props, and props that move (built 13 Nov 2026, stills checked: `out/history_format/props2/sheet.jpg`).** New in `props.tsx`: `horse`, `dog`, `car`, `bus`, `podium`, `tv_camera`, `microphone`, `briefcase`, `ballot_box`, `phone`, `newspaper` (21 props in all; all usable in the studio, in scenes and in `holds`). A scene prop can now take `"flip": true` (faces left), `"front": true` (drawn in front of the actors: a podium or desk someone stands behind) and `"move": {"at": "@words", "x": 380, "speed": 260}` (it travels to that x; a horse or dog trots, a vehicle rolls). Start a vehicle off-frame (x below -300 or above 2200) to drive it in.

**Backlog now.** Done: three-quarter view, props in hands, layout check, mouth shapes, animals and vehicles. Left: C09 cross-section; M08 world overview and M13 siege close-up (each needs a terrain download, so the owner's yes); music bed (owner judges by ear); era wardrobe packs; the sea set redrawn.

**C09 cross-section (built 13 Nov 2026, stills checked: `out/history_format/cut/sheet.jpg`).** A card shot, `"template": "card", "kind": "cutaway"`: a building cut open, its front wall sliding away floor by floor.

```json
{"template": "card", "kind": "cutaway", "heading": "Inside the bank", "roof": "flat", "below": 1,
 "floors": [{"label": "the executives", "at": "@executives", "people": ["gentleman", "staffer"], "prop": "briefcase"},
            {"label": "the vault", "at": "@vault", "people": ["guard"], "prop": "banknote"}]}
```

Floors are listed from the top down; the last `below` floors sit underground (a vault, a bunker, a tomb, a mine). Each floor takes a `label`, an `at`, up to about four `people` by cast name, one `prop` and a `colour`. Up to five floors read well. `roof` is `pitched` (default) or `flat`. Labels and people come from the script's own wording, never invented rooms.

**M08 world overview (built 13 Nov 2026, stills checked: `out/history_format/world/`).** A map shot with `"view": "world"` shows the whole world in one frame, edge to edge. It needs the world terrain, fetched once with `python agents/maps/terrain.py world -180 -60 180 85 --ppd 16` (5760 x 2320, 2 MB, on disk in `out/terrain_public/assets/maps/`; copy it into an episode's `assets/maps/` and log it in the index like any picture).

```json
"terrains": {"world": {"file": "assets/maps/world.jpg", "bounds": [-180, -60, 180, 85]}},
{"template": "map", "terrain": "world", "view": "world",
 "pins": [{"at": "@London", "place": [-0.13, 51.5], "label": "London", "side": "left"}, {"at": "@Delhi", "place": [77.2, 28.6], "label": "Delhi"}]}
```

Pins, labels, regions, routes, `grey`, events and `host` all work as on any map. The frame runs from 138 west to 162 east, so the middle of the Pacific, most of Alaska and New Zealand are off the edges: a route cannot cross the Pacific, and a story centred there needs its own view. With `host: true` Paige covers Australia and south-east Asia; leave her out when a pin goes there. The map is drawn 16% taller than the terrain file so it fills 16:9; that is only for this view, and it does not push in (no `to`). Up to about six pins read well.

**Era wardrobe packs (built 13 Nov 2026, stills checked: `out/history_format/eras/sheet_cast.jpg`).** 22 new cast names, used like any other (`"look": "senator"`), 41 in all:

| Era | Names |
| --- | --- |
| Ancient Egypt | `pharaoh`, `egyptian`, `egyptian_f` (and the older `scribe`) |
| Ancient Rome | `senator`, `emperor`, `legionary`, `roman_f` |
| Middle Ages | `knight`, `noble`, `nun` (and the older `monk`, `king`, `queen`, `priest`, `farmer`) |
| 1700s and early 1800s | `redcoat`, `colonist`, `officer`, `sailor`, `lady` |
| 1900s to today | `businessman`, `worker`, `builder`, `police`, `doctor`, `cook`, `trooper` |

New parts behind them in `Cast.tsx`, for making more rows: hats `nemes`, `laurel`, `tricorn`, `bicorne`, `fedora`, `hardhat`, `kepi`, `veil`; and a garment over the tunic, `over: {kind, colour, trim}` with kinds `toga`, `armour`, `coat`, `apron`, `collar`. These are generic costume for the period, drawn from general knowledge, not from a source: when a costume detail matters to the story (a named army's uniform, a ruler's regalia), the episode checks it against its own sources and adds its own row.

**Sea set redrawn (built 13 Nov 2026, stills checked: `out/history_format/eras/sheet_sea.jpg`).** Same fields as before, so old beat sheets still work, plus two new ones. The sea now has the sun or moon with its glow and its light lying on the water, shaded clouds, gulls by day, stars at night, haze on the horizon, five wave bands with foam on the crests, glints, and a darker foreground. `"coast": true` puts a far coast on the horizon. A ship takes `"kind"`: `sail` (default, now two masts, jib, rigging, stern windows), `galley` (oars that pull, one striped sail, for the ancient world) or `steam` (two funnels with trailing smoke, lit portholes); `sail` and `flag` still set the colours (on a steamer `sail` colours the funnels). The shore has a foam line, wet sand and pebbles. The storm has a low cloud ceiling, bigger waves, spray and rain.

```json
"set": {"kind": "sea", "sky": "dusk", "coast": true, "shore": true, "ships": [{"x": 560, "kind": "galley"}, {"x": 1000, "far": true, "kind": "steam"}]}
```

**Backlog now (after the wardrobe and the sea).** Left: M13 siege close-up (a terrain download per place, so it waits for an episode that has a siege); music bed (owner judges by ear).

**Rally family (built 13 Nov 2026, stills checked: `out/history_format/rally/sheet.jpg`; owner has not reviewed it yet).** A scene set for mass events, drawn whole in `engine/src/history/Rally.tsx`: `"set": {"kind": "rally", "view": "park" | "faces" | "speaker" | "unity" | "stadium"}`. `park` is a night rally from behind the crowd, `faces` a chest-height close-up of two or three actors, `speaker` the lectern from the side of the stage, `unity` the crowd's faces from the stage, `stadium` a daylight bowl. `"cheer": {"at": "@word"}` on the shot raises the crowd's arms on that word. New face `moved` (crying for joy) and poses `weep` and `heart`. Use a different view each time the story returns to a rally; never the same view twice running.

**Character rig recipes (T01).** New cast rows can use `castFromRecipe` in Cast.tsx. The recipe picks body and head shape, skin, hair, beard, glasses, headwear, garment, accessories and resting face and posture. It supports front, three-quarter and side views, including seated views. Existing named rows keep their drawing path. These are cast authoring fields. Beat sheets continue to name a cast look.

```json
{"head":"square_jaw","skin":"warm","hair":"short_back_sides","garment":"suit_jacket","accessories":["tie"],"view":"three_quarter"}
```


**Role cast pack (T02).** The 89 generic role rows in `castPack.ts` use the owner-approved T01 palette and rig. Non-colliding names work directly; use `pack:senator`, `pack:queen`, `pack:farmer`, `pack:doctor`, `pack:merchant` and `pack:scribe` for the new versions, since old names keep their original art. Any pack row supports `skin` (light/tan/brown/dark), `build` (slim/average/broad), and `variant` (base/female/alternate). Repeated names in a scene or studio shot vary deterministically. Role props are hidden when an explicit scene hold occupies the hand. Set `set.era` explicitly for an era-mismatch warning; unknown costume accuracy is not inferred from a role name.

```json
{"template":"scene","set":{"kind":"exterior","era":"modern"},"actors":[{"look":"pack:senator","x":835,"skin":"brown","build":"broad"},{"look":"lobbyist","x":1085,"variant":"female"}]}
```


**Political and everyday prop pack (T08).** Named props work in studio exhibits, scene placements and actor holds/gives. New options are `tone` (primary/warn/neutral), `stack` (1 to 8), `open` and `state` (open/closed/ajar). Legacy defaults keep their pixels; explicit options opt into the new treatment. Labels come from the episode, never the prop artwork. `crowd.signs` repeats registered symbols only; other prop keys are rejected as sign symbols. For a desk or shelf, use ordinary scene prop placement coordinates. `gavel_hand` is the mallet-only version for a character; the legacy `gavel` keeps its base.

```json
{"template":"scene","set":{"kind":"exterior"},"props":[{"prop":"safe","x":1350,"y":800,"open":true,"tone":"neutral"}],"actors":[{"look":"judge","x":835},{"look":"defence_lawyer","x":1085}],"holds":[{"actor":0,"prop":"red_folder","stack":2,"give":[{"at":3,"to":1}]}],"crowd":{"look":"voter_young","count":3,"x0":250,"x1":650,"signs":[{"symbol":"hearts","tone":"primary"}]}}
```

### T03 project stand-ins (draft)
`historyBeats` loads optional project `standins.json`; inline `standins` override matching IDs. Use `standin:<id>` wherever a look is accepted; compilation resolves it to a self-contained recipe. Name pills default to first occurrence per shot, with `tag: always/never`. Scene/studio draw their own pills; HistoryPlayer supplies the same overlay for other templates. Age presets are illustrative art controls, not biographical claims; age75 bends the torso with attached leg and held-prop anchors. Likeness is capped at0.7 and only emphasises brows: skin, head/nose geometry and build are never exaggerated. The 40 example records are marked [VERIFY] and must not be treated as approved likenesses. Signature strings are provenance notes, not automatically drawn accessories.
```json
{"standins":{"example":{"name":"unknown","base":"head_of_state_modern","source":"unknown"}},"shots":[{"from":"unknown","template":"scene","set":{"kind":"exterior"},"actors":[{"look":"standin:example","x":960,"age":45,"likeness":0.4,"outfit":"suit","tag":"first"}]}]}
```

Named actor actions use the spoken-word clock. Example: `{"look":"teacher","x":650,"actions":[{"at":"@agree","do":"handshake","with":1}]}`. Both participants finish their clasp before their next queued action. Movement destinations use x in scene pixels. See the named actor actions in ENGINE_MENU.md.

Named interiors accept room keys, light and state. Example: `{"set":{"kind":"cabinet_room","light":"evening"},"actors":[{"look":"teacher","at":"mark:seat_3"}]}`. A named seat places the actor by the chair; desk_left and desk_right are standing marks. Legacy interior accents keep their existing recipes.

**Named exteriors and flags (T07 draft).** Use a named exterior as the set kind. Set the time, weather, and optional flag code on the set. Use actor marks left, center, right, near_left, or near_right. The factory supports open and closed states, and the farm supports green and dry states. The engine menu lists available keys.

```json
{"template":"scene","set":{"kind":"executive_mansion","time":"dusk","weather":"rain","flag":"US"},"actors":[{"look":"staffer","at":"mark:left"}]}
```

**Movers: vehicles, animals, machines (T09, 14 Nov 2026).** `engine/src/history/Movers.tsx` holds 76 drawings that are drawn with time: wheels turn, legs step, rotors spin. Name one in a scene's `props` list like any prop; `x`, `y` is the ground under its middle (the middle itself for flying and swimming things). `move` takes a `path` of points, a `speed` and an `ease` (`linear`, `in`, `out`, `inout`); the mover faces the way it travels and tips on a climb. `rider` puts an actor on or in it, `fleet` repeats it (`column`, `row`, `wedge`, `flock`), `gait` is `stand`, `walk` or `gallop`, `act` runs its own action (doors, dish, drawbridge, launch), `colour` repaints it. Old `horse`, `dog`, `car`, `bus` are untouched. Sound cue names per mover are in `MOVER_SOUND`.

```json
{"prop": "limousine", "x": 300, "y": 1000, "scale": 1.3, "rider": {"look": "pack:head_of_state_modern", "pose": "wave"}, "move": {"at": 0.5, "path": [[1500, 1000]], "speed": 260}}
```

**Map politics layers (T10, 14 Nov 2026).** `engine/src/history/MapLayers.tsx` adds optional layers to any map shot: `election` (US states or countries coloured by a value map, with a `tally` chip), `split` (a second map on the right half), `borders` (`solid`, `disputed`, `historic`), `flows` (`trade`, `money`, `people`, `migration`, `troops`, `sanction`, `supply`, with a `chip` and a travelling `icon`), `markers` (`capital`, `battle`, `explosion`, `factory`, `bank`, `ballot`, `tower`, `number`; `sequence` joins the numbers), `lettering` (`sea`, `region`, `city`; `along` curves it), `chips` (a cast head pinned to a place) and `plan` (a drawn generic city plan in place of terrain). Colours and numbers always come from the beat sheet. `mapChecks.ts` holds the warnings.

```json
{"template": "map", "dur": 8, "terrain": "world", "view": {"from": {"center": [-96.5, 38.5], "width": 64}}, "grey": {"at": 0},
 "election": {"at": 0.4, "values": {"NY": "#3f78b5", "TX": "#c8503c"}, "base": "#b9b2a6", "tally": {"need": 270, "total": 538, "sides": [{"name": "A", "votes": 0, "colour": "#3f78b5"}, {"name": "B", "votes": 0, "colour": "#c8503c"}]}}}
```

**Charts and diagrams (T11, 14 Nov 2026).** An explain shot with `"kind": "chart"` draws one of 47 types from `engine/src/history/Charts.tsx`: plain charts (`bar`, `hbar`, `grouped`, `stacked`, `line`, `area`, `step`, `scatter`, `pie`, `donut`, `waterfall`, `bullet`, `slope`, `multiples`, `table`), politics (`seats`, `margin`, `ev_bar`, `turnout`, `budget`, `debt_clock`, `gauge`, `swing`, `coalition`), money to scale (`cash_pile`, `gold_stack`, `bill_split`, `block_scale`, `pay_gap`, `basket`, `shrinking_dollar`, `coin_split`), process (`steps`, `flowchart`, `cycle`, `funnel`, `pyramid`, `tug_of_war`, `dominoes`, `bridge`) and relationships (`web`, `org`, `network`, `timeline`, `before_after`, `said`, `cast_board`). Give a `unit` or axis label, and a `source` when there is one. Every number comes from the script. `chartChecks.ts` holds the warnings.

```json
{"template": "explain", "dur": 8, "kind": "chart", "heading": "who holds the house",
 "chart": {"type": "seats", "majority": 218, "parts": [{"label": "Party A", "value": 0}, {"label": "Party B", "value": 0}], "source": "name the source here"}}
```

**Lettering layer (T12, 14 Nov 2026).** Any shot can carry `tags` (`lower_third`, `speech`, `thought`, `shout`, `sticky`, `location`, `number`, `source`) and `marks` (`underline`, `circle`, `arrow`, `strike`). A card shot has three new kinds: `text` (`quote`, `stat`, `definition`, `question`, `then_now`, `list`, `breaking`, `docket`, `ledger`), `document` (ten page types with word-range `highlights` and `redactions`, `stamps`, a `signature`, `torn`, `aged`) and `media` (`tv_news`, `phone_post`, `thread`, `front_page`, `video_call`, `post`, `search`, `podcast`, all without brand marks). A studio exhibit `diagram` shows any chart beside Paige. One type scale lives in `theme.ts` (`TYPE`: 28, 36, 48, 72, 120). Text shrinks by at most 25% to fit, then `textChecks.ts` warns. Slam is silent.

```json
{"template": "card", "dur": 7, "kind": "document", "doc": {"type": "memo", "heading": "MEMORANDUM", "lines": ["words from the script", "word for word"],
  "highlights": [{"line": 0, "from": 0, "to": 1}], "redactions": [{"line": 1, "from": 2, "to": 2}], "stamps": [{"text": "CLASSIFIED"}]},
 "tags": [{"at": 1, "kind": "source", "text": "name the source here"}]}
```

**Paige v2 and the studio (T14, 14 Nov 2026).** Paige keeps her look and place. New poses: `point_right`, `point_up`, `both_arms_up`, `hand_to_chin`, `hand_on_hip`, `arms_crossed`, `count_1` to `count_5`, `facepalm`, `lean_in`, `step_back`, `wave` (the six old names still work). New brows: `sad`, `smug`, `surprised`, `soft`. A studio shot can also set `outfit` (`suit_jacket`, `judge_robe`, `trench_coat`, `lab_coat`, `hard_hat`, `crown`, `winter_coat`), `faces` (`puff`, `laugh`, `sigh`), `glance`, `holds` (a prop in her hand) and `dress` (`clean`, `desk`, `board`, `chalk`, `screen`). Exhibits take `until`, `slot: "small"` and `enter` (`pop`, `slide`, `flip`, `swap`). On a map, `host` takes `poses` (`nod`, `frown`, `point`, `shrug`) and `outfit`. A shot that sets none of these draws as before.

```json
{"template": "studio", "dur": 8, "outfit": "judge_robe", "dress": "desk", "holds": {"prop": "gavel_hand"}, "poses": [{"at": 0.3, "pose": "count_1"}],
 "exhibits": [{"kind": "prop", "prop": "scales_of_justice", "at": 0.5}, {"kind": "word", "text": "words from the script", "at": 3, "enter": "swap"}]}
```

**Picture treatments (T13, 14 Nov 2026).** Real pictures are dressed to the look so they never read as pasted on. In the studio, an exhibit `{"kind": "picture", "look": ...}` puts a picture (`file`, or `files` for several) in one of 13 looks: `plain`, `polaroid`, `framed` (gilt), `passport`, `pinned` (corkboard and tape), `film` (perforations), `wanted`, `badge`, `museum` (label), `stack` (3 to 6 fan out in turn), `contact` (up to 6, `pick` circled), `compare` (2 side by side, `labels`) and `wipe` (before then after, `labels`), plus `split` (one portrait torn in two). `caption`, `sub`, `heading`, `date` and `credit` fill the text parts (the credit chip shows whenever it is given). `duotone` is `sepia`, `ink` or `none`; `fit` is `cover` or `contain` (contain sits on a soft blurred copy); `shape: "ellipse"` cuts a portrait out. Over any picture, `marks` draws `arrow`, `circle`, `highlight`, `blur` (redaction), `magnifier` (a round zoomed lens) and `pin` (label); every number is a fraction of the picture, `box` is `[x, y, w, h]`. `focus: [x, y, w, h]` pushes in to that region. Footage uses the same looks: `{"kind": "clip", "file": "...mp4", "from": 12.5, "to": 18}` is muted unless `volume` is set, and only for real public-domain footage. Photo exhibits `image` and `images` now also take `slot`, `enter` and `until` (without them they draw as before), and `enter` has a new value, `wipe`, a left-to-right reveal. Full frame (R01): a card `photo` takes `push` (0.01 to 0.025 a second, default 0.015), `pan` (`left`, `right`, `up`, `down`, along the picture's long edge, under 1% a second), `vignette`, `grain` (moves every frame), `duotone` and `credit`; with none of them it draws as before. `npm run beats` warns, naming shot and field, for a picture under 1280 px wide, a pan across the short edge, a wrong picture count for the look, marks or `focus` outside the picture, a bad clip, and any picture used twice (B02, now also inside `files`); it writes `out/<project>/credits.json` (file, source, licence) for the upload description.

```json
{"template": "studio", "dur": 8, "dress": "board",
 "exhibits": [{"kind": "picture", "look": "pinned", "file": "assets/images/aig_headquarters_2008.jpg", "caption": "AIG, Sept 2008", "credit": "public domain, US government", "at": "@AIG",
               "marks": [{"kind": "circle", "box": [0.4, 0.2, 0.2, 0.4], "at": "@the tower"}]},
              {"kind": "clip", "look": "film", "file": "assets/clips/example.mp4", "from": 2, "to": 8, "slot": "small", "enter": "wipe", "at": "@footage"}]}
```

**Transitions and camera (T15, 14 Nov 2026).** A shot hands over with `out`: leave it out for a plain cut (93 to 95% of changes). The others are `whip` (smear, 2 frames each side as measured; `outDir` left, right, up or down), `spotlight` (a circle closes on `outPoint` over 10 frames and opens on the next shot), `scroll` (the next shot slides up over the leaving one, 8 frames), `fade_black` (chapter ends only, at most 3 a video), `match` (the next shot opens through a ring of `outSize` pixels at `outPoint`, so a prop or actor carries across), `dip_white` (flashback, at most 2) and `pop_in` (the next shot pops in as a card over the frozen last frame). Nothing else: no dissolves. The camera is locked unless a shot has `camera`: `push` (the default; eased in and out, 1 to 2.5% a second, 4 to 14% in total, `amount` and `at`/`until` set it), `pull` (rare, 2 a video at most) or `hold`; `to` is `[x, y]` as fractions of the frame and the push settles with that region at the centre. No parallax, no shake, no instant bump. Use it on maps, photos and wide scenes, never under 2.5 s, never on the studio unless the shot is the exhibit alone. `npm run beats` warns, naming shot and field, and ends with a `Rhythm` table against the UK column (cut share, whips, push-ins, shots over 12 s, studio and scene block lengths); `npm run beats -- <name> --rhythm` lists each stretch over 3 s with nothing new and one suggestion (stamp, pill, prop pop, split). It never edits the sheet.

```json
{"template": "map", "dur": 8, "out": "spotlight", "outPoint": [0.62, 0.55], "camera": {"move": "push", "amount": 0.1, "to": [0.62, 0.55]}}
```

**Ambient motion and light (T17, 14 Nov 2026).** Every room and exterior has at least 2 ambient loops, and every new loop repeats exactly every 8 seconds (nothing random), so a held shot of any length loops cleanly. Rooms always drift dust and animate their own screens, clocks, flags, cameras and machines; exteriors have cloud drift, birds and sun rays. Sets that had fewer than 2 get new loops by default (`ambient: "auto"`): rooms get `light_shafts` (a window beam with motes rising in it); exteriors get `sun_glints`, `leaf_fall`, `jet_pass` (a small jet and trail behind the buildings) or `air_motes`. `ambient: "full"` draws every loop the set can carry (rooms add `ceiling_fan` and `curtain_sway`) and `"off"` draws none of the new ones. The light model: rooms take `light` day, evening, night (as before) or dawn, golden, overcast, lamplit (a flat wash, floor patches under the windows, warm pools under desks and lecterns); exteriors take `time` dawn, day, golden (new: low warm sun), dusk, night. In snow weather lawns and flower beds are white and every tree wears a flat white cap. `npm run beats` warns on a `set.light` or `set.ambient` it does not know.

**Actor shade, foreground plane, depth fade (T17b, 14 Nov 2026).** Three opt-in fields on a scene shot, all off unless set, so nothing existing changes. `actorShade: true` lays a flat darker copy of each standing or seated actor on the shadow side (the side the set's one light travels towards, from `set.light` in a room or `set.time` in an exterior; light from straight above shades the hem instead); the drop is 8% plus 0.3 times the light strength, so it stays subtle, and actors that walk or act through `actions` are not shaded yet. `foreground: ["plant", "chair_back", "railing", "microphone"]` draws dark, two-tone, low-detail pieces cut by the frame edge, in fixed places (plant bottom-left, chair back bottom-right, railing along the bottom, microphone left); they never move against the set (no parallax). `depthFade: true` veils the backdrop with a flat grey at 16% so it sits behind the actors. With `ambient: "full"` the courtroom now rocks its scales and lifts the jury 2.5 px, and the supreme bench rocks its scales and leans its chairs (`scales_sway`, `jury_breath`, `chair_sway`). Hair and cloth lag on pose changes is not built. `npm run beats` warns on a bad value.
```json
{"template":"scene","set":{"kind":"courtroom","light":"golden"},"actors":[{"look":"worker","x":700}],"actorShade":true,"depthFade":true,"foreground":["plant","chair_back"]}
```

```json
{"template": "scene", "dur": 6, "set": {"kind": "oval_office", "light": "golden", "ambient": "full"}}
```
