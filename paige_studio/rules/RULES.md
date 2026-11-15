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

### Thumbnails: prompts and who builds them (owner, 6 Nov 2026)

- Picture prompts follow `rules/THUMBNAIL_PROMPTS.md` exactly (character, scene, map formulas). No new prompt styles.
- They are written to the episode's `final/thumbnail_prompts.md`, nowhere else.
- The owner builds thumbnails from the templates on the **Thumbnails** tab. Claude writes prompts and titles; it draws only when asked.
- **Text is never tilted** on a thumbnail (owner, 6 Nov 2026): headlines, stamps and tags all have `rot` 0.
- **Maps are the drawn map** (`map` layer, `parchment` look, like Napoleon g), correct by construction, with lots of red. A US map can colour single states with `states` (library/maps/us_states.json). Use an AI-painted map only when the drawn one can't show the idea.
- Keep the project tidy: no loose prompt or note files in `projects/<name>/` beyond the ones the pipeline reads.
- Start a video's thumbnails from the **Templates** gallery on the Thumbnails tab: "Use this" copies a layout, then drop your own pictures on its Scene and Person slots and change the words. The gallery is `library/thumb_templates/` (built by `npm run thumb-templates`, run it after a video's thumbnails are final), so it survives the old episode folders being deleted.

### Thumbnails: the craft kit (owner, 2 Nov 2026)

Every new thumbnail is built with this; where it disagrees with the rules below, this wins. Layers are listed at the top of `agents/thumbs/thumbs.py`.

- **Words:** one headline of 1 to 4 words in `headline` (Anton for numbers and punch, Cinzel for a history title), huge, with no box. No black title bars or rows of labels on new thumbnails.
- **Colour:** one warm and one cold colour plus gold, different from thumbnail to thumbnail. New map looks: `navy`, `snow`.
- **Portrait:** give it `grade`, `sat`, `contrast` and a `rim` light so it belongs in the scene, with no white sticker edge. Change the expression and costume to fit the idea; don't reuse the same stern face.
- **One picture per idea:** thumbnails in a test must differ in the picture, not only the words. Use a map only when the map tells the story; modern France is not Napoleon's empire.
- **Templates beyond the map:** `diptych` (rise and fall: two states of one subject), `band` (something melting away, numbers inside it), `scene` (a whole painted picture and one word, or a half-face close-up).
- **Pictures:** a portrait with its own costume goes under `people` with a full `prompt`, its `name` matching its id (`napoleon_emperor`, "Napoleon Emperor"). A painted scene goes under `scenes`, and is filed in `library/scene_pictures/`. The Thumbnails tab asks for both, with the prompt to copy.
- **Stand-ins:** anything missing a picture is drawn with a red NOT FOR UPLOAD bar. Use `stand_in` on a portrait to judge the layout meanwhile.
- **Originals only:** never keep another channel's thumbnail in `final/`. A reference picture goes in `--refs`, outside the episode folder.

### Thumbnails: leaders (owner, 31 Oct 2026)

A big painted leader is what these thumbnails are built on. The layout is not fixed: the owner asked for "a bit creative", not the same picture every time. Draw different ideas, each from this video's own story, and let the leader react to it (Video 06: `v` a flag balloon bursting, `w` the real price chart, `x` a line through a stop sign, `y` an empty server hall). Where these disagree with the rules below, these win; Paige stays off thumbnails.

- The map layout is one good option among them, modelled on big history channels: one huge bright red country on a drawn map, a leader big in each far corner, cut by the frame, turned to the middle, a black title bar, two small labels. Layers `map`, `portrait`, `titlebar`, `tag` (`agents/thumbs/thumbs.py`). When two leaders appear, they never stand close together.
- The one-character template (owner, 31 Oct 2026), for a video with one main figure: a dim blue-grey map with the country glowing red, the figure big in the right corner, a title bar and a year label at the top left, one yellow line along the bottom left. Layers: `map` with `dark: true`, `portrait`, `titlebar` and `tag` with `align: left`. The two-character map layout stays for videos about two sides.
- Every new thumbnail set goes in the episode's `final/youtube_upload.md` with the title to use beside it (owner, 31 Oct 2026). Put the same title in the thumbnail's `title` field.
- Plan it in `thumbnails.json`, then review on the **Thumbnails** tab of the review page. The tab asks the owner for any portrait the library lacks, with the prompt ready to copy. Name someone new under `"people": {"pan_gongsheng": {"name": "Pan Gongsheng", "detail": "..."}}` so the prompt describes them right. Until the picture arrives the thumbnail draws a grey stand-in; never upload one.
- Portraits live in `library/portraits/` and are reused: check the library before asking. The pictures are not in git.
- Maps are drawn from Natural Earth, so any country at any zoom, with no watermark. Modern borders only: an empire or an old border needs its own map picture. The Great Lakes are not cut out of the shapes.
- Every map is chosen on the **Thumbnails** tab (owner, 1 Nov 2026): a drawn look from `agents/thumbs/map_styles.json`, the country, closer or wider, and its place in the frame. "Paint a map instead" gives a prompt for that country and look; the dropped picture goes in `library/map_pictures/` and is reused on later videos. A painted map's coastlines and borders come from the AI, so check them against a real map before upload; the drawn ones are correct by construction.
- Only people the video is about, or who plainly stand for its subject. No American leader on a video that says it does not cover America.
- A figure on a label comes from the script and says what it measures ("AI STOCKS -41%", not "CHINA -41%"). No verdict the video does not give. Words should not repeat the title; the tool warns.
- Draw only the ids you changed. `npm run thumbs <name>` with no ids redraws every thumbnail over the files in `final/`, including ones already uploaded.

### Thumbnails: the earlier rules (owner, 30 Oct 2026)

The goal is the click. Thumbnails are written like scenes: `projects/<name>/thumbnails.json` lists each one as a stack of layers, `npm run thumbs <name> [ids] [--refs dir]` draws them into the episode's `final/`, and they are judged on `out/<name>/thumb_feed.jpg` (real feed size, with the duration label, beside competitors), never at full size. The layer kinds are listed at the top of `agents/thumbs/thumbs.py`; add a new kind rather than a one-off script.

- One giant object doing something (bursting, torn, falling), not a scene or a collage.
- Paige big and cropped to head and shoulders (`head: 0.6`): her face has to read at sidebar size. Cut-outs come from `agents/thumbs/paige_poses.ts`.
- At most three words, none of them in the title. A number or a verdict. The tool warns about a fourth word, a repeat, and text under the duration label.
- Figures come from the script, and a chart stops at the date its number is from.
- No Paige on thumbnails (owner, 30 Oct 2026).
- A thumbnail can't show a credit, so only drawn art, CC0 and public domain pictures.
- It must promise what the video delivers. No American flag on a video that says it does not cover America.
- Draw at least five different ideas. Test three in Test & Compare on one title, so the title must not repeat words from any of the three.

### Editing style (owner, 30 Oct 2026)

The owner approved the motion lab reel ("animation is perfect") and wants this editing on every video from Video 06 on. The reel is the standard to look at; `projects/china_ai_bubble/plan_scenes.py` is how to build it.

- Density: a story panel at least every 30 to 45 seconds, and no stretch of over 60 seconds without one (checker P08). The reel itself has one every 13 s because it is only highlights; a 45-minute video at that rate would tire the viewer and run out of ideas.
- Variety: do not use one panel more than about four times in a video, and bring at least one new panel or skit idea to each video, so the look keeps moving.
- A plan should run `v.write(direct=True, sfx=True)`. The director (`agents/builder/director.py`) fills in whatever the rows leave unset: kinetic styles and emphasis words, transitions, big boards, boards that arrive on their own, chapter openers. A row that sets something keeps it. Same plan, same edit.
- Pick by hand where the moment deserves it: `hit` (the sentence in its own order over a dark picture, its key words huge) for a line that ends on one figure, `burst` for the one number of the chapter, `board`, `bubble`, `domino`, `iceberg`, `ticker`, `race`, `pile` where the idea has that shape. These are the parts of the video people remember; the director does not choose them because it cannot read the idea.
- **Hold the viewer (owner, 7 Nov 2026).** Not too many plain b-roll pictures: pictures go inside templates (print on a desk, Paige's board, typed page over the picture) and the plain full-frame picture is one shot in about ten. Never the same look three shots in a row; no picture shot over 8 s; a globe starts on the sentence that names its first place and runs under 9 s. Run `npm run editaudit <project>` after every rebuild: it writes `review/edit_audit.md` with a PASS/FAIL verdict (and `review/standin_requests.md`, the shots whose picture does not match the words). The owner reads that page, not every shot. Parallax is dropped.
- **Transitions only where required (owner, 7 Nov 2026).** Not a transition on every shot. The default join is a plain cut. A loud transition (paint, whip, zoom, wipe, flash, film, slam, tear, bucket...) is for a chapter opener or a real change of subject, and the director keeps at least 12 scenes between two of them (`LOUD_GAP` in `director.py`). Hard subjects keep the plain fade. Never put a loud move between two shots that look alike.
- **The first 95 seconds are full-frame moving pictures (owner, 7 Nov 2026).** The intro matters most: no picture sitting in a box or card (`host-painting`, `full-broll-image` with a blurred frame), no globe that shows nothing about the sentence. Use a full-frame parallax move or real footage, a document page, or a map only when the sentence is about a place. (Parallax itself is dropped, section 11 — move the camera over the picture, don't fake depth.)
- **No two videos' cold opens the same, and no plain B-roll carrying it (owner, 9 Nov 2026).** The intro is written fresh each time, not assembled from the last video's beats with new words dropped in ("we are just using templates"). Animation, not stills, carries the cold open: kinetic text, the engine's own panels and motion-graphic moves (hit, burst, board, domino, ticker, race...), drawn maps, stage reenactments. A plain B-roll photo filling the frame is the exception in the first 95 seconds, not the default shot type — if the cold open leans on one historical photo after another, that is the thing to fix before the plan goes to the owner. Judge it against the question "does this make someone keep watching past 15 seconds", not against whether it used the usual templates. (Video 10's three.js cold open was rejected on 3 Nov 2026 for how it looked, not for being ambitious — build the animation in the engine's own MS Paint style, never a separate renderer.)
- **No picture repeats anywhere in the video (owner, 9 Nov 2026, B02).** Not just the background behind the host (B01) — the main picture, document or clip of a `full` or `host` shot is used once. A second showing of the same file reads as the plan running out of pictures, not a callback, unless the owner specifically asked for that callback. Run `npm run check <name>` and clear every B02 warning before the plan or a rebuild goes to the owner; it names the file and the first scene that used it.
- The red page with comic rays (the old `slam` kinetic style) is deleted, on the owner's word (31 Oct and 1 Nov 2026). Never bring it back or make a close copy. The checker rejects `slam` as a kinetic style. The `slam` transition is a different thing and stays.
- The cold open has no chapter number. The first chapter after it is Chapter 1, and the last line of the cold open hands over to it.
- Hard subjects (slavery, war, famine, deaths): set `('mood', 'serious')` in the plan. The director then keeps plain type and fades there, and no bursts, hits or sound gags go on those rows by hand either.
- Short asides to the viewer ("Hold on to that.", "It will come back.") go to Paige (`talk`), not to typed text. One or two skits a chapter (`stage`): a crowd, a deal, people with their heads in their hands. Never on a hard subject.
- Pick the panel from the sentence, not from the number:
  - something built on parts that depend on each other, then falling: `jenga`
  - a boom ending: `bubble`
  - a market or a share price: `ticker`
  - one thing leading to the next: `domino`
  - each step feeding the next: `loop`
  - many in, few out: `funnel`
  - a huge ratio: `nest`
  - a limit or a mood: `gauge`
  - the visible part and the hidden part: `iceberg`
  - who led when: `race`
  - rising or falling in steps: `stairs`
  - a share of a whole: `donut` or `people`
  - cash going out: `burn`
  - two things that sound alike: `flip`
  - bad news arriving: `alerts`
  - a real headline: `press`
  - who connects to whom: `board`
  - a long passage on one subject: `pile`
  - two sides pulling: `tug`
  - a comparison across chapters: `scorecard`
- A real headline on `press`, or a line on `alerts`, is word for word or plainly the reporter's figure; the grey lines on a paper stand for body text and nothing readable is invented.
- Every figure on a panel still needs a recorded source. A bar race or a ticker shows only recorded periods; the animation between two of them is movement, not data, and the numbers land exactly on the record.
- Pictures stay whole in `pile` and `board`, like everywhere else. Documents still never zoom.
- The background music is `sound.py music`: made here from sine waves, with no samples and nothing downloaded, so no one else owns it. Never put downloaded or library music in a video without asking the owner.
- Effects are made by `agents/sound/sound.py` (own work, nothing to license). They stay well under the voice; change a volume in `SOUNDS`, not per scene. No effect on a hard subject unless the owner asks.
- Sounds the owner removed for good (30 Oct 2026): the small bump (`thud`, `stamp`) and the game-like `blips`. They are gone from the pack: do not add them back. `hit` text has no sound; pixel, slam, doors and glitch transitions, a board dropping, stamps and signs are silent.
- Transition sounds are the exception (owner, 30 Oct 2026): at most one every 45 seconds. The sliding `swish` is gone; boards arriving, name tags and typed text make no sound. Do not bring a sound back on every cut.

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
| X04 | warn/error | board headings are at most about 40 characters (the engine also shrinks or wraps a longer one to fit, so a heading can never spill out of its board; over 80 is an error) |
| X05 | warn | a trend or estimates line's min/max cuts off a point (the engine always widens the axis so nothing is drawn outside the plot) |
| C01 | warn/note | characters start on screen |
| C02 | note | the host is the channel's host |
| C03 | warn | one character talks at a time |
| C04 | warn | gestures are short |
| C05 | warn | no wave, bounce or tremble on the host |
| C06 | warn | big reactions are short |
| C07 | error/warn | camera zoom between 1 and 3; `follow` points at a real character |
| C08 | error | original host mode uses the Paige identity and supported stand/explain/wave/think presets, without legacy pose keys or held props |
| C08 | warn | the host's poses keep her hands in front (no shrug, handsBehind or think) |
| P01 | note | four scenes in a row with the same layout |
| P02 | note | the host is on screen too little or too much |
| P03 | note | a long scene where nothing changes |
| P04 | warn/error | the hook: no scene longer than about 6 s in the first 90 s (over 10 s is an error) |
| P05 | warn | three number boards (counter or stats row) in a row: show the figures as one picture-the-number panel instead |
| P06 | note | three plain typed scenes in a row: use a kinetic style and emphasis words |
| P07 | note | more than half the scenes come in on the same fade |
| P08 | note | stretches of over 60 s with no story panel; the standard is one every 30 to 45 s |
| P09 | note | a long video with no sound effects |
| P10 | warn | a statistics panel has neither a heading nor figures for at least three seconds; show context while keeping the figures on their narration cues |
| P11 | warn/note | three close-host shots start within 45 seconds, or close host talk accounts for more than 15% of the runtime |
| B01 | error/warn | a host or stage shot repeats the background of the shot right before it (error), or one used within the last 40 host shots (warn) |
| B02 | warn | the same picture, document or clip is shown again anywhere else in the video as the main shot (not a blurred background) |
| J01 | warn | a loud transition joins two shots that look alike (read as a glitch) |

## 13. Learning from mistakes

When the owner points out a mistake, or you catch one:

1. Fix it.
2. Add an entry to `rules/MISTAKES.md`: date, project and scene, what went wrong, why, and the rule that prevents it.
3. If code can catch it, tell the owner and propose a checker rule (the next free id in its group) for `rules/check/check.ts`, then add a line for it in section 12 above. If it can't, add the rule in words to the right section of this file.

The same mistake should never reach the owner twice.
