# library/

Everything a video can be built from, as data with descriptions. The engine draws from these files; agents choose from them. **`CATALOG.md` is the one page to read**: every name with what it is for, made from these files by `npm run catalog`.

| Path | What it holds |
|---|---|
| `CATALOG.md` | Generated. All templates, themes, poses, gestures, faces, looks, props, objects, colours and other values, with when to use and avoid each one. |
| `templates/` | One JSON per kind of scene (`host-map-route`, `full-document`, ...): `description`, `use`, `avoid`, `feel`, `length`, the `fill` slots, and the `scene` with `{{SLOTS}}`. Agents start every scene from one. |
| `themes/` | The look of a video: backdrop colour and texture, chalk edge, text, accents, cards, the screen box, map colours, picture grade. Each has `description` and `use`. |
| `poses.json` | Body angles and a face for each pose, with `emotion`, `use`, `avoid`. |
| `looks.json` | The cast: hats, hair, outfits, colours, default props, with `role`, `use`, `avoid`. |
| `gestures.json`, `faces.json` | Short movements, and the mouth, eye and brow shapes, described. The motion itself is in `engine/src/rig/`. |
| `props.json`, `objects.json` | Things held in a hand, and things placed in a stage scene, described. The drawing code is in `engine/src/rig/props.ts` and `engine/src/paint/objects.ts`. |
| `maps/` | `world.json` (country shapes) and `places.json` (cities), from Natural Earth (public domain), made by `build_maps.py`. |
| `portraits/` | Painted leaders for thumbnails, background removed, one folder a person, listed in `index.json`. Added on the review page's Thumbnails view or with `agents/thumbs/portrait.py`. Reused on every video; the pictures are not in git. |
| `build_catalog.ts` | Writes `CATALOG.md`. |

## Adding to the library

Ask the owner first, then:

- **A template** (after the owner says yes to saving a new kind of scene): copy the scene into `templates/<name>.json`, replace the parts that change with `{{SLOTS}}`, describe each slot in `fill`, and fill in `description`, `use`, `avoid`, `feel` and `length` so the next agent knows when to pick it. Name it `<layout>-<what>`.
- **A pose**: add it to `poses.json` with `angles` (degrees; only the ones that differ from `stand`), a `face`, and `emotion`, `use`, `avoid`. Check it with a still before using it in a video.
- **A look**: add it to `looks.json` with `look`, `role`, `use`, `avoid`. Colours are palette names (see the catalog) or hex.
- **A theme**: copy the closest file in `themes/`, change the colours, write `description` and `use`, and add it to the list in `engine/src/library.ts`.
- **A prop or object**: describe it in `props.json` or `objects.json`, and draw it in `engine/src/rig/props.ts` or `engine/src/paint/objects.ts` (that is an engine change: the owner approves it).

Then run `npm run catalog` so `CATALOG.md` lists it, and `npm run check <project>` on a video that uses it.
