# T11. Data and explainer exhibits (charts, money, power, process)

Read `paige_studio/codex/STANDARDS.md` first. Files: `Studio.tsx`, `Explain.tsx`, `devices.tsx`, `types.ts` (exhibits). Rule: **picture the number, never a bare counter** (owner memory). Every number needs a drawn comparison.

## Build as studio exhibits AND as full-frame explainer shots
1. **Charts**: bar, horizontal bar, grouped bar, stacked bar, line (1 to 4 series with end labels), area, step line (rates), scatter with labels, pie/donut (max 6 slices, labelled outside), waterfall, bullet (target vs actual), slope chart (before/after), small multiples (up to 6), table with highlighted cell. Draw-on animation word-anchored; axis labels hand-lettered; units; source line in small text (from beat sheet, shown if provided).
2. **Politics charts**: seat arc (parliament hemicycle with party blocks and majority line), election bars with margin, poll trend lines with band, vote tally ticker, electoral-vote counter bar (270 line), turnout dots (100 dots, X filled), budget breakdown stack, debt clock (visual stack + digit roll), approval rating gauge, swing arrows, coalition builder (blocks snapping together to a majority).
3. **Money to scale**: pile-of-cash comparator (one bill = N dollars; stacks and pallets and trucks; person for scale), gold bar stack, a "budget as a $100 bill" splitter, trillion-vs-billion-vs-million block scales, salary-vs-CEO bars, price-over-time basket, inflation shrinking dollar, "where your tax dollar goes" coin split.
4. **Process explainers**: how a bill becomes law (stepped flow), how a vote works, how a bank run works (arrows between bank, savers, central bank), how QE works, how a tariff moves (importer → customer), supply chain chain, loan chain (lender → borrower → default), flowchart (boxes, arrows, yes/no), cycle diagram, funnel, pyramid, tug-of-war (two sides pulling a rope), scales balancing, domino chain, bridge with load.
5. **Relationship diagrams**: org chart, ownership web (company boxes with % arrows), money-flow web (nodes with sized arrows), network map (people as heads with lines), family tree, timeline strip (dated dots, up to 12), timeline stack (before/after), "who said what" speech columns, cast board (portraits with names).
6. All obey: label collision check in `layout.ts` extended; text fit; 4.5 colour contrast on every label; hand-lettered numerals.

## Acceptance
- Sheets: charts (14), politics (10), money (8), process (10), relationship (9), each tile 320 px with realistic sample data from a US bailout / election / Roman debt example.
- Hero stills: seat arc, electoral map-linked bar, pile of cash to scale, bank-run flow, ownership web.
- `npm run beats` validates numeric fields and warns on pie with more than 6 slices and unlabelled axes.
- Chart data fields documented in the menu.
