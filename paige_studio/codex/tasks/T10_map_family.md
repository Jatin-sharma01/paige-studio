# T10. Map family complete (M01 to M13 plus politics layers)

Read `paige_studio/codex/STANDARDS.md` first. File: `Map.tsx`, `geo.ts`; terrain tool: `agents/maps/terrain.py`. Bible section 4 "Map family" and 7 define M01 to M13; read what exists in `ENGINE_MENU.md` and list in the report which M-numbers are done and which you finished.

## Goal
Satellite-terrain maps with hand-lettered labels, covering every map job a politics/history video has. All layers are word-anchored (`"at": "@words"`).

## Build or finish
1. **Base views**: single country, region, world (exists, M08), continent, city-scale (street plan style from terrain + generated roads), globe-to-flat zoom (`from: "world"`), split view (two maps side by side for compare), inset (small map in corner of a studio shot).
2. **Region layers**: fill region by polygon list with colour and hatch, borders thickness, disputed border dashed, historical borders by year (data file `agents/maps/borders/<year>.json` only if you can build from public domain sources; otherwise accept polygons from the beat sheet), sea names, capital stars.
3. **Election layer**: colour sub-regions (states/constituencies) by value; supports `{"US-NY": "#...", ...}` and generic ids; a data file for US states and counties-free state polygons, UK nations and regions, France regions, Germany states, India states, Brazil states (public domain Natural Earth shapes only; include licence note). Electoral-vote tally chip.
4. **Flow layers**: arrows with thickness for trade/money/people (animated dash), troop movement arrows with unit chips, route lines with ship/plane/train icon that travels, sanction lines (crossed), supply lines, migration paths.
5. **Event markers**: pins with icon + label, battle crossed-swords, explosion puff, capital star, factory, bank, ballot box, tower; pulses; numbered sequence with connect lines.
6. **Text**: curved labels along rivers and coasts, big region names with letter-spacing, small city names with dot, leader portrait chip (T03 head crop) pinned to a capital.
7. **Host**: Paige head-and-shoulders bottom-right (exists); `host: false` default for world.
8. **Camera**: slow push-in only; `to` target; no pans except `follow` path at max 1% per second.
9. **Missing map terrain tool use**: if a view needs terrain not on disk, do NOT download silently. Write the exact `terrain.py` command into the report under ENGINE REQUESTS; the owner approves downloads.

## Acceptance
- Sheet of each M-template with sample content (13 tiles). Hero stills: US election map coloured 2 ways with tally; EU/Europe with 4 flows; Middle East with disputed border; world with sanction lines; troop movement; city plan.
- Layers validated in `npm run beats` (unknown region id, off-frame pin, label collisions via existing layout check).
- Old map beats unchanged (props hash).
