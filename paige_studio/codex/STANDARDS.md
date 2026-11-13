# Standards for every Codex task

Read in this order before any task: `../../CLAUDE.md`, `../ZIRO_STYLE_BIBLE.md` (sections 4 to 9 and 18), `../CODEX_ENGINE_LOG.md`, `../ENGINE_MENU.md`, then `../codex/MASTER_PLAN.md`.

## 1. Scope rules

- Work only in `paige_studio/engine/src/history/`, `paige_studio/cli/history*.ts`, `paige_studio/engine/previews/`, `paige_studio/agents/` (only where a task says so), and `paige_studio/codex/`. Never touch `projects/*` beat sheets, scripts, voice files, delivered videos (01 to 10), or `tools/`.
- Test only on scratch props (`out/history_format/<task>/props.json`). Do not edit Video 13's beat sheet.
- **Never render a video clip or MP4.** Stills (single frames) only. No push. Commit locally on `paige`, one commit per task, message `T<nn>: <what>`, ending with the Co-Authored-By line given by the harness if any.
- Do not add dependencies without saying so in the report. No traced or copied frames from the Ziro reference videos. Every character, set, prop and icon is our own drawing from the written spec.
- Old beat sheets must keep working. If you must change a field, keep the old spelling as an alias and say so in the report. Check with the props SHA-256 trick used in K1 (`npm run beats -- obama_bailout` before and after, same hash unless the task says otherwise).

## 2. The detail ladder (how much detail things get)

Everything is drawn in code (SVG/React inside Remotion), flat fills with dark warm outline `#28201c`, no textures, no photo fills. Detail comes from **shape count, shading steps and small motion**, not from gradients.

| Level | Used for | Required |
|---|---|---|
| D1 icon | Pills, medallions, chart glyphs | Reads at 64 px. 1 to 3 shapes. |
| D2 prop | Anything held or placed on a set | Reads at 160 px. Outline 3 px, 2 fill tones (base + one shade), one highlight stroke, contact shadow, at least one identifying detail (the stamp on the cheque, the stripes on the flag). |
| D3 character | Every person | See T01. Reads at 320 px wide for the whole frame, face readable at 120 px. |
| D4 set | Backgrounds | Three planes (foreground cut by frame edge, actor plane, backdrop at lower contrast), one light direction, 8 to 20 set items, at least 2 ambient loops (cloud, flame, flag, screen flicker, dust, ticker). |
| D5 shot | The finished frame | Looks like it was composed: a focal point, 3 or more things that are not the focal point, no empty third of the frame unless it is deliberate negative space. |

Reference palette: grey studio `#c3c3c3`, outline `#28201c`, room palette in bible section 6. New palettes go in `theme.ts`, never hard-coded in a component.

## 3. Motion rules (from the bible, repeated because they get broken)

Camera locked by default; slow push-in 1 to 2.5% per second on maps, photos, wide scenes only. No parallax, no shake. Pose changes ease over 4 to 6 frames then settle. Held shots must have ambient motion. Change (cut or in-shot pop) at least every 3 seconds.

## 4. Every task delivers

1. The code, typed, `npx tsc --noEmit -p .` clean.
2. Menu updated: `npm run menu` regenerates `ENGINE_MENU.md`; new fields documented there by the generator and described in `ZIRO_STYLE_BIBLE.md` section 18 in the existing style (one short paragraph + one JSON example per feature).
3. Checks: new beat-sheet fields validated in `npm run beats` (clear warning text naming shot and field). Unit test in `engine/previews/*.test.ts` for any rule you add.
4. **Stills** in `out/history_format/<task>/`: one contact sheet per feature group (JPG, tiles 320 px wide, labelled with the field name) plus 3 full-size 1920x1080 hero stills. Use the stills scripts from K2 and K4 (see `CODEX_ENGINE_LOG.md`); if none fits, write one under `engine/previews/` and say so.
5. A **golden set**: add every new template/prop/character to the golden stills list (T21) so a later change that breaks it shows up.
6. A report at `codex/review/reports/T<nn>_report.md`, exactly:

```
TASK: T<nn>
COMMIT: <hash>
FILES CHANGED: <list>
WHAT NOW EXISTS: <names of every new template/prop/character/field, one line each>
COMMANDS RUN: <command + one-line result>
STILLS: <links to every sheet and hero still>
SELF-CHECK: <for each acceptance line in the task: PASS / FAIL / PARTLY + why>
SMALL-SIZE CHECK: <what is hard to read at 320 px, honestly>
NOT DONE / UNSURE: <anything>
ENGINE REQUESTS: <what you wished existed>
```

Be honest in SELF-CHECK. A listed FAIL costs less than a hidden one.

7. Tick "built" for the task in `codex/review/QUEUE.md`.

## 5. Politics content rules (the channel is mostly politics)

- Real people appear as stylised stand-ins identified by **sourced signature items and a name tag**, never by a trace of a photo. Respectful, not cruel caricature: no exaggerated deformity, no slurs, no gore. Violence is shown by aftermath, symbols and silhouettes, not by injury.
- No party-coded colours implied as truth: use neutral palette by default; party colour only when the beat sheet names the party and the story is about that party.
- Flags: draw national flags only from verified specs written in the task or looked up from a primary source; if unsure, mark `[VERIFY]` in a comment and leave the flag plain.
- Text on signs and documents comes from the beat sheet, never invented by the engine.
