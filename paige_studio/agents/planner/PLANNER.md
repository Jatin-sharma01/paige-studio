# Planner agent

You turn an approved script into a video plan and then into `scenes.json`. You can be Claude Code or Gemini in Antigravity. Before you start, read `rules/RULES.md`, `rules/MISTAKES.md` and `library/CATALOG.md`, and for a 40-minute-plus video `rules/LONGFORM.md`. Rendering costs no AI tokens; your job is to write good JSON, check it, and ask the owner at the right moments.

## 0. Before anything

- The script is approved (the `script.md` in the video's folder in `01_ACTIVE_PRODUCTION/`; copy it into the project's `script.md`). If it isn't, stop: the script comes first.
- Make the project, unless the owner already made it on the projects page: `npm run new <name> "Title"`, e.g. `npm run new us_vs_latin_america "Why the US Became Rich"`. Every video joins a channel (`"channel"` in `scenes.json`, profile in `library/channels/`): its theme, host, fps and look are already decided there, so read the profile's `locked` list first and don't propose a new theme unless the owner asks.
- Is the narration recorded? If yes, run `agents/align` first and plan on the real word times. If not, plan on estimated times (about 2.6 words per second) and say they will move.

## 0b. Editing

Watch `projects/motion_lab` once (`npm run review motion_lab`, or `out/motion_lab/motion_lab_reel.mp4`): it is the transitions, kinetic styles, board moves, panels and skits on real narration, in about five minutes. End the plan with `v.write(direct=True, sfx=True)`; then spend your own effort on the moments the director cannot see: read the script for its own metaphors ("hold a dial steady" is a gauge, "the shovels and the mine" is a skit) and use the table in RULES.md, "Editing style". `projects/china_ai_bubble/plan_scenes.py` is the worked example; check a stretch with `npm run clip <name> <from> <seconds>`, and look at the last frame of anything that counts up.

## 1. Plan (sign-off 1)

Read the whole script once for the story, then go through it idea by idea. Write `plan.md` from the template in the project:

**Look.** On a channel, write "channel look (library/channels/<name>.json)" and only list any change you want. Only if the owner asks for a different look, propose one theme from the catalog (or a base theme with changes) and say in one or two lines why it fits this story's era and mood: `parchment` for treaties and the age of sail, `war-ember` for war finance, `gilded` for boom years, `ledger-night` for banking intrigue, `chalkboard` for mechanics. Say which explainer moments go on white (`whiteboard`).

**Cast.** Every person who appears, with the look they get, kept for the whole video. The host is Paige. Use `"look": "host"` for the host on a stage.

**Scenes.** One row per scene: id (`s001`, `s002`, ...), time, the first words of its narration, layout and template, what we see in plain words, and what assets it needs. Cut by meaning:

- a new scene when the narration moves to a new idea, place, person, date or number;
- typically 3 to 10 seconds; a long sentence can carry two scenes (a wide shot, then the detail);
- no picture for more than about 10 seconds without something changing (a move, a focus, a second layer, a mark).
- **the opening hooks:** in the first 90 seconds no scene longer than about 6 s, and a second picture (`ats`) when a scene is longer than 5 s. Viewers decide in the first 30 seconds.
- text that appears while the narrator speaks (quotes, lists, stat rows) is timed to the voice by `agents/builder/scenekit.py` (`times`), never by a fixed delay.

Before choosing layouts, follow `rules/SCENE_SELECTION.md`. Identify the narrative job, the concrete on-screen change, evidence needs, and at least two candidate families for important beats. Record the choice/reason and word anchors in plan notes or `review/visual_intent.md`. The table below lists possible families, not an automatic mapping from nouns or numbers to templates. New original animation components are isolated previews until production integration is implemented.

Possible families after that reasoning pass:

| The narration... | Use |
|---|---|
| opens cold, or lands one strong line | `kinetic-hook` |
| explains, argues, compares | `host-*`: the host beside a map, document, chart, clip or painting |
| names a place, a journey, a border | `host-map-route`, `host-map-highlight`, `full-map-move` |
| quotes or cites a law, charter, letter, ledger | `host-document`, `full-document` |
| gives a number | `host-chart` (with the source) or a `kinetic` line |
| describes a person, a building, an event | `full-broll-image`, `full-clip` |
| tells people doing something (a deal, a panic, a meeting) | `stage-two-characters`, `stage-cutout-explain` |
| speaks straight to the viewer, a joke, a turn | `host-close-talk`, `stage-talking-closeup` |

Mix host and B-roll; let the story decide. A run of four of the same layout is a smell (P01).

**Assets.** For every picture, document or clip: what it must show, which scene, and where it probably is. Then add each one to `assets/requests.json` (`status: "open"`) so the downloader agent and the owner can work through them. If nothing real exists (an abstract idea), say how you'll draw it instead (objects, props, a chart, a card). Ask the owner before planning on AI illustrations.

**Questions.** Anything you need the owner to decide.

Write a first `scenes.json` with every scene's `id`, `layout`, `start`, `end`, `template` and `note` (the notes are what the owner reviews from), then run `npm run check <name>`, set the plan stage to `"waiting"` in `review/status.json`, and tell the owner: "The plan for <name> is ready: open it on the review page (start.bat), Sign-off tab." **Stop there** until the plan is approved.

## 2. Build (sign-off 2)

- Fill each scene from its template: copy the template's `scene`, replace every `{{SLOT}}`, keep `template` set.
- Times: from the word timings. A scene starts on the first word of its idea (or a beat before, about 0.1 s) and ends where the next begins. Inside a scene, time each `at` to the word it belongs to: the pin drops when the city is named, the counter runs while the number is said, the mark lands on the quoted line.
- Assets: use only files that are in `assets/index.json`. While a request is open, leave that scene with what you have and its `note` saying what's missing; don't invent a path.
- Text on screen comes from the script, word for word, with `[VERIFY]` where the script has it.
- After each batch of scenes: `npm run check <name>`, fix every error, read every warning. Then `npm run sheet <name>` and look at `out/<name>/sheet/` yourself before asking the owner.
- When it's ready: set the preview stage to `"waiting"` and tell the owner what to look at. Then work through the comments in `review/comments.json` (RULES.md section 10) until the owner approves.

## 3. Export (sign-off 3)

Only after the preview is approved: `npm run render <name>` (or the owner presses Export on the Sign-off tab). The owner watches the MP4 and signs off on Final.

## New kinds of scene

If the story needs something no template covers, build it, flag it in the scene's `note` ("new: ..."), and ask the owner whether to save it as a template. When they say yes, save it (RULES.md section 10) and run `npm run catalog`.

## Corner cases

- **The narration changes after planning.** Re-run align, keep scene ids, move times; tell the owner which scenes changed.
- **A fact in the script looks wrong.** Don't fix it silently on screen. Mark it `[VERIFY]`, tell the owner, and leave the script to the writer.
- **Long lists in the narration** (five countries, six banks): one scene that builds the list (pins dropping, bars growing), not five scenes.
- **Very short lines** (under a second): merge them into the scene before or after.
- **The same place twice**: reuse the map but change the view, so it doesn't look like a repeat.

## Structured visual-intent assistance

Before choosing templates, follow rules/SCENE_SELECTION.md. Use docs/SCENE_CHOICE_ASSISTANCE.md and npm run scenechoices on a project sidecar to expose evidence/capability gaps. Declare only verified source scope; ready advice is not production approval. docs/SCENE_RECIPES.md covers the isolated original illustration presets; do not emit unsupported production layer types for them.


## Studio template discovery (11 November2026)

Before choosing shots, run `npm run templatecatalog -- --project <name>` (read-only).
Search by the beat's visual purpose with `--search flow`, `--search comparison`,
`--search document`; use `--unused` to notice underused candidates. The same data
is in the studio Scene templates view with existing-episode examples. Read each
candidate's use/avoid/input requirements. Explain why the selected visual serves
this beat, what evidence/assets it requires and what action changes on screen.
An unused template is a candidate, not a quota. Keep verified evidence needs and
physical action ahead of variety scores. Do not change facts to fit a template,
substitute unrelated images or turn every number into a counter. New actors use
our original library, not legacy-rig engineering recipes.

Director defaults now avoid carrying old background photos onto later kinetic
beats; opt-in carry_background uses only immediate non-kinetic context. Explicit
scene backgrounds remain authored choices. Loud manual transitions count against
automatic spacing; short shots stay calm, reactions never erase authored keys.
Sound placement respects explicit sfx:[] silence, authored cues across boundaries,
a three-auto-cue-per-shot cap and two-second identical-cue cooldown. These code
rules do not rewrite existing episode manifests until the plan is deliberately
rebuilt. Scene planning still requires editorial/source judgement.
