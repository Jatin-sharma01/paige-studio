# Mistakes log

Every mistake that reached the owner, or nearly did, with the rule that now stops it. Agents read this before planning a video and add to it the same day a new mistake turns up (see RULES.md section 13).

Format:

```
## YYYY-MM-DD · project / scene · short name
What went wrong: ...
Why: ...
Rule now: ... (checker id, or the RULES.md section)
```

---

## 2026-10-22 · demo_studio / s02 · Havana off the edge of the map
What went wrong: the route started in Havana, but the map view ended on a centre and width that left Havana outside the screen box, so the ship appeared from nowhere.
Why: the view was chosen by eye for Europe, not checked against every pin and route point.
Rule now: S10 warns when a pin or route point is outside the view the camera ends on.

## 2026-10-22 · demo_studio / s03 · chart source on top of the bar labels
What went wrong: the small source line under a bar chart was drawn over the bar labels.
Why: the chart layout didn't leave room at the bottom when a source was set.
Rule now: fixed in the engine (engine/src/layers/chart.ts keeps the bottom 110 px free when there is a source). Every chart still needs a source (F03).

## 2026-10-22 · demo_studio / s05 · eyebrows hidden under the hat
What went wrong: the banker's raised eyebrows disappeared behind his top hat brim.
Why: brows were drawn too high on the head for characters with hats.
Rule now: fixed in the engine (brows sit lower, the hat higher). When a look wears a hat, check a still of the face before approving.

## 2026-10-22 · demo · a pose that did not exist
What went wrong: a scene asked for the pose "wave", which wasn't in the library yet, and the render crashed.
Why: names were typed from memory instead of taken from the catalog.
Rule now: L01 lists every unknown name with the nearest real one. Take names from library/CATALOG.md.

## 2026-10-22 · demo_talking · pictures missing in the project's own folder
What went wrong: the video pointed at pictures that only existed in another project's folder, so the render failed.
Why: each project serves its own folder; files elsewhere don't exist for it.
Rule now: A01 checks every file exists inside the project. Copy or download files into projects/<name>/assets/.

## 2026-10-24 · why_us_rich_latin_america_poor / s019, s031 · Paige's hands going backwards
What went wrong: in s019 (shrug) her second hand pointed the wrong way, and in s031 (handsBehind) both hands went backwards.
Why: with her coat, Paige's back arm only shows when it swings behind her; shrug, handsBehind and think all do that.
Rule now: C08 warns on those poses for the host. The kit cycles only front-facing poses (explain, gesture, point, count, present, open, weigh); open and weigh were added for this.

## 2026-10-24 · why_us_rich_latin_america_poor / talking close-ups · Paige facing away from her words
What went wrong: the words popped in on the left while Paige faced right.
Why: the talk template put texts at x 420; Paige faces right by default.
Rule now: scenekit puts talk texts on the side she faces (x 1480). RULES.md section 6.

## 2026-10-24 · why_us_rich_latin_america_poor / globe shots · white crescents behind the moving globe
What went wrong: as the camera moved, the globe's glowing edge left white curves where it had been.
Why: globe.html drew each map frame over the last one without clearing; the map is transparent around the globe.
Rule now: fixed in agents/globe/globe.html (clears to a deep-space gradient every frame). Look at three frames of a new globe shot before rendering all of them.

## 2026-10-24 · review page · clicking a scene showed the one before
What went wrong: clicking a scene card jumped to the right frame but highlighted (and seemed to stay on) the previous scene.
Why: the page found the scene by time while the video starts scenes on rounded frames.
Rule now: fixed in review/app/App.tsx (sceneAt uses the engine's frame rounding).

## 2026-10-24 · why_us_rich_latin_america_poor · downloaded pictures that are not what their names say
What went wrong: "lowell_textile_mills" was a kitchen, "new_england_town_meeting" a book's contents page, "john_foster_dulles" a photo of Ngo Dinh Diem, the Nobel photo's slide reads "Chemistry", the "cathedral" a modern HDR street.
Why: the downloader names files after what it searched for, not what it got.
Rule now: look at a contact sheet of assets/images before planning (agents/builder/README.md step 2). Keep wrong files out of the plan.

## 2026-10-24 · why_us_rich_latin_america_poor · globe clips named after scene numbers
What went wrong: adding four scenes renumbered everything after them, so 28 of 35 rendered globe clips no longer matched their scenes.
Why: clips were named globe_<scene id>.
Rule now: scenekit names each globe clip by a fingerprint of the shot itself (globe_<hash>.mp4) and adopts clips rendered under old names, so a plan change re-renders only shots whose content changed.

## 2026-10-24 · why_us_rich_latin_america_poor · a full render started before the owner finished the edit
What went wrong: a 35-minute render was started while the owner was still reviewing; it was stopped and thrown away.
Rule now: never run the final render until the owner says the edit is final and the checker shows no errors. Review with stills, contact sheets and the review page.

## 2026-10-24 · why_us_rich_latin_america_poor · captions and map labels shimmered
What went wrong: caption boxes, globe labels and thin stick lines flickered as the picture behind them moved.
Why: JPEG frames compressed twice; drawings made at half resolution; text and boxes placed at fractional pixels, so their edges re-antialiased every frame.
Rule now: frames are PNG and CRF 15, drawing is full resolution, and `drawText` (engine) and the globe labels snap text and boxes to whole screen pixels. New text code must go through `drawText` (or round its own positions); never `fillText` at a computed x/y directly.

## 2026-10-25 · napoleon_life · slow start, typing ahead of the voice, a "Windows logo" room
What went wrong: (1) the first shot held one portrait for 10.9 s; (2) quote cards typed their words over a fixed time, so a quote sat fully typed 1 to 2 s before it was spoken; (3) the `room` set (cream wall, blue window with a cross) read as the Windows logo behind every stage scene.
Rule now: in the first 90 seconds no scene runs longer than about 6 s and no picture stays alone for more than about 5 s (use `ats` to change picture mid-scene). `scenekit` types a quote word by word at the time the voice says it, and reveals list, stats and timeline items when the voice reaches them (the `times` field); never hand-time them. Stage scenes use a blurred period picture behind the cast (`bg=`), not a drawn set; the `room` set no longer has a window.

## 2026-10-26 · east_india_company · map and pictures a sentence ahead of the words
What went wrong: the Plassey globe played one sentence before "Plassey" was said; about ten more globes had pins before their place was named, and several pictures and captions named something the narrator had not said yet. The owner found them by watching.
Why: scenes were anchored to the sentence that introduces a topic, and pins used fixed seconds (`at: 0.8`), not the spoken word.
Rule now: every pin or label uses `at: '@Word'` (the word the narrator says), and a map scene starts on the sentence that names the place. Run `npm run syncaudit <project>` after every rebuild of scenes.json; it must show 0 errors before the owner is asked to review (E1 pins before the name, E2 captions and typed text the narrator never says).

## 2026-10-29 · boomer_houses_housing · single-picture opening, board heading spilled out, bar labels rounded, a wrong picture accepted
What went wrong: (1) the first shot held one aerial picture for 11.6 s although the Video 2 rule says no scene over about 6 s in the first 90 s; the checker did not enforce that rule; (2) a counter board's heading ("More sellers than buyers (Redfin, rounded counts)") ran past the edges of the board; (3) bar charts printed rounded whole numbers (1.51 read "2", 2.85 years read "3") and ignored the suffix; (4) Antigravity logged a photo of an "EVACUATION SALE - Furniture" sign as "a farm foreclosure sale in Iowa", and a for-sale photo showed real agents' names and phone numbers; (5) every chapter file starts with a breath, and the first one was audible at the very start of the video.
Why: the plan put one row on a long first sentence; headings were drawn at a fixed size with no fitting; the bar label code called `fmt(value)` with no decimals; the asset log was trusted without looking at each file; the voice engine adds a breath before the first word.
Rule now: (1) checker rule P04: over 6.5 s in the first 90 s warns, over 10 s is an error; cut long sentences into beats with word anchors (`(('first words', 'word'), ...)` rows in a plan). (2) `fitHeading` (engine/src/paint/scenery.ts) shrinks or wraps every board heading to fit, and checker rule X04 flags headings over about 40 characters. (3) bar charts show the data's own decimals and a short suffix. (4) open every downloaded picture before using it, and read names and numbers in it; no picture with a private person's name or phone number. (5) trim the lead-in breath from chapter 1 (`audio/chapter1.wav`) before joining.

## 2026-10-29 · boomer_houses_housing · one brown picture behind every host scene
What went wrong: the plan set the host background once, from the shot-1 aerial (brown), and every host scene in the video used it. Owner: shots 2 to 5 all had the same brown blur and it looked bad.
Why: in the scene kit a full-frame picture scene does not change the background behind the host; only an explicit `('bg', file)` setting or a chapter card does. The plan set it once.
Rule now: a plan sets a new host background at least every three host scenes, from a set of pictures chosen for the chapter (`BG_PALETTE` in the plan builder), never a brown aerial, and never the same picture twice in a row.

## 2026-10-29 · china_ai_bubble / s007 · trend line drawn below its axis
What went wrong: the host trend line for the STAR 50 ETF (0 down to -41.1%) was drawn after the axis bottom, so the line overflowed under the plot.
Why: the axis range was `floor(min * 0.9)` to `ceil(max * 1.08)`, which only works for positive data. For -41.1 the low end became -38, above the lowest point.
Rule now: `engine/src/layers/axis.ts` `axisRange` always contains every point (negative, all-negative, single value, or a plan min/max that is too tight), the trend Y is clamped inside the plot, a dashed zero line is drawn when the data crosses zero, the estimates line widens the same way, and checker rule X05 warns when a plan's min/max cuts off a point. Test any new chart with negative and mixed values before using it.

## 2026-10-29 · boomer_houses_housing · "down payment" lost its second word after a cut
What went wrong: shot 35's text and the voice said "...for the diamond" instead of "...for the down payment". Earlier I had cut a "doubled word" ("payment payment") out of the audio by Whisper's timestamps; the chapter file itself said "down payment" once, clearly. The "double" was Whisper's, and the cut took a slice out of the real word. The same method had earlier removed real words ("New", "were", "set", "before", a quoted sentence), and the same timing tool was used on about 15 other spots.
Why: Whisper's word times are accurate to a few tenths of a second and it sometimes repeats a word at the end of a segment, so a repeat in its transcript is not proof that the voice repeated.
Rule now: never cut words out of the voice audio from Whisper timestamps. To fix a slip, re-voice the chapter (`scratch/voice_clean2.py` keeps the best take) and check the phrase on every take with two different Whisper settings (`scratch/check_phrase.py`). `cut_strays.py` and `cut_dups.py` stay in the project's scratch folder as a warning; do not run them with `--apply`.

## 2026-10-29 · boomer_houses_housing · the numbers read like a class
What went wrong: shots 182 to 188 were seven counter boards in a row (rate, price, down payment, loan, payment, payment, difference), one number each. Owner: the video looks like a class where the viewer has to remember numbers; make it easy to imagine. The same pattern was in seven other places (1963 to 1980 prices, the five shortage estimates, the buyer and seller counts).
Why: the plan gave every sentence with a number its own counter, because a counter was the only board for a single figure.
Rule now: show a figure as a picture the viewer can see, and keep a worked sum on one board while the voice adds it up. Picture-the-number panels (engine/src/layers/visuals.ts; templates host-/full- receipt, cash-stacks, people-grid, paycheck, years-of-pay, balance, estimates-line; scenekit kinds RC, CA, PE, PC, UN, SC, SP). Checker rule P05 warns at the third number board in a row.

## 2026-10-29 · boomer_houses_housing · everything shivered in the render
What went wrong: I added a slow camera creep (the whole frame zooming in about 3.5% over each host scene) and told the owner a test showed no flicker. In the rendered video Paige, the boards and the text all shivered.
Why: a fractional zoom of the full 1920x1080 frame moves every drawn edge by part of a pixel each frame, and the browser snaps them unevenly, so outlines and text wobble by a pixel. My test only counted pixels that went bright-dark-bright (flicker), not edges that step and wobble (shiver), so it passed. Measured afterwards: 0.261% of pixels changed per frame with the creep, 0.044% without (the rest is the mouth and a moving arm).
Rule now: never scale or move the whole frame (drawn layer, character, boards, text) by fractions of a pixel over time. Move only pictures inside their own layer (Ken Burns), as before. The engine no longer has a default creep; `motion.push` is ignored. Before any render after new motion code, run `scratch/flicker_test.ts` plus `flicker_score.py` (the shiver column must match motion off) and look at the changed-pixel map: only mouths, blinks, moving arms and pictures may light up.

## 2026-10-30 · china_ai_bubble / s171 · a count-up that never reached its number
What went wrong: the "units" board counts up at 0.28 s per unit, so 500+ needed 140 s in a 13 s scene. It left the screen at about 120+ while the voice said 500+, and 150+ stopped at about 33+. Not rendered yet; found while testing the new editing kit. The 500 icons were also drawn as a thin line of specks, and a long row label shrank until it could not be read.
Why: the speed was chosen for small values (2.85 years); nothing checked that a count finishes inside its scene, and contact sheets show a mid-scene frame, not the last one.
Rule now: the count takes at most 2.2 s; a big count is drawn as a block of icons; labels wrap before they shrink. When adding any animated number, check its last frame: it must show the recorded figure before the scene ends. Look at end-of-scene frames as well as the contact sheet (`projects/motion_lab/scratch/moments.ts` shows how).

## 2026-10-30 · clip · a preview that asked for frames past the end
What went wrong: the first full-length `npm run clip` asked for 2662 s of a 2661.9 s video and failed after the reel had rendered.
Why: the end of the range was not clamped to the composition.
Rule now: `cli/clip.ts` clamps it.

## 2026-10-30 · motion_lab (review page) · sound gone in the preview
What went wrong: the owner found no sound playing the motion lab on the review page. Once effects were added, the Remotion player threw "Tried to simultaneously mount 6 audio tags" (its limit is 5) and its error handler took the sound down. The rendered MP4s were not affected. Each effect's Sequence had no length, so it stayed mounted to the end of its scene and they piled up. The reel also has no narration, so its only sound was quiet effects.
Why: I tested the effects by rendering and measuring the file, and looked at the review page without pressing play.
Rule now: an effect's Sequence lasts 1.5 s; the review player has numberOfSharedAudioTags={16}. After any audio change, press play on the review page and check that the audio tags are running, as well as measuring a rendered file.

## 2026-11-01 · dollar_deal · the intro had four faults the owner had to find
What went wrong: (1) the red `slam` page was on shots 2, 9 and 23, though the owner had said on 31 Oct not to use it again. I removed it from one video and wrote no rule. (2) The voice paused half a second inside phrases ("is ... why the whole world") and as long on commas as on full stops, because the chapter was voiced in one go. (3) The first chapter card said Chapter 2, since the script counts the cold open as Chapter 1. (4) The Jeddah globe was 2.2 s and too wide to read, and the intro ended on a disclaimer with nothing leading into the chapter.
Why: a dislike of a whole look was treated as a note on one video, and nobody measured the pauses.
Rule now: when the owner rejects a look, delete it from the engine the same day and write the rule. `slam` is gone and the checker refuses it. Voice intros sentence by sentence with set gaps (`projects/dollar_deal/scratch/revoice_intro.py`) and check each kept take by transcribing it alone. Chapter cards count from 1 after the cold open.

## 2026-10-30 · china_ai_bubble · a figure anchored to the last word never landed
What went wrong: two cash panels were anchored to the last word of their sentence, so their count-up was cut off: 18.4 instead of 18.8, and 3.48 instead of 3.53. Same family as s171 above. Found on the end-of-scene stills.
Why: a word anchor can fall later than the time the count needs before the scene ends.
Rule now: `scenekit._times` keeps every part at least 1.3 s before the end of its scene. Still look at the last frame of anything that counts.

- **30 Oct 2026, Video 06: a price taken during the session was narrated as the close.** The ETF "closed at 1.312" on 29 Oct; that was a morning price and the close was 1.291. Found at the final recheck, and two sentences were cut. Pull daily closes the evening of the date you quote, and check the last date again before the render.
- **30 Oct 2026, Video 06: a title card over a short sentence.** Chapter 8's card lasted 1.6 s and barely finished painting in, because a chapter card takes the length of its sentence. Found only in the finished MP4. Give a chapter card at least 3 s, taking the time from the next shot.
- **1 Nov 2026, Video 08: document pictures rebuilt by the downloader.** Antigravity typed up a Treasury gold report with a letterhead and its own footnote, changed the words of the Brzezinski memo, and re-typeset a TIC table that stopped at January 2023. All three were logged as `us-government` and passed its own contact sheet. Found by comparing each with the source. The rule is now in `agents/downloader/AGENT.md`. A `file:///` URL or a `render_*.py` using `ImageDraw` in `scratch/` means look at the page and compare it with the source.
- **2 Nov 2026, Video 02: another channel's thumbnail sat in `final/` as ours.** `thumbnail_napoleon.jpg` is the same image as the one on Maximus's "The Entire Life of Napoleon in 82 Minutes", while `youtube_upload.md` described it as our own. Found while checking the competition before the reupload. Rule now: reference pictures never go in `final/` (`rules/RULES.md`, "the craft kit"), and look at the picture before trusting what the upload file says about it.

## 6 Nov 2026: Short 10 preview sent without running the benchmark

I built the Short 10 picture and sent a preview after only a frame check (black, white, frozen, silence) and never ran `bench_short.py` against `RICK_BENCHMARK.md`. When asked, the numbers showed gaps I had not looked at: very dark pixels 12.5 % (Rick 1.3 %), lit-surface colour 22 (Rick 38.6), saturation 0.42 (0.50), picture change 2.8 (11.8), camera moves per 10 s 2.3 (7.4). **Rule:** run `bench_short.py` and `bench_voice.py` on every preview before sending it, put the table next to Rick's in the message, and say which gaps are deliberate (the owner's calm camera, voice speed 1.4) and which are not.

## 2026-11-06 · midterm_results (Video 12) · the 29 Oct background rule broken again, and other rules missed
What went wrong: the owner found the same background behind many shots: 150 host and stage shots used 33 backgrounds, the same one twice in a row 93 times (the Capitol at night, the House chamber and the Senate chamber behind about 18 shots each). The owner's rule from 29 Oct (every host shot gets its own background) was in this file. The same build also put panels a sentence before their figures (shot 79), matched pictures to the wrong sentences by loose keywords (Reagan on "1982", Aaron Ford on "ford"), showed an upside-down photo (EXIF rotation ignored), and coloured map states up to 3 s off their names.
Why: I wrote a new plan builder for Video 12 instead of starting from the last video's (`china_ai_bubble/plan_scenes.py` has `pick_bg`), set backgrounds once per chapter, and did not read this file before planning, though `agents/planner/PLANNER.md` says to. The rule lived only in prose here; the checker did not test it, so `npm run check` passed.
Rule now: (1) checker rule B01 (`rules/check/check.ts`): the same background as the shot before is an error, the same background within 40 host shots a warning. It also flags older videos (trump_power 55, dollar_deal 145), so their plans need the same fix before any re-export. (2) Video 12's plan picks a background per host shot from the chapter's pictures, not used in the last 60, never the shot's own picture, never a portrait or a document. (3) Before any plan is written or rebuilt: read this file and `rules/RULES.md`, start from the newest plan builder, and run `npm run check`, `npm run syncaudit` and the scene check (`projects/midterm_results/scratch/verify_scenes.py`). (4) When a "Rule now" here can be checked by code, it goes into the checker the same day, so it cannot depend on someone remembering it. (5) `agents/prep/prep.py` now applies EXIF rotation; flipmap fills start on their spoken word with no end-of-scene cap.

## 2026-11-07 · trump_family_business (Video 11) · wrong globe, wrong pictures, parallax
What went wrong: (1) Globe 17 started on New York left over from the shot before, labelled Kallstadt "A family of builders" (not a place), and its pins were set before the narrator said the places. (2) Shots used stand-in photos that were not what their file name said (a Cuban air force officer as "witness_microphones", a palace guard for "called the owners twice a day", a Seattle protest as a fair housing march, a Dutch KLM photo as TWA). (3) A picture sat inside a blurred frame in the intro. (4) Parallax moves looked bad.
Why: globe labels were written from the topic, not from words the narrator says; pictures filled from a chapter pool when no picture was named, and file names were trusted without reading the caption.
Rule now: parallax is dropped (owner, 7 Nov 2026): never use it. Globe labels are only words the narrator says (sync audit E1), and the shot starts at the first word it names. Read a picture's caption before trusting its name; bad ones go in BAD in `projects/<name>/scratch/assemble_plan.py`. The sync audit's W1 warnings ("picture shares no name or date with the narration") are the list of stand-ins to replace.

## 7 Nov 2026, Short 7 (Tuvalu)
- Held cards were `soft` (see-through), so desk lines showed through them. Cards are opaque now.
- Pose `show` held an invisible sheet. Never use it without a drawn item.
- The camera stayed on the face while the narrator said "two letters", so the letters were out of frame. Frame the thing being talked about.
- Nine shots in 45 s was too few. Aim for 15 to 20.
- The cut for "It is like owning a shop sign" used `at("it", 2)` which is a different "it" (36.6 s). Check the nth word against the word list.
- I shipped without looking at every part of the Short. The owner found all of this. Use `scripts/contact.py` and read every sheet before handing over.
- Cross-fades ghosted at shot joins: use plain cuts.
- Short 8 first pass repeated all of the above (see-through cards, face-filled cabin shots, 9 shots, a 5 s shot of empty snow with only cards). Reworked on 7 Nov 2026 to 25 shots with solid boards.

## 8 Nov 2026: Shorts 12 and 13 (Koepcke, Yamaguchi)
- `at("and", n)` counted wrong because "spinning and slowing" is also an "and"; shots 21, 25, 28 cut in at the wrong words. Likewise `at("one")` hit "second one" and `at("for")` hit "for the second one" in Short 13. Fix: print `[word, nth, frame]` for every cut from words.ts before the first look; any cut out of order is a miscount.
- A role with no `from`/`until` shows in the whole shot even before its beat; give every shot its own cast list.
- A 3D box with no bottom face (boxGeo default) looks hollow from below: pass bottom = true for anything that tumbles.
- Cameras inside tree crowns: keep the camera out of the crown circle (trees are excluded from the clearing but their crowns reach 6 m in).
- Copying a per-Short script with sed in place edited the Short 8 mix script by mistake (scripts/ is untracked, so git cannot restore it): copy first, then edit the copy.

## 2026-11-09 · obama_bailout (Video 13) · repeated pictures, and intros built from last video's templates
What went wrong: the owner found pictures used more than once in a plan (Grant Park's crowd shot four times, the Iowa gym, the Lehman sign, Obama's Denver signing), and said intros have become "just templates" — the same beats reassembled with new words, too many plain B-roll stills, not enough animation, when the cold open is exactly where a viewer decides to keep watching.
Why: B01 only checks the background behind the host/stage, never the main picture of a `full` shot, so a B-roll photo could repeat anywhere in a 40-plus-minute video with nothing catching it; and nothing checked whether a cold open was actually new versus copied from the last build.
Rule now: checker rule B02 flags any picture, document or clip used twice anywhere in the video as the main shot (RULES.md "Editing style"). The cold open is written fresh each time, animation over stills, a plain B-roll photo the exception rather than the default — see RULES.md, "No two videos' cold opens the same."

## 2026-11-09 · obama_bailout (Video 13) · a "genuine" redo photo was from the wrong month
What went wrong: `obama_press_conference_cuts_wright_2008.jpg`, downloaded by Antigravity as a verified generic stand-in for an April 2008 campaign press conference, is actually "Econ Team Press Conference 3" from Wikimedia Commons, dated 2008-11-25: Obama with Biden at a post-election transition podium ("The Office of the President Elect" sign), three weeks after the campaign ended. Found by looking at the picture itself after it turned up again behind an unrelated kinetic line.
Why: the request's own note said "generic stand-in... captioned with the real date/location," which reads as safe, but nobody checked that the stand-in was at least from the same campaign, not a different period of Obama's public life with different people in frame. A file marked "downloaded" with a real Commons source and a correct licence is not proof the picture fits the scene.
Rule now: a request result that says "generic stand-in" still gets the picture opened and checked against the scene's own period and cast, same as a named, specific request (RULES.md section 3, "don't settle for a wrong picture"). The scene now uses a host-close-talk card instead; the request (r026) is back open in `assets/requests.json` with the mismatch recorded.

## 2026-11-08 · trump_family_business (Video 11) · a counter showed 1,149 six seconds before the voice said it
What went wrong: shot 72 showed the 1,149 counter at the start of the sentence "The Commissioner of Internal Revenue, T. Coleman Andrews, reported large windfall profits in 1,149 rental projects"; the narrator reached the figure 6.8 s later, and the next shot started on ",149". The owner found it by watching, after having said before that visuals must match the audio.
Why: (1) the aligner splits "1,149" into "1" and ",149", so the plan's figure match and its sentence splits both missed it; (2) the plan split the sentence at "T." and kept the panel on the first half; (3) the sync audit documented a figure check (W3) that was never written, and skipped numbers in on-screen text.
Rule now: the sync audit has a real figure check: E3 (error) when a figure on a counter, cash, receipt, stats, list, timeline or card appears more than 2 s before the narrator says it, or is never said nearby; W3 from 1 s. Plan builders match figures across split numbers, never split a sentence inside a figure, and start a panel one word before its figure. Run `npm run syncaudit` after every rebuild and clear E1, E2 and E3 before the owner is asked to look.

## 10 Nov 2026 - Shorts 12 to 15 were static: a person next to a sign, never checked against the motion numbers
- Owner: "i didnt like short 15", "camera fixed on one person", "few characters, few scenes", "quality = the scenes, shots, colours, all the benchmarks".
- Numbers (bench_short.py, agents/animated/benchmark/s12 to s15.json): picture change per frame 0.8 to 1.5 (Rick 11.8; S4 had 8.6), frames changing a lot 3 to 4 % (Rick 69 %), camera median 0.16 to 0.33 px a frame (Rick 9.2), camera held 48 to 70 % of frames (Rick 5 %), moves per 10 s 0.5 to 5 (Rick 7.4), detail 4 to 5 % (Rick 9 %), lit colour 15 to 17 in Shorts 14 and 15 (Rick 38.6).
- Cause: every shot was built as one person standing beside one board, with the camera locked on them by autocam (a slow push of 0.00018 a frame). The 7 Nov rule "the camera frames what the words are about" was applied as "stay on the subject", and only colour (measure.py) was checked, never motion or scene variety. 2 to 6 outfits and 2 to 4 places in a whole Short.
- Fix going forward: run bench_short.py on a 15 s test clip BEFORE building the rest, and do not show the owner a Short whose picture change, camera speed, held share and detail are not near Rick's. More places, more characters (crowds), action in the scene, text in the world, a camera that travels.

## 2026-11-10 - Studio upgrade used rejected stickman direction
What went wrong: the animation demonstration reused legacy stickman characters when the owner wanted original, fully drawn characters and populated documentary scenes.
Why: implementation convenience was treated as evidence of visual suitability.
Rule now: new animation development uses original full-bodied character designs, environments and crowds. No Noesis character art, animation assets or scene designs. The refused-loan clip is a rejected engineering experiment, not a visual reference. Preserve existing episode assets; validate the new art direction visually before expanding it.

## 2026-11-10 - Original character sleeves broke during gestures
What went wrong: sleeves used independent segment outlines and world-space joints while the jacket rotated separately; raising the hand exposed broken-looking clothing.
Fix: continuous sleeve silhouette with bounded joins, constrained gesture reach, and one shared local torso transform for jacket and both sleeves. Inspected raised/reaching/leaning poses at close scale. The first continuous contour crossed itself; replaced it with bounded offset joins.
Rule: verify clothing attachment throughout gesture extremes before reusing the action. Passing motion math alone does not verify garment appearance. A full handshake requires separate hand-contact validation.


### 10 Nov 2026 — Front clothing on profile bodies
Owner accepted handshake motion but flagged frontal tie/lapels/shirt opening on side-facing actors. Body view determines garment construction and occlusion: profile actors show a side panel, one side pocket and a narrow forward collar edge, not a symmetrical front chest. Fixed by extracting original ProfileCoat artwork. Keep head attention turns independent of torso view; do not expose frontal clothing just because the face turns.

## 2026-11-10 · original playback fixture · template theme inheritance
What went wrong: A generated Episode proof omitted theme and inherited Root's unresolved {{THEME}} default, causing the first short render to fail.
Why: Root uses the project template until callers supply complete resolved props; optional TypeScript fields are not necessarily safe to omit at this boundary.
Rule now: Standalone real-engine fixtures must explicitly supply a known theme and their intended scene/title/FPS settings. The original playback tool supplies whiteboard and was rerendered successfully. Do not change the project template to fix a fixture.

## 2026-11-11 · studio QA · verify real painter output and automatic pass order
What went wrong: Stats silently dropped wrapped units; layers displayed before their at cue; a new thumbnail text colour was initially emitted as color while Pillow requires fill; the SFX postpass ran after durable scene choice snapshots. QA fixtures caught these before real episode application.
Rule now: assert actual painter text/output pixels and authored cue clocks, not just template metadata. Finish automatic editorial passes before saving/applying durable visual snapshots. Use weighted voiced-block energy for sound metering, and never equate numeric ceilings or synthetic tones with listening review.

## 2026-11-11 · obama_bailout · opening counted as a chapter
What went wrong: the first chapter card displayed 2 and the photograph covered the title before it settled.
Why: the builder used its internal section number as the public chapter number and kept an image reveal designed for a longer shot.
Rule now: compare visible chapter numbering to the script and watch each short title card through its cut. The Episode 13 correction numbers the seven chapter cards separately from the cold open.

## 2026-11-11 · obama_bailout · pacing passed technical checks
What went wrong: the exported file played, but the narration had distracting pauses and breath sounds, and close-host shots dominated some passages.
Why: a full-file decode and sync audit checked playback and cues. Those checks did not assess vocal performance or the shape of a whole chapter.
Rule now: compare the generated narration against the script with Whisper, then listen through representative passages and chapter joins. P11 flags repeated close-host starts for a passage-level visual review.

## 11 Nov 2026: people walking away were drawn sideways and backwards (Shorts 16 and 17)
The art had no back view, so `viewOf` showed anyone walking away from the camera in side view (mirror picked by a tiny sideways drift). Owner noticed at 12 s in Short 16 and 32 s in Short 17. Fix: a real back view in `toon.ts`/`cast.ts`. Before showing a Short with walkers, look at a still of every walking person mid-walk (not just the first frame of the shot).

## 2026-11-12 · research scripts · source markers are not factual sign-off
What went wrong: older Obama-series manuscripts mixed preliminary and final vote totals, placed later events before earlier ones, treated a submitted resolution as an immediate vote, and merged separate legal findings. Even FEC's 2016 publication contains a New Hampshire date typo. An initial research note also assigned a meaning to an unlabeled results column without confirming its header; that assumption was removed before delivery.
Rule now: inspect the exact source passage and its scope. Separate proposal from implementation, announcement from departure, allegation from adjudication, and electoral allocation from votes cast. Never infer a table column's meaning. Report targeted verification as targeted verification. Keep publication status and a claim-review record separate from word counts, source-marker checks and an empty VERIFY list. Episode 17's correction table and factual review are in its dated research revision; channel-wide state is in `planning_and_docs/FINAL_FACTCHECK_STATUS.md`.


### 13 November 2026 — T01 character attachment review
The character sheet was presented with transparent overalls/vest openings, floating heads and legs detached from garment hems. Small contact-sheet inspection missed these defects. Inspect every actor individually at full resolution before presenting a character sheet; provide neck/undershirt layers and anchor legs inside each moving garment. Corrected group still: out/history_format/t01_cute/group_fixed.png. This does not certify uninspected poses.

## 15 Nov 2026: Video 13 shots 34 to 101 rejected by the owner (text, timing, rooms, people)
- **Text placed by hand.** Labels and pills carried typed x/y; they landed on each other, on exhibits and off the frame. Now the engine places all lettering (`autoLayout.ts`); never type positions. Overlap, off-frame and on-a-face are ERROR lines in `npm run beats`.
- **Things arrived at the end of the shot.** Each item was tied to its exact word. In the reference nothing appears in the last quarter of a shot (median 0.57 s after the cut). The compiler now pulls items forward; when writing, start the shot just before the word that names the thing.
- **The plain box room** (`kind: interior`) is retired. Use a drawn room or exterior, or a studio explainer. Rooms added: church_sanctuary, hotel_room, reception_room, school_gym, speech_hall.
- **Nobody sits without a drawn seat**, and people stand by default (reference: about 95% stand).
- **Looks `voter` and `voter_f` are deleted.**
- **Too many pieces of lettering.** Two at once is normal, three the limit.
- **Date spotlight forgotten.** Every date change gets `spotlight`; it was used once in 260 shots.
- **Not every line needs a character scene.** A claim, a figure or a quotation is a studio explainer.
- Measurements behind these: `out/ziro_study/restudy_15nov/REPORT.md`.
