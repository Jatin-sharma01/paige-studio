# Writing and editing rules

Self-contained summary of the checkable rules Codex must follow when generating or editing script, plan or scene content in Paige Studio. Sources read in full: `paige_studio/rules/RULES.md`, `paige_studio/rules/WRITING.md`, `paige_studio/rules/LONGFORM.md`, `paige_studio/rules/MISTAKES.md`, and the root `CLAUDE.md`.

---

## 1. Anti-hallucination rules (always, no exceptions)

From `CLAUDE.md` section 2 and `rules/RULES.md` section 2:

- Never invent historical facts, statistics, dates or names. If unsure, mark it `[VERIFY]` in the text and move on — do not guess.
- Never fabricate quotes. A quote on screen or in narration must be documented word for word, with its source noted (in the scene's `note` field on screen, in `sources.md` for the script). Otherwise write "reportedly said".
- Never round numbers for drama — use the recorded figure exactly as sourced.
- Every specific claim needs a traceable source (book, charter, decree, ledger, court record). Key figures should match at least two sources (`research.md`'s Numbers table: figure, unit, year of money, source 1, source 2).
- Do not blend similar events; if sources conflict, say so explicitly in the script, naming both.
- No vague superlatives ("one of the largest", "arguably") — state it plainly or flag it `[VERIFY]`.
- Old money stays in its own year ("$79 million in 1790 dollars") — never convert to modern money unless a source itself gives the conversion.
- Dates: watch Old Style/New Style, BC/AD, and year-passed vs year-took-effect.
- **The `[VERIFY]` count must be zero before a script is signed off** (checker rule F01 also blocks render while any `[VERIFY]` text is on screen).
- Numbers shown on screen must match the narration nearby (checker F02): if the voice says "about two million," the counter doesn't show "2,147,000."
- Charts must carry a `source` field (checker F03): book or dataset with page/table.
- No placeholder text ever reaches screen (checker F05): no "lorem," "sample," "TODO," "TBD."

## 2. Banned AI vocabulary and structure (`rules/WRITING.md`)

Applies to every script and every Short's hook line. Delete/replace on sight:

**Banned verbs:** delve, harness, leverage, unlock, elevate, foster, empower, navigate, spearhead, bolster, unravel, underscore.
**Banned nouns/adjectives:** tapestry, beacon, crucible, symphony, monument, robust, seamless, cutting-edge, pivotal, intricate, profound, monumental, unprecedented, "stark reminder," "cautionary tale," "testament."
**Banned "manufactured gravity" adverbs:** quietly, fundamentally, deeply, remarkably, inextricably.
**Banned smoothing/academic signposts:** furthermore, moreover, in addition, "it is worth noting that," needless to say, indeed, in fact, "as previously mentioned," "as we will see."
**Banned hedging/both-sides phrasing:** "while some argued X, others believed Y," "it remains to be seen whether," "opinions remain divided." Take a definitive, sourced stance instead.
**Banned rhetorical questions and engagement filler:** "Have you ever wondered...", "What happens when...", "Could it be that...", "Buckle up," "Here's the kicker," "Picture this," "Let's take a look," "Let's dive in." (Long-form exception: exactly **one** framing question per episode, in the cold open only — `rules/LONGFORM.md` decision 3.)
**Banned moralizing wrap-up:** no "and so we are left to wonder...", no "this serves as a sobering reminder...", no "power without accountability leads only to destruction." End instead on an unresolved historical irony or a concrete statistic.

**Structural clichés to avoid:**
- Negative parallelism ("It wasn't just X, it was Y") — state the reality directly instead.
- Compulsive tripling (three balanced adjectives/nouns in a row) — break the symmetry.
- Em-dash pseudo-profundity (`—` used to tack on a philosophical conclusion) — zero em dashes allowed; cut the tacked-on thought, focus on the immediate physical outcome.
- Stacked one-line "trailer" paragraphs — group connected actions into coherent narrative blocks.

## 3. The Bar Test (spoken voice, `rules/WRITING.md` section 3)

> If you wouldn't say this sentence out loud to an intelligent friend sitting across from you at a bar, it does not belong in the script.

Rules for human spoken cadence:
1. Short, punchy sentences — a spoken thought should rarely exceed 15 words.
2. Natural contractions (didn't, wasn't, couldn't, he'd, they'd) — AI avoids these, so use them deliberately.
3. Active voice only ("The Treasury halted trading," never "A decision was made by the treasury to halt trading").
4. Hard specifics over emotional adjectives: not "a massive amount of money was lost" but "investors lost $1.4 billion before lunch."

### Pre-production 3-pass self-audit (run before approving any script)
- **Pass 1 (AI scrub):** zero em dashes, zero negative parallelism, zero rhetorical questions, scrub the banned-vocabulary list.
- **Pass 2 (cadence/stance):** no three consecutive sentences of the same length; alternate 3-8 word punches with 15-25 word narrative flow; remove hedging; replace adjectives with dates/dollar amounts/physical description.
- **Pass 3 (bar test):** read aloud; if a sentence sounds stiff or academic, rewrite it with contractions and conversational phrasing.

## 4. Chapter/long-form structure (`rules/LONGFORM.md`)

For 40+ minute videos (applies on top of `WRITING.md` and `RULES.md`):

- Runtime 42-46 minutes, never under 40:00 final; over 50 minutes means cutting a chapter, not speeding up.
- 7 or 8 chapters, each 4-6 minutes (600-900 words at the measured ~158 wpm pace). A chapter that runs long is split, never padded with filler — if it needs filler to reach 600 words, merge it with its neighbour and add a documented scene elsewhere.
- Skeleton: cold open (0:00-1:30, one concrete scene + the episode's one framing question, no greeting/intro) → Chapter 1 (ends with the single subscribe line, ~minute 6) → Chapters 2-6 (biggest twist near the middle, 20-25 min mark) → final chapter (consequences) → ending (callback recap + one concrete closing fact/irony + hand-off to next episode, **no moral, no "lessons of history"**).
- Inside every chapter: open on a scene (date/place/person), explain the money (number + source), the turn (what went wrong/unexpected), close with a callback line + a sentence opening the next chapter's question. The callback line recurs 8-12 times per episode.
- Research comes first: `research.md` (timeline, cast, numbers with two sources each, quote bank, myths, asset leads) is signed off before any script is drafted.
- `sources.md` sits next to `script.md`; every claim carries a marker (`[S14]`) pointing to its line, stripped before TTS.
- One myth-check beat per episode (popular claim vs. what the record shows).
- "Talk to the screen" pointers ("Look at this map") allowed at most 10 times per episode.
- Watch tics: "So," to start a sentence at most 15 times; "here's what" at most 5 times.
- No conspiracy framing — people are named, actions dated and sourced, popular claims called claims.
- Serious history (slavery, war, famine) stays serious: no MS Paint gags, no jokes about victims.

## 5. Editing style — "motion lab" standard (`rules/RULES.md` section 6, owner 30 Oct 2026, amended through 9 Nov 2026)

This is the current production standard for every video from Video 06 onward, and it is the most relevant section to the owner's current direction (see section 8 below).

- **Density:** a story panel (jenga, bubble, ticker, domino, board, hit, burst, etc.) at least every 30-45 seconds; never a stretch over 60 seconds with no panel (checker **P08**).
- **Variety:** don't reuse one panel type more than ~4 times per video; bring at least one new panel/skit idea to each video.
- A plan calls `v.write(direct=True, sfx=True)`; the director (`agents/builder/director.py`) auto-fills kinetic styles, emphasis, transitions, big boards, chapter openers, etc., but only for rows that leave those fields unset — hand-pick `hit`, `burst`, `board`, `bubble`, `domino`, `iceberg`, `ticker`, `race`, `pile` for moments that deserve it; the director can't choose these because it can't read the idea.
- **Hold the viewer (owner, 7 Nov 2026):** not too many plain B-roll pictures — pictures go inside templates (print on a desk, Paige's board, typed page over picture); the plain full-frame picture should be roughly **one shot in ten**. Never the same look three shots in a row; no picture shot over 8 seconds; a globe starts on the sentence naming its first place and runs under 9 seconds. Run `npm run editaudit <project>` after every rebuild — it writes `review/edit_audit.md` (PASS/FAIL) and `review/standin_requests.md`. **Parallax is dropped entirely** (owner, 7 Nov 2026 — it "looked bad"; never use it).
- **Transitions only where required (owner, 7 Nov 2026):** default join is a plain cut. Loud transitions (paint, whip, zoom, wipe, flash, film, slam, tear, bucket, doors, scribble, glitch) are for chapter openers or a real subject change only; the director keeps at least 12 scenes between two loud transitions (`LOUD_GAP`). Hard subjects keep the plain fade. Never a loud move between two shots that look alike (checker **J01**).
- **First 95 seconds are full-frame moving pictures (owner, 7 Nov 2026):** no picture sitting in a box/card in the intro, no globe that shows nothing relevant. Use a full-frame move, real footage, a document page, or a map (only when the sentence names a place).
- **No two cold opens alike, animation over stills (owner, 9 Nov 2026):** the intro is written fresh each time, never assembled from the last video's beats with new words. Animation — kinetic text, the engine's panels (hit, burst, board, domino, ticker, race...), drawn maps, stage reenactments — carries the cold open; a plain B-roll photo filling the frame is the *exception* in the first 95 seconds, not the default. Judge against "does this make someone keep watching past 15 seconds," not against whether it used the usual templates. (Video 10's three.js cold open was explicitly rejected on 3 Nov 2026 for how it looked — build animation in the engine's own MS Paint style, never a separate renderer.)
- **No picture repeats anywhere in the video (owner, 9 Nov 2026, checker B02):** the main picture/document/clip of a `full` or `host` shot is used exactly once in the whole video (not just the host's background, which is B01's job) — a repeat reads as "the plan ran out of pictures" unless the owner specifically asked for a callback. Clear every B02 warning from `npm run check <name>` before a plan or rebuild goes to the owner.
- The deleted `slam` kinetic style (red comic-ray page) must never return — the checker rejects it outright. (The `slam` *transition* is unrelated and stays allowed.)
- The cold open has no chapter number; the first chapter after it is Chapter 1.
- Hard subjects (slavery, war, famine, deaths) get `('mood', 'serious')` in the plan — plain type, fades only, no bursts/hits/sound gags.
- Background music comes only from `agents/sound/sound.py music` (synthesised sine-wave cues, nothing licensed/downloaded) — never add downloaded or library music without asking the owner first.
- Removed sounds, never bring back: the small bump (`thud`, `stamp`), game-like `blips`. `hit` text, pixel/slam/doors/glitch transitions, board drops, stamps and signs are silent. Transition sounds (the exception) at most once every 45 seconds.

## 6. Thumbnails and Shorts rules

**Thumbnails** (`rules/RULES.md` section 6, several dated owner decisions — latest wins where they conflict):
- No Paige on thumbnails, ever (owner, 30 Oct 2026). Painted leaders or map templates instead, or a fresh idea from the video.
- Text is never tilted (`rot: 0`); one big no-box headline (1-4 words); one warm + one cold colour plus gold, varied per thumbnail.
- Maps: the drawn `map` layer (parchment look) is correct by construction and preferred; an AI-painted map only when the drawn one can't show the idea. Modern borders only for modern countries — an empire/old border needs its own map picture.
- Portraits get `grade`/`sat`/`contrast`/`rim` light, no white sticker edge, and a costume/expression that fits the idea — never the same stern face reused.
- Thumbnails are written like scenes: `projects/<name>/thumbnails.json` → `npm run thumbs <name> [ids]`, judged at feed size (`out/<name>/thumb_feed.jpg`), never full size. Picture prompts follow `rules/THUMBNAIL_PROMPTS.md` exactly and are written only to `final/thumbnail_prompts.md`; the owner builds the actual thumbnail from the Thumbnails-tab templates.
- Every new thumbnail set's title goes in `final/youtube_upload.md` alongside it.
- Never keep another channel's thumbnail in `final/` — reference images go in `--refs`, outside the episode folder (a real past mistake, see section 7 below).

**Shorts** (`rules/RULES.md` section 4, and `agents/shorts/SHORTS.md`):
- Every finished long video is cut into as many Shorts as it has strong, self-contained moments — usually 10-18 for a 40-60 minute video.
- Each Short tells **one complete concept**, 40-75 seconds, **never under 35 seconds**, with **no cliffhanger** — the full idea first, then the end card links back to the long video.
- It is a vertical 1080×1920 cut **of the already-finished MP4** — nothing is re-rendered (no globes, maps or scenes redrawn); the long video is framed in the middle with a hook title, big word-by-word captions, and an end card.
- Plan in `projects/<name>/shorts.json`; review/render on the review page's Shorts tab or `npm run short <name> [id]`; output to `final/shorts/` with `shorts_upload.md` (title, description, related-video link per Short).
- Animated-Short-specific pre-ship checklist (owner, 7-10 Nov 2026, for the separate animated-Shorts format, not the cut-from-MP4 format): view every part before shipping, frame the thing being talked about (don't let the camera sit on a face while the narrator describes something off-frame), opaque cards (not see-through), 15-20 shots minimum, benchmark colour/motion numbers against `agents/animated/RICK_BENCHMARK.md` via `bench_short.py`/`bench_voice.py` — do not show the owner a Short whose picture-change rate, camera speed, "held" share, or colour saturation are not close to the benchmark.

## 7. Checklist of recurring mistakes (`rules/MISTAKES.md`) — must not repeat

General production mistakes (selected, most consequential):
- A pose/name typed from memory instead of taken from `library/CATALOG.md` crashed a render — always use real catalog names.
- Files referenced from another project's folder don't exist for this one — every asset must live inside `projects/<name>/assets/`.
- Paige's "shrug"/"handsBehind"/"think" poses show her coat's back arm swinging the wrong way — never use those poses for the host (checker C08); only front-facing poses (explain, gesture, point, count, present, open, weigh).
- Globe/camera motion without clearing between frames leaves ghosting; fixed in engine, but any new globe shot should be eyeballed on 2-3 frames before full rendering.
- Downloaded pictures are not always what their filename/caption claims (a "textile mill" was a kitchen; a "cathedral" was a modern HDR street; a Treasury document was retyped by the AI downloader, changing the words) — **always open and visually verify a downloaded asset against the source before using it**, especially anything a tool "regenerated" (an `ImageDraw`/`file:///`-based re-render of a document is a red flag per the 1 Nov 2026 entry).
- Never cut words out of voice audio based on Whisper timestamps alone — Whisper sometimes shows a repeated word in its transcript when the voice did not actually repeat it; re-voice the chapter instead if there's a real slip.
- A slow whole-frame camera "creep" (sub-pixel zoom) causes visible shivering in every drawn edge, even when a naive flicker test says it's fine — never scale/move the *entire frame* by fractional pixels over time; only move pictures inside their own layer (Ken Burns-style).
- Count-up numbers and figures anchored to the end of a scene can get cut off before reaching their final value, or shown before the narrator actually says the number — counts must finish inside their scene with margin, and panels must start near the word that states their figure, not seconds early (checker E3 in the sync audit).

**Directly relevant to "less B-roll / more animation" (the owner's current direction) — treat these as the standing checklist:**

1. **Repeated pictures (2026-11-09, `obama_bailout`/Video 13).** The owner found the same picture used multiple times in one plan (a crowd shot four times, a gym, a sign, a signing photo), and said cold opens had become "just templates" — the same beats reassembled with new words, too many plain B-roll stills, not enough animation. Checker rule **B02** now flags *any* picture/document/clip used twice anywhere in the video as the main shot (not just the host's background, which is the separate B01 check). **Always run `npm run check <name>` and clear every B02 warning before showing a plan to the owner.**
2. **A verified "generic stand-in" photo was still from the wrong period (2026-11-09, `obama_bailout`).** A press-conference photo logged with a correct Commons source and licence turned out to be from a different month/event (post-election transition podium, not the campaign-era press conference it was meant to illustrate). **A picture passing its licence/source check is not proof it fits the scene — open every picture and check it against the scene's own period and cast, even "generic stand-ins."**
3. **Intros/cold opens must be written fresh, not copied (2026-11-09 rule, reinforced 9 Nov).** No two videos' cold opens should look the same; a cold open leaning on one historical photo after another is "the thing to fix before the plan goes to the owner," evaluated by "does this make someone keep watching past 15 seconds," not by whether it used the usual templates.
4. **Static, camera-locked animated Shorts (2026-11-10, Shorts 12-15).** Four animated Shorts in a row were rejected: "camera fixed on one person," "few characters, few scenes." Measured against `agents/animated/RICK_BENCHMARK.md`: picture-change-per-frame 0.8-1.5 vs. Rick's 11.8, frames-changing-a-lot 3-4% vs. 69%, camera speed 0.16-0.33 px/frame vs. 9.2, camera held 48-70% of frames vs. 5%, lit-surface colour 15-17 vs. 38.6. Root cause: every shot was one person beside one board with the camera locked on them by a near-static autocam; only colour was benchmarked, never motion or scene variety; 2-6 outfits and 2-4 locations in a whole Short. **Fix going forward: run `bench_short.py` on a 15-second test clip *before* building the rest of a Short, and don't present a Short whose picture-change rate, camera speed, held-share, or detail aren't near Rick's benchmark. More locations, more characters/crowds, in-world action and text, a camera that actually travels.**
5. **Trump_family_business parallax and wrong-period stand-ins (2026-11-07, Video 11).** Stand-in photos that didn't match their filenames (a Cuban air force officer used as a generic "witness" shot; a Dutch KLM photo standing in for TWA), and parallax camera moves that "looked bad." **Parallax is permanently dropped — never use it.** Read a picture's actual caption before trusting its filename.
6. **The red "slam" kinetic page (2026-11-01, `dollar_deal`).** Reused on three shots after the owner had already rejected it once; no rule was written the first time. **Lesson generalized in RULES.md section 13: when the owner rejects a whole look, delete it from the engine the same day and write the rule — don't treat a "no" on one video as a note just for that video.**
7. **One brown background behind every host scene (2026-10-29, `boomer_houses_housing`).** Setting the host's background once per chapter (or once overall) reads as repetitive and bad even though it's not literally the "main shot" — a plan must rotate the host background at least every three host scenes from a chapter-specific picture set, never the same picture twice in a row, never a portrait or document used as a background (this predates and complements B02's main-shot check).
8. **Numbers presented as a class, not a picture (2026-10-29, `boomer_houses_housing`).** Seven counter boards in a row reads like a lecture, not a story — "make it easy to imagine." Show a figure as something the viewer can visualize (receipt, cash stack, people grid — `engine/src/layers/visuals.ts`) rather than defaulting to another plain number counter (checker **P05** warns at 3 number-boards in a row).

## 8. Owner's current direction (paraphrased/quoted from context)

The owner is pushing the channel toward **less reliance on B-roll stills and templated beats, and more real animation** — the "motion lab" editing standard and the 9 Nov 2026 note that cold opens had become "just templates... too many plain B-roll stills, not enough animation" are the clearest statements of this. Alongside that: **adding music** (the ACE-Step-based synthesized score system already described in `LONGFORM.md` and `RULES.md`), and adopting a **satellite-tile globe/map system** (NASA GIBS Blue Marble tiles with period-accurate borders and word-anchored pins, already the standard per `RULES.md` section 8, with an explicit 7 Nov 2026 push to "use maps and globes more" with word-anchored pins first and photos as cut-ins rather than the reverse). The owner wants improvement work focused first on **project `obama_bailout`** (Episode 13, "The Bailout" — the project where the repeated-picture and templated-intro problems were most recently found, 2026-11-09), with proven changes then carried over to the rest of the Obama-to-Trump series — **`obama_firestorm`** and the not-yet-built episodes 15-17 — and from there into the house standard for future videos generally.
