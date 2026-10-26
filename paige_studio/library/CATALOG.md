# Paige Studio catalog

Every name you can use in `scenes.json`, with what it is for. Generated from `library/` by `npm run catalog`; don't edit this file by hand, edit the JSON and run the command again.

Use only these names. The checker (L01) rejects anything else and suggests the nearest real name.

## Templates (38)

Start every scene from one of these. Copy its `scene`, fill every `{{SLOT}}`, set `template` to its name. The JSON files are in `library/templates/`.

### full-broll-image (full)
A painting or photo fills the frame with a slow Ken Burns move. The host can pop up in a corner for one line.

- **Use:** B-roll for most narration about people, places and events.
- **Avoid:** Low-resolution images (under 1500 px wide look soft).
- **Feel:** cinematic, documentary · **Length:** about 5 s; set start/end from the narration
- **Slots:** `FILE` assets/... picture logged in assets/index.json; `MOVE` in, out, left, right, up or down; `CAPTION` optional name or place, under six words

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

### full-globe-map (full)
A 3D globe fly-over fills the frame: NASA satellite imagery and terrain, the camera flying from the last place to this one, with pins, labels, routes and countries lighting up on the word. Rendered by agents/globe into assets/clips/globe_<id>.mp4.

- **Use:** Every place in the story: where something happened, a journey (a route), which countries a point is about. Chain them so the video travels from place to place.
- **Avoid:** Empires and borders that no longer exist as regions (modern borders only): use pins and labels for those. Opening on the whole globe every time.
- **Feel:** documentary, travel · **Length:** 4 to 10 s; set start/end from the narration
- **Slots:** `ID` the scene id (the clip is named after it)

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

### full-newspaper-headline (full)
A newspaper front: masthead, rules, date and a headline typed on word by word.

- **Use:** 'The papers said...' beats: a coup reported, a victory announced, a death.
- **Avoid:** Invented headlines presented as real.
- **Feel:** period, news · **Length:** 3 to 6 s
- **Slots:** `PAPER` the real newspaper's name; `DATE` its real date; `HEADLINE` the real headline (or say in the narration that it is a reconstruction); `SUB` optional second line, or an empty string

### full-portrait-nametag (full)
A portrait shown whole over a blurred copy of itself, with a name tag that pops in: name, then life years.

- **Use:** Introducing a person for the first time, or the one portrait everything hangs on.
- **Avoid:** Portraits that are not of the person (a later painting is fine, say so in the caption); cropped faces.
- **Feel:** documentary, introduction · **Length:** 4 to 6 s
- **Slots:** `FILE` assets/... portrait (public domain); `NAME` full name as spoken; `YEARS` e.g. 1769 to 1821 (verified)

### full-quote-card (full)
The whole frame is a quote in big hand lettering, the words appearing as they are spoken, then the speaker and year.

- **Use:** A documented line someone really said or wrote (a letter, a proclamation, a speech). The best way to let a primary source land.
- **Avoid:** Invented or paraphrased quotes; anything over 30 words (split it).
- **Feel:** quiet, weight · **Length:** 4 to 9 s, as long as the line takes to say
- **Slots:** `QUOTE` the exact documented words, short (under 30 words); `BY` who said or wrote it; `YEAR` year, or the document it comes from

### full-stats-row (full)
Two to four big numbers in a row, each on its own card with a label, popping in one after another.

- **Use:** A set of facts that belong together: troops, losses, years, ranks, money. Every beat that says 'three numbers'.
- **Avoid:** One number alone (use host-money-counter); more than four.
- **Feel:** punchy, factual · **Length:** 5 to 8 s
- **Slots:** `TITLE` what the numbers describe, with year; `ITEMS` 2 to 4 items: [{"value":"60","label":"battles fought"}, ...]. Values are text, written as spoken.; `SOURCE` book or document

### full-versus (full)
Full-frame tale of the tape with two names and rows of facts.

- **Use:** Same as host-versus when the comparison needs the room.
- **Avoid:** More than five rows.
- **Feel:** contrast, sporty · **Length:** 6 to 9 s
- **Slots:** `TITLE` what is compared; `LEFT` first name; `RIGHT` second name; `ROWS` 3 to 5 rows: [{"left":"army: 100,000","right":"army: 50,000"}, ...]; `SOURCE` book or document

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

### host-globe-map (host)
Paige beside a 3D globe fly-over in the screen box (agents/globe clip).

- **Use:** When Paige explains while the map moves: a route, a region lighting up.
- **Avoid:** Small details: the box is smaller than the full frame.
- **Feel:** explaining, travel · **Length:** 4 to 8 s; set start/end from the narration
- **Slots:** `ID` the scene id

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

### host-newspaper-headline (host)
Host beside a newspaper front whose headline types on.

- **Use:** Same as full-newspaper-headline, with the host reacting.
- **Avoid:** Invented headlines presented as real.
- **Feel:** period, reaction · **Length:** 4 to 7 s
- **Slots:** `PAPER` the real newspaper's name; `DATE` its real date; `HEADLINE` the real headline (or say in the narration that it is a reconstruction); `SUB` optional second line, or an empty string

### host-painting (host)
Host beside a public-domain painting or engraving that slowly pans in the screen box.

- **Use:** Introducing a person, a place or an event with a period picture.
- **Avoid:** Pictures whose subject is not what the narration is about.
- **Feel:** storytelling · **Length:** about 6 s; set start/end from the narration
- **Slots:** `FILE` assets/... picture logged in assets/index.json; `MOVE` in, out, left, right, up or down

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

### host-stats-row (host)
Host beside two to four number cards that pop in one by one.

- **Use:** Same as full-stats-row, with the host pointing along as each number lands.
- **Avoid:** One number alone; unsourced numbers.
- **Feel:** explaining, factual · **Length:** 5 to 8 s
- **Slots:** `TITLE` what the numbers describe, with year; `ITEMS` 2 to 4 items: [{"value":"60","label":"battles fought"}, ...]. Values are text, written as spoken.; `SOURCE` book or document

### host-versus (host)
Tale of the tape: two names at the top, rows of facts below that appear one by one.

- **Use:** Two armies, two rulers, two economies, before and after: any head-to-head the narration sets up.
- **Avoid:** Comparisons that are really about one number each (use host-price-compare).
- **Feel:** contrast, sporty · **Length:** 6 to 9 s
- **Slots:** `TITLE` what is compared; `LEFT` first name; `RIGHT` second name; `ROWS` 3 to 5 rows: [{"left":"army: 100,000","right":"army: 50,000"}, ...]; `SOURCE` book or document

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
| layer | image, document, video, map, chart, card, quote, stats, list, timeline, versus, headline |
| image `move` | in, out, left, right, up, down, none, or {"from": [x, y, zoom], "to": [x, y, zoom]} |
| document mark `type` | circle, underline, highlight, box, cross |
| chart | counter, bars, line |
| layer `enter` (how a layer replaces the one before) | fade, slide, cut (default slide: the new layer pushes the old one out sideways in under half a second) |
| cutout `enter` | pop, slide-left, slide-right, slide-up, drop, fade, none |
| cutout `exit` | pop, slide-left, slide-right, slide-down, fade, none |
| `grade` (pictures and clips) | none, warm, sepia, bw |
| stage background `preset` | white, outdoor, room, night, desert, sea, stage, none |

## Colours

Use `"accent"` or `"accent2"` (the theme's colours) wherever you can, so a change of theme recolours the scene. Otherwise a palette name or a hex code like `"#c0392b"`.

`black` #000000 · `gray` #808080 · `maroon` #800000 · `olive` #808000 · `green` #008000 · `teal` #008080 · `navy` #000080 · `purple` #800080 · `khaki` #808040 · `darkTeal` #004040 · `sky` #0080ff · `steel` #004080 · `violet` #8000ff · `brown` #804000 · `white` #ffffff · `silver` #c0c0c0 · `red` #ff0000 · `yellow` #ffff00 · `lime` #00ff00 · `cyan` #00ffff · `blue` #0000ff · `magenta` #ff00ff · `cream` #ffff80 · `mint` #00ff80 · `ice` #80ffff · `lavender` #8080ff · `pink` #ff0080 · `orange` #ff8040 · `skin` #ffd8a8 · `tan` #e0b080 · `gold` #ffc000 · `paper` #fff8e0 · `grass` #40c040 · `dusk` #203060

## Maps

Places are the project's `places`, then 242 countries by name or ISO code, then 7342 cities and towns (Natural Earth, public domain). Write `"Alexandria, EG"` when a name is ambiguous, or give `[lon, lat]`. Old names (Constantinople, Batavia, New Amsterdam) go in the project's `places`.
