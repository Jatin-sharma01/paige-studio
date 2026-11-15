TASK: T11 (built by Claude, 14 Nov 2026)
COMMIT: see git log, "T11: charts and diagrams"
FILES CHANGED: new `engine/src/history/Charts.tsx`, `chartChecks.ts`; new `engine/previews/history_charts.tsx`, `history_charts.test.ts`; edited `Explain.tsx` (new explain kind `chart`), `theme.ts` (`CHART` palette), `ZIRO_STYLE_BIBLE.md`, `codex/review/QUEUE.md`. `Studio.tsx`, `devices.tsx`, `types.ts`, `layout.ts` not touched.

WHAT NOW EXISTS: an explain shot with `"kind": "chart"` and a `chart` object. 47 chart types, one drawing each, all in the same box:
- Charts (15): bar, hbar, grouped, stacked, line, area, step, scatter, pie, donut, waterfall, bullet, slope, multiples, table.
- Politics (9): seats (hemicycle with majority line), margin, ev_bar (count with a "to win" line), turnout (100 figures), budget, debt_clock (digits plus a cash pile and a person), gauge, swing, coalition (blocks dropping in up to the majority line).
- Money to scale (8): cash_pile, gold_stack, bill_split, block_scale, pay_gap, basket, shrinking_dollar, coin_split.
- Process (8): steps, flowchart, cycle, funnel, pyramid, tug_of_war, dominoes, bridge.
- Relationship (7): web (heads, props or boxes with labelled, sized arrows), org, network, timeline, before_after, said, cast_board.
- Common fields: `unit`, `source` (small line bottom left, shown only if given), `xLabel`, `yLabel`, `start`. Draw-on is timed from `start`.
- `chartWarnings(chart, where)` in `chartChecks.ts`: non-numbers, series length, unlabelled axes, pie over 6 slices, lines over 4, seats and majority, totals, table shape, ranges, unknown cast looks, links to missing nodes, too many nodes, events or bundles.

COMMANDS RUN:
- `npx --no-install tsc --noEmit -p .`: clean.
- `npx tsx --test engine/previews/history_charts.test.ts`: 4 pass (every type draws at three times with no NaN; samples are clean; 15 mistakes are each named; number formatting).
- Maps, movers and the 11 other history tests: pass.
- Not run: `npm run menu`, `npm run beats -- obama_bailout` hash (Codex job 2 owns those files).

STILLS (`out/history_format/t11/`): `sheet_charts.jpg` (15), `sheet_politics.jpg` (9), `sheet_money.jpg` (8), `sheet_process.jpg` (8), `sheet_relationship.jpg` (7), tiles 320 px. Heroes: `hero_seats.png`, `hero_ev_bar.png`, `hero_cash_pile.png`, `hero_web.png` (bank-run flow), `hero_org.png` (ownership web), plus `hero_slope`, `hero_coalition`, `hero_timeline`, `hero_said`, `hero_gauge`, `hero_line`, `hero_network`. Every number, name and date is sample data and each still says so in its heading.

SELF-CHECK:
- Sheets: charts 14 asked, 15 built: PASS. Politics 10 asked, 9 built: PARTLY (poll trend is `line` with `band`; vote tally ticker is the map tally from T10). Money 8: PASS. Process 10 asked, 8 built: PARTLY (bill-to-law, vote, bank run, QE, tariff, supply chain and loan chain are all `steps` or `web` with different data; scales already existed as explain kind `scale`). Relationship 9 asked, 7 built: PARTLY (ownership web and money-flow web are `web`/`org`; family tree is `org`).
- "Realistic sample data from a US bailout / election / Roman debt example": NOT DONE on purpose. The samples are plainly invented and labelled, because realistic-looking figures in a proof would be invented facts.
- Hero stills (seat arc, electoral bar, pile of cash, bank-run flow, ownership web): PASS. The electoral bar is not linked to the map; it is the same data shape as the T10 map tally.
- `npm run beats` validates numeric fields, pie over 6, unlabelled axes: PARTLY. The checks exist and are tested; `beats.ts` does not call `chartWarnings` yet (Codex's file). One line for Codex: for an explain shot of kind `chart`, push `chartWarnings(shot.chart, 'shot N')`.
- Studio exhibits AND full-frame: PARTLY. Full-frame only. `ChartArt` draws in a fixed 1560 x 660 box so `Studio.tsx` can place it scaled; that hook belongs with T14.
- Draw-on word-anchored: PARTLY. Timed from `start` with a fixed stagger; per-item `at` exists on parts, nodes and links only.
- Label collision check extended in `layout.ts`: NOT DONE. Slope end labels and twin links avoid each other; nothing general.
- 4.5 contrast on every label: not measured. Labels are ink on paper or white on a series colour; white on the gold series colour is the weak one.
- Picture the number: debt_clock always draws its pile; there is no bare counter type.

SMALL-SIZE CHECK: at 320 px, axis numbers, the pay_gap figures, flowchart box text, cast_board roles and multiples end labels are hard to read. Coalition labels for small parties sit close to the majority line.

NOT DONE / UNSURE: text fitting is by simple length rules, so a long label can overflow a box. `tug_of_war` shows at most three figures a side. `block_scale` is true to scale, so a million beside a trillion is a dot (that is the point, but it reads as missing). Not owner-approved.

ENGINE REQUESTS: a shared text-fit helper; a way to place `ChartArt` inside a studio shot (T14).
