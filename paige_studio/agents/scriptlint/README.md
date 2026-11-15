# scriptlint

Read-only script and research-pack checker. Rules: `rules/WRITING.md`, `rules/RESEARCH_PACK.md`.

```
npm run scriptlint -- "13"                 # episode number or part of the folder name in 01_ACTIVE_PRODUCTION
npm run scriptlint -- "13" --strict --quiet
npm run scriptlint -- "13" --research      # research.md only (budget and claims table), before writing
npm run scriptlint:test
```

Needs `script.md` and, for the claim cross-check, `research.md` (or `research_revision_*/research.md`) in the episode folder. Exit code 1 if any ERROR.

| Rule | Level | What |
|---|---|---|
| L01 to L06 | error/warn | Narration words against the 40-minute floor (5,200 at 130 wpm), the 60-minute ceiling, and each chapter against the budget table (or 600 to 950 words by default). |
| W01 to W10 | error/warn | Banned vocabulary, em dashes, negative parallelism, vague superlatives, questions outside the cold open, long sentences, "So," and "here's what" counts. |
| C01 | warn (error with `--strict`) | A number, date or quote with no `[S#]` marker in its paragraph (its sentence with `--strict`). |
| C02, S04, S05 | error/warn | Marker with no claims-table row, or pointing to a `[VERIFY]` or conflict row. |
| S03 | error | `[VERIFY]` left in the script. |
| V01 | warn | Sentence of 9+ words with no proper noun, number, quote or concrete noun, so nothing to show. A hint, not a verdict. |
| R01 to R13 | error/warn | Research pack: budget table, claims table columns, status words, Source 2 on figures, Wikipedia or AI report cited as a source, unmet claims-needed per chapter. |

Limits: it counts words, not facts. A clean run says nothing about whether a claim is true (MISTAKES.md, 12 Nov 2026). The showable test is a keyword heuristic.
