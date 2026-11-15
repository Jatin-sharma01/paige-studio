# Video 11 intro plan (cold open, about 200 words, about 90 seconds)

Standard (owner notes, 30 Oct to 1 Nov 2026): motion-lab editing; voiced one sentence at a time (gaps about 0.36 s, 0.6 to 0.8 s at a turn); **real pictures and panels first, no run of typed pages**; globes big enough to read; no chapter number in the cold open; the last line hands over to Chapter 1; numbers as pictures, not counter boards; no camera punch on every shot; no sound on slam text. The old three.js animated intro was dropped for long videos: this one is the normal Paige engine with real shots and template panels (as Video 10's cold open).

The shots below use pictures from `projects/trump_family_business/assets/requests.json` (scene `intro`, plus chapter pictures reused) and the documents we hold. `(DOC)` = a real page we already have. `(MAKE)` = a panel the engine draws. Names in `code` are request names.

| # | Sentence (script wording) | Shot | Pictures and panel |
|---|---|---|---|
| 1 | "In July 1954 a home builder from Queens sat in front of a Senate committee in Washington" | Capitol dome, cut to the committee room | `us_capitol_dome_1950s` → `senators_seated_hearing_1954`; date tag "July 1954" (MAKE) |
| 2 | "and called the accusations against him 'completely untrue and very unfair.'" | Witness table close, quote on a card | `witness_microphones_1950s`; kinetic quote `hit` with "untrue" and "unfair" huge (MAKE) |
| 3 | "The committee was looking at what builders did with federally insured mortgages." | **US map**: pin Washington (the committee), a line to Brooklyn (the project), then a zoom into Brooklyn with a Beach Haven / Coney Island pin; paperwork only as a quick cut-in | map panel with word-anchored pins (MAKE, see `map_plan.md` M3); `typewriter_documents_1950s`, `fha_office_1950` as cut-ins |
| 4 | "It printed a table with his Brooklyn project in it." | The real page 127, table highlighted by a zoom on the row (documents never zoom: crop is pre-made) | (DOC) Senate report page crop with the Beach Haven row; `brooklyn_apartment_blocks_1950s` behind |
| 5 | "Mortgage, $25,177,200. Cost, $22,158,200. Windfall, $3,019,000." | Picture-the-number: two cash stacks of different height, the gap filling in $3,019,000 | `cash` / `receipt` panel with the worked sum on one board (MAKE); no counter boards |
| 6 | "Nineteen years later, in October 1973, the United States sued that builder, his son Donald, and their company, which managed at least 14,000 apartments." | Brooklyn map with the courthouse pin, then the three areas the Times named (Coney Island, Jamaica Estates, Forest Hills) lighting up, then a grid of 14,000 apartments filling | NYC map panel (MAKE, `map_plan.md` M6); `people` grid panel as "apartments" (MAKE); first page of the complaint (DOC); courthouse photo only as a short cut-in (`brooklyn_federal_courthouse` is a modern building, see its note) |
| 7 | "Donald Trump told the New York Times the charges were 'absolutely ridiculous.'" | Real headline panel | `press` panel with the Times 16 Oct 1973 headline word for word (MAKE; **read the exact headline off the page scan first**); quote word `absolutely ridiculous` on `hit` |
| 8 | "The company countersued the government for $100 million." | One big number | `burst` "$100,000,000" (MAKE); `brooklyn_streets_1973` under it |
| 9 | "Seven years after that, a contractor working for a Trump company was paying Polish workers off the books" | New York 1980, cash envelopes, workers | `construction_workers_hardhats_1980`, `payroll_cash_envelope`, `polish_immigrants_new_york_1980` |
| 10 | "to tear down the Bonwit Teller department store on Fifth Avenue." | Midtown map: pin Fifth Avenue at 56th Street beside Tiffany's, then the building, then a wrecking ball | midtown map panel (MAKE, `map_plan.md` M8); `bonwit_teller_building_fifth_avenue` → `wrecking_ball_demolition_1970s`; `fifth_avenue_1975` |
| 11 | "The site would become Trump Tower." | Tower rises through the same view | `trump_tower_exterior_1980s`; transition `zoom` or `wipe` (MAKE) |
| 12 | "This is how a family of builders got from a village in Bavaria to Fifth Avenue," | Globe: Kallstadt to Bremerhaven to New York to Seattle to Bennett (Yukon) and back to New York; pins big, labels readable | Globe panel with 5 pins (MAKE); `kallstadt_village` and `klondike_chilkoot_pass_1898` cut in |
| 13 | "told from Senate reports, court files and the newspapers of the time." | Real pages fan out: the Senate report, the consent order, a Times page | (DOC) three real pages as a `pile`; no zoom on documents |
| 14 | "It starts with a sixteen-year-old who left home without telling the authorities." | Slow push on the village, then a title card | `german_village_street_1880s` → `kallstadt_church_and_square`; "Chapter 1: Friedrich" card (the first chapter card; the cold open has no number) |

Timing note: 14 beats in about 90 seconds is about 6.4 seconds a shot; pictures 4 to 6 seconds, panels 6 to 8. Keep the voice take sentence by sentence; do not ship the first take.

## Rules to keep
- No chapter number in the cold open. The first card is Chapter 1.
- The Paige aside, if used, goes after beat 8 ("Hold on to that.") on `talk`, not typed text.
- No sound on `hit` text; at most one transition sound in the whole intro.
- Hard-subject check: the 1973 discrimination suit is a serious subject. Set `('mood', 'serious')` on beats 6 to 8: plain type, fades, no burst gag, no skit. Beat 8's `burst` is a legal figure, so make it `hit` (plain) instead.

## Panels or templates still to build (if the engine lacks them)
1. A **windfall bar** (two stacks and the gap) for beat 5. Check `visuals.ts` for `cash` and `balance`; if neither shows a gap between two stacks, add a `gap` panel.
2. An **apartment grid** (14,000 small windows lighting up) for beat 6; `people` may do it with a building icon.
3. A **press panel from a real front page**: only with the headline word for word.
4. A **route globe** with a path line between pins (Kallstadt, Bremerhaven, New York, Seattle, Bennett).

## Pictures this intro needs (names in requests.json)
`us_capitol_dome_1950s`, `senators_seated_hearing_1954`, `witness_microphones_1950s`, `typewriter_documents_1950s`, `fha_office_1950`, `mortgage_documents_1950`, `brooklyn_apartment_blocks_1950s`, `brooklyn_federal_courthouse`, `federal_court_seal_gavel`, `brooklyn_streets_1973`, `construction_workers_hardhats_1980`, `payroll_cash_envelope`, `polish_immigrants_new_york_1980`, `bonwit_teller_building_fifth_avenue`, `wrecking_ball_demolition_1970s`, `fifth_avenue_1975`, `trump_tower_exterior_1980s`, `kallstadt_village`, `klondike_chilkoot_pass_1898`, `german_village_street_1880s`, `kallstadt_church_and_square`. All are in the 146 requests.
