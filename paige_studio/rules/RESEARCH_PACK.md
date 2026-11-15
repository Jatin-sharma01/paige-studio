# Research pack: the fixed shape

One pack per video, in the episode folder, before any script is drafted. The checker (`npm run scriptlint`, see `agents/scriptlint/README.md`) reads it, so the shape is fixed. Sources to use are in `SOURCES.md`. Older rules (timeline, cast, myths, asset leads) are in `LONGFORM.md` section 2 and stay.

Files in `01_ACTIVE_PRODUCTION/NN - Title/`:

| File | What |
|---|---|
| `research.md` | The pack: scope, length budget, claims table, conflicts, cast, myths, asset leads. |
| `script.md` | The script. Each claim carries its row ID in square brackets, `[S14]`. Markers are stripped from the voice text. |
| `research_requests.md` | What is missing, as a numbered list with Google words (owner rule, CLAUDE.md section 5). |

`sources.md` (the older flat list of `[S#]` lines) may stay for old videos. New videos keep the sources inside the claims table; one place, not two.

## 1. Scope (five lines at the top of `research.md`)

Promise (what the viewer is told they will learn), the one framing question, start and end dates, what the previous and next video cover, and the title's claim. If the record cannot support the title's claim, change the title, not the facts.

## 2. Length budget: made BEFORE writing

### The rate

Fixed voice speed is 1.1 (do not change it to hit a length). Measured words per minute at 1.1, from finished voiced projects:

| Video | Words | Voice length | Rate |
|---|---|---|---|
| 13, Obama part 1 (`projects/obama_bailout/audio/voice.final.words.json`, paced voice with set paragraph pauses) | 6,258 | 47 min 55 s | **130.6 wpm** all in; 133.2 wpm with the 50 long pauses removed |
| 12, Midterm results (chapter WAVs in the episode `audio/`, words from `voiceover_chunks/`; speed setting not recorded there) | 5,784 | 40 min 37 s | about 142 wpm, **speed unconfirmed**, so not used |

Planning rate: **130 words per minute** of narration (the lower measured figure, so a script is never short). The older 158 wpm (speed 0.85, Noesis) and the 150 or 177 wpm figures in other notes are not ours. Re-measure on every video: voice the cold open and chapter 1, divide, and resize the rest before voicing the other chapters. If the measured rate differs by more than 5 percent, the budget is redone and noted in `research.md`.

"Narration words" means the words the voice says: no headings, `[S#]` markers, `> visual:` lines or `[VERIFY]` marks. The checker counts it that way.

### The numbers

| Target | Words at 130 wpm |
|---|---|
| Hard floor, 40:00 | 5,200 |
| Normal, 45:00 | 5,850 |
| Ceiling, 60:00 | 7,800 |

Aim at 45 minutes: 5,850 to 6,300 words. Over 60 minutes means a chapter is cut or becomes its own video.

### The budget table (in `research.md`, exactly this heading and columns)

```
## Length budget
Rate: 130 wpm | Target: 45 min | Total words: 5850

| Chapter | Words | Claims needed | Claims in table |
|---|---|---|---|
| Cold open | 200 | 5 | 6 |
| Chapter 1 - Title | 760 | 20 | 24 |
```

- Words per chapter: cold open 180 to 240, ending 160 to 230, every chapter 600 to 900. Chapter count follows the story, normally 7 or 8, so about 6 or 7 chapters plus open and ending.
- **Claims needed** = words divided by 38. A sourced paragraph of about 120 words carries about three claims (the measured mix in Video 13 is about one marker per 25 words; the planning figure is deliberately lower). This is the number that catches a short script early.
- **Claims in table** = verified rows (status `verified`, two sources where required) assigned to that chapter. Fill it as research proceeds. The checker recounts it from the claims table.

### The gate: a short script is caught here

When the pack is finished, add up "Claims in table" against "Claims needed" per chapter. If a chapter is short:

1. Do not write it longer. Do not add examples that explain nothing.
2. Write the gap into `research_requests.md`, one numbered item per missing topic, each with the exact Google words (outlet, year, headline if known), what it would add (about how many words), and a box to tick:

```
- [ ] 3. Paulson on 18 Sept meeting and the kneeling. Google: `Paulson "On the Brink" Pelosi knelt` (adds ~400 words, Chapter 2)
```

3. Tell the owner the shortfall in minutes ("Chapter 4 is 300 words short of its budget; five requests would close it"). Production speed matters: say it on day 1, not after the script is written.
4. Merge two thin chapters before padding either. If the whole video is under 5,200 words of sourced material, it is a shorter video or it waits for the requests (the owner decides).

## 3. The claims table (exactly these columns)

```
## Claims
| ID | Chapter | Claim | Figure | Date | Source 1 | Source 2 | Quote and where documented | Status |
|---|---|---|---|---|---|---|---|---|
| S14 | 2 | Treasury lent GM and Chrysler bridge loans | $17.4 billion | Dec 2008 | Treasury TARP AIFP page, <url> | Congressional Oversight Panel report, <title, page> | n/a | verified |
```

Rules:

- **ID** = the marker used in the script (`S14`). Unique. Never reused for a different claim.
- **Claim** is one sentence, one fact. Two facts are two rows.
- **Figure** is the recorded figure with its unit and the year of the money. Never rounded for drama. Old money stays in its own year.
- **Date** is as precise as the source: day, month, year. If the source gives only a month, write the month.
- **Source 1 and 2** are in the form `publisher, title, date, series/table/page, URL`. They must be independent: two outlets repeating one dataset are one source; name the dataset and mark Source 2 `same dataset`. Key figures (every number the script says, every vote, every date of a decision) need both. A claim of plain narrative (who was in the room) needs one source; the reporter's account is attributed in the script.
- **Quote** is the exact words and where printed (book and page, transcript date and URL). No printed source: the row says `reportedly` and the script says "reportedly said", or the quote is not used.
- **Status** is one of three words:
  - `verified`: the exact passage was open and read, and two sources agree where two are needed.
  - `[VERIFY]`: anything else: a snippet only, one source where two are needed, an AI report or Wikipedia as the only trail, a blocked page. These must reach zero in the script before voice (checker rule S03).
  - `conflict`: sources disagree. See below.

A source marked in the table as an AI report or Wikipedia does not make a row verified. It is a lead (SOURCES.md).

### Separate what the source says

Add three flags in the Claim text when they apply, so the script wording stays honest (MISTAKES 12 Nov): `(allegation)` vs adjudicated; `(proposal)` vs enacted; `(announced)` vs happened; `(preliminary)` vs final count; `(attributed)` for a participant's own account. The script's verb must match the flag.

## 4. Conflicting sources

1. Do not pick the more dramatic one. Do not average.
2. Record both in the table: two rows, same Claim, status `conflict`, and a line under the table: what each says, which is the primary one, why they could differ (preliminary vs certified count, different year, different definition, a known typo).
3. Prefer the source closest to the event and the one that shows its working (the ledger, the roll call, the certified canvass) over a later summary.
4. In the script say so in one sentence naming both ("The company's own ledger says 260,000 men; the Commons committee counted 200,000"). If you cannot resolve it, leave the number out and keep the event.
5. Never blend two similar events into one row. If two events look alike, give each its own rows and its own date.
6. A conflict that is unresolved counts as `[VERIFY]` and blocks voice unless the script states the disagreement in words.

## 5. Other sections of `research.md` (keep, per LONGFORM)

Timeline (every dated event with its S ID), Cast (role, years, one concrete detail, pronunciation), Myths (popular claim, what the record shows, S ID; feeds the one myth-check beat), Asset leads (documents, portraits, maps, clips found while reading, with links).

For every chapter also add a line **Scene candidates**: three concrete things the viewer could see (a document, a place on a map, a number, a person, an object). The scripting step uses them (WRITING.md section 12).

## 6. Sign-off

The pack is signed off by the owner only when: the scope lines are written, the budget table exists, every chapter's claims needed is met or its shortfall is in `research_requests.md`, and the checker's research-only mode (`npm run scriptlint -- <name> --research`) shows no errors. Writing starts only after this.
