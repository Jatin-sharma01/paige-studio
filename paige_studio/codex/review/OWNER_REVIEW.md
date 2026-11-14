# End-of-job review checklist

Owner instruction, 14 November 2026: complete Codex J2-0 through J2-6 without intermediate review. Claude drawing tasks remain Claude-owned. Built does not mean approved.

Paths below are relative to paige_studio/.

- [ ] J2-0: codex/review/reports/J2-0_report.md; proof sheets and source frames: out/history_format/proofs_2026-11/; start with actor_marks.jpg, exteriors_snow.jpg, cast_base.jpg. Art approval belongs to Claude/owner.
- [ ] J2-1: codex/review/reports/J2-1_report.md; schema: engine/schema/beatsheet.schema.json; coverage: out/history_format/proofs_2026-11/coverage.log.
- [ ] J2-2 golden stills. [Step report](reports/J2-2_report.md). Review paths: engine/previews/golden/manifest.json; engine/previews/golden/; out/history_format/golden_verify.log; out/history_format/golden_mutation/outline_widened.png.
- [ ] J2-3 quality gates. [Step report](reports/J2-3_report.md). Review paths: out/obama_bailout/gate_report.md; out/obama_bailout/gate/readability_failures.jpg; out/obama_bailout/gate/compare/; out/obama_bailout/gate/render_errors.json.
- [ ] J2-4 scaffolder. [Step report](reports/J2-4_report.md). Review paths: out/history_format/scaffold/obama_bailout/beats_draft.json; out/history_format/scaffold/obama_bailout/standins_draft.json; out/history_format/scaffold/obama_bailout/beats_draft_pictures.md; out/history_format/scaffold/obama_bailout/source_spans.json.
- [ ] J2-5 render speed. [Step report](reports/J2-5_report.md). Review paths: out/obama_bailout/benchmark/cold.json; out/obama_bailout/benchmark/warm.json; out/obama_bailout/benchmark/cache/.
- [ ] J2-6 silent sound plumbing. [Step report](reports/J2-6_report.md). Review paths: out/obama_bailout/sound_slots.json; out/obama_bailout/sound_report.md; out/history_format/T16/silent_default_60s.wav.

Known review items: 63 sampled furniture-overlap marks; standing marks ignore their declared ground; snow accumulation differs by set. No Codex visual approval. Reports distinguish completed checks from limitations.

Final verification: production props SHA-256 66915bf4277925b62457ff5f9dc06bd1f7fa68cf4b8cd83cb718aed78a41d282. Full-workspace typecheck errors from concurrent MapLayers work: out/history_format/final_typecheck.log. Open acceptance items are identified in each step report.
