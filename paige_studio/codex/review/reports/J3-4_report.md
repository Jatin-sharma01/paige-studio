TASK: J3-4
COMMIT: Resolve locally with `git log -1 --format=%H -- paige_studio/codex/review/reports/J3-4_report.md` from the repository root.
FILES CHANGED: engine/src/history/scaffold.ts, cli/historyScaffold.ts, engine/previews/history_scaffold.test.ts, engine/previews/history_scaffold_gates.test.ts, codex/review/QUEUE.md and this report.
WHAT NOW EXISTS: In-place, deterministic draft generation using the generated writer menu, narration alignment, project map pins and terrain, existing scene anchors and credited pictures. Each row includes its narration, review reason and any picture request. Output lives under out/history_format/scaffold/obama_bailout/.
COMMANDS RUN:
- npm run scaffold -- obama_bailout generated 422 rows with zero compiler errors.
- npm run beats -- obama_bailout ../../out/history_format/scaffold/obama_bailout/beats_draft.json succeeded with 434 warnings. Full output is in validation.log beside the draft.
- npm run beats -- obama_bailout before and after gave SHA-256 66915bf4277925b62457ff5f9dc06bd1f7fa68cf4b8cd83cb718aed78a41d282.
- npx tsx --test engine/previews/history_scaffold.test.ts engine/previews/history_scaffold_gates.test.ts engine/previews/history_followup.test.ts passed all 9 tests.
- npx tsc --noEmit -p . passed.
STILLS: No drawing or template changes. Verification used compiled rows and event times.
SELF-CHECK:

| Measure | Job 2 review | J3-4 draft |
|---|---:|---:|
| Shots | 435 | 422 |
| Studio / scene | 383 / 52 | 215 / 118 |
| Text-only (includes document and quote cards) | 75% | 26/422 (6.16%), PASS |
| Word exhibits / bare counters | 236 / 85 | 0 / 0, PASS |
| Generic exterior scenes | 21/52 | 0/118, PASS |
| Median consecutive studio block | 43 s | 7.70 s, PASS |
| Map / card / chart / placed picture requests | 0 each | 36 / 26 / 27 / 162, PASS |
| Longest visible-change interval | unreported | 2.90 s, PASS |
| Transitions | unreported | 421 plain cuts, PASS |
| Picture reuse | unreported | 9 placed files, 9 distinct, PASS |
| Draft compilation | unreported | CLI exit 0, PASS |

Changes were measured through each shot end, including silent Paige poses and timed narration tags. The sound cue list alone omits both. The place rule uses project coordinates. A directional people flow requires an explicit travel verb and both named endpoints. The route rule has a synthetic test. All 36 production-draft maps use pins.

Templates: studio 215, scene 118, map 36, explain 27, card 26

Charts: cash_pile 24, gauge 2, block_scale 1

Sets: tv_studio 60, campaign_hq 16, senate_floor 12, bank_lobby 9, debate_stage 4, courtroom 3, trading_floor 3, oval_office 2, factory_floor 2, legislature_chamber 2, sea 1, hearing_room 1, farm_field 1, bridge 1, polling_place 1

Flagged rows by reason (1-based):

- Illustrative studio portrait. Verify identity and staging. Rows 1, 10, 18, 31, 32, 33, 40, 41, 43, 44, 46, 64, 71, 76, 96, 107, 111, 118, 121, 130, 134, 225, 229, 231, 233, 236, 237, 244, 254, 262, 269, 288, 289, 291, 297, 299, 302, 303, 304, 313, 317, 319, 323, 326, 327, 331, 345, 348, 366, 379, 386, 422.
- Check named setting and staging. Rows 2, 9, 14, 38, 52, 55, 58, 68, 80, 81, 85, 86, 88, 95, 98, 114, 116, 119, 120, 122, 125, 136, 139, 146, 148, 153, 172, 179, 190, 196, 203, 205, 220, 221, 239, 255, 305, 311, 343, 344, 346, 359, 363, 381, 409, 413.
- Verify this credited picture against the passage. Rows 3, 7, 84, 93, 108, 163, 226.
- Check the narrated object and its context. Reconcile alignment with script. Rows 4, 123, 185, 186, 188, 208, 339, 340, 341, 354.
- Check named setting and staging. Reconcile alignment with script. Rows 5, 16, 24, 100, 202, 206, 210, 260, 264, 280, 347, 356.
- Presenter pending a sourced picture. Reconcile alignment with script. Rows 6, 19, 26, 50, 138, 162, 204, 207, 232, 240, 263, 267, 316, 353, 370, 375, 406, 415, 416, 419.
- Check quoted words and supply attribution. Rows 8, 37, 73, 109, 115, 167, 183, 287, 298, 330, 338, 399.
- Illustrative studio portrait. Verify identity and staging. Reconcile alignment with script. Rows 11, 94, 131, 197, 234, 242, 249, 329.
- Verify the place and position from the project map. Reconcile alignment with script. Rows 12, 13, 20.
- Presenter pending a sourced picture. Rows 15, 25, 27, 28, 29, 34, 35, 36, 42, 48, 49, 51, 53, 54, 56, 60, 63, 65, 66, 74, 77, 79, 82, 87, 89, 92, 97, 99, 101, 102, 105, 110, 113, 117, 124, 126, 127, 132, 137, 141, 142, 144, 149, 150, 151, 152, 160, 164, 165, 166, 168, 170, 171, 178, 180, 192, 194, 195, 200, 201, 211, 213, 214, 217, 218, 219, 222, 223, 224, 227, 230, 241, 243, 245, 246, 247, 248, 252, 253, 256, 258, 266, 268, 270, 271, 272, 273, 274, 276, 277, 278, 279, 281, 282, 283, 285, 286, 290, 292, 293, 296, 300, 301, 308, 309, 310, 312, 315, 328, 334, 351, 358, 360, 362, 368, 372, 374, 380, 385, 387, 388, 390, 391, 392, 393, 395, 400, 401, 403, 408, 417, 418, 421.
- Verify this credited picture against the passage. Reconcile alignment with script. Rows 17, 83.
- Verify the place and position from the project map. Rows 21, 22, 23, 30, 39, 45, 47, 57, 59, 61, 62, 67, 69, 70, 75, 78, 90, 91, 104, 106, 128, 140, 145, 176, 216, 238, 251, 257, 259, 350, 364, 365, 407.
- Illustrative document. Verify original wording before use. Rows 72, 112, 187, 189, 212, 250, 325, 357, 361, 397, 405.
- Check the narrated object and its context. Rows 103, 129, 133, 135, 147, 154, 157, 159, 161, 174, 175, 177, 181, 182, 184, 198, 209, 228, 235, 261, 275, 284, 294, 295, 306, 307, 314, 324, 332, 333, 335, 337, 342, 349, 376, 378, 382, 394, 402, 410, 411, 412, 414.
- Check quantity, unit and narrated referent. Reconcile alignment with script. Rows 143, 155, 158, 169, 173, 191, 199, 215, 265, 318, 320, 321, 322, 352, 355, 367, 369, 371, 373, 377, 383, 384, 389, 396, 398, 404, 420.
- Check quoted words and supply attribution. Reconcile alignment with script. Rows 156.
- Illustrative document. Verify original wording before use. Reconcile alignment with script. Rows 193, 336.

SMALL-SIZE CHECK: No 320 px visual inspection. Text fit and tag placement remain editorial checks.
NOT DONE / UNSURE: All 422 rows need review. Of 162 picture requests, 153 await a sourced file and play as presenter beats. Sixty scenes use the TV studio as an illustrative portrait setting. Quote cards need attribution and the document cards use narration pending authentication. The historical rhythm profile separately flags shot rate, median shot duration, hard-cut share, whips and camera pushes. No new dependencies.
ENGINE REQUESTS: None.
DRAWING REQUESTS (not done): None.
