# Noesis's content library: templates, themes, poses, gestures, looks

Source: `library/CATALOG.md` (auto-generated from the JSON files by `npm run catalog` / `library/build_catalog.ts`
— "don't edit this file by hand, edit the JSON and run the command again"), cross-checked against the raw JSON for
a few entries. The checker's rule **L01** rejects any name used in `scenes.json` that isn't in this catalog, with a
typo-suggestion ("Unknown pose 'pont'. Did you mean 'point'?").

## Templates (18 total, in `library/templates/*.json`)

Every template JSON has the same shape: `name`, `layout`, `description`, `use`, `avoid`, `feel`, `length`, `fill`
(a map of `{{SLOT}}` placeholder → what goes there), and a `scene` object that's a literal `scenes.json` scene with
`{{SLOT}}` placeholders to fill in. The checker's rule **S09** specifically rejects any scene that still contains an
unfilled `{{PLACEHOLDER}}`, and **S05** nudges toward naming a template (or asking the owner whether a new kind of
scene deserves to become one) rather than freehanding structure every time.

By layout:
- **full** (fills the whole frame): `full-broll-image` (Ken Burns pan/zoom on a photo, host can pop into a corner),
  `full-chapter-card` (**the chapter-opener scene** — chapter number + title hold ~2s over a drifting picture, then
  slide away to the chapter's first real picture; explicitly "the first scene of every long-form chapter... Avoid:
  anywhere but a chapter start; more than one per chapter"), `full-clip` (archival video clip, muted), `full-document`
  (a scan zooms to one marked line), `full-map-move` (wide map zooms into a region, countries fill in, host can
  pop up).
- **host** (host fixed to one side, a "screen box" on the other cycling through layers): `host-chart` (counter/bar
  growth with a required `source`), `host-clip`, `host-close-talk` (tighter framing, one short card, for direct-
  to-camera opinion/summary lines — "switch back to B-roll within about 8s"), `host-document`, `host-map-highlight`
  (countries fill in, staged in two groups), `host-map-route` (a route draws itself between two places, with pins —
  "trade routes, treasure fleets, invasions, money moving from one country to another"), `host-money-counter` (one
  big number counts to the narrated figure, explicitly "the series' most common hard specific" — i.e. the
  house-style beat for every dollar figure in the script), `host-painting` (a period painting/engraving pans),
  `host-price-compare` (two bars, "this cost X, then Y" contrasts).
- **stage** (characters acting across the frame): `stage-cutout-explain` (host beside a popped-in photo cutout),
  `stage-talking-closeup` (a comic-timing camera punch-in on the host for a reaction line, "holding the close-up
  longer than about 4s" is explicitly listed as a thing to avoid), `stage-two-characters` (two characters act out a
  moment — a deal, a demand, a refusal — "avoid: facts that need proof on screen, use a document or chart instead").
- **kinetic**: `kinetic-hook` (narration's key words type on, 1-2 emphasis words in accent colour; "avoid: more than
  about 15 words; anything that needs a picture" — this is noesis's cold-open/punchline device).

**Comparison to paige_studio**: paige's `library/templates/` has 114 files (plus 48 in `library/thumb_templates/`)
— roughly 6x noesis's template count, consistent with paige's much larger `Layer` union (`03_engine_layouts_and_
schema.md`). Nothing in noesis's 18 templates is structurally beyond what paige's template system already
supports; the templates worth looking at are `host-money-counter` (explicitly the house-style beat for "the one
number that matters in a line," with F02/F03 checker rules enforcing it matches the narration and has a source —
worth checking paige has an equally tight equivalent) and `host-map-route`/`full-map-move`'s pairing of a *drawn*
route/zoom with explicit avoid-notes about historical-border accuracy (ties to the `MapLayer.regions` idea in
`06_feature_candidates_for_fable.md`).

## Themes (6, in `library/themes/*.json`)

| Theme | Look | Use for |
|---|---|---|
| `chalkboard` | Charcoal grey, chalk lines | Explaining a mechanism (how interest/money-creation works) |
| `gilded` | Dark green-black with gold | Golden ages, treasure fleets, gold reserves, empires |
| `ledger-night` | Deep navy paper, warm centre glow | **Default**. Central banks, debt, finance history, most narration |
| `parchment` | Cream parchment, brown ink | 1500s–1800s, document-heavy sections |
| `war-ember` | Near-black red, ember glow | Wars, collapses, hyperinflation, crashes |
| `whiteboard` | Plain white, classic MS Paint | Short explainer moments, comedy beats |

Each theme JSON is a flat `Theme` object (`backdrop`, `chalk`, `text`, `accent`, `accent2`, `card`, `screen`, `map`,
`media.grade`) — same `Theme` type as paige's (confirmed identical field shape in `schema.ts`). A scene can locally
override with `"theme": {"base": "parchment", "accent": "#8b1e1e"}`, merged by `themeOf()` in `library.ts`. One
thing worth noting: every theme entry carries a one-line **editorial description** and an explicit **use-for**
list, the same documentation-next-to-data pattern as poses/looks below. Checked: paige's own
`library/themes/*.json`, `library/poses.json` (30 "use" fields) and `library/looks.json` (14 "use" fields) already
carry this same pattern, so there is nothing to add here — paige already does this.

## Poses (28, in `library/poses.json`)

Each pose is `{angles: Partial<Pose>, face?: {mouth, eyes, brows}, emotion, use, avoid}` — mechanical data
(`angles`/`face`) plus **editorial guidance** (`emotion`/`use`/`avoid`) in the same JSON entry. Representative
samples straight from the catalog table: `explain` ("calm, teaching" / "The host's main talking pose... Avoid: Big
reveals (use present or pointUp) and emotional lines"), `shocked` ("shock, disbelief... Short: hold it under 2
seconds, then settle" — and the checker's rule **C06** actually enforces this: it flags a `shocked` pose held over
2.5s before the next pose change), `armsCrossed` ("doubtful, stubborn, unimpressed... Avoid: Friendly or explaining
lines"), `sneaky` ("scheming, secret... Avoid: Honest characters"), `kneel` ("begging, defeated, loyal... Avoid: The
host" — and checker rule **C02** separately flags if the host's `look` isn't `mascot`, reinforcing "the host is
always himself" as both a documented convention and an enforced rule).

Paige_studio's `library/poses.json` exists with the same `Pose` type (10 joint angles) but its own content — this
file doc does not re-litigate which poses paige already has; the actionable step is a straight diff of pose *names*
between the two JSON files (see `06_feature_candidates_for_fable.md`) to see if noesis has named poses (e.g.
`present` — "Holding up an object to show it... Pair with hold", `offer` — "Handing over money or a document,
making a deal", `facepalm`, `lookUp`, `bow`) that paige's roster lacks and might want.

## Gestures (7, in `library/gestures.json`)

`nod, shake, tilt, beat, wave, bounce, tremble` — short movements layered on top of a pose via a `Key.gesture` with
a `dur`. Each entry documents a "Longest" guideline (e.g. `nod`: 2s, `shake`: 1.5s, `tremble`: 1s) which the checker
enforces as rule **C04** ("Gesture 'X' lasts Y s... Keep gestures short") and explicitly calls out "no wave, bounce
or tremble on the host" (checker rule **C05**). Same identical gesture enum as paige's `schema.ts` `Gesture` type.

## Faces (in `library/faces.json`)

Not a per-character file but the three expression enums' documentation: **mouth** (`line/smile/frown/o/grin/
shout`), **eyes** (`dot/wide/closed/angry/sad`), **brows** (`none/flat/raised/angry/sad/worried/skeptical`), each
with a one-clause meaning ("`skeptical` One brow up: doubt, 'really?'"). Changed via a `Key` (e.g. `{"at": 1.5,
"brows": "raised"}`); the mouth animates itself automatically while a character talks (see `02_paint_and_rig_
character_system.md`'s lip-sync section) unless overridden.

## Looks (21, in `library/looks.json`)

Each look is `{look: {skin, line, hat?, hatColor?, hair?, hairColor?, outfit?, outfitColor?, face?, scarf?,
hold?}, role, use, avoid}`. The cast is deliberately generic-by-role rather than named individuals: `mascot` (the
host, tophat+monocle+scarf, "always himself"), `plain` (any ordinary person, no costume), `banker` (tophat+
mustache+scarf, "Bank of England directors, Rothschilds-era lenders, Wall Street before 1930... Avoid: Modern
bankers"), `king`/`queen` (crown+cape/dress, name them with a caption since the look alone isn't a specific
person), `peasant`, `farmer`, and (per the JSON file's own comment) the owner's standing instruction baked into the
catalog: *"the cast are line stickmen like the host (no coat blocks); each is told apart by hat, hair, scarf colour
and one face detail."* That's a concrete, enforceable visual-consistency rule worth having in paige's own look-
design guidance if it doesn't already.

**On "steal the mechanism, redo the art"**: checked directly — paige_studio's `library/poses.json` already has
every one of noesis's 28 pose names (`stand, happy, wave, explain, gesture, point, pointUp, count, shrug, cheer,
hipsHands, armsCrossed, handsBehind, think, shocked, nervous, sad, angry, fist, present, offer, facepalm, laugh,
lookUp, bow, sneaky, sit, kneel`) plus two more (`open`, `weigh`). **There is nothing to port from noesis's pose/
look/gesture roster — paige's is already a superset.** Combined with the identical rig mechanism (file 02) and the
identical documentation pattern (above), the honest conclusion is: the character-animation side of noesis has
**nothing left to steal**. Any future work here is paige inventing its own new poses/looks/gestures on its own
terms, not catching up to noesis.
