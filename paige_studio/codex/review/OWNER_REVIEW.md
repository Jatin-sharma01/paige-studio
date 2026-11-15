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

## After T10 on 14 November

T09 and T10 are committed and await owner review. The earlier MapLayers typecheck failure has cleared. All 1,090 existing golden stills matched in 88.8 seconds. The refreshed authoring schema includes the committed map fields. Eight nested word anchors resolved to the expected second. The obama_bailout props hash still matches the recorded baseline.

- [T09 vehicle and animal report](reports/T09_report.md)
- [T10 map report and remaining features](reports/T10_report.md)
- [Post-T10 golden log](../../out/history_format/post_T10_golden.log)
- [Map anchor regression test](../../engine/previews/history_map_anchors.test.ts)
- [Claude task order and dependencies](../tasks/ORDER.md)

Nine Claude queue entries remain open: T11 data exhibits, T12 text and cards, T14 Paige and studio, T13 picture treatments after T14, T15 transitions and camera, T17 ambient motion and light after T15, 33 flags, T23 Video 13 restaging when reopened, and T24 showcase last.

Codex follow-up remains on dedicated golden fixtures for the new features, validator audio-duration and credit-ledger checks, and the scaffolder's speech, vehicle and repeated-set rules. Episode 13 shot 48 and the sampled actor marks remain in the review list.

## Dedicated T09 and T10 regression fixtures

The manifest now contains 1,174 fixtures. All 84 additions passed a second render in 11.9 seconds. They cover all 76 named movers and eight map-layer scenarios. The earlier 1,090 references were preserved. TypeScript passed.

- [Fixture manifest](../../engine/previews/golden/manifest.json)
- [Mover example](../../engine/previews/golden/extension.mover.sedan.png)
- [Map example](../../engine/previews/golden/extension.map.election.png)
- [Verification log](../../out/history_format/extensions_verify.log)

These checks cover stills at the selected frames. Visual approval remains open.

## Validator and scaffold follow-up

TypeScript and the authoring, scaffolding and follow-up regression files passed. The validator now checks narration duration and the asset credit ledger. The scaffold proposes direct speech and vehicle or animal staging, varies repeated room doors and flags repeated exteriors for staging review.

- [Regression cases](../../engine/previews/history_followup.test.ts)
- [Media checks](../../cli/historyMediaAudit.ts)
- [Scaffold rules](../../engine/src/history/scaffold.ts)
- [Episode 13 generated draft](../../out/history_format/scaffold/obama_bailout/beats_draft.json)
- [Draft rhythm and picture mix](../../out/history_format/scaffold/obama_bailout/draft_report.md)
- [Draft picture requests](../../out/history_format/scaffold/obama_bailout/beats_draft_pictures.md)

The draft compiled with 435 shots and zero compiler errors. All 435 carry editorial verification flags. Text-only shots occupy 74.1% of the draft duration and seven rhythm gates fail. Review quotation attribution, mover staging, room continuity and the picture requests alongside the script. The Claude artwork queue and Episode 13 proof review above remain open.
