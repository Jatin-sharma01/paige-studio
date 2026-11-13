# T19. Beat-sheet scaffolder (script → first-draft beat sheet)

Read `paige_studio/codex/STANDARDS.md` first. Needs T18. Files: new `agents/beats/scaffold.py` (or TS in `cli/`), read `paige_studio/rules/WRITING.md`, bible sections 3, 4, 17. This is a production helper that makes a **draft only**; a human or later model still reviews it.

## Goal
Given `script.md` and the aligned words, output `projects/<name>/beats_draft.json` with one row per sentence, a proposed template per row, the right cast names, the right set, props taken from nouns in the sentence, and word anchors. It must never invent facts or pictures.

## Build
1. **Sentence splitter** using aligned word times; 1 to 2 sentences per shot, shot durations from the words, long sentences split at clauses.
2. **Template chooser** (rule table, not an LLM call): named place → map/scene; number/percent/money → money-to-scale or chart exhibit; person named → stand-in or lower-third; document/law/treaty/quote → document or quote card; date at sentence start → date tag; "said/told" → speech line; crowd words (protesters, voters, soldiers, crowd) → crowd; vehicle/animal nouns → prop with move; abstract sentence → studio with a prop pun from noun. Keep studio near 30% of time with 5 to 9 s blocks.
3. **Set chooser**: place noun → set key (Congress → legislature_chamber...). Same set within 6 shots → C11 state change.
4. **Cast chooser**: role nouns → cast looks; named person → `standin:<slug>` stub added to `standins.json` with `source: "TODO"`.
5. **Picture request list**: `beats_draft_pictures.md` lists real pictures needed (named, with search words), never fabricated filenames.
6. **Rhythm guard**: after drafting, run the T15 rhythm check and nudge shot splits to land inside the table; print the table.
7. **Flags**: every non-obvious choice is annotated `"why": "..."` and `"verify": true` where it relies on an assumption about the script (e.g., ambiguous pronoun).

## Acceptance
- Run on `obama_bailout` into a scratch path (not over the real sheet). Report: shot count, mix table, rhythm table, number of `verify` flags, 10 randomly chosen rows with the script sentence and the proposed shot, honestly marked good or poor.
- Re-run is deterministic.
- Unit tests for the template rule table (30 sentences → expected template).
