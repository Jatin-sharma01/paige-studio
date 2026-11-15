TASK: T12 (built by Claude, 14 Nov 2026), plus the T11 weak points the owner asked to fix
COMMIT: see git log, "T12: lettering layer"
FILES CHANGED: new `engine/src/history/Lettering.tsx`, `Documents.tsx`, `MediaMocks.tsx`, `TextCards.tsx`, `textChecks.ts`; new `engine/previews/history_lettering.tsx`, `history_lettering.test.ts`; edited `Card.tsx` (card kinds `text`, `document`, `media`; fact motifs), `types.ts` (`tags`, `marks` on every shot; exhibit kind `diagram`), `Player.tsx` (tag layer over every shot), `Studio.tsx` (exhibit `diagram`), `Charts.tsx` (text fitting), `theme.ts` (`TYPE`, `FACE`, `LETTER`), `ZIRO_STYLE_BIBLE.md`, `codex/review/QUEUE.md`. `devices.tsx` and `layout.ts` not touched.

WHAT NOW EXISTS:
- Type scale `TYPE` (28 / 36 / 48 / 72 / 120) and faces `FACE` (hand, headline, small, mono).
- Shared text helpers: `fit` (shrinks by at most 25%, then flags), `wrap`, `textWidth`, `rolled` (number roll).
- Tags over any shot (`tags`): lower_third, speech, thought, shout, sticky, location, number, source. Existing scene label, pill and date tag are unchanged.
- Marks over any shot (`marks`): underline, circle, arrow, strike.
- Reveal modes (`Reveal`): letters, words, slam (silent).
- Cards, `"kind": "text"`: quote, stat, definition, question, then_now, list, breaking, docket, ledger. Fact card motifs: candles, ballot, coin, gavel, flag, chain.
- Documents, `"kind": "document"`: letter, treaty, decree, contract, ledger_page, court_filing, bill, memo, receipt, report_cover; highlights and redactions by word range, six stamps, a signature that writes itself, torn edge, aged paper.
- Media mocks, `"kind": "media"`: tv_news, phone_post, thread, front_page, video_call, post, search, podcast. No brand marks.
- Checks in `textChecks.ts`: `tagWarnings` (text over text, off frame), `textCardWarnings`, `docWarnings` (overflow after the 25% shrink, bad ranges, unknown stamp), `mediaWarnings`, `contrast`.

T11 WEAK POINTS FIXED:
- Studio use: exhibit `{"kind": "diagram", "chart": {...}}` puts any of the 47 charts on a board beside Paige.
- Text fitting: chart node boxes, table cells, column lines and cast-board names now use the shared `fit`.
- Still open from T11: a general label-collision pass for charts; Codex hooking `chartWarnings` into `beats.ts`.

COMMANDS RUN:
- `npx --no-install tsc --noEmit -p .`: clean.
- `npx tsx --test engine/previews/history_lettering.test.ts`: 5 pass. Charts, maps, movers and the 11 other history tests: pass.
- Not run: `npm run menu`, `npm run beats -- obama_bailout` hash (Codex job 2 owns those files).

STILLS (`out/history_format/t12/`): `sheet_cards.jpg` (9 cards and 6 motifs), `sheet_documents.jpg` (10 documents, each in three states: plain, highlighted, stamped), `sheet_media.jpg` (8), `hero_tags_marks.png` (8 tags, 4 marks), `hero_lower_third.png`, `hero_quote.png`, `hero_redacted_memo.png`, `hero_tv_news.png`, `hero_search.png`, `hero_stat.png`, `hero_letter_states.png`, `hero_studio_diagram.png`. All text in them is invented sample text.

SELF-CHECK:
- Fonts: PARTLY. Only Patrick Hand is in the repo. Headline, small-print and mono use system fonts (Georgia, Segoe UI / Arial, Courier New). They render on this machine but are not shipped or OFL. Fetching OFL files is a download that needs the owner's yes.
- Tags (12 asked): PARTLY, 8 new plus the 3 that existed (scene label, pill, date tag) = 11.
- Cards (14 asked): PARTLY. 9 new text cards, 6 fact motifs, and R03 dated, T01 title, T02 chapter scroll already existed. The headline card is the `front_page` media mock.
- Documents 10 x 3 states: PASS.
- Devices (6 asked): PASS, 8 built.
- Reveal mechanics: PASS for letters, words, slam, underline, circle, arrow, strike, number roll. Word-by-word runs at a fixed rate, not on aligned word times.
- Hero stills (lower-third on a stand-in, quote card, redacted memo with highlight, TV frame with chyron, search box): PASS. The lower-third is on a pack character, not a named stand-in.
- Layout check extended (text over text, under 24 px, contrast, planted cases): PARTLY. The checks and planted-case tests exist in `textChecks.ts`; `layout.ts` and `beats.ts` do not call them yet (Codex's files). One line each for Codex: `tagWarnings(shot.tags, shot.marks, shot.dur, 'shot N')`, and the matching call for card kinds `text`, `document`, `media`.
- No sound on slam: PASS, nothing here emits a cue.
- Existing cards unchanged: PASS by construction (old kinds keep their code; the candles motif moved into `Motif` with the same drawing). Not compared pixel by pixel.

SMALL-SIZE CHECK: document body text is unreadable at 320 px (it is meant to be read full-frame). In the studio `diagram` exhibit the chart is drawn at 55%, so its labels fall under the 28 px floor. Post stats and video-call names are small.

NOT DONE / UNSURE: the stamp's default spot can land on text; set `x`, `y` when it matters. The signature is a generic scribble, not handwriting of the name. `source` tags have no link to the script's source list. Not owner-approved.

ENGINE REQUESTS: owner's yes to add three OFL font files (a serif headline face, a clean sans, a mono) so renders do not depend on system fonts.

UPDATE, same day (owner approved the font download):
- Added six OFL font files to `engine/assets/fonts/` with their licence texts: PT Serif (bold, italic), PT Sans (regular, bold), Courier Prime (regular, bold). Source: the Google Fonts repository, `ofl/ptserif`, `ofl/ptsans`, `ofl/courierprime`.
- `engine/src/history/fonts.ts` loads them once in the browser and makes the render wait; `FACE` in `theme.ts` now names them first. Renders no longer depend on fonts installed on the machine.
- Stills re-rendered with the new faces. The "Fonts" line above is now PASS.
