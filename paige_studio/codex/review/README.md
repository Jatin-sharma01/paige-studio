# Review folder

- `reports/` : Codex's report for each task (format in `../STANDARDS.md` section 4).
- `fixes/` : Claude's fix prompts, one file per round, named `T05_fix1.md`. A fix prompt lists numbered defects, each with the still to look at, what is wrong, and the acceptance line. Codex handles them like a task and appends to the same report under `## Fix round 1`.
- `QUEUE.md` : the board.

Claude's review checklist per task: open the report; open every contact sheet and the hero stills; check each SELF-CHECK line against the pictures (trust the picture, not the claim); check the 320 px readability list; run `npx tsc --noEmit -p .`, `npm run beats -- obama_bailout` hash comparison, and `npm run golden` once it exists; read the diff only where the pictures look wrong. Verdict into `QUEUE.md`.
