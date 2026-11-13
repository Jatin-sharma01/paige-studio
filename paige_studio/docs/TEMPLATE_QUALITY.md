# Template quality and rendered evidence

Run `npm run templateproof` or `-- --case stats|receipt|flow|portrait|delayed`.
Each case is a six-second isolated Episode render with synthetic, clearly labelled
data/artwork. Output: out/template_quality. No real project/voice/episode renders.

## Fixed content errors

- Statistics cards used only the first wrapped value line. Scale/unit words could
  disappear, changing what viewers read. paintStats now fits and renders complete
  values/units, counts the complete value, reserves vertical space for wrapped
  labels and places the underline beneath the entire value block. Numeric data
  and authored timing remain unchanged; no ellipsis hides an amount.
- activeLayer selected the first layer before its at cue. It now returns no layer
  until a layer actually becomes eligible. Exact layer-local clocks remain intact.
  Author a context card when a long delay needs explanation, rather than relying
  on an accidental early reveal or leaving a blank board.
- New full-source-portrait template uses fit:contain, move:none and grade:none
  to retain the whole source/head/clothing/context. This is an explicit template,
  not a silent change to existing cover-crop defaults. Source-qualified captions
  and credits remain required. Generic B-roll is not authenticated event evidence.
- Flow template guidance now explains optional link times for spoken transfers;
  no new required placeholder breaks old plans.

## Rendered cases inspected

Stats: four cards with wrapped currency/scales, percent, quantity and year;
complete units visible, labels separated and the year does not count up.
Receipt: individual arithmetic rows/reveal and final stamp remain readable.
Flow: visible ordered transfer arrows and moving coins, with authored link times.
Portrait: complete synthetic portrait and frame boundaries remain visible over
soft fill. Delayed: before-cue frame empty; after-cue text appears on the right
local clock. Corresponding stills are in out/template_quality/*.png.

Regression tests use the real statistics painter and capture rendered text to
assert no unit/scale is dropped. They also test exact cue boundaries, local clocks,
empty layers and undistorted whole-source portrait/landscape framing. Full actual
renderer proofs complement those unit checks; they are not browser UI QA.

Source: engine/src/layers/{frame,panels}.ts, layers/quality.test.ts,
engine/previews/templateQuality.tsx, cli/templateProof.ts and the new template.
Template catalogue now contains115templates. This is a representative quality
pass, not a claim that every existing template has been individually reviewed.
Dense/composite diagrams, tiny screens and period-specific art still need scoped
evaluation; keep source fit and narrative purpose ahead of visual variety.
