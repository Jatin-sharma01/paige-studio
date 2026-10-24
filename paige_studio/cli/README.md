# cli/

The commands. All of them run from the `paige_studio` folder through `npm run`.

| Command | What it does |
|---|---|
| `npm run new <name> [title]` | Makes `projects/<name>/` from `projects/_template/`, with the title filled in, on the default channel (`library/channels/`; `--channel <name>` picks another, `--channel none` none). Names are lowercase with `_` or `-`. |
| `npm run review [name]` | The review page (see `review/README.md`): the projects list, or one video. `start.bat` runs this with `--open`. |
| `npm run check <name>` | The rules checker. Errors block the render. |
| `npm run sheet <name>` | One picture of every scene in `out/<name>/sheet.html` (and `out/<name>/sheet/<id>.jpg`). |
| `npm run still <name> <seconds>` | One frame as `out/<name>/still_<seconds>s.png`. |
| `npm run studio <name>` | Remotion Studio for the project, for engine work. |
| `npm run render <name>` | The final MP4, `out/<name>/<name>.mp4`. Refuses when the checker finds errors or the owner hasn't approved the preview of this exact `scenes.json`. `-- --force` skips both (only when the owner says so). Extra Remotion options pass through, e.g. `-- --concurrency=8`. |
| `npm run catalog` | Rebuilds `library/CATALOG.md` after a library change. |
| `npm run typecheck` | TypeScript check of everything. |

Set `PAIGE_BROWSER` to a Chrome or Chrome Headless Shell to render with it instead of the one Remotion downloads the first time.

| File | What |
|---|---|
| `paige.ts` | The commands above. |
| `project.ts` | Finds, lists and creates projects; reads `scenes.json`, inlines the word timings, adds credits from `assets/index.json`, checks the preview approval. |
| `stills.ts` | Renders single frames (for the review chat and the sheet), keeping one bundle until `engine/` or `library/` change. |
| `sheet.ts` | `npm run sheet`. |
| `format.ts` | Writes JSON the way people read it (`npx tsx cli/format.ts file.json` reformats a file). |
| `props.ts` | Writes the resolved props for a project and prints the path (used for Remotion Studio). |
