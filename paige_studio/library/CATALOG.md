# Paige Studio catalog

Every name you can use in `scenes.json`, with what it is for. Generated from `library/` by `npm run catalog`; don't edit this file by hand, edit the JSON and run the command again.

Use only these names. The checker (L01) rejects anything else and suggests the nearest real name.

## Templates (123)

Start every scene from one of these. Copy its `scene`, fill every `{{SLOT}}`, set `template` to its name. The JSON files are in `library/templates/`.

### full-balance (full)
Full frame. Two counts on a balance, each a pile of icons; once both are on, the heavier side sinks and a verdict pops in.

- **Use:** Supply against demand, sellers against buyers, two armies, two budgets: when the point is which side outweighs the other.
- **Avoid:** Two values within a few percent (the tilt is invisible); more than two sides.
- **Feel:** tension, "it tips" · **Length:** 5 to 10 s
- **Slots:** `TITLE` what is weighed; `LEFT` left label; `LEFT_VALUE` number; `RIGHT` right label; `RIGHT_VALUE` number; `VERDICT` optional, e.g. "63% more sellers"; `SOURCE` where the numbers come from

### full-broll-image (full)
A painting or photo fills the frame with a slow Ken Burns move. The host can pop up in a corner for one line.

- **Use:** B-roll for most narration about people, places and events.
- **Avoid:** Low-resolution images (under 1500 px wide look soft).
- **Feel:** cinematic, documentary · **Length:** about 5 s; set start/end from the narration
- **Slots:** `FILE` assets/... picture logged in assets/index.json; `MOVE` in, out, left, right, up or down; `CAPTION` optional name or place, under six words

### full-bubble (full)
A balloon inflating with each figure, then bursting with a comic POP.

- **Use:** A boom and bust: a price, a valuation or a mania growing until it pops.
- **Avoid:** A slow decline; anything that did not burst.
- **Feel:** "bigger, bigger, gone" · **Length:** 6 to 14 s
- **Slots:** `TITLE` what is inflating; `STEPS` [{"label":"2023","value":"$1bn","size":1}, ...]; `SOURCE` where the figures come from

### full-calendar-flip (full)
Full frame. A tear-off calendar flipping from one year to another, pages flying off, then a line under it.

- **Use:** Time passing: a loan falling due in five years, 24 years of transfers, from 1978 to today.
- **Avoid:** Spans over about 60 years (it flips too fast to read).
- **Feel:** "time passes" · **Length:** 3 to 6 s
- **Slots:** `TITLE` optional heading; `FROM` first year; `TO` last year; `SUB` the line after it lands

### full-called (full)
PROJECTED banners sliding in, one per race, newsroom style with no network logos.

- **Use:** Election-night calls, with the race and the winner.
- **Avoid:** Races no outlet has called.
- **Feel:** - · **Length:** 4 to 20 s
- **Slots:** none

### full-cash-burn (full)
Stacks of banknotes burning down, with the figure under each.

- **Use:** Negative cash flow, money spent ahead of income.
- **Avoid:** Money truly destroyed by a disaster with victims.
- **Feel:** "burning cash" · **Length:** 4 to 12 s
- **Slots:** `TITLE` whose cash; `ITEMS` [{"label":"Tencent","value":13.8,"text":"-13.8bn yuan"}]; `SOURCE` where it comes from

### full-cash-stacks (full)
Full frame. Two to four amounts as stacks of banknote bundles that grow on their words; a red bracket can mark the gap between the last two.

- **Use:** "This much then, this much now" in money: two monthly payments, two prices, a fortune against a wage.
- **Avoid:** Amounts in different units; more than four stacks; percentages (use people-grid or paycheck).
- **Feel:** weight, "see how much more" · **Length:** 5 to 12 s
- **Slots:** `TITLE` what is compared, with units; `ITEMS` [{"label":"At 2.65%","value":1268,"text":"$1,268 a month"}, ...]; `DIFF` optional, e.g. "+$893 every month"; `SOURCE` where the numbers come from

### full-chapter-card (full)
A chapter title card over a slowly drifting picture: the chapter number and title hold for about 2 s, then the card slides away to the chapter's opening picture.

- **Use:** The first scene of every long-form chapter (they match the YouTube chapters). The narration keeps running underneath.
- **Avoid:** Anywhere but a chapter start; more than one per chapter.
- **Feel:** calm, a fresh start · **Length:** the chapter's first line, 4 to 8 s
- **Slots:** `NUMBER` Chapter 1, Chapter 2 ...; `TITLE` the chapter title from script.md; `FILE` assets/... the chapter's opening picture; `MOVE` in, out, left, right, up or down

### full-checklist (full)
A full-frame list that ticks in line by line.

- **Use:** Same as host-checklist, when the list is the whole point and the host would only crowd it.
- **Avoid:** More than six lines.
- **Feel:** clear, ordered · **Length:** 5 to 9 s
- **Slots:** `TITLE` short heading; `ITEMS` 3 to 6 short lines (under 8 words each); `SOURCE` optional source, or an empty string

### full-clip (full)
An archival clip fills the frame, muted under the narration.

- **Use:** Strong footage: crashes, crowds, war, ceremonies, factories.
- **Avoid:** Clips longer than the scene (trim with from); footage that shows something else than what is said.
- **Feel:** documentary · **Length:** about 5 s; set start/end from the narration
- **Slots:** `FILE` assets/... clip logged in assets/index.json; `FROM` seconds into the clip

### full-document (full)
A document scan floats on the backdrop, zooms to a line and gets marked.

- **Use:** The key sentence of a charter, law or letter, big and readable.
- **Avoid:** AI images; documents nobody can read even zoomed in (use a caption with the quote).
- **Feel:** evidence · **Length:** about 5 s; set start/end from the narration
- **Slots:** `FILE` assets/... scan; `FOCUS_BOX` [x, y, w, h] fractions; `MARK_BOX` [x, y, w, h] fractions

### full-domino (full)
A row of dominoes; each falls on its word and hits the next, with its label under it.

- **Use:** A chain of cause and effect, three to six links.
- **Avoid:** Things that merely happened in order; use a timeline.
- **Feel:** "and then, and then" · **Length:** 6 to 14 s
- **Slots:** `TITLE` the chain; `STEPS` ["Rates fall", "Loans get cheap", ...]

### full-donut (full)
A share as a ring that sweeps round, with the figure in the middle.

- **Use:** One to three shares of a whole, when a crowd of icons would be too busy.
- **Avoid:** Small differences, or more than three rings.
- **Feel:** "more than half" · **Length:** 3 to 8 s
- **Slots:** `TITLE` what it is a share of; `ITEMS` [{"label":"Of all trading","value":57,"text":"57%"}]; `SOURCE` where it comes from

### full-end-card (full)
The last 5 to 20 s: frames where YouTube's end-screen video and subscribe button go, with Paige beside them.

- **Use:** The end of every long video, over its last sentence.
- **Avoid:** Anything else in those corners: YouTube draws over them.
- **Feel:** "watch this next" · **Length:** 5 to 20 s
- **Slots:** `TITLE` Next video

### full-estimates-line (full)
Full frame. Several estimates of one thing land as pins on a single number line, then a red bracket shows the range between them.

- **Use:** "Estimates range from X to Y": housing shortages, death tolls, costs of a war, forecasts from different firms.
- **Avoid:** Numbers that measure different things; more than seven points.
- **Feel:** honest, "nobody agrees exactly" · **Length:** 8 to 20 s
- **Slots:** `TITLE` what is estimated; `POINTS` [{"label":"Freddie Mac","value":3.7}, ...]; `UNIT` e.g. " million"; `BRACKET` e.g. "1.8 million apart"; `SOURCE` where the numbers come from

### full-evidence-board (full)
A cork board: photos and paper notes pinned up, red string drawing between them on the words that connect them.

- **Use:** Who is linked to whom: a network of people, firms or money.
- **Avoid:** A simple one-way flow; use full-flow. More than six things.
- **Feel:** "it all connects" · **Length:** 6 to 18 s
- **Slots:** `TITLE` the question; `ITEMS` [{"file":"assets/fit/a_1920.jpg","text":"Name"},{"text":"A note"}]; `LINKS` [{"from":0,"to":1,"label":"paid"}]

### full-evidence-followthrough (full)
Show the actual document, then switch on a spoken cue to a brief explanation of what it means.

- **Use:** A source page or real excerpt followed by a plain-language takeaway. Keep the distinction between the two views clear.
- **Avoid:** AI scans, invented quotations, unreadable full-page scans, or a takeaway that overstates what the source proves.
- **Feel:** evidence before interpretation · **Length:** At least 4 s; leave at least 2 s for each part and allow longer for dense sources.
- **Slots:** `FILE` Existing registered raster scan/excerpt; `TAKEAWAY` One grounded plain-language sentence, not a quotation; `TAKEAWAY_AT` Scene-local spoken cue, with time to read both views

### full-flap-board (full)
Full frame. An airport split-flap board: each row's value flips through letters and lands on its word, on a dark board.

- **Use:** Then-and-now price lists, a run of years and values, a schedule: anything that reads like departures.
- **Avoid:** More than six rows; values over about 12 characters.
- **Feel:** "the board updates" · **Length:** 5 to 12 s
- **Slots:** `TITLE` what the board lists; `ROWS` [{"label":"1963","value":"$17,800"}, ...]; `SOURCE` where the numbers come from

### full-flip-card (full)
A card that turns over on a word: one side, then the other.

- **Use:** Two things that sound alike and are not; a claim and what is true.
- **Avoid:** Long text on either face.
- **Feel:** "turn it over" · **Length:** 3 to 8 s
- **Slots:** `FRONT` {"text":"A bubble in the stocks"}; `BACK` {"text":"A bubble in the technology"}

### full-flipmap (full)
A US map; states pour into colour on their words, with an optional clock running through a night.

- **Use:** A night of results, states flipping, where a race was decided.
- **Avoid:** Maps of results that are not called yet; show them as open.
- **Feel:** - · **Length:** 4 to 20 s
- **Slots:** none

### full-flow (full)
Full frame. A money-flow diagram: boxes for who is involved, arrows that draw on their word, coins travelling along each arrow.

- **Use:** How money moves: buyer to lender to investor, tax to the state, Medicaid recovering from an estate, rent to a landlord.
- **Avoid:** More than five boxes; flows the narration does not walk through.
- **Feel:** "see where the money goes" · **Length:** 6 to 14 s
- **Slots:** `TITLE` what flows; `NODES` [{"label":"Buyer","icon":"person"},{"label":"Bank"}]; `LINKS` [{"from":0,"to":1,"label":"monthly payment"}]; `SOURCE` where it comes from; `LINK_TIMES (optional)` When authoring, add layer.times with scene-local offsets for each spoken transfer. Do not reveal arrows before their narration.

### full-flywheel (full)
A ring of steps, each feeding the next, with coins running round faster and faster.

- **Use:** A self-reinforcing loop: each step makes the next one bigger.
- **Avoid:** A one-way chain; use domino.
- **Feel:** "and round it goes" · **Length:** 6 to 14 s
- **Slots:** `TITLE` the loop; `STEPS` ["IPO soars", "Buyers pile in", "Next IPO bigger"]

### full-funnel (full)
A crowd pouring in at the top of a funnel and almost nobody out of the bottom, with a label per stage.

- **Use:** Lotteries, selection, anything where many go in and few come out.
- **Avoid:** Exact conversion rates: the people in it are an illustration, not a count.
- **Feel:** "almost nobody gets through" · **Length:** 5 to 14 s
- **Slots:** `TITLE` the process; `STAGES` ["Millions apply", "...", "Almost everyone gets nothing"]

### full-gauge (full)
A dial with coloured zones; the needle swings past each value and settles.

- **Use:** Risk, sentiment, how close something is to a limit.
- **Avoid:** A number that needs to be exact; a dial reads as a judgment, so the zones must be the script's words.
- **Feel:** "into the red" · **Length:** 4 to 10 s
- **Slots:** `TITLE` what is measured; `ZONES` [{"to":40,"label":"Calm"},{"to":100,"label":"Mania"}]; `STEPS` [{"value":30,"label":"2021"}, ...]

### full-globe-map (full)
A 3D globe fly-over fills the frame: NASA satellite imagery and terrain, the camera flying from the last place to this one, with pins, labels, routes and countries lighting up on the word. Rendered by agents/globe into assets/clips/globe_<id>.mp4.

- **Use:** Every place in the story: where something happened, a journey (a route), which countries a point is about. Chain them so the video travels from place to place.
- **Avoid:** Empires and borders that no longer exist as regions (modern borders only): use pins and labels for those. Opening on the whole globe every time.
- **Feel:** documentary, travel · **Length:** 4 to 10 s; set start/end from the narration
- **Slots:** `ID` the scene id (the clip is named after it)

### full-history-book (full)
An open book presents two credited pictures. A spoken cue turns the right page.

- **Use:** Connect archival pictures without losing the object or context.
- **Avoid:** An image without legible credit.
- **Feel:** evidence · **Length:** From the aligned beat
- **Slots:** `CLIP` The book clip with credited images and page turns baked in

### full-history-comparison (full)
Reveal two sourced quantities in the order they are spoken.

- **Use:** Compare the same measurement or unit across two named objects.
- **Avoid:** Mixing units or comparing values the narration has not introduced.
- **Feel:** comparison · **Length:** 5–8 seconds
- **Slots:** `TITLE` Shared measure or question; `A_VALUE` First verified quantity; `A_LABEL` First item; `B_VALUE` Second verified quantity; `B_LABEL` Second item

### full-history-evidence (full)
Hold the whole archival object, then stamp its identifier and bring in Paige.

- **Use:** Show a sourced object after an illustrated scene or locator.
- **Avoid:** A stamp or label that implies an unsupported quotation or attribution.
- **Feel:** evidence · **Length:** 6–9 seconds
- **Slots:** `FILE` Local source scan; `SIZE` [width, height] of scan; `IDENTIFIER` Catalogue ID or verified descriptor; `CAPTION` Object and source context; `CREDIT` Source credit and license

### full-history-grain-room (full)
Reference-style room with two supporting actors, a masked prop swap, and a reaction.

- **Use:** Illustrate the grain-room beat, then cut to the relevant source.
- **Avoid:** Using this illustration as evidence or reusing its specific prop action for an unrelated story.
- **Feel:** reenactment · **Length:** From the aligned room beat
- **Slots:** `CLIP` Silent grain-room render from npm run historybuild, timed to screen and reveal cues

### full-history-locator (full)
Wide color terrain, a controlled push, then a single geographic pin.

- **Use:** Show where a new story block takes place.
- **Avoid:** A second locator without a meaningful change in location.
- **Feel:** geography · **Length:** 5–8 seconds
- **Slots:** `TERRAIN` Registered local equirectangular raster, logged in assets/index.json; `BOUNDS` [west, south, east, north] in degrees; `FROM` [longitude, latitude] wide center; `TO` [longitude, latitude] close center; `POINT` [longitude, latitude] anchor; `PLACE` One place label

### full-history-scribe (full)
An illustrated scribe writes a line before the camera moves in to the reed and ink.

- **Use:** Show a general writing action in a sourced discussion of manuscripts.
- **Avoid:** Treating the illustration or marks as a historical scan or quotation.
- **Feel:** reenactment · **Length:** From the aligned beat
- **Slots:** `CLIP` The silent scribe clip rendered to the write and detail cues

### full-house-builder (full)
Full frame. Houses build themselves on a strip of grass: foundation, walls, roof, door and windows, one after another, then a line underneath.

- **Use:** Building beats: a house every 7.5 minutes, housing starts, "build more homes", a development going up.
- **Avoid:** Counting houses exactly (the row is a picture, not a count); more than eight.
- **Feel:** "going up fast" · **Length:** 4 to 8 s
- **Slots:** `TITLE` what is built; `LABEL` the number or line under it

### full-iceberg (full)
An iceberg: labels on the small tip, then the camera dives to the huge mass under the water and its labels pop in.

- **Use:** The visible cost and the hidden ones; the headline and what sits under it.
- **Avoid:** More than six things under the water.
- **Feel:** "that is only the top" · **Length:** 6 to 14 s
- **Slots:** `TITLE` the idea; `ABOVE` ["The price tag"]; `BELOW` ["Interest", "Insurance", ...]

### full-jenga (full)
A tower of labelled blocks landing one by one; it trembles, a block can slide out, and it comes down.

- **Use:** Something built from parts that all depend on each other, then its collapse.
- **Avoid:** Do not pull one block when the point is that no single cause did it: let it fall on its own.
- **Feel:** "it all stood on this" · **Length:** 6 to 18 s
- **Slots:** `TITLE` what the tower is; `BLOCKS` ["bottom block", "next", "top"]

### full-life-timeline (full)
A line draws itself across the frame; a dot, year and label pop in for each event, the last one in the accent colour.

- **Use:** A whole life or a decade in one glance: the 'rise' sentence, the recap at the end of a chapter.
- **Avoid:** More than six events; events with unverified dates.
- **Feel:** overview, momentum · **Length:** 6 to 10 s
- **Slots:** `TITLE` whose life or which period; `EVENTS` 3 to 6 events: [{"year":"1769","label":"born in Corsica"}, ...]; `SOURCE` optional

### full-map-campaign (full)
A full-screen map moves to a region; a dashed march route draws itself through several stops, with a flag at the start and crossed swords at the battle.

- **Use:** A whole campaign in one shot: Italy 1796, Egypt 1798, Russia 1812. The map is modern, so say so for old borders.
- **Avoid:** Campaigns that cross borders you need to show as they were (use regions or a map image).
- **Feel:** epic, journey · **Length:** 7 to 12 s
- **Slots:** `CENTER` [lon, lat]; `WIDTH` degrees; `START` first place; `VIA` list of stops in between (or []); `END` last place; `BATTLE` place of the main battle; `LABEL` short label

### full-map-move (full)
A full-screen map moves from a wide view to a region; countries fill in and get labels. The host can pop up in a corner.

- **Use:** Setting the scene: where a story happens, how big an empire or a crisis was.
- **Avoid:** Old borders (the map is modern): say so, or use a historical map image.
- **Feel:** overview, epic · **Length:** about 5 s; set start/end from the narration
- **Slots:** `FROM_CENTER` [lon, lat]; `FROM_WIDTH` degrees; `TO_CENTER` [lon, lat] or a place name; `TO_WIDTH` degrees; `COUNTRIES` modern country names; `LABEL` label text

### full-myth-fact (full)
Full frame. The popular claim typed in quotes, then struck through with a red pen and a verdict stamp, then what the record shows in a green box.

- **Use:** Every "people say X, the data says Y" beat; the myths a video sets out to test.
- **Avoid:** Calling something a myth the sources do not contradict; attacking who said it.
- **Feel:** "busted" · **Length:** 5 to 10 s
- **Slots:** `CLAIM` the popular claim, short; `FACT` what the record shows, short; `VERDICT` NOT QUITE, FALSE, NOT IN THE DATA ...; `SOURCE` the record

### full-nest (full)
A small amount inside a huge one, true to scale by area: the camera starts on the small one and pulls right back.

- **Use:** A ratio that numbers alone cannot convey: a trillion against six billion.
- **Avoid:** Two amounts of similar size.
- **Feel:** "now pull back" · **Length:** 5 to 10 s
- **Slots:** `TITLE` the comparison; `SMALL` {"label":"Sales","value":6.5,"text":"6.5 billion"}; `BIG` {"label":"Value","value":1000,"text":"1 trillion"}

### full-newspaper-headline (full)
A newspaper front: masthead, rules, date and a headline typed on word by word.

- **Use:** 'The papers said...' beats: a coup reported, a victory announced, a death.
- **Avoid:** Invented headlines presented as real.
- **Feel:** period, news · **Length:** 3 to 6 s
- **Slots:** `PAPER` the real newspaper's name; `DATE` its real date; `HEADLINE` the real headline (or say in the narration that it is a reconstruction); `SUB` optional second line, or an empty string

### full-paycheck (full)
Full frame. A month of pay drawn as a long banknote; the payment bites its share out of it in red, one row per case.

- **Use:** Share-of-income beats: rent or mortgage as a share of pay, taxes, debt service. Two or three rows to compare years.
- **Avoid:** Shares of anything but income; more than four rows.
- **Feel:** personal, "this is your pay" · **Length:** 5 to 12 s
- **Slots:** `TITLE` whose pay, which year; `ROWS` [{"label":"Jan 2021, at 2.65%","share":17}, ...]; `PART` what the red part is, e.g. "the mortgage"; `SOURCE` where the numbers come from

### full-people-grid (full)
Full frame. A percentage as a crowd of 100 people (or houses), the share coloured in; one to three groups side by side.

- **Use:** Any rate about people or households: who owns a home, who votes, who is burdened. "35 of every 100" is easier to picture than 35.2%.
- **Avoid:** Shares under 2% (a single figure says nothing) or over three groups; money amounts.
- **Feel:** human, "that many of us" · **Length:** 5 to 12 s
- **Slots:** `TITLE` what the share is of; `GROUPS` [{"label":"Under 35","value":35.2,"text":"35.2%"}, ...]; `SOURCE` where the numbers come from

### full-phone-alerts (full)
A phone with notifications sliding in and stacking up.

- **Use:** Bad news arriving fast: market falls, breaking stories.
- **Avoid:** Invented wording. Each line must be what the source reported.
- **Feel:** "the phones lit up" · **Length:** 4 to 12 s
- **Slots:** `TITLE` on the phone screen; `ITEMS` [{"from":"Markets","text":"Taiwan down more than 6%"}]; `SOURCE` where it comes from

### full-photo-pile (full)
Photos tossed onto a desk one per beat and left in a pile, always shown whole.

- **Use:** A long passage over one subject: instead of one picture for 20 s, a run of them. Replaces continuation scenes that repeat a picture.
- **Avoid:** Documents (shown whole and flat); sensitive pictures of victims.
- **Feel:** "here is the evidence" · **Length:** 5 to 20 s
- **Slots:** `TITLE` optional line at the top; `PHOTOS` [{"file":"assets/fit/a_1920.jpg","label":"1950"}, ...]

### full-portrait-nametag (full)
A portrait shown whole over a blurred copy of itself, with a name tag that pops in: name, then life years.

- **Use:** Introducing a person for the first time, or the one portrait everything hangs on.
- **Avoid:** Portraits that are not of the person (a later painting is fine, say so in the caption); cropped faces.
- **Feel:** documentary, introduction · **Length:** 4 to 6 s
- **Slots:** `FILE` assets/... portrait (public domain); `NAME` full name as spoken; `YEARS` e.g. 1769 to 1821 (verified)

### full-post (full)
A social post card or a phone call card; the text types on with the voice.

- **Use:** A quoted post or a quote from a call, word for word.
- **Avoid:** Paraphrases; real logos or profile photos.
- **Feel:** - · **Length:** 4 to 20 s
- **Slots:** none

### full-quote-card (full)
The whole frame is a quote in big hand lettering, the words appearing as they are spoken, then the speaker and year.

- **Use:** A documented line someone really said or wrote (a letter, a proclamation, a speech). The best way to let a primary source land.
- **Avoid:** Invented or paraphrased quotes; anything over 30 words (split it).
- **Feel:** quiet, weight · **Length:** 4 to 9 s, as long as the line takes to say
- **Slots:** `QUOTE` the exact documented words, short (under 30 words); `BY` who said or wrote it; `YEAR` year, or the document it comes from

### full-race (full)
A bar chart race: bars grow and overtake each other through recorded periods, with the period huge at the corner.

- **Use:** Who led when: countries, companies, empires over time, with at least three recorded periods.
- **Avoid:** Invented points between the records: only use periods with a recorded figure.
- **Feel:** "and now they overtake" · **Length:** 6 to 16 s
- **Slots:** `TITLE` what is being ranked; `FRAMES` [{"label":"1900","values":{"UK":1,"US":2}}, ...]; `SOURCE` where the figures come from

### full-receipt (full)
Full frame. A sum written out on a till receipt, one line printing on each spoken number, the answer under a rule, then a red stamp.

- **Use:** Every worked sum the narration walks through: price, down payment, loan, monthly payment; a cost broken into parts. One scene in place of a run of counters.
- **Avoid:** Sums the narration does not say step by step; more than seven lines.
- **Feel:** concrete, "do the maths with me" · **Length:** 8 to 20 s (it grows while the voice adds things up)
- **Slots:** `TITLE` what is added up, e.g. "A 393,300 dollar house, 20% down"; `LINES` [{"label":"House","value":"$393,300"},{"label":"20% down","value":"$78,660","op":"-"},{"label":"Loan","value":"$314,640","op":"="}]; `STAMP` optional short result, e.g. "+$893 a month"; `SOURCE` where the numbers come from

### full-road-trip (full)
The video's route as a road trip: a painted road with a signpost per stop; each scene drives the car from the last stop to the next, and the stop's picture pops in as a print.

- **Use:** "The answer runs through A, B, C...": an opening map of the video; chapter recaps; a sequence of events.
- **Avoid:** More than about 7 stops; stops the narration does not name (each scene starts on its stop's word).
- **Feel:** journey, momentum · **Length:** 1.5 to 3 s per stop, one scene per stop with transition cut
- **Slots:** `STOPS` [{"year":"1916","label":"New York zoning code"}, ...]; `FOCUS` this scene's stop, 0 = first

### full-scorecard (full)
A table the viewer keeps coming back to: earlier rows stay filled, the row being read lights up and its cells stamp on.

- **Use:** A comparison made row by row across a video: China and America, then and now. Show it at the end of each chapter.
- **Avoid:** More than about seven rows; long sentences in a cell.
- **Feel:** "one row, filled in" · **Length:** 4 to 12 s
- **Slots:** `TITLE` what is compared; `COLUMNS` ["China", "America"]; `ROWS` [{"label":"Concentration","left":"42%","right":"49%"}]; `SOURCE` where it comes from

### full-seats (full)
A hemicycle of seats; seats flip colour on the words; a majority or two-thirds line.

- **Use:** Seat counts in the Senate or the House, a majority, a veto-override threshold.
- **Avoid:** Projected totals shown as final.
- **Feel:** - · **Length:** 4 to 20 s
- **Slots:** none

### full-source-portrait (full)
Preserves a whole portrait/source photograph inside the frame over its soft fill, with a qualified caption and credit. No automatic crop or camera move.

- **Use:** Identify a person or inspect an image whose complete boundaries matter. Keep head, clothing and contextual details visible.
- **Avoid:** Unrelated portraits as event evidence; guessed identity/date; long decorative holds. Choose a purposeful detail scene when more explanation is needed.
- **Feel:** - · **Length:** 3 to7seconds, authored to narration
- **Slots:** `FILE` Registered source image in assets/; `CAPTION` Source-qualified identity/context; no invented event/date; `CREDIT` Traceable source/version credit

### full-spinning-paper (full)
A newspaper spinning up to the camera and landing, the old film trick; more than one stacks up.

- **Use:** A real headline, word for word, at a turn in the story.
- **Avoid:** Paraphrased headlines. The body columns are grey lines, never invented text.
- **Feel:** "it made the front page" · **Length:** 2 to 6 s
- **Slots:** `PAGES` [{"paper":"Reuters","text":"The real headline","date":"26 Oct 2026"}]

### full-stairs (full)
Steps with a little figure hopping up (or falling down) one step per figure.

- **Use:** A price or a level going one way over several dates.
- **Avoid:** Values that go up and down; use trend-line.
- **Feel:** "one more step up" · **Length:** 5 to 12 s
- **Slots:** `TITLE` what is climbing; `STEPS` [{"label":"1963","value":"$17,800"}, ...]; `SOURCE` where the figures come from

### full-stats-row (full)
Two to four big numbers in a row, each on its own card with a label, popping in one after another.

- **Use:** A set of facts that belong together: troops, losses, years, ranks, money. Every beat that says 'three numbers'.
- **Avoid:** One number alone (use host-money-counter); more than four.
- **Feel:** punchy, factual · **Length:** 5 to 8 s
- **Slots:** `TITLE` what the numbers describe, with year; `ITEMS` 2 to 4 items: [{"value":"60","label":"battles fought"}, ...]. Values are text, written as spoken.; `SOURCE` book or document

### full-then-now-wipe (full)
Two pictures of the same kind of place, then and now: the second wipes in over the first behind a white bar, both held still so the change is clear.

- **Use:** Levittown in the 1950s against a suburb today; a street before and after; an old document against a new one.
- **Avoid:** Two pictures that do not show the same kind of thing.
- **Feel:** "look how it changed" · **Length:** 5 to 9 s (the wipe takes 1.1 s)
- **Slots:** `THEN` assets/... first picture; `NOW` assets/... second picture; `AT` seconds into the scene, on the word that turns to now

### full-ticker (full)
A dark market screen: the line draws itself green going up and red coming down, the readout rolling, a change banner slamming on.

- **Use:** Share prices, indexes, crashes: anything that should feel like a trading floor.
- **Avoid:** Slow social statistics; use trend-line.
- **Feel:** "the screen goes red" · **Length:** 5 to 12 s
- **Slots:** `SYMBOL` the index or share; `POINTS` [{"label":"30 Jun","value":100}, ...]; `SOURCE` where the figures come from

### full-title-drop (full)
The video's question as an animated title: letters drop in one by one and bounce, a row of little icons lands under it (the last one a red question mark), over a blurred picture.

- **Use:** The moment the video states its question (about 20 s in), a chapter that asks a new question, the end-of-video answer.
- **Avoid:** More than about 8 words; using it twice in a row.
- **Feel:** energetic, "here is the question" · **Length:** 3 to 5 s
- **Slots:** `TEXT` the question, 
 for a line break; `FILE` background picture

### full-trend-line (full)
Full frame. A line that draws itself through the recorded points, a dot riding its tip, a note popping up at the peak or the turn.

- **Use:** A rate or price over time (mortgage rates, homeownership 1965 to 2026) when the shape of the change is the story.
- **Avoid:** Fewer than three points (use bars); inventing points between recorded ones.
- **Feel:** "watch it climb, then fall" · **Length:** 6 to 15 s
- **Slots:** `TITLE` what is measured; `POINTS` [{"label":"1965","value":62.9}, ...] only recorded values; `NOTES` [{"i":4,"text":"peak"}]; `SOURCE` series and source

### full-tug-of-war (full)
Two teams on a rope; the flag moves with each figure.

- **Use:** Two sides pulling against each other: buyers and sellers, two countries, a regulator and a market.
- **Avoid:** Claims of who is winning that the record does not support.
- **Feel:** "who is pulling harder" · **Length:** 5 to 12 s
- **Slots:** `TITLE` the contest; `LEFT` one side; `RIGHT` the other side; `STEPS` [{"pos":-0.5,"label":"..."}]

### full-versus (full)
Full-frame tale of the tape with two names and rows of facts.

- **Use:** Same as host-versus when the comparison needs the room.
- **Avoid:** More than five rows.
- **Feel:** contrast, sporty · **Length:** 6 to 9 s
- **Slots:** `TITLE` what is compared; `LEFT` first name; `RIGHT` second name; `ROWS` 3 to 5 rows: [{"left":"army: 100,000","right":"army: 50,000"}, ...]; `SOURCE` book or document

### full-years-of-pay (full)
Full frame. How many units fit into a thing: a row of calendars (years), houses, people or money bags per case, the last one cut to its fraction.

- **Use:** Ratios a viewer must otherwise remember: a house costs 2.85 years of income, a debt is 4 years of tax revenue, one share of a wage.
- **Avoid:** Ratios above about 12 (the row gets too long); plain counts.
- **Feel:** tangible, "that many years of work" · **Length:** 6 to 14 s
- **Slots:** `TITLE` what is measured; `ROWS` [{"label":"1963","value":2.85,"text":"2.85 years"}, ...]; `UNIT` what one icon is, e.g. "one year of family income"; `SOURCE` where the numbers come from

### host-balance (host)
Host beside the board. Two counts on a balance, each a pile of icons; once both are on, the heavier side sinks and a verdict pops in.

- **Use:** Supply against demand, sellers against buyers, two armies, two budgets: when the point is which side outweighs the other.
- **Avoid:** Two values within a few percent (the tilt is invisible); more than two sides.
- **Feel:** tension, "it tips" · **Length:** 5 to 10 s
- **Slots:** `TITLE` what is weighed; `LEFT` left label; `LEFT_VALUE` number; `RIGHT` right label; `RIGHT_VALUE` number; `VERDICT` optional, e.g. "63% more sellers"; `SOURCE` where the numbers come from

### host-bubble (host)
Host beside the board. A balloon inflating with each figure, then bursting with a comic POP.

- **Use:** A boom and bust: a price, a valuation or a mania growing until it pops.
- **Avoid:** A slow decline; anything that did not burst.
- **Feel:** "bigger, bigger, gone" · **Length:** 6 to 14 s
- **Slots:** `TITLE` what is inflating; `STEPS` [{"label":"2023","value":"$1bn","size":1}, ...]; `SOURCE` where the figures come from

### host-calendar-flip (host)
Host beside the board. A tear-off calendar flipping from one year to another, pages flying off, then a line under it.

- **Use:** Time passing: a loan falling due in five years, 24 years of transfers, from 1978 to today.
- **Avoid:** Spans over about 60 years (it flips too fast to read).
- **Feel:** "time passes" · **Length:** 3 to 6 s
- **Slots:** `TITLE` optional heading; `FROM` first year; `TO` last year; `SUB` the line after it lands

### host-cash-burn (host)
Host beside the board. Stacks of banknotes burning down, with the figure under each.

- **Use:** Negative cash flow, money spent ahead of income.
- **Avoid:** Money truly destroyed by a disaster with victims.
- **Feel:** "burning cash" · **Length:** 4 to 12 s
- **Slots:** `TITLE` whose cash; `ITEMS` [{"label":"Tencent","value":13.8,"text":"-13.8bn yuan"}]; `SOURCE` where it comes from

### host-cash-stacks (host)
Host beside the board. Two to four amounts as stacks of banknote bundles that grow on their words; a red bracket can mark the gap between the last two.

- **Use:** "This much then, this much now" in money: two monthly payments, two prices, a fortune against a wage.
- **Avoid:** Amounts in different units; more than four stacks; percentages (use people-grid or paycheck).
- **Feel:** weight, "see how much more" · **Length:** 5 to 12 s
- **Slots:** `TITLE` what is compared, with units; `ITEMS` [{"label":"At 2.65%","value":1268,"text":"$1,268 a month"}, ...]; `DIFF` optional, e.g. "+$893 every month"; `SOURCE` where the numbers come from

### host-chart (host)
Host explains a number while a hand-drawn counter or bar chart grows in the screen box.

- **Use:** Debts, prices, gold reserves, inflation, comparisons over time. Every number needs a source.
- **Avoid:** Numbers without a source (the checker blocks it); more than 6 bars.
- **Feel:** analytical, 'look at this' · **Length:** about 6 s; set start/end from the narration
- **Slots:** `TITLE` what is measured, with units; `DATA` [{label, value}] from the source; `SOURCE` book or dataset, page or table

### host-checklist (host)
Host beside a list that ticks in line by line (marks can be tick, cross, number or dot).

- **Use:** Reforms, terms, causes, demands, a plan's steps: any 'he did A, B and C' sentence. Set mark to cross for failures.
- **Avoid:** More than six lines; whole sentences.
- **Feel:** explaining, ordered · **Length:** 5 to 9 s
- **Slots:** `TITLE` short heading; `ITEMS` 3 to 6 short lines (under 8 words each); `SOURCE` optional source, or an empty string

### host-clip (host)
Host beside a muted archival clip playing in the screen box, like a YouTuber reacting to footage.

- **Use:** Archival footage that supports what the host says: crowds at a bank, factories, ships, speeches.
- **Avoid:** Clips with burned-in logos or text, or modern stock footage (owner: documentary sources only).
- **Feel:** documentary, grounded · **Length:** about 6 s; set start/end from the narration
- **Slots:** `FILE` assets/... clip logged in assets/index.json; `FROM` seconds into the clip to start

### host-close-talk (host)
Tighter framing: the host is bigger and the screen box shows one short card with the key point.

- **Use:** Opinions, a direct line to the viewer, a quick summary, the subscribe line.
- **Avoid:** Long stretches: switch back to B-roll within about 8 s.
- **Feel:** personal, direct · **Length:** about 5 s; set start/end from the narration
- **Slots:** `POINT` the key point in under six words; `SUB` optional smaller second line

### host-document (host)
Host on the right points at a real document scan in the screen box. The page zooms to one line, which gets highlighted or circled.

- **Use:** Charters, treaties, laws, ledgers, letters, newspaper front pages: proof on screen.
- **Avoid:** AI images or anything that is not a real scan (the checker blocks it).
- **Feel:** evidence, revealing · **Length:** about 5 s; set start/end from the narration
- **Slots:** `FILE` assets/... scan logged in assets/index.json; `FOCUS_BOX` [x, y, w, h] of the line, as fractions of the page; `MARK_BOX` [x, y, w, h] of the words to mark

### host-domino (host)
Host beside the board. A row of dominoes; each falls on its word and hits the next, with its label under it.

- **Use:** A chain of cause and effect, three to six links.
- **Avoid:** Things that merely happened in order; use a timeline.
- **Feel:** "and then, and then" · **Length:** 6 to 14 s
- **Slots:** `TITLE` the chain; `STEPS` ["Rates fall", "Loans get cheap", ...]

### host-donut (host)
Host beside the board. A share as a ring that sweeps round, with the figure in the middle.

- **Use:** One to three shares of a whole, when a crowd of icons would be too busy.
- **Avoid:** Small differences, or more than three rings.
- **Feel:** "more than half" · **Length:** 3 to 8 s
- **Slots:** `TITLE` what it is a share of; `ITEMS` [{"label":"Of all trading","value":57,"text":"57%"}]; `SOURCE` where it comes from

### host-estimates-line (host)
Host beside the board. Several estimates of one thing land as pins on a single number line, then a red bracket shows the range between them.

- **Use:** "Estimates range from X to Y": housing shortages, death tolls, costs of a war, forecasts from different firms.
- **Avoid:** Numbers that measure different things; more than seven points.
- **Feel:** honest, "nobody agrees exactly" · **Length:** 8 to 20 s
- **Slots:** `TITLE` what is estimated; `POINTS` [{"label":"Freddie Mac","value":3.7}, ...]; `UNIT` e.g. " million"; `BRACKET` e.g. "1.8 million apart"; `SOURCE` where the numbers come from

### host-evidence-board (host)
Host beside the board. A cork board: photos and paper notes pinned up, red string drawing between them on the words that connect them.

- **Use:** Who is linked to whom: a network of people, firms or money.
- **Avoid:** A simple one-way flow; use full-flow. More than six things.
- **Feel:** "it all connects" · **Length:** 6 to 18 s
- **Slots:** `TITLE` the question; `ITEMS` [{"file":"assets/fit/a_1920.jpg","text":"Name"},{"text":"A note"}]; `LINKS` [{"from":0,"to":1,"label":"paid"}]

### host-flap-board (host)
Host beside the board. An airport split-flap board: each row's value flips through letters and lands on its word, on a dark board.

- **Use:** Then-and-now price lists, a run of years and values, a schedule: anything that reads like departures.
- **Avoid:** More than six rows; values over about 12 characters.
- **Feel:** "the board updates" · **Length:** 5 to 12 s
- **Slots:** `TITLE` what the board lists; `ROWS` [{"label":"1963","value":"$17,800"}, ...]; `SOURCE` where the numbers come from

### host-flip-card (host)
Host beside the board. A card that turns over on a word: one side, then the other.

- **Use:** Two things that sound alike and are not; a claim and what is true.
- **Avoid:** Long text on either face.
- **Feel:** "turn it over" · **Length:** 3 to 8 s
- **Slots:** `FRONT` {"text":"A bubble in the stocks"}; `BACK` {"text":"A bubble in the technology"}

### host-flow (host)
Host beside the board. A money-flow diagram: boxes for who is involved, arrows that draw on their word, coins travelling along each arrow.

- **Use:** How money moves: buyer to lender to investor, tax to the state, Medicaid recovering from an estate, rent to a landlord.
- **Avoid:** More than five boxes; flows the narration does not walk through.
- **Feel:** "see where the money goes" · **Length:** 6 to 14 s
- **Slots:** `TITLE` what flows; `NODES` [{"label":"Buyer","icon":"person"},{"label":"Bank"}]; `LINKS` [{"from":0,"to":1,"label":"monthly payment"}]; `SOURCE` where it comes from; `LINK_TIMES (optional)` When authoring, add layer.times with scene-local offsets for each spoken transfer. Do not reveal arrows before their narration.

### host-flywheel (host)
Host beside the board. A ring of steps, each feeding the next, with coins running round faster and faster.

- **Use:** A self-reinforcing loop: each step makes the next one bigger.
- **Avoid:** A one-way chain; use domino.
- **Feel:** "and round it goes" · **Length:** 6 to 14 s
- **Slots:** `TITLE` the loop; `STEPS` ["IPO soars", "Buyers pile in", "Next IPO bigger"]

### host-funnel (host)
Host beside the board. A crowd pouring in at the top of a funnel and almost nobody out of the bottom, with a label per stage.

- **Use:** Lotteries, selection, anything where many go in and few come out.
- **Avoid:** Exact conversion rates: the people in it are an illustration, not a count.
- **Feel:** "almost nobody gets through" · **Length:** 5 to 14 s
- **Slots:** `TITLE` the process; `STAGES` ["Millions apply", "...", "Almost everyone gets nothing"]

### host-gauge (host)
Host beside the board. A dial with coloured zones; the needle swings past each value and settles.

- **Use:** Risk, sentiment, how close something is to a limit.
- **Avoid:** A number that needs to be exact; a dial reads as a judgment, so the zones must be the script's words.
- **Feel:** "into the red" · **Length:** 4 to 10 s
- **Slots:** `TITLE` what is measured; `ZONES` [{"to":40,"label":"Calm"},{"to":100,"label":"Mania"}]; `STEPS` [{"value":30,"label":"2021"}, ...]

### host-globe-map (host)
Paige beside a 3D globe fly-over in the screen box (agents/globe clip).

- **Use:** When Paige explains while the map moves: a route, a region lighting up.
- **Avoid:** Small details: the box is smaller than the full frame.
- **Feel:** explaining, travel · **Length:** 4 to 8 s; set start/end from the narration
- **Slots:** `ID` the scene id

### host-house-builder (host)
Host beside the board. Houses build themselves on a strip of grass: foundation, walls, roof, door and windows, one after another, then a line underneath.

- **Use:** Building beats: a house every 7.5 minutes, housing starts, "build more homes", a development going up.
- **Avoid:** Counting houses exactly (the row is a picture, not a count); more than eight.
- **Feel:** "going up fast" · **Length:** 4 to 8 s
- **Slots:** `TITLE` what is built; `LABEL` the number or line under it

### host-iceberg (host)
Host beside the board. An iceberg: labels on the small tip, then the camera dives to the huge mass under the water and its labels pop in.

- **Use:** The visible cost and the hidden ones; the headline and what sits under it.
- **Avoid:** More than six things under the water.
- **Feel:** "that is only the top" · **Length:** 6 to 14 s
- **Slots:** `TITLE` the idea; `ABOVE` ["The price tag"]; `BELOW` ["Interest", "Insurance", ...]

### host-jenga (host)
Host beside the board. A tower of labelled blocks landing one by one; it trembles, a block can slide out, and it comes down.

- **Use:** Something built from parts that all depend on each other, then its collapse.
- **Avoid:** Do not pull one block when the point is that no single cause did it: let it fall on its own.
- **Feel:** "it all stood on this" · **Length:** 6 to 18 s
- **Slots:** `TITLE` what the tower is; `BLOCKS` ["bottom block", "next", "top"]

### host-life-timeline (host)
Host beside a timeline that draws itself with a dot per event.

- **Use:** Same as full-life-timeline, with the host walking us along it.
- **Avoid:** More than five events in the smaller box.
- **Feel:** explaining, momentum · **Length:** 6 to 10 s
- **Slots:** `TITLE` whose life or which period; `EVENTS` 3 to 6 events: [{"year":"1769","label":"born in Corsica"}, ...]; `SOURCE` optional

### host-map-battle (host)
Host beside a map: a crossed-swords marker drops on the battle site with its name, and a dashed route shows the march that led there.

- **Use:** A named battle with a place: Toulon, the Pyramids, Austerlitz, Waterloo. One battle per scene.
- **Avoid:** Battles you cannot place on the modern map within a few miles; borders of the time (the map is modern).
- **Feel:** action, place · **Length:** 5 to 8 s
- **Slots:** `CENTER` [lon, lat] of the battle; `WIDTH` degrees of longitude, 3 to 12; `BATTLE` the battle's place (a name from places, or [lon, lat]); `FROM` where the army came from; `LABEL` short label, e.g. Waterloo 1815

### host-map-highlight (host)
Host explains while countries fill in on a map in the screen box, one group after another.

- **Use:** Who ruled what, which countries joined a system (the gold standard, the euro), where a crisis spread.
- **Avoid:** Old empires whose borders differ from modern ones: use a historical map image instead, or say the borders are modern.
- **Feel:** explaining, overview · **Length:** about 5 s; set start/end from the narration
- **Slots:** `COUNTRIES_1` first group of modern country names; `COUNTRIES_2` optional second group; `CENTER` [lon, lat]; `WIDTH` degrees of longitude

### host-map-route (host)
Host on the left explains while a route draws itself between two places on a map in the screen box, with pins.

- **Use:** Trade routes, treasure fleets, invasions, money moving from one country to another.
- **Avoid:** When the places are not the point of the line.
- **Feel:** explaining, journey · **Length:** about 6 s; set start/end from the narration
- **Slots:** `FROM` start place (city or country, or add it to places); `TO` end place; `CAPTION` optional, under six words; `CENTER` [lon, lat] between the two places; `WIDTH` degrees of longitude to show, about 1.5x the distance

### host-money-counter (host)
Host beside the screen box while one big sum counts up (or down) to the figure the narration says, with its source in small print.

- **Use:** A debt, a bank's capital, a loss, a reserve: the single number that matters in a line. The series' most common hard specific.
- **Avoid:** Rounding the recorded figure for drama; a number the narration doesn't say (F02); more than one number (use host-chart bars).
- **Feel:** weight, 'look at this number' · **Length:** the time the number is said, plus about a second
- **Slots:** `TITLE` what the number is, with year of the money (e.g. Federal debt, 1790 dollars); `TO` the figure as a number; `PREFIX` $ or another currency sign, or empty; `SUFFIX` e.g. ' million', or empty; `DECIMALS` 0 unless the narration says the cents; `SOURCE` book or document, page or table

### host-myth-fact (host)
Host beside the board. The popular claim typed in quotes, then struck through with a red pen and a verdict stamp, then what the record shows in a green box.

- **Use:** Every "people say X, the data says Y" beat; the myths a video sets out to test.
- **Avoid:** Calling something a myth the sources do not contradict; attacking who said it.
- **Feel:** "busted" · **Length:** 5 to 10 s
- **Slots:** `CLAIM` the popular claim, short; `FACT` what the record shows, short; `VERDICT` NOT QUITE, FALSE, NOT IN THE DATA ...; `SOURCE` the record

### host-nest (host)
Host beside the board. A small amount inside a huge one, true to scale by area: the camera starts on the small one and pulls right back.

- **Use:** A ratio that numbers alone cannot convey: a trillion against six billion.
- **Avoid:** Two amounts of similar size.
- **Feel:** "now pull back" · **Length:** 5 to 10 s
- **Slots:** `TITLE` the comparison; `SMALL` {"label":"Sales","value":6.5,"text":"6.5 billion"}; `BIG` {"label":"Value","value":1000,"text":"1 trillion"}

### host-newspaper-headline (host)
Host beside a newspaper front whose headline types on.

- **Use:** Same as full-newspaper-headline, with the host reacting.
- **Avoid:** Invented headlines presented as real.
- **Feel:** period, reaction · **Length:** 4 to 7 s
- **Slots:** `PAPER` the real newspaper's name; `DATE` its real date; `HEADLINE` the real headline (or say in the narration that it is a reconstruction); `SUB` optional second line, or an empty string

### host-original-flow (host)
Clothed original Paige beside a source-labelled money-flow board, with narration-timed transfer arrows.

- **Use:** Explain a real sequence of transfers in a project using hostArt original. Keep source and labels on the board.
- **Avoid:** Legacy pose keys, held contact, unsupported exact pointing, or an arrow that is not supported by the narration and evidence.
- **Feel:** "see where the money goes" · **Length:** 6 to 14 s
- **Slots:** `TITLE` what flows; `NODES` [{"label":"Buyer","icon":"person"},{"label":"Bank"}]; `LINKS` [{"from":0,"to":1,"label":"monthly payment"}]; `SOURCE` where it comes from; `LINK_TIMES (optional)` When authoring, add layer.times with scene-local offsets for each spoken transfer. Do not reveal arrows before their narration.; `EPISODE SETTING (optional)` Set hostArt to original at the episode level for the clothed Paige mode; legacy projects stay classic.

### host-painting (host)
Host beside a public-domain painting or engraving that slowly pans in the screen box.

- **Use:** Introducing a person, a place or an event with a period picture.
- **Avoid:** Pictures whose subject is not what the narration is about.
- **Feel:** storytelling · **Length:** about 6 s; set start/end from the narration
- **Slots:** `FILE` assets/... picture logged in assets/index.json; `MOVE` in, out, left, right, up or down

### host-paycheck (host)
Host beside the board. A month of pay drawn as a long banknote; the payment bites its share out of it in red, one row per case.

- **Use:** Share-of-income beats: rent or mortgage as a share of pay, taxes, debt service. Two or three rows to compare years.
- **Avoid:** Shares of anything but income; more than four rows.
- **Feel:** personal, "this is your pay" · **Length:** 5 to 12 s
- **Slots:** `TITLE` whose pay, which year; `ROWS` [{"label":"Jan 2021, at 2.65%","share":17}, ...]; `PART` what the red part is, e.g. "the mortgage"; `SOURCE` where the numbers come from

### host-people-grid (host)
Host beside the board. A percentage as a crowd of 100 people (or houses), the share coloured in; one to three groups side by side.

- **Use:** Any rate about people or households: who owns a home, who votes, who is burdened. "35 of every 100" is easier to picture than 35.2%.
- **Avoid:** Shares under 2% (a single figure says nothing) or over three groups; money amounts.
- **Feel:** human, "that many of us" · **Length:** 5 to 12 s
- **Slots:** `TITLE` what the share is of; `GROUPS` [{"label":"Under 35","value":35.2,"text":"35.2%"}, ...]; `SOURCE` where the numbers come from

### host-phone-alerts (host)
Host beside the board. A phone with notifications sliding in and stacking up.

- **Use:** Bad news arriving fast: market falls, breaking stories.
- **Avoid:** Invented wording. Each line must be what the source reported.
- **Feel:** "the phones lit up" · **Length:** 4 to 12 s
- **Slots:** `TITLE` on the phone screen; `ITEMS` [{"from":"Markets","text":"Taiwan down more than 6%"}]; `SOURCE` where it comes from

### host-photo-pile (host)
Host beside the board. Photos tossed onto a desk one per beat and left in a pile, always shown whole.

- **Use:** A long passage over one subject: instead of one picture for 20 s, a run of them. Replaces continuation scenes that repeat a picture.
- **Avoid:** Documents (shown whole and flat); sensitive pictures of victims.
- **Feel:** "here is the evidence" · **Length:** 5 to 20 s
- **Slots:** `TITLE` optional line at the top; `PHOTOS` [{"file":"assets/fit/a_1920.jpg","label":"1950"}, ...]

### host-post (host)
A social post card in Paige's screen box.

- **Use:** A short quoted post beside Paige.
- **Avoid:** Paraphrases; real logos.
- **Feel:** - · **Length:** 4 to 20 s
- **Slots:** none

### host-price-compare (host)
Host beside two bars side by side: what one thing was worth against the other (paper against silver, a share's down payment against its price, before against after).

- **Use:** Every 'this cost X, then Y' beat; 40 paper dollars for 1 silver dollar; $25 down on a $400 share.
- **Avoid:** Converting old money to today's money unless the source gives the conversion; more than two bars (use host-chart).
- **Feel:** contrast, 'see the gap' · **Length:** about 5 s
- **Slots:** `TITLE` what is compared, with units and year; `A_LABEL` first thing; `A` its value; `B_LABEL` second thing; `B` its value; `SOURCE` book or document, page or table

### host-quote (host)
Host beside a screen box that types a quote word by word, then the speaker.

- **Use:** Same as full-quote-card, when the host should react to the line (a raised eyebrow, a nod).
- **Avoid:** Long quotes; fake quotes.
- **Feel:** reaction, wry · **Length:** 4 to 8 s
- **Slots:** `QUOTE` the exact documented words, short (under 30 words); `BY` who said or wrote it; `YEAR` year, or the document it comes from

### host-race (host)
Host beside the board. A bar chart race: bars grow and overtake each other through recorded periods, with the period huge at the corner.

- **Use:** Who led when: countries, companies, empires over time, with at least three recorded periods.
- **Avoid:** Invented points between the records: only use periods with a recorded figure.
- **Feel:** "and now they overtake" · **Length:** 6 to 16 s
- **Slots:** `TITLE` what is being ranked; `FRAMES` [{"label":"1900","values":{"UK":1,"US":2}}, ...]; `SOURCE` where the figures come from

### host-receipt (host)
Host beside the board. A sum written out on a till receipt, one line printing on each spoken number, the answer under a rule, then a red stamp.

- **Use:** Every worked sum the narration walks through: price, down payment, loan, monthly payment; a cost broken into parts. One scene in place of a run of counters.
- **Avoid:** Sums the narration does not say step by step; more than seven lines.
- **Feel:** concrete, "do the maths with me" · **Length:** 8 to 20 s (it grows while the voice adds things up)
- **Slots:** `TITLE` what is added up, e.g. "A 393,300 dollar house, 20% down"; `LINES` [{"label":"House","value":"$393,300"},{"label":"20% down","value":"$78,660","op":"-"},{"label":"Loan","value":"$314,640","op":"="}]; `STAMP` optional short result, e.g. "+$893 a month"; `SOURCE` where the numbers come from

### host-scorecard (host)
Host beside the board. A table the viewer keeps coming back to: earlier rows stay filled, the row being read lights up and its cells stamp on.

- **Use:** A comparison made row by row across a video: China and America, then and now. Show it at the end of each chapter.
- **Avoid:** More than about seven rows; long sentences in a cell.
- **Feel:** "one row, filled in" · **Length:** 4 to 12 s
- **Slots:** `TITLE` what is compared; `COLUMNS` ["China", "America"]; `ROWS` [{"label":"Concentration","left":"42%","right":"49%"}]; `SOURCE` where it comes from

### host-seats (host)
A hemicycle of seats in Paige's screen box.

- **Use:** Seat counts beside Paige.
- **Avoid:** Projected totals shown as final.
- **Feel:** - · **Length:** 4 to 20 s
- **Slots:** none

### host-spinning-paper (host)
Host beside the board. A newspaper spinning up to the camera and landing, the old film trick; more than one stacks up.

- **Use:** A real headline, word for word, at a turn in the story.
- **Avoid:** Paraphrased headlines. The body columns are grey lines, never invented text.
- **Feel:** "it made the front page" · **Length:** 2 to 6 s
- **Slots:** `PAGES` [{"paper":"Reuters","text":"The real headline","date":"26 Oct 2026"}]

### host-stairs (host)
Host beside the board. Steps with a little figure hopping up (or falling down) one step per figure.

- **Use:** A price or a level going one way over several dates.
- **Avoid:** Values that go up and down; use trend-line.
- **Feel:** "one more step up" · **Length:** 5 to 12 s
- **Slots:** `TITLE` what is climbing; `STEPS` [{"label":"1963","value":"$17,800"}, ...]; `SOURCE` where the figures come from

### host-stats-row (host)
Host beside two to four number cards that pop in one by one.

- **Use:** Same as full-stats-row, with the host pointing along as each number lands.
- **Avoid:** One number alone; unsourced numbers.
- **Feel:** explaining, factual · **Length:** 5 to 8 s
- **Slots:** `TITLE` what the numbers describe, with year; `ITEMS` 2 to 4 items: [{"value":"60","label":"battles fought"}, ...]. Values are text, written as spoken.; `SOURCE` book or document

### host-ticker (host)
Host beside the board. A dark market screen: the line draws itself green going up and red coming down, the readout rolling, a change banner slamming on.

- **Use:** Share prices, indexes, crashes: anything that should feel like a trading floor.
- **Avoid:** Slow social statistics; use trend-line.
- **Feel:** "the screen goes red" · **Length:** 5 to 12 s
- **Slots:** `SYMBOL` the index or share; `POINTS` [{"label":"30 Jun","value":100}, ...]; `SOURCE` where the figures come from

### host-trend-line (host)
Host beside the board. A line that draws itself through the recorded points, a dot riding its tip, a note popping up at the peak or the turn.

- **Use:** A rate or price over time (mortgage rates, homeownership 1965 to 2026) when the shape of the change is the story.
- **Avoid:** Fewer than three points (use bars); inventing points between recorded ones.
- **Feel:** "watch it climb, then fall" · **Length:** 6 to 15 s
- **Slots:** `TITLE` what is measured; `POINTS` [{"label":"1965","value":62.9}, ...] only recorded values; `NOTES` [{"i":4,"text":"peak"}]; `SOURCE` series and source

### host-tug-of-war (host)
Host beside the board. Two teams on a rope; the flag moves with each figure.

- **Use:** Two sides pulling against each other: buyers and sellers, two countries, a regulator and a market.
- **Avoid:** Claims of who is winning that the record does not support.
- **Feel:** "who is pulling harder" · **Length:** 5 to 12 s
- **Slots:** `TITLE` the contest; `LEFT` one side; `RIGHT` the other side; `STEPS` [{"pos":-0.5,"label":"..."}]

### host-versus (host)
Tale of the tape: two names at the top, rows of facts below that appear one by one.

- **Use:** Two armies, two rulers, two economies, before and after: any head-to-head the narration sets up.
- **Avoid:** Comparisons that are really about one number each (use host-price-compare).
- **Feel:** contrast, sporty · **Length:** 6 to 9 s
- **Slots:** `TITLE` what is compared; `LEFT` first name; `RIGHT` second name; `ROWS` 3 to 5 rows: [{"left":"army: 100,000","right":"army: 50,000"}, ...]; `SOURCE` book or document

### host-years-of-pay (host)
Host beside the board. How many units fit into a thing: a row of calendars (years), houses, people or money bags per case, the last one cut to its fraction.

- **Use:** Ratios a viewer must otherwise remember: a house costs 2.85 years of income, a debt is 4 years of tax revenue, one share of a wage.
- **Avoid:** Ratios above about 12 (the row gets too long); plain counts.
- **Feel:** tangible, "that many years of work" · **Length:** 6 to 14 s
- **Slots:** `TITLE` what is measured; `ROWS` [{"label":"1963","value":2.85,"text":"2.85 years"}, ...]; `UNIT` what one icon is, e.g. "one year of family income"; `SOURCE` where the numbers come from

### kinetic-hook (kinetic)
The narration's key words type onto the screen, one word per spoken word, with one or two words in the accent colour.

- **Use:** Cold opens, a punchline, a quote, the one sentence the viewer must remember.
- **Avoid:** More than about 15 words; anything that needs a picture.
- **Feel:** punchy, dramatic · **Length:** about 3 s; set start/end from the narration
- **Slots:** `TEXT` the exact words the voice says in this scene; `EMPHASIS` one or two words to colour

### stage-compare (stage)
Two pictures side by side as paper prints, each with a label underneath; the right one slides in on its word.

- **Use:** Any contrast the narration draws: north vs south, the US side vs the Mexican side, then vs now, rich vs poor.
- **Avoid:** Pictures that don't really show the two things compared.
- **Feel:** contrast, documentary · **Length:** 4 to 8 s
- **Slots:** `LEFT` left picture (paper print via agents/prep); `RIGHT` right picture; `LABELS` one short label each

### stage-cutout-explain (stage)
The host stands beside one or two photo cutouts (made with agents/cutout) that pop in, like a paper collage.

- **Use:** Showing a real object or building next to the host: a coin, a bank building, a ship, a gold bar.
- **Avoid:** Cutouts of people presented as photos of someone else.
- **Feel:** collage, explaining · **Length:** about 5 s; set start/end from the narration
- **Slots:** `CUTOUT` assets/cutouts/....png; `CUTOUT_H` height in px, about 500

### stage-history-action (stage)

One illustrated set with a moving prop and wide, medium and detail camera cues.

- **Use** for physical actions where the same set and screen direction carry across framings.
- **Length** is about 6 to 9 seconds. Use [History templates in production](../docs/HISTORY_PRODUCTION.md#native-action-template) to bind moves to narration.

### stage-paper-print (stage)
A portrait or painting as a paper print (torn white border, soft shadow) pops onto a heavily blurred copy of itself. The picture is shown whole, never cropped.

- **Use:** Introducing a real person with a period portrait, or a painting of a place or event that deserves the full frame.
- **Avoid:** Wide landscapes and maps (use full-broll-image or a map), and pictures under about 700 px tall.
- **Feel:** documentary, collage · **Length:** 4 to 8 s; set start/end from the narration
- **Slots:** `PRINT` assets/paper/<name>.png, made by: python agents/prep/prep.py print <project> assets/images/<name>.jpg; `BLURRED` the same picture, a sized copy from agents/prep fit (assets/fit/<name>_1920.jpg); `CAPTION` who or what it is, as the narration names it

### stage-talking-closeup (stage)
The camera punches in on the host for a few seconds while the set or image behind keeps moving, then pulls back.

- **Use:** A reaction or aside in the middle of a story scene: 'and that was a terrible idea'.
- **Avoid:** Holding the close-up longer than about 4 s.
- **Feel:** personal, comic timing · **Length:** about 5 s; set start/end from the narration
- **Slots:** `BACKGROUND` optional background image

### stage-timeline (stage)
Dates pop in along a line from left to right, each with a short label, on the words that say them.

- **Use:** A run of dates the narration lists: independence years, coups, crises.
- **Avoid:** More than five dates (too small on a phone).
- **Feel:** overview, history · **Length:** 5 to 10 s
- **Slots:** `EVENTS` 2 to 5 (date, label) pairs

### stage-two-characters (stage)
Two characters act out a moment on the theme backdrop: a deal, a demand, a refusal. One talks, the other reacts.

- **Use:** Story beats between historical figures: a king asks a banker for a loan, a creditor demands payment.
- **Avoid:** Facts that need proof on screen (use a document or chart instead).
- **Feel:** story, comic · **Length:** about 5 s; set start/end from the narration
- **Slots:** `LEFT_LOOK` look of the left character; `RIGHT_LOOK` look of the right character; `PROP` optional prop for the right character

## Themes (6)

Pick one per video (propose it in plan.md; the owner approves). A scene can switch theme, e.g. `"theme": "whiteboard"` for an explainer moment. Override parts with `{"base": "parchment", "accent": "#8b1e1e"}`.

| Theme | Look | Use for |
|---|---|---|
| `chalkboard` | Charcoal grey with chalk lines. Neutral, classroom feel. | Explaining a mechanism: how interest works, how a bank creates money. |
| `gilded` | Dark green-black with gold. Wealth, empires at their peak, gold standard. | Golden ages, treasure fleets, gold reserves, empires. |
| `ledger-night` | Deep navy paper with a warm glow in the middle. Calm, serious, 'secret history of money'. | Central banks, debt, finance history, most narration. |
| `parchment` | Light cream parchment with brown ink. Old documents, treaties, the age of sail. | 1500s to 1800s, explainer moments, document-heavy sections. |
| `war-ember` | Near-black red with an ember glow. Tense and heavy. | Wars, collapses, hyperinflation, crashes. |
| `whiteboard` | Plain white, classic MS Paint. Light and clear. | Short explainer moments, the original MS Paint look, comedy beats. |

## Poses (30)

`"pose": "explain"` on a character, or in a key: `{"at": 2, "pose": "point"}`. Each pose sets a face; keys can change one face part.

| Pose | Emotion | Face | Use | Avoid |
|---|---|---|---|---|
| `stand` | neutral, calm | line, dot | The default. Listening, waiting, between two bigger poses, any line that needs no acting. | Holding it for a whole long scene with nothing else moving: add a pose change or a camera move. |
| `happy` | pleased, friendly | smile, flat brows | Greeting the viewer, good news, a deal that worked. | Bad news or a serious line about deaths, debt or ruin. |
| `wave` | hello, goodbye | smile, raised brows | Greeting the viewer at the start, waving goodbye at the end. Add the wave gesture for the moving hand. | The middle of a serious explanation. |
| `explain` | calm, teaching | line, flat brows | The host's main talking pose: open hand out in front while explaining. Good for most narration in host scenes. | Big reveals (use present or pointUp) and emotional lines. |
| `gesture` | showing, inviting | line, flat brows | Host turns a hand toward the screen box: 'look at this map', 'here is the document'. | When nothing is on screen to look at. |
| `point` | direct, accusing or precise | flat brows | Pointing at one exact thing: a pin, a line in a document, another character ('him'). | General explaining. A straight arm held for long looks stiff; switch back to explain. |
| `pointUp` | idea, rule, 'one more thing' | raised brows | Making a key point, stating a rule, 'here is the trick'. | More than once or twice a minute: it loses its punch. |
| `count` | listing, precise | flat brows | Listing reasons or steps: hand raised in front of the chest. | Lines that are not a list. |
| `shrug` | unsure, 'who knows', mild irony | frown, raised brows | When sources disagree, when nobody knows, or a dry joke. | Facts we are sure of. |
| `cheer` | triumph, celebration | grin, raised brows | A victory, a fortune made, a boom. | The host during serious history. Use on side characters. |
| `hipsHands` | confident, proud, smug | smile, flat brows | A powerful person showing off: a king, a banker after a win. | Victims or worried people. |
| `armsCrossed` | doubtful, stubborn, unimpressed | line, skeptical brows | Refusing a loan, not believing a promise, a creditor waiting. | Friendly or explaining lines. |
| `handsBehind` | formal, patient, in control | line, flat brows | An official, a general or a banker standing in state; the host listening. | Action moments. |
| `think` | thinking, scheming, wondering | line, dot, skeptical brows | A question to the viewer, a plan forming, 'but why?'. | Lines that already give the answer. |
| `shocked` | shock, disbelief | o, wide, raised brows | A crash, a betrayal, a huge number. Short: hold it under 2 seconds, then settle. | Long holds, or more than once a minute. |
| `nervous` | worried, guilty, under pressure | frown, wide, worried brows | A debtor before the bank, a king who cannot pay, a run on the bank. | Calm explaining. |
| `sad` | loss, defeat | frown, sad, sad brows | Ruin, bankruptcy, people losing savings. | Played for laughs when real people died; keep it quiet and short. |
| `angry` | anger, outrage | shout, angry, angry brows | Riots, a betrayed partner, a king refusing to pay. | The host, except for a rare joke. |
| `fist` | protest, defiance | shout, angry, angry brows | Crowds protesting, revolution, strikes. | Calm scenes. |
| `present` | reveal, 'ta-da' | smile, raised brows | Holding up an object to show it: a coin, a banknote, a charter. Pair with hold. | Without a prop or a screen to reveal. |
| `offer` | giving, paying, bargaining | flat brows | Handing over money or a document, making a deal. | When nobody is there to receive it. |
| `facepalm` | embarrassed, 'what a mistake' | frown, closed, sad brows | An obvious blunder: printing too much money, a doomed plan. | Tragedies. |
| `laugh` | amused, mocking | grin, closed, raised brows | A villain laughing at a victim, a banker counting profit. | The host laughing at victims. |
| `lookUp` | awe, looking at something big | o, raised brows | Looking at a tower of debt, a huge building, a number rising above. | When nothing is above the character. |
| `bow` | respect, submission | flat brows | Before a king or a banker, asking for a loan. | Long holds. |
| `sneaky` | scheming, secret | grin, angry brows | Secret deals, smuggling, insider trading. | Honest characters. |
| `sit` | settled, waiting |  | At a desk or table (place a table object), in a meeting. Lower the character's y to the seat. | Without something to sit on. |
| `kneel` | begging, defeated, loyal | worried brows | Begging for mercy or money, surrender, swearing loyalty. | The host. |
| `open` | open, explaining | line, dot | The host explaining with both hands open toward the screen box or the viewer. | Big reveals (use present or point). |
| `weigh` | weighing, questioning | line, dot, raised brows | "On one hand... on the other": both forearms up in front, palms up. The forward version of a shrug for the host. | Holding it long; settle back to explain. |

## Gestures

Short movements on top of a pose, in a key with a `dur`: `{"at": 3, "gesture": "nod", "dur": 1}`. Keep them rare (C04), and no wave, bounce or tremble on the host (C05).

| Gesture | What | Use | Longest |
|---|---|---|---|
| `nod` | Small nods. | Agreeing, 'exactly', confirming a fact. | 2 s |
| `shake` | Small head shakes. | 'No', disapproval, a plan that will fail. | 1.5 s |
| `tilt` | Head tilts to one side and stays. | Curiosity, a question, 'hmm'. | any |
| `beat` | The front hand gives small beats, like speakers do on stressed words. | Emphasis on one or two important words. | 2 s |
| `wave` | Waving hand. Use with the wave pose. | Hello or goodbye. | 2 s |
| `bounce` | Small happy hops. | Excitement, celebration. Side characters. | 1.5 s |
| `tremble` | A slight tremble. | Fear or cold, briefly. Avoid on the host. | 1 s |

## Faces

Change one part in a key: `{"at": 1.5, "brows": "raised"}`. The mouth moves by itself while a character talks.

**mouth:** `line` Neutral, closed. · `smile` Friendly, pleased. · `frown` Unhappy, worried. · `o` Surprised, 'oh'. · `grin` Big toothy grin: scheming or delighted. · `shout` Wide open: shouting, angry.

**eyes:** `dot` Normal. Blinks by itself. · `wide` Shocked or scared. · `closed` Laughing, embarrassed, asleep. · `angry` Narrowed with a slant. · `sad` Drooping.

**brows:** `none` No brows: the classic stickman look. · `flat` Calm, attentive. · `raised` Surprise, interest, 'aha'. · `angry` Angry or determined. · `sad` Sad. · `worried` Anxious, guilty. · `skeptical` One brow up: doubt, 'really?'.

## Looks (14)

`"look": "banker"`. Keep one real person in one look for the whole video. The host is `mascot`.

| Look | Role | Wears | Use | Avoid |
|---|---|---|---|---|
| `paige` | The host of every Paige Studio video. Explains to the viewer, reacts, points at the screen. | ponytail hair, coat, glasses, scarf | Every host scene, talking close-ups, and as the viewer's guide inside story scenes. | Playing a historical person. She is always herself. |
| `mascot` | The original MS Paint stick host (kept as a spare character; Paige is the host here). Explains to the viewer, reacts, points at the screen. | tophat, monocle, scarf | Every host scene, talking close-ups, and as the viewer's guide inside story scenes. | Playing a historical person. He is always himself. |
| `plain` | Anybody: an ordinary citizen, a saver, a worker, a crowd member. |  | Crowds and 'regular people' lines. Give a crowd a mix of plain, woman and peasant. | Named historical figures who need a recognisable costume. |
| `banker` | A banker, financier or lender from about 1700 to 1930. | tophat, mustache, scarf | Bank of England directors, Rothschilds-era lenders, Wall Street before 1930. | Modern bankers (use president with a different outfit colour). |
| `king` | A king or emperor. | crown, cape, beard | Any monarch who borrows, taxes or defaults. Name them with a caption. | Queens (use queen) and presidents. |
| `queen` | A queen or empress. | crown, long hair, dress | Female monarchs: Elizabeth I, Isabella of Castile, Victoria. |  |
| `peasant` | A poor worker, peasant or labourer before 1900. | cap, scarf | People paying taxes, losing savings, rioting. | Modern workers. |
| `farmer` | A farmer or field worker. | straw, scarf | Harvests, land, grain prices, rural debt. | City scenes. |
| `woman` | An ordinary woman, any era. | bun hair, dress | Savers, shoppers, crowds, households. | Royalty (use queen). |
| `merchant` | A trader from the Middle East, India or the Silk Road. | turban, robe, beard | Trade routes, bazaars, spice and silk trade, Ottoman lenders. | European merchants (use banker or noble). |
| `soldier` | A soldier from about 1650 to 1820. | tricorn, scarf | Wars paid for with debt, armies that need wages. Hold a musket. | Modern wars (use modernSoldier). |
| `modernSoldier` | A soldier from 1914 onwards. | helmet, coat | World wars, war bonds, modern conflicts. | Wars before 1900. |
| `noble` | An aristocrat, minister or courtier, 1600s to 1700s. | wig hair, scarf | Finance ministers, John Law era Paris, members of parliament. | After 1800. |
| `president` | A modern leader, official or central banker in a suit. | coat | Presidents, Fed chairs, treasury secretaries, after 1900. | Before 1850. |

## Props (held)

`"hold": {"front": "coin"}` on a character or in a key (`null` puts it away).

| Prop | What | Use | Avoid |
|---|---|---|---|
| `moneybag` | A sack with a $ on it. | Wealth, a loan handed over, savings, a bribe. | Exact sums (add a caption). |
| `coin` | One gold coin. | Coinage, silver and gold standards, a single payment. |  |
| `banknote` | A green paper note. | Paper money, printing money, inflation. | Before paper money existed in that place. |
| `goldBar` | A gold ingot. | Gold reserves, the gold standard, bullion shipments. |  |
| `scroll` | A rolled-out paper with lines. | A charter, decree, treaty or loan contract. | When a real scan of the document exists: show the document layer instead. |
| `bond` | A certificate with a seal. | Government bonds, shares, IOUs, war bonds. |  |
| `ledger` | An open account book. | Bookkeeping, debts recorded, the bank's books. |  |
| `key` | A big old key. | Control of the vault, the bank, the treasury. |  |
| `quill` | A feather pen. | Signing a deal or a law. | After about 1850 (pens). |
| `sword` | A sword. | Conquest, war, force behind money. |  |
| `musket` | A long gun. | Soldiers 1600 to 1850. | Modern wars. |
| `cane` | A walking cane. | A rich gentleman, a banker strolling. |  |
| `flag` | A red flag on a pole. | A nation, a claim, a revolution. | Pretending to be a specific real flag. |
| `torch` | A burning torch. | Riots, revolution, exploration at night. |  |

## Objects (stage scenes)

`"objects": [{"kind": "bank", "x": 1500, "scale": 1, "at": 0.5}]`. x and y are the bottom centre. Anything not here: ask the owner for a picture to cut out, or for a new object.

| Object | What | Use | Size at scale 1 |
|---|---|---|---|
| `bank` | A bank with columns, steps and BANK on the front. | Any bank or treasury building, a run on the bank. | about 520 x 420 at scale 1 |
| `palace` | A palace with towers and a flag. | A royal court, the king's treasury, government. | about 640 x 460 |
| `house` | A small house. | Ordinary families, mortgages, savings. | about 260 x 260 |
| `factory` | A factory with chimneys and smoke. | Industry, the industrial revolution, wartime production. | about 560 x 380 |
| `ship` | A sailing ship. | Trade, treasure fleets, the East India companies, navies. | about 520 x 470 |
| `chest` | A treasure chest full of gold. open: false closes it. | Treasure, reserves, plunder. | about 240 x 170 |
| `goldPile` | A stack of gold bars. | Gold reserves, bullion, wealth piling up. | about 300 x 150 |
| `coinStack` | Stacks of coins. count: 1 to 6 stacks. | Money growing, interest, comparing sums side by side. | about 60 wide per stack |
| `table` | A wooden table. | Negotiations, counting money, signing. Pair with sit. | about 420 x 180 |
| `vault` | A round vault door. | Reserves, secrecy, locked-up money. | about 360 x 360 |
| `cannon` | A cannon on wheels. | War, naval power, sieges. | about 300 x 160 |
| `tree` | A round tree. | Countryside, filling an outdoor set. | about 220 x 320 |

## Other values

| Field | Values |
|---|---|
| layout | stage, host, full, kinetic |
| layer | image, document, video, map, chart, card, quote, stats, list, timeline, versus, headline, receipt, cash, people, paycheck, units, scale, spread, title, road, flow, trend, flap, myth, build, calendar, bubble, ticker, domino, gauge, iceberg, race, stairs, chapter, pile, board, jenga, nest, donut, funnel, loop, burn, flip, alerts, press, tug, endcard, scorecard, flipmap, seats, called, post |
| image `move` | in, out, left, right, up, down, none, or {"from": [x, y, zoom], "to": [x, y, zoom]} |
| document mark `type` | circle, underline, highlight, box, cross |
| chart | counter, bars, line |
| layer `enter` (how a layer replaces the one before) | fade, slide, cut, wipe (default slide: the new layer pushes the old one out sideways in under half a second) |
| cutout `enter` | pop, slide-left, slide-right, slide-up, drop, fade, none |
| cutout `exit` | pop, slide-left, slide-right, slide-down, fade, none |
| `grade` (pictures and clips) | none, warm, sepia, bw |
| stage background `preset` | white, outdoor, room, night, desert, sea, stage, none |

## Colours

Use `"accent"` or `"accent2"` (the theme's colours) wherever you can, so a change of theme recolours the scene. Otherwise a palette name or a hex code like `"#c0392b"`.

`black` #000000 · `gray` #808080 · `maroon` #800000 · `olive` #808000 · `green` #008000 · `teal` #008080 · `navy` #000080 · `purple` #800080 · `khaki` #808040 · `darkTeal` #004040 · `sky` #0080ff · `steel` #004080 · `violet` #8000ff · `brown` #804000 · `white` #ffffff · `silver` #c0c0c0 · `red` #ff0000 · `yellow` #ffff00 · `lime` #00ff00 · `cyan` #00ffff · `blue` #0000ff · `magenta` #ff00ff · `cream` #ffff80 · `mint` #00ff80 · `ice` #80ffff · `lavender` #8080ff · `pink` #ff0080 · `orange` #ff8040 · `skin` #ffd8a8 · `tan` #e0b080 · `gold` #ffc000 · `paper` #fff8e0 · `grass` #40c040 · `dusk` #203060

## Maps

Places are the project's `places`, then 242 countries by name or ISO code, then 7342 cities and towns (Natural Earth, public domain). Write `"Alexandria, EG"` when a name is ambiguous, or give `[lon, lat]`. Old names (Constantinople, Batavia, New Amsterdam) go in the project's `places`.
