# Paige Studio rules

Every agent that touches a Paige Studio video (Claude Code, Claude in the review page, Gemini in Antigravity) follows this file. The repo's `CLAUDE.md` still applies on top of it, above all the anti-hallucination rules. When the owner says something different in the conversation, the owner wins; write down why in the scene's `note` so the next agent doesn't undo it.

`npm run check <project>` enforces what can be checked by code. Each problem it prints has a rule id; section 12 says what each one means. Errors block the MP4. Warnings need a look. Notes are for the owner.

---

## 1. The order of work, and when to stop and ask

A video goes through three sign-offs. Stop at each one, tell the owner what to look at, and wait. Do not move on because "it's probably fine".

| Step | What you make | The owner signs off on |
|---|---|---|
| 1. Plan | `plan.md` (scene list in words, theme proposal, cast, asset list) and a first `scenes.json` with ids, times, layouts, templates and notes | **Plan** on the Sign-off tab |
| 2. Build | the full `scenes.json`, assets downloaded and logged, requests for what you couldn't find | **Preview** on the Sign-off tab, after comments are fixed |
| 3. Export | `npm run render <project>` (or the Export button) | **Final** on the Sign-off tab |

- To ask for a sign-off, set that stage to `"waiting"` in `projects/<name>/review/status.json` (`{"plan": {"state": "waiting", "at": "<ISO time>", "by": "<agent>"}}`) and tell the owner in the conversation. The review page shows a banner.
- Only the owner sets `"approved"`. An agent never writes `approved`, never sets a comment to `done`, never passes `--force` to render unless the owner asked for it in so many words.
- The render command refuses when the preview isn't approved, or when `scenes.json` changed after the approval. That is on purpose: an edit after approval needs a fresh look.
- Never start animating before the plan is approved. Never export before the preview is approved.

## 2. Facts (the anti-hallucination rules, applied to the screen)

- Every name, date, number and quote on screen must be in the script, and the script must have its source. If you are not sure, write `[VERIFY]` in the text. The checker blocks the render while any `[VERIFY]` is on screen (F01), so it can't slip through.
- Numbers on screen must match the narration (F02). If the voice says "about two million" the counter doesn't say 2,147,000.
- Every chart has a `source` (F03): book or dataset, with page or table. Use the recorded figure, not a rounded one.
- Do not convert old money to modern money unless the source gives the conversion. Say which year's money it is.
- Dates: watch Old Style / New Style (Britain switched in 1752), BC/AD, and the year a law was passed versus the year it took effect. When the sources disagree, the script says so; the screen shows the one the narration uses.
- Quotes on screen must be documented, word for word, with the source in the scene's `note`. Otherwise "reportedly said".
- Modern borders on a map are a simplification (F07). For an empire or kingdom that no longer exists, label it, or use a historical map image (public domain) as the map's `image`.
- Never put placeholder text on screen (F05): no "lorem", "sample", "TODO", "TBD".

## 3. Pictures, clips and licences

Allowed sources, in this order: archive.org, Library of Congress, NARA, Wikimedia Commons (public domain files only, or CC BY / CC BY-SA with credit), NASA, DVIDS and other US government sites, destockd.com, national libraries and museums with public domain collections. **No Pexels, Pixabay, Unsplash, Shutterstock or any "free stock" site.** No YouTube rips. No screenshots of films or TV.

- Every file a video uses is in `assets/` and logged in `assets/index.json` (A02) with `source` (the page), `url` (the file), `license`, `credit` when needed, `downloaded`, `by`. The downloader agent does this; uploads from the review page are logged automatically.
- Allowed licences (A03): `public-domain`, `cc0`, `us-government`, `no-known-restrictions`, `cc-by`, `cc-by-sa` (both need a `credit`, shown on screen while the picture is up), `owner-provided`, `own-work`, `ai-generated`. Anything else: ask the owner first.
- "Public domain in the US" is not always public domain everywhere; Wikimedia shows both. Use files marked public domain worldwide, or ask.
- Never link to the web from `scenes.json` (A01). Download first.
- The file type must fit the layer (A05): images for image/document layers, video for video layers, PNG for cutouts.
- AI pictures (Google Flow, Higgsfield) are optional and only as illustration (A04): never as a document, a photo of a real event, a map or a portrait of a real person. Log them with `"kind": "ai-illustration"`. Never present them as real.
- Real people: use period portraits, engravings or photos (public domain). Never make an AI likeness of a real person.
- If you can't find something, don't guess a file name and don't settle for a wrong picture. Add a request to `assets/requests.json` (see section 10) and tell the owner. The owner downloads it and drops it on the Assets tab.
- Photo cutouts: `python agents/cutout/cutout.py <photo> --project <name>` removes the background and adds the white sticker edge. The cutout keeps the source and licence of the photo.
- Clips: check the clip is long enough for the layer (`from` plus the layer's time on screen). After its end a clip shows nothing. No burned-in logos, watermarks or modern captions. Clips are muted by default; natural sound at most `volume: 0.3` under the voice.
- Low-resolution images: under about 1600 px wide, keep the zoom at or below 1.3 or it looks soft.
- File names: lowercase, words joined with `_`, no spaces (`bank_of_england_1694.jpg`). They stay the same once used in a scene.

## 4. Timing

- The video is cut on the narration. With audio in, every scene's `start` and `end` come from the Whisper word times (`agents/align`), not from guesses. Without audio, times are guesses and the checker says so (T05).
- Pace by meaning: a new scene when the narration moves to a new idea, place, person or number. Not on a fixed timer. Typical scenes run 3 to 10 s; under 1 s is hard to read (T07); one still picture for more than about 12 s, or anything for more than 20 s without a change, loses the viewer (P03).
- Scenes cover every frame: the first starts at 0 (T02), each starts where the last ended (T03: no gaps, no overlaps), they are in order (T04), and the last ends when the narration ends (T05).
- Times inside a scene (`at`, `until`, keys, layer `at`, sfx `at`) count from the scene's start, and must be inside the scene (T06).
- In a screen box or full frame, each layer replaces the one before at its `at`, so later layers need a bigger `at` (T04). The new layer slides in from the right and pushes the old one out in under half a second; time its `at` a beat before the word it shows. `"enter": "cut"` makes a hard cut instead: only for a deliberate jolt (a reveal, a slam), not as a habit.
- When the narration is re-recorded: re-run `agents/align`, keep the scene ids, and move each scene's start/end to the new word times. Check every `at` inside the scenes still lands on the right word.
- Whisper mishears names. Never copy spelling from the word timings; spelling comes from the script.

## 5. Choosing layouts

- `host`: Paige (the channel's host) beside a screen box, like a YouTuber explaining over a map, document, clip or chart. Use it when the narration explains or argues.
- `full`: a picture, clip, document or map fills the frame. Use it for B-roll: places, people, events, proof. The host can pop into a corner for a reaction.
- `stage`: MS Paint characters acting the story out. Use it for scenes with people doing things (a deal, a riot, a meeting), and for gags.
- `kinetic`: words typing onto the screen. Hooks, one strong line, a number that matters. Short (X03, P03).
- The owner wants lots of both host and B-roll; let the narration decide. The checker notes when the host is on screen under 10% or over 70% of a long video (P02), and when four scenes in a row share a layout (P01).
- Keep the host on the same side for a run of scenes; switching sides every cut is jarring. The host faces the screen box.
- **Documents (owner, 23 Oct 2026):** shown whole on screen, no zoom into the page; the highlight on the quoted line stays. (Plain white backgrounds were tried the same evening and dropped.)
- **Real backgrounds (owner, 23 Oct 2026).** Host and stage scenes sit on a real picture that fits the story (a period map, painting, engraving or photo), not the plain theme backdrop. Set `background` with `image`, `size` and a `view` (`from`/`to`) so it zooms or pans with the narration. Behind the host and screen box it is blurred (default `blur` 8 px, `dim` 0.25) so the host and the box stay the focus; on a stage it stays sharp unless the characters get lost in it. Use the plain backdrop only for whiteboard explainers and kinetic text.
- White backgrounds (the `whiteboard` theme) only for explainer moments, as a scene `theme`. The rest of the video uses its own theme.
- Videos take their fps, theme and look from their channel profile (`library/channels/<name>.json`, `paige` by default); follow its `locked` decisions and don't repeat them in `scenes.json`.
- No disclaimer card: the disclaimer text goes in the YouTube description. Long-form videos (30 minutes and more) also follow `LONGFORM.md`.

## 6. Characters and motion

The owner's brief: seamless and calm, never janky. Small head tilts, blinks, eyebrows. The mouth moves only with the voice. No constant shaking, no big hand-waving.

- The host is Paige (C02), set by the channel profile (`library/channels/paige.json`). Write `"look": "host"` for her on a stage, so templates keep working if a channel ever gets another host. Change her look in `library/looks.json` (`paige`), never per scene.
- Paige's hands stay in front of her, toward what she explains: use explain, gesture, point, count, present, open, weigh, pointUp. Not shrug, handsBehind or think: with her coat, the back arm swings out behind her (C08). In talking close-ups the words go on the side she faces.
- Gestures are short accents with a `dur` of about 1 s (C04). `wave`, `bounce` and `tremble` are for side characters, not the host (C05).
- Big reactions (`shocked`, `cheer`, `laugh`) last under about 2 s and then settle back (C06).
- Only one character talks at a time (C03). In a stage scene where the narrator speaks but no character does, leave `talk` off.
- Pose changes need a reason in the narration: a new point, a reaction, a turn to the screen. Two or three pose keys in a 6-second scene is plenty.
- Keep each real person in one look for the whole video (the same banker is always the same banker). The cast list goes in `plan.md`.
- Characters start on screen (C01); walking off at the end is fine.
- Camera: zoom 1 to 3 (C07). `follow` counts characters from 0.
- Never edit the engine to get an effect for one scene. Ask the owner; it may belong in the library.

## 7. Text on screen

- The font is Patrick Hand everywhere. Don't change it.
- Sizes are in 1080p pixels: text at least 40 px (64 is the default), kinetic text at least 60 px (X01), because people watch on phones.
- Captions: one short line, about six words at most (X01). Kinetic text: at most about 15 words (X03); split longer lines into two scenes.
- Kinetic text is the narration, word for word, or close to it (F06).
- Keep text inside the frame (X02) and about 60 px from the edges. Keep the bottom 90 px clear of anything but captions; YouTube's progress bar covers it.
- A bar chart with more than 8 bars is hard to read on a phone (X02).

## 8. Maps

- **Globe maps (owner, 23 Oct 2026).** Map scenes are globe fly-throughs: NASA GIBS Blue Marble satellite tiles over terrain, the borders of the period (not today's), and pins, labels and routes that land on the spoken word. The camera never opens on the whole globe: each shot starts where the previous map shot ended and flies to the next place. The Ep 04 build is the reference (`motion_graphics/globe/globe.html`, `scratch/globe_shots.py`, `scratch/render_globes.sh` in the episode folder); the rendered clips go in the project's `assets/clips/` and play as a full-frame video layer, with the host in the corner.

- Places resolve in this order: the project's `places` (for old names like Constantinople or Batavia), then country names, then cities.
- Ambiguous names (Alexandria, Georgia, Granada) need the country: `"Alexandria, EG"`, or use `[lon, lat]`. An unknown or ambiguous place is an error (L02).
- `view.width` is degrees of longitude across the frame: about 360 for the world, 90 for an ocean, 30 for a country, 6 for a city (S08).
- Pins and labels use `at: '@Word'` (the spoken word), never fixed seconds; a map scene starts on the sentence that names the place. `npm run syncaudit <project>` checks this (rules/MISTAKES.md, 26 Oct 2026).
- Routes bend a little by default; `ship: true` draws a ship along the route while it draws.

## 9. Themes

- Each video gets its own look: the agent proposes a theme in `plan.md` (one of `library/themes/`, or a base theme with changes), says why it fits the story, and the owner approves it with the plan.
- Use `"accent"` and `"accent2"` as colours in scenes instead of hex codes, so a change of theme recolours everything.
- A scene can change the theme for a flashback or an explainer (`"theme": "whiteboard"`), but the video keeps one main palette.
- The chalk edge (white outline round characters and drawings) stays on for dark themes, so nothing disappears into the background.

## 10. Templates, comments and requests

- Start every scene from a template in `library/templates/` and fill its `{{SLOTS}}`. A slot left unfilled is an error (S09). Templates are listed with what they're for in `library/CATALOG.md`.
- A scene that no template covers (S05) is fine, but tell the owner and ask whether to save it as a template. When the owner says yes, save it to `library/templates/<name>.json` with `name`, `layout`, `description`, `use`, `avoid`, `feel`, `length`, `fill`, `scene`, then run `npm run catalog`.
- Every scene has a one-line `note` saying what it's for (S06); the owner reviews from these.
- Comments are in `projects/<name>/review/comments.json`. Work on `open` ones. When fixed, set `status` to `"fixed"`, `fixedBy` to your name, and `reply` to one sentence on what you changed. The owner sets `done`, or reopens it.
- A comment's `box` is the bounding box of what the owner selected on the video, in 1920×1080 frame pixels at its `time`; `shape` says how they drew it (`rect`, `ellipse` for a circle, or `pen` with the outline in `points`). Match it to the `x`/`y` of the characters, objects and texts in that scene. When it isn't clear what's inside it, look: `npm run still <name> <time>`.
- Asset requests are in `projects/<name>/assets/requests.json`:
  `{"id": "r3", "need": "what it shows, plainly", "scene": "s012", "use": "image | cutout | document | video | audio | map", "why": "...", "search": ["search words"], "sources": ["pages to look on"], "status": "open"}`.
  The checker lists open requests (A07). The owner's upload sets `status` to `uploaded` and fills in `file`; you then use that file.

## 11. Corner cases that have bitten, or will

- **Half-saved JSON.** The review page reloads on every save; a broken file shows an error banner. Save whole, valid files.
- **Two agents at once.** Claude in the review page and Gemini in Antigravity may edit the same `scenes.json`. Read the file right before you change it, make small edits, and never rewrite scenes you weren't asked about.
- **Ids are forever.** Comments, requests and the owner's notes point at scene ids. Never renumber scenes; insert `s012b` or use the next free number.
- **A request answered, but the file is wrong** (wrong building, a modern photo). Say so to the owner; don't use it.
- **Same picture twice.** Fine for a callback; otherwise find another.
- **Sensitive history** (slavery, war, famine): no MS Paint gags about victims, no gore. Use documents and maps, and keep the host serious.
- **Old names on modern maps.** Add the place to `places` with its coordinates, and label it with the name the narration uses.
- **Clip shorter than the scene.** Set `from` earlier, add a second layer, or shorten the scene.
- **Approved, then changed.** Any change to `scenes.json` after the preview was approved needs a new approval. Tell the owner what changed.
- **Owner overrides a rule.** Do what the owner says, and write it in the scene's `note` ("owner: keep the long wave here"), so no one "fixes" it back.
- **New mistake.** Log it in `rules/MISTAKES.md` the same day (section 13).

## 12. Rule ids

| Id | Level | What it checks |
|---|---|---|
| S01 | error | `scenes.json` is valid JSON and has scenes |
| S02 | error | every scene has an id, and no two share one |
| S03 | error/warn | layers and scenes have what they need (a counter's `to`, a chart's data, a stage with something on it) |
| S04 | error | no unknown fields (usually a typo, e.g. `pos` for `pose`) |
| S05 | note | the scene's template exists; no template means a new kind of scene: ask the owner about saving it |
| S06 | warn | every scene has a `note` |
| S07 | warn | fps is 24, 25, 30 or 60 |
| S08 | error/warn | focus and mark boxes are fractions of the page; map width is between 2 and 400 degrees |
| S09 | error | no `{{SLOT}}` left from a template |
| S10 | warn | map pins and route points are inside the view the camera ends on |
| T01 | error | each scene's start is before its end |
| T02 | error | the first scene starts at 0 |
| T03 | error | no gap or overlap between scenes |
| T04 | error | scenes, keys and layers are in time order |
| T05 | error/warn/note | the video ends with the narration; no audio yet |
| T06 | error | times inside a scene are inside it |
| T07 | warn | no scene under 1 second |
| L01 | error | names exist in the library: pose, look, prop, object, theme, gesture, mouth, eyes, brows, move, mark, chart, background preset |
| L02 | error | map places are known and not ambiguous |
| L03 | error | colours are a palette name, `accent`, `accent2` or a hex code |
| A01 | error | files exist locally, no web addresses |
| A02 | error | every file is logged with a source |
| A03 | error | the licence is allowed, and CC BY files have a credit |
| A04 | error/warn | AI pictures are never documents, and are flagged as illustrations |
| A05 | error/warn | the file type fits the layer; cutouts are PNG |
| A06 | warn/note | logged files exist; logged files not used |
| A07 | warn | asset requests still open |
| F01 | error | no `[VERIFY]` on screen |
| F02 | warn | numbers on screen are said in the narration nearby |
| F03 | error | charts have a source |
| F04 | note | year badges don't go backwards by accident |
| F05 | error | no placeholder text |
| F06 | warn | kinetic text matches the voice |
| F07 | note | modern borders on a map |
| X01 | warn | text and captions are big and short enough for a phone |
| X02 | warn | text fits in the frame; charts aren't too crowded |
| X03 | warn | kinetic text is at most about 15 words |
| C01 | warn/note | characters start on screen |
| C02 | note | the host is the channel's host |
| C03 | warn | one character talks at a time |
| C04 | warn | gestures are short |
| C05 | warn | no wave, bounce or tremble on the host |
| C06 | warn | big reactions are short |
| C07 | error/warn | camera zoom between 1 and 3; `follow` points at a real character |
| C08 | warn | the host's poses keep her hands in front (no shrug, handsBehind or think) |
| P01 | note | four scenes in a row with the same layout |
| P02 | note | the host is on screen too little or too much |
| P03 | note | a long scene where nothing changes |

## 13. Learning from mistakes

When the owner points out a mistake, or you catch one:

1. Fix it.
2. Add an entry to `rules/MISTAKES.md`: date, project and scene, what went wrong, why, and the rule that prevents it.
3. If code can catch it, tell the owner and propose a checker rule (the next free id in its group) for `rules/check/check.ts`, then add a line for it in section 12 above. If it can't, add the rule in words to the right section of this file.

The same mistake should never reach the owner twice.
