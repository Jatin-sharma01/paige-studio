# Master plan: the history / politics video workflow, start to finish

Goal: a 40 to 60 minute faceless video, one a day, that looks and paces like the Ziro-style "Entire History of X" videos but is **better drawn and deeper in scene detail**, built mostly for **politics, money and power** stories (elections, bailouts, scandals, wars, trade, courts, leaders). Paige hosts. Everything is our own art, drawn in code.

## 1. What a finished video is made of (target mix)

| Place | Share of time | What it needs from the engine |
|---|---|---|
| Studio (grey, Paige left, exhibit right) | 30% | Paige v2, 25+ exhibit types, lower-thirds, chart/data exhibits, guest characters |
| Cartoon scenes | 35 to 40% | 60+ characters, 40+ sets, 150+ props, crowd system, acting library, vehicles |
| Maps | 15 to 20% | 13 map templates (M01 to M13), election/region/route/arrow layers, world and zoom views |
| Real pictures (photos, documents, clippings, TV) | 5 to 8% | 10 treatment looks, push-in, caption, redaction/highlight |
| Cards (chapter, fact, date, quote, title) | 3 to 5% | 8 card looks |

Pacing targets (bible section 2): 10 to 12 shots/minute, median shot 4.5 to 5.5 s, a visible change every 3 s, whip transitions 15 to 30 per video, hard cuts 93 to 95%.

## 2. The workflow stations and who owns the engine part

1. Script and research (not engine).
2. Voice, align (not engine).
3. **Beat sheet** (one row per sentence, names a template and fills slots) → needs: schema, validator, scaffolder, menu (T18, T19).
4. **Pictures**: scenes drawn by engine; real images downloaded (not engine).
5. **Build**: `npm run beats` makes props + cues → all templates (T01 to T19).
6. **Checks**: mix, layout, repetition, readability, golden stills (T21).
7. **Clip/preview/final render** → speed (T22).
8. Review, sign-offs (owner).

## 3. Characters: how deep

Three tiers, all on one rig (bible section 6):

- **Tier A, hosts and recurring**: Paige (host, vector, 14 poses, 12 mouth shapes, 8 brows, head-crop for maps, outfits per series).
- **Tier B, 60+ named cast looks** (jobs and eras, T02), each a row of slot choices; any beat sheet can ask for `"look": "senator"`.
- **Tier C, stand-ins for real people** (T03): a kit that builds a recognisable figure from sourced parts (hair, face width, glasses, tie colour, signature item, name tag). 80 politically relevant stand-ins prepared as parts recipes, filled per episode.
- **Crowds** (T04): up to 80 people, three depth rows, every person a different recipe, group reactions, signs, flags.

Detail per character (D3): head one third of body, 16 hair styles, 10 facial-hair, 14 headwear, 12 garments, trim, 8 expressions plus 4 extreme ones (shout, cry, laugh, smirk), 12 arm poses, 3 facings (front, three-quarter, side), blink, breathing, 4 to 6 frame pose transitions, contact shadow, hands that can hold a prop and form 6 hand shapes (point, fist, open, grip, wave, thumbs-up).

## 4. Places: how many

- **Interiors (T05)**: 28 sets, politics first: presidential office, cabinet table, legislature chamber, parliament benches, senate floor, committee hearing room, courtroom, supreme court bench, press briefing room, debate stage, TV news studio, newsroom, campaign HQ, polling place, war room, boardroom, trading floor, bank lobby and vault, central bank hall, prison cell, hospital ward, factory floor, kitchen table, living room with TV, diner, school classroom, church hall, airport lounge.
- **Exteriors (T06)**: 28 sets: capitol-style dome, executive mansion (generic white pillared), courthouse steps, palace, parliament square, financial district, skyline day/night, suburb street, small-town main street, rust-belt factory, farm, port and docks, airport apron, border crossing with fence, embassy, military base, battlefield, trench line, refugee road, village, protest square, rally stadium, motorcade road, bridge, oil field, mine, desert, mountains, snow, storm.
- Every set exists in day/dusk/night, has a depth-plane kit, and takes the same extras (clouds, flags, birds, screens).

## 5. Politics-specific devices (T08 to T14)

Electoral/regional map colouring; seat-arc parliament charts; vote tallies; poll bars with margin of error; budget and debt breakdowns (stacked blocks, "pile of cash to scale"); money-flow arrows between named parties; "how a bill becomes a law" flow; org charts and ownership webs; timeline strips; lower-thirds with name and office; quote cards with attribution; newspaper headline and TV chyron looks; documents with highlight and redaction bars; tweets/posts as generic cards; treaty/charter documents; court exhibits; stamped DENIED/APPROVED; ballots; the "receipt".

## 6. Quality bar ("exact like Ziro, then better")

A frame passes when: it reads at 320 px; it has a focal point and 3 more things; characters have contact shadows and three-quarter views; the scene breathes (ambient motion); text never collides; the same set never looks identical twice in a row (C11 state changes); the shot mix of an episode lands inside the bible's table. Better than the reference by the six upgrades in bible section 6.

## 7. Phases (see `tasks/ORDER.md`)

- **Phase 1 Foundations**: T01 rig v2, T02 cast, T03 stand-in kit, T04 crowds, T05 acting library.
- **Phase 2 World**: T06 interiors, T07 exteriors, T08 props, T09 vehicles and animals.
- **Phase 3 Information**: T10 maps, T11 data/chart exhibits, T12 text devices and cards, T13 picture treatments, T14 Paige v2 and studio.
- **Phase 4 Feel**: T15 transitions/camera, T16 sound, T17 ambient motion and lighting pass.
- **Phase 5 Pipeline**: T18 authoring schema + validator, T19 scaffolder from script, T20 quality gates, T21 golden stills, T22 render speed, T23 integration trial (restage Video 13 ch. 1 to 2), T24 politics showcase episode (30 shots, one of every template).

Rule for scope: if a task finds a gap, log it under ENGINE REQUESTS and keep going; do not widen the task.
