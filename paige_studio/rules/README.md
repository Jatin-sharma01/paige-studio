# rules/

What every agent must follow, and the code that checks it.

| File | What it is |
|---|---|
| `RULES.md` | The rules in words: the order of work and the owner's three sign-offs, facts, licences, timing, layouts, motion, text, maps, themes, templates, corner cases, and what every checker id means. **Read it before working on a video.** |
| `LONGFORM.md` | Extra rules for 40-minute-plus videos (written on Movie 101 Ep 04; use as a reference): length and chapter skeleton, research pack, script style, voice speed, music stems, the seven sign-offs, upload. |
| `WRITING.md` | How scripts are written: banned AI vocabulary, no negative parallelism or tripling, no em dashes, no moralising wrap-up, hard specifics, the bar test. Applies to every script and Short hook. |
| `MISTAKES.md` | Every mistake so far and the rule that now prevents it. Read it before planning; add to it when a new one turns up. |
| `check/check.ts` | The checker: `checkProject(name)` returns every problem with its rule id, level, scene and a suggested fix. |
| `check/fields.ts` | Every field each part of `scenes.json` may have, and the allowed values. A field not listed is reported as a likely typo (S04). |
| `check/index.ts` | `npm run check <project>`: prints the problems by scene and exits with an error when anything blocks the render. |

The checker runs:

- by hand: `npm run check <project>`
- before every render (`npm run render` refuses on errors)
- on the review page (Checks tab), on every change to the project
- after every edit Claude makes to `scenes.json` in the review chat, so it can fix what it broke before answering

Adding a rule: pick the next free id in its group (S structure, T timing, L library names, A assets, F facts, X text, C characters and camera, P pacing), add it in `check/check.ts`, add a row to the table in `RULES.md`, and log the mistake that led to it in `MISTAKES.md`. Projects whose name starts with `demo` get softer levels for a few asset and fact rules, so the demos run without real sources.
