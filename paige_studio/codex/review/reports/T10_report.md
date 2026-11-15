TASK: T10 (built by Claude, 14 Nov 2026)
COMMIT: see git log, "T10: map layers"
FILES CHANGED: new `engine/src/history/MapLayers.tsx`, `mapChecks.ts`; new `engine/previews/history_maps_t10.tsx`, `history_maps_t10.test.ts`; edited `Map.tsx` (panes, split view, calls the new layers; the line helpers moved to `MapLayers.tsx`), `types.ts` (new optional `MapShot` fields, `terrain` now optional, `MapPaneBody`), `theme.ts` (`MAP` palette), `ZIRO_STYLE_BIBLE.md`, `codex/review/QUEUE.md`.

M-NUMBERS: M01 to M12 were built before (M01 to M06, M09 to M12 on 80 px per degree terrain, M07 inset, M08 world). M13 (city scale) is finished here as a drawn plan. T10 adds the politics layers on top of all of them.

WHAT NOW EXISTS (all optional `MapShot` fields):
- `election`: colours US states (`"NY"` or `"US-NY"`) or countries (three-letter code) by a value map; `base` colours the unnamed states; `stagger`; `tally` chip with two sides, `need` line and count-up.
- `split`: a second map on the right half with its own view and layers; `title` labels each half.
- `borders`: `solid`, `disputed` (red and white dashes), `historic` (dotted); drawn on part-way.
- `flows`: `trade`, `money` (travelling coins), `people` / `migration` (dots), `troops` (thick arrow), `sanction` (line with crossed discs), `supply`; `chip` label; `icon` traveller `ship`, `plane`, `train`, `truck`; `width`, `colour`.
- `markers`: `capital`, `battle`, `explosion`, `factory`, `bank`, `ballot`, `tower`, `number`; `label`, `side`, `pulse`; `sequence` joins numbered markers.
- `lettering`: styles `sea` (italic, spaced), `region` (big spaced capitals), `city` (dot and name); `along` curves the text along a river or coast.
- `chips`: a cast head in a round badge pinned to a place, with a name plate.
- `plan`: a drawn generic city plan in place of terrain (seeded streets, `river`, `wall`, `parks`).
- `mapWarnings(shot, where)` in `mapChecks.ts`: unknown election id, tally sums, short flows and borders, markers and labels outside the terrain, number marker without `n`, unknown chip look, both halves of a split.

COMMANDS RUN:
- `npx --no-install tsc --noEmit -p .`: clean.
- `npx tsx --test engine/previews/history_maps_t10.test.ts`: 4 pass. Movers and the 11 other history tests: pass.
- Old map proofs re-rendered through the changed `Map.tsx` (6 stills in `out/history_format/t10/old/`): draw as before by eye.
- Not run: `npm run menu`, `npm run beats -- obama_bailout` hash (Codex job 2 owns those files right now).

STILLS (`out/history_format/t10/`): `sheet_13.jpg` (13 tiles, 320 px), `hero_election.png`, `hero_split.png`, `hero_flows.png`, `hero_borders.png`, `hero_sanctions.png`, `hero_troops.png`, `hero_city_plan.png`. Every colour, number, line and name in them is made up to test the layers and says so on the still where it could be mistaken for fact.

SELF-CHECK:
- 13-tile sheet: PASS (7 new layer tiles plus 6 older M tiles; not one tile per M-number).
- US election map coloured 2 ways with tally: PASS (demo colours, not results).
- Europe with 4 flows: PASS (5).
- Middle East with disputed border: PASS as a layer test only; the line is invented and labelled so.
- World with sanction lines; troop movement; city plan: PASS.
- Layers validated in `npm run beats`: PARTLY. The checks exist and are tested, but `beats.ts` does not call `mapWarnings` yet (Codex's file). One line for Codex: for each map shot, push `mapWarnings(shot, 'shot N')` into the warnings.
- Old map beats unchanged: PARTLY. No old field changed and old proofs draw the same by eye; the props hash was not run.

SMALL-SIZE CHECK: at 320 px the money coins, the supply dashes and the river lettering are hard to read; flow chips and markers stay readable. The world terrain is 16 px per degree, so the US view is soft under the grey.

NOT DONE / UNSURE:
- No region data beyond US states and world countries. UK, France, Germany, India and Brazil regions need Natural Earth admin-1 files, which means a download the owner must approve.
- No `agents/maps/borders/<year>.json`: historical borders come from the beat sheet as points.
- Not built: globe-to-flat zoom, a map inset inside a studio shot (that is `Studio.tsx`, T14), `follow` camera, label-collision check for the new lettering, hatch fill.
- Word anchors (`"at": "@words"`) are resolved by `beats.ts`; not checked that it walks the new fields.
- Not owner-approved.

ENGINE REQUESTS:
- Sharper US terrain, only with the owner's yes: `python agents/maps/terrain.py usa -128 22 -64 52 --ppd 40`.
- Natural Earth 1:50m admin-1 for GBR, FRA, DEU, IND, BRA added to `library/maps/build_maps.py` (public domain; owner approves the download).

UPDATE, same day (owner approved the map look and the region download):
- Downloaded `ne_10m_admin_1_states_provinces.geojson` (Natural Earth, public domain, 40 MB, kept outside the repo) and built `library/maps/regions.json` (459 KB) with the new `library/maps/build_regions.py`.
- `election.values` now also takes a unit by ISO 3166-2 code (`DE-BY`, `IN-WB`, `BR-SP`, `FR-75`, `GB-MAN`) or a group (`FR:Occitanie`, `GB:Scotland`, `IN:South`). Counts: Germany 16 states, Brazil 27, India 36 states and territories, France 101 departments in 18 regions, UK 230 districts in 4 nations.
- Stills: `hero_regions_europe.png`, `hero_regions_india_brazil.png` (demo colours). Test added; 5 pass.
- [VERIFY] before use in a video: the lines are Natural Earth's de facto boundaries. India's northern border in this file is not India's official map, and Indian law restricts maps that differ from it. English regions below nation level are not grouped (the source names are inconsistent); use district codes or `GB:England`.
- A group is its members drawn together, so faint inner lines show inside a group at full size.
