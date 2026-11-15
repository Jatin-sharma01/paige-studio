# Long-form rules (reference, from Movie 101 Ep 04)

> Written for Noesis Studio's Movie 101 series and kept here as a reference for our long videos. The method (chapters, research pack, paragraph-by-paragraph voice, music stems, sign-offs) applies to us; the series-specific numbers (42 to 46 minutes, Voice Studio voice "noesis" at 0.85, 24 fps, the Ep 04 to 10 outlines) are theirs. Where this file and `library/channels/paige.json` differ, the channel profile wins.

The rule book for 40-minute-plus videos. It sits on top of `CLAUDE.md` (anti-hallucination rules, pipeline) and `RULES.md` (scenes, assets, checker); where they differ for a long-form video, this file wins. (The Movie 101 episode outlines it mentions are in git history.)

> **Update 14 Nov 2026 (research and scripts).** The owner decisions below stand. For Paige's own channel the fixed voice speed is 1.1 and the planning rate is **130 words per minute**, not the 158 wpm of the Noesis speed 0.85 (details and measurement in `RESEARCH_PACK.md`). The research pack's exact shape (length budget made before writing, claims table, conflict handling) is in `RESEARCH_PACK.md`; trusted sources are in `SOURCES.md`; chapter structure, writing for the picture, attribution and the pre-voice gate are in `WRITING.md` sections 10 to 13; the checker is `npm run scriptlint`. Wherever this file says 158 wpm, 6,600 to 7,300 words or speed 0.85, read it as Noesis history.

## Decided with the owner (22 October 2026)

1. Keep the seven topics for Ep 04 to 10 and widen each to 42 to 46 minutes. The finished movie's length is decided after Ep 10; Ep 01 to 03 stay at 20 minutes for now.
2. YouTube titles in the paradox or "how X made its money" shape; the series keeps its episode names in the playlist and description.
3. One framing question per episode, in the cold open only. All other rhetorical questions stay banned.
4. The subscribe line goes at the end of chapter 1 (about minute 6), one sentence.
5. One myth check beat per episode: a popular claim, then what the record shows.
6. Voice: Voice Studio speed 0.85, about 158 words a minute after the pause trim. Scripts are sized to that.
7. Music: our own cues from ACE-Step, always delivered as separate WAV stems.
8. Release one episode a week, then every 4 to 5 days once two weeks land on time.
9. **No disclaimer card from Ep 04 on.** The disclaimer text goes in the YouTube description.

## 1. Length and structure

### The numbers

| Item | Rule |
| --- | --- |
| Runtime | 42 to 46 minutes. Never under 40:00 in the final MP4. Over 50 minutes means a chapter gets cut, not sped up. |
| Script length | Runtime × measured words per minute. At the measured 158 wpm (speed 0.85): 6,600 to 7,300 words. |
| Measuring the voice | Voice the cold open and chapter 1 first, divide words by minutes, and resize the remaining chapters before voicing them. |
| Chapters | 7 or 8, each 4 to 6 minutes (600 to 900 words). These become the YouTube chapters. |
| Scenes | About 500 to 550 per episode (a new scene on each new idea, median about 5 seconds, per RULES.md section 4). |
| Sourced claims | Expect about 250 per episode. Every one goes in `sources.md` (section 2). |
| Render time | About 2 hours on 4 cores, from the demo's 28 s in 75 s. Less on more cores (`--concurrency=8`). |

### The 42-minute skeleton

| Part | Time | Words (158 wpm) | Its job |
| --- | --- | --- | --- |
| Cold open | 0:00–1:30 | 210–240 | One concrete scene (a date, a place, a person, a number), the stakes, then the episode's one framing question. No greeting, no channel intro. |
| Chapter 1 | 1:30–7:00 | 840–900 | The world before the headline event. Ends with the single subscribe line. |
| Chapters 2 to 6 | 7:00–36:00 | 790–950 each | The story in order. The biggest twist lands near the middle (20 to 25 minutes) to hold viewers through the second half. |
| Final chapter | 36:00–42:00 | 900–950 | The headline event's consequences. |
| Ending | last 60–90 s | 160–230 | Callback recap, one concrete closing fact or irony, then the hand-off to the next episode. No moral, no "lessons of history". |

### Inside every chapter

1. **Open on a scene:** a date, a place and a person doing something. Never open on a summary.
2. **Explain the money:** what was printed, borrowed or owed, with the number and its source. This is where the host and a chart or document carry the screen.
3. **The turn:** what went wrong, or what nobody expected.
4. **Close with the callback line** (or a variation of it) and one sentence that opens the next chapter's question.

The callback line appears 8 to 12 times per episode, and the series line ("whoever controls the printer") at least twice. A chapter that runs long gets split, never padded: if a chapter needs filler to reach 600 words, merge it with its neighbour and add a documented scene elsewhere.

## 2. Research, sources and script style

### Research comes first

A 6,500-word script can't be fact-checked after it's written, so each episode starts with a research pack, `research.md` in the episode folder, signed off before any script is drafted.

| Part of `research.md` | What it holds |
| --- | --- |
| Timeline | Every dated event the episode might use, one line each, with its source. |
| Cast | Every person: role, years, one concrete detail, how to pronounce the name, and which stickman look they get. |
| Numbers | Figure, unit, year of the money, source 1, source 2. Key figures need both sources. |
| Quote bank | Exact wording and where it is printed. A quote without a printed source is "reportedly said" or isn't used. |
| Myths | Popular claims about this topic, what the record shows, and the source. Feeds the myth-check beat. |
| Asset leads | Documents, portraits, maps and clips found while reading, with links. This starts the asset hunt early. |

**Good sources for this series:** Founders Online (Hamilton, Jefferson, Washington papers), the Library of Congress and the Avalon Project (laws, veto messages), the American Presidency Project (executive orders, speeches), FRASER at the St. Louis Fed (Fed documents, Bretton Woods proceedings), FRED (data series), Treasury's Debt to the Penny, and standard histories such as Bray Hammond on early banking, Friedman and Schwartz's *A Monetary History of the United States*, Richard Sylla on Hamilton's system, and Benn Steil's *The Battle of Bretton Woods*.

### Sources while writing

- `sources.md` sits next to `script.md`. Each claim in the script carries a short marker (`[S14]`) pointing to its line in `sources.md`. The markers are stripped from the TTS text.
- Old money stays in its own year ("$79 million in 1790 dollars"). No conversions to today's money unless a source gives one.
- Where sources disagree, the script says so in one sentence and names both.
- `[VERIFY]` marks anything not yet confirmed. **The count must be zero before you sign off the script.**
- The sources list goes into the YouTube description, and the planner copies sources into scene notes for anything shown on screen.

### Style

`rules/WRITING.md` still applies in full: banned AI words, no em dashes, no negative parallelism, no tripling, no moralising wrap-up, hard specifics, contractions, the bar test. For 40-minute episodes add:

- **One framing question per episode,** in the cold open (decision 3). Every other rhetorical question stays banned.
- **Talk to the screen.** "Look at this map" style pointers are allowed, at most 10 per episode, and only when that scene really shows it. They tell the planner what goes on screen.
- **Watch the tics.** "So," to start a sentence at most 15 times; "here's what" at most 5. Ziro overuses both.
- **Introduce people with a detail,** not a title alone: "a 34-year-old former clerk from Nevis", not "the visionary Treasury Secretary".
- **No conspiracy framing.** "The Invisible Cartel" is the series title. Inside the script, people are named, actions are dated and sourced, and popular claims are called claims.
- **Serious history stays serious.** Slavery (cotton finance in Ep 05, the Confederacy in Ep 06), war and famine get no MS Paint gags and no jokes about victims (RULES.md section 11).
- **Write in chapters.** Draft and audit one chapter at a time (the 3-pass audit from Part 2), then read the whole script aloud once for flow and callback count.

### `script.md` layout

```markdown
# Ep 04 — The Duel for America's Soul

## Cold open (0:00)
Narration paragraphs, with [S1] markers and [VERIFY] where needed.

> visual: Weehawken at dawn, the duelling ground (painting or engraving)

## Ch 1 — Not worth a Continental (1:30)
...
```

`> visual:` lines are optional hints for the planner; the TTS text drops them along with headings and source markers.

## 3. Visuals and assets

All of Ep 04 to 10 is made in Paige Studio: the MS Paint mascot host beside a screen box, full-frame public domain B-roll, stage scenes with the stickman cast, kinetic text. The scene rules in `paige_studio/rules/RULES.md` apply unchanged. Below is what changes at 40 minutes.

### Layout mix per episode

| Layout | Share of runtime | Used for |
| --- | --- | --- |
| `host` (mascot + screen box) | 30–45% | Explaining money mechanics: charts, documents, maps, the callback line. |
| `full` (B-roll) | 35–45% | Places, portraits, paintings, documents, archival clips. |
| `stage` (stickman cast) | 10–20% | People doing things: the dinner deal, the veto, the library all-nighter. Plus the occasional gag. |
| `kinetic` | up to 5% | The framing question, the callback line at big moments, a number that matters. |

The narration still decides each scene (RULES.md section 5). These shares are a check on the scene plan, not a quota.

### Backgrounds

Host and stage scenes always have a real background (RULES.md section 5): the map of the place being talked about, or the painting or print from the B-roll just before, blurred behind the host and the screen box, sharp behind a stage scene, and zoomed or panned to follow the story. The episode's storyboard builder gives every host and stage scene the last B-roll picture as its background until the planner picks a better one.

### Rhythm inside a chapter

Open on a `full` B-roll or `stage` scene (the date and place), explain on `host`, land the turn with `stage` or `kinetic`, close the chapter with the callback line on `host-close-talk`. A year badge goes up every time the narration moves to a new year.

### Recurring cast across the series

Real people return across episodes (Benjamin Strong in Ep 06 and Ep 07, Roosevelt in Ep 07 and Ep 08, Volcker in Ep 09 and Ep 10). Each person keeps one stickman look for the whole series, listed in a series cast file, `01_ACTIVE_PRODUCTION/Movie 101/cast.md`. Their B-roll is always a public domain portrait or photo, never an AI likeness (RULES.md section 3). The host is the mascot in every episode.

### Templates to add before Ep 04's scene plan

The 15 templates in `paige_studio/library/templates/` cover most scenes. A 40-minute episode needs four more, which I'd build first (each about an hour of work):

| New template | What it shows | Why |
| --- | --- | --- |
| `chapter-card` | Chapter number and title over the episode theme | 7 or 8 per episode; matches the YouTube chapters. |
| `series-timeline` | A 1694–2026 strip with the current episode lit up | Opens every episode and ties the movie together. |
| `money-counter` | A big number counting up or down (debt, gold reserves, banknotes printed) | The series' most common hard specific. |
| `price-compare` | Two prices side by side (paper against gold, then against now) | Every episode has a "this cost X, then Y" beat. |

### Maps

Ep 04 to Ep 06 happen while US borders were still changing. Use a public domain historical map as the map's image for those years (RULES.md F07), and modern borders only from Ep 07 on.

### Assets

| Rule | Detail |
| --- | --- |
| Volume | Expect 150 to 250 distinct files per episode. Reuse is fine for callbacks. |
| When | The hunt starts the day research is signed off, in parallel with the script, from the research pack's asset leads. The planner adds the rest to `assets/requests.json`. |
| Where | archive.org, Library of Congress, NARA, Wikimedia Commons (public domain), FRASER, presidential libraries, DVIDS, destockd.com. No Pexels-style stock (RULES.md section 3). |
| US government works | Laws, executive orders, Treasury and Fed documents, presidential speech footage: generally public domain. Log them as `us-government`. |
| Banknotes | Historic notes are good B-roll. For any modern US currency on screen, check the reproduction rules in 18 U.S.C. 504 first [VERIFY what applies to video]. |
| Archival film | Ep 07 onward: newsreels and government footage. No burned-in logos or modern captions. |
| Licence log | Every file in `assets/index.json` with source, licence and credit (RULES.md A02, A03). Credits show on screen when the source asks. |
| Gaps | What the agents can't find goes to you on the Assets tab. Photo cutouts go through `agents/cutout/`. |

## 4. Audio, sign-offs, upload and schedule

### Audio

- **Voice in chapters.** The TTS text is split into one file per chapter (`voiceover_chunks/01_cold_open.txt`, `02_ch1.txt` and so on) and voiced in Voice Studio. A fix then means re-voicing one chapter, not 45 minutes. The chapters are joined into one `audio/voice.mp3` with no long silence at the start.
- **Pronunciation.** The cast table in `research.md` gives every name's pronunciation (Biddle, Taney, Duer, Cantillon, Bretton). Spell tricky ones phonetically in the TTS text.
- **Pace.** Measure words per minute on the cold open and chapter 1 (section 1). Voice Studio: voice "noesis", speed 0.85, instruct empty, everything else default (guidance 2.0, denoise on, preset "broadcast", pronunciation on, chunk 800 characters). That measured about 155 wpm raw and 158 after the pause trim on Ep 03.
- **Timing.** `python agents/align/align.py <project>` shortens pauses over 0.9 s to 0.6 s, writes `voice.tight.wav` and times every word on it; the video uses that file. Read `voice.tight.align_report.md` for misread names and skipped lines before planning scenes.
- **Loudness.** Start with the voice at about -14 LUFS for the whole file, the usual YouTube target, and any music bed well under it.
- **Music.** Cues made with ACE-Step as below, delivered as separate WAV stems for the edit in Resolve. Never only as one merged file.
- **Subtitles.** An `.srt` built from `voice.words.json`, uploaded with the video. Not built yet; about an hour of work.

### Music, the Vox way

**What Vox actually does.** Vox doesn't compose its music. Its editors pick tracks from the APM stock library (shared across Vox Media), searching by keyword for "the right amount of minimalism and energy and tone", then cut those tracks to the edit by hand. This is from a 2020 interview with Vox producer Joss Fong ([The Open Notebook](https://www.theopennotebook.com/2020/01/07/videogram-how-a-vox-video-explains-the-science-behind-the-first-photo-of-a-black-hole/)). Their YouTube descriptions don't credit music; I checked six current videos with vidIQ.

| Vox habit (from the interview) | Our rule |
| --- | --- |
| "Something very fast-paced at the very top" | The cold open gets the most energetic cue in the episode. |
| A track change about every 20 seconds | Cues of 20 to 60 seconds, changed when the narration changes idea, not one bed per chapter. About 50 to 80 cues per 42-minute episode. |
| Beats timed so sections can be merged, plus an extra kick or bass layer | Every cue has a known tempo, so cuts land on the beat; a kick or bass layer is added under a cue when a section needs drive. |
| Song endings used as cues to the viewer; reverb tails to fake an ending | The music ends, with a reverb tail, on the line the viewer should remember: the callback line, a reveal, a chapter's last line. A short silence after it. |
| Avoid instruments that compete with the pitch of the voice | Minimal parts: pulses, plucks, pads, low bass. No lead melody in the voice's range while the narrator talks; the mix also dips the voice band of the music, not only its volume. |
| A "reflective moment" cue for a reveal | A slow pad or soft choir for the few big reveals per episode. |
| A full day per video finding and cutting music | Our planner does this from tags in minutes, and you approve it in the preview. |

**Our own APM.** Instead of composing every cue per episode, ACE-Step makes a house library once: about 40 tracks across moods (curious pulse, tense low synth, driving percussion, reflective pad, period colour with harpsichord or plucked strings), each tagged with mood, tempo, key and energy. The planner picks from it by tag, as a Vox editor searches APM, and cuts on the beat. New tracks are generated only when a mood is missing. A fixed library also gives the channel one recognisable sound across all ten episodes.

**Always separate files (the owner's rule).** Music is never delivered only as one merged audio file. Every episode gets WAV stems (48 kHz, 24-bit) for the video editor: each cue and each sound effect as its own file, named with its order and start time; full-length music, sound-effect and voice stems that line up when dropped at 0:00; and a cue list (CSV, plus markers for Resolve where possible). Ducking is applied only to a preview mix, never baked into the stems.

**Starting recipe (tested 22 Oct on the Ep 03 cold hook, approved by the owner).** Short ACE-Step cues placed at story beats, in the v6 style: driving percussion and synth bass for crisis beats, sparse and uneasy for background, risers into true silence on key lines, a sub drop or impact on the turn, about 9 dB under the voice and swelling in pauses. The recipe is tuned per episode from here on. Scripts are in `E:\ai channer\music_engine\`.

### Sign-offs

Seven stops per episode. Nothing moves past one until you approve it.

1. **Research pack** (`research.md`): timeline, cast, numbers with two sources, quotes, myths. Cheapest place to catch a wrong fact.
2. **Script** (`script.md` + `sources.md`): zero `[VERIFY]` left, word count right for the measured pace, callback count 8 to 12.
3. **TTS text** (`script_tts.txt` and chunks): numbers and names spelled the way they should be said.
4. **Voice check:** listen to the cold open and chapter 1 and confirm the pace before the rest is voiced.
5. **Scene plan** (Paige Studio sign-off 1): theme, cast, every scene in words, the asset list.
6. **Live preview** (Paige Studio sign-off 2): the whole episode in the review page.
7. **Final MP4** (Paige Studio sign-off 3): watched once end to end.

Steps 5 to 7 work as in `RULES.md` section 1. Agents never approve on your behalf.

### Upload

- **Title** in the paradox or "how" shape (decision 2), checked with vidIQ before upload. The series name goes in the playlist and the description.
- **Chapters** from the chapter cards, already timed to the voice.
- **Description:** the disclaimer (no disclaimer card from Ep 04 on), two lines on the episode, the chapters, the full sources list, and asset credits where a licence asks for them.
- **Thumbnail:** Ziro's formula with real material: a public domain portrait of the episode's main figure over a period map or banknote, a bold label and the year range. No AI likeness of a real person.
- **End screen and pinned comment:** the next episode (or "coming next week"), and the sources.
- **Playlist:** "The Invisible Cartel", in order.
- **Shorts:** later. Paige Studio draws 16:9 only.

### A week per episode

| Day | Work | Who | Sign-off |
| --- | --- | --- | --- |
| 1 | Research pack | Claude, you review | 1 |
| 2–3 | Script, one chapter at a time; asset hunt starts in parallel | Claude writes, downloader agent hunts | 2 |
| 3 | TTS text, voice chapter 1, measure pace, voice the rest, Whisper timing | Claude, then you in Voice Studio | 3, 4 |
| 4 | Scene plan | Planner agent | 5 |
| 5–6 | Build the scenes, fill asset gaps, live review | Planner agent, you on the review page | 6 |
| 7 | Export, watch, upload | You | 7 |

When two episodes in a row land on time, the cycle can shrink to 4 or 5 days (decision 8). If a faster pace starts skipping the research pack, slow down; the sourcing is what keeps the channel clear of YouTube's rules on mass-produced content.
