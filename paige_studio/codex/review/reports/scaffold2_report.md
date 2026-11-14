TASK: Scaffolder rewrite (J3-4 follow-up, "scaffold2")
COMMIT: see `git log -1 --format=%H -- paige_studio/codex/review/reports/scaffold2_report.md`
FILES CHANGED: engine/src/history/scaffold.ts (orchestration, merging, set variety, in-shot changes, camera, transitions); new engine/src/history/scaffold/{numbers,text,people,lexicon,plan,legacy}.ts; cli/historyScaffold.ts (passes terrains, writes stand-ins); engine/previews/history_scaffold.test.ts, history_scaffold_gates.test.ts, new history_scaffold_numbers.test.ts, history_scaffold_stills.ts, history_scaffold_sheet.py; this report.

WHAT NOW EXISTS
- Quantity reader (`numbers.ts`): decimals the aligner splits ("$1 .2 trillion"), thousands separators, %, percent, per cent, million/billion/trillion, spoken forms ("ninety-four percent", "two hundred and forty thousand", "a million"), ranges ("twelve or 13%", "263 to 171", "between 1.6 million and 3.3 million"), years/dates/law numbers/clock times are never quantities.
- Units are sentences split at clauses (never inside a date), joined if shorter than 3 s. A unit that nothing in its words can show merges into its neighbour (up to 8.6 s on a studio shot, 11.4 s elsewhere) instead of becoming an empty shot.
- Studio shots always carry an exhibit: a figure becomes a chart beside Paige (cash pile, gauge, margin, bar), a count of things becomes that thing repeated with the spoken figure on the last (icons), a named person is introduced once as a cast stand-in with a name tag and a picture request, a document word gives a document plus a matching object, objects come from a word table, TV/paper/phone lines give media exhibits.
- Scenes always have actors: named people (title and first name read from the script) or role stand-ins from the cast pack, name tags, verb to action (hand over with a held prop, handshake, argue, sign, vote, walk in/out, speak with talk and a verified quote). Sets come from word rules in `lexicon.ts`; `tv_studio` is never a scene set; sets above 14% of scenes give way to the next set the words allow; lights, time, weather and door state rotate so a frame is not repeated.
- Maps: all places the line names (project pins, 47 US states, 24 cities), word-anchored pins, election colours for named states, a flow for a travel verb between places, chips (a stand-in at the place), markers, lettering of the spoken figure or place name.
- Rhythm: plain cuts; a visible change inside every shot at least every 2.9 s (exhibit entry, pose change, action, tag, pin, label); slow push only on maps and wide scenes (about 22% of eligible); a whip only on the shot before a chapter heading.
- Lettering is a verbatim run of the script, whole clauses or figure phrases; the stutters of the aligner are removed. A bare figure may use the voice file's spelling (digits) where the script writes it in words.
- Picture requests: one per subject, `pictureRequest.ask` names the treatment, the subject and the clause of the script where it is named; field `treatment` (not `look`, which the validator reads as a cast look). Requests stay requests; nothing is downloaded.

BEFORE / AFTER (obama_bailout, 49.8 min; "before" is the J3-4 draft as measured by the reviewer)
| Measure | Before | After |
|---|---|---|
| Shots | 422 | 405 (merging replaces empty shots) |
| Stricter text-only (cards, Paige alone, sticky fragments, lettering-only studio) | 153 empty + 26 cards = 42% | 0 (0%) |
| Studio shots with no exhibit | 153 | 0 |
| Empty scenes (no actor, no crowd) | about 5 sampled | 0 of 238 |
| Largest set share of scenes | tv_studio 60/118 = 51% | legislature_chamber 33/238 = 13.9%; 36 distinct sets; tv_studio 0 |
| Maps with more than one element | 0 of 36 | 34 of 54: 9 multi-pin, 13 election colours, 1 flow, 8 stand-in chips, rest markers/figure labels; the other 20 are one pin plus the spoken place name lettered |
| Picture requests specific (subject + script clause), unfilled | 153 fragments | 47, all one per subject, none repeated |
| Shots per minute | 8.5 | 8.1 |
| Longest gap with no visible change | 2.9 s measured only on tags and poses; real engine cues left 4 to 9 s gaps | 2.90 s counting cues, poses, tags, markers, flows, chips |
| Hard cuts | 100% | 98.0% (8 whips at chapter headings); 27 slow pushes (maps and wide scenes) |
| Studio block median | 7.7 s | 8.8 s (gate 5 to 9) |
| Bare counters | 0 | 0 |
| "$1.2 trillion" | read as $1 | 1.2e12 (cash pile) |

COMMANDS RUN
- `npm run scaffold -- obama_bailout`: 405 rows, 0 compiler errors.
- `npm run beats -- obama_bailout ../../out/history_format/scaffold/obama_bailout/beats_draft.json`: 0 errors.
- `npx tsx --test engine/previews/history_scaffold.test.ts engine/previews/history_scaffold_gates.test.ts engine/previews/history_scaffold_numbers.test.ts engine/previews/history_followup.test.ts`: 21 pass, 0 fail (gates test rebuilds the draft first).
- `npx tsc --noEmit -p .`: clean.
- `npm run beats -- obama_bailout`: props SHA-256 66915bf4277925b62457ff5f9dc06bd1f7fa68cf4b8cd83cb718aed78a41d282, unchanged. `npm run golden` not run.
- Stills: `npx tsx engine/previews/history_scaffold_stills.ts` then `python engine/previews/history_scaffold_sheet.py`.

STILLS: out/history_format/scaffold2/sheet.jpg (24 shots sampled evenly, 1280 px wide, git-ignored with out/). Individual stills in out/history_format/scaffold2/stills/.

SELF-CHECK
1. Real exhibits in studio shots: PASS (0 empty; cash piles, gauges, icons, documents, props, guests).
2. Actors on marks and varied sets: PASS on actors and set spread; marks are x positions (not `mark:` names), so "on marks" is PARTLY.
3. Maps beyond one pin: PARTLY (see table: 20 of 54 are still a single place).
4. Number parsing: PASS (7 unit tests).
5. Rhythm: PARTLY. Change at least every 3 s PASS; shots per minute 8.1 against a 10 to 12 profile, 27 shots over 12 s, and 98% hard cuts (owner rule: plain cuts by default) are still flagged by the rhythm profile.
6. Script wording and requests: PASS for lettering (tested against the script); no invented names or figures; every row flagged.

SMALL-SIZE CHECK: lower-third tags and the 38 to 54 px map lettering were not checked at 320 px; pills and chart titles on the board are small on the contact sheet.

NOT DONE / UNSURE
- 16 rows are fallback scenes (neutral square or street with stand-ins, flagged "Nothing in these words names a thing to show") where merging would have made a shot over 11.4 s. Replace or cut.
- 27 shots run over 12 s, mostly merged lines; rhythm profile still FAIL on shots per minute and median length.
- Set and prop choice is keyword matching: "Wright preached" had to be taught; wrong sets are still possible on figurative uses of a word. Prop shots are the commonest studio exhibit (81 of 111).
- Named people other than Obama and Trump are role stand-ins with a name tag, not the standin library: the validator reads `standin:` looks as unknown (it warned 100+ times), so stand-in library use was dropped.
- Warnings that remain: 47 "pictureRequest: unknown key" (the request field is the hand-off to the downloader), 13 long stretches without a studio visit, a few repeated studio layouts.
- Picture exhibits are not drawn until the downloader fills a request; a person's shot meanwhile shows a cast stand-in at the desk.
- Quote cards are rare (quotes become a scene with the speaker when a place is named).
ENGINE REQUESTS: a `standin:` look the authoring validator accepts; a map `elements` count helper.
