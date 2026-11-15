# Thumbnail editing expansion

The native builder now offers bounded local undo/redo (60edits), redo-branch
invalidation, Duplicate as new, left/right image placement for Subject+headline,
independent comparison zoom, headline scale, text colour and background colour.
These are optional settings: old designs retain old geometry/defaults. Authored
non-builder thumbnails remain protected; duplicate creates a new saved ID.

Both SVG preview and Pillow export use the shared emitted geometry. An export
inspection caught that Pillow headlines expect fill, not color; the builder now
emits the correct field and the render test counts actual chosen-colour pixels.
Five nominal/custom variants render at1920x1080 with320px feed proofs under
out/studio_checks/thumbnail_designs. Customized right-subject and comparison feed
proofs were visually inspected. Editing history tests cover undo/redo, branching,
reset-on-load, immutable originals and bounds; validation tests reject bad scale,
zoom, colour and placement. Typecheck and production build pass after the test
ID union was widened for custom fixtures. Actual UI navigation remains untested
because browser control is disabled in Work settings.

Sources: review/shared/thumbnailBuilder.ts, thumbnailHistory.ts,
review/app/ThumbnailBuilder.tsx and server/thumbnail{Builder,Render}.test.ts.

These are flexible starter layouts, not the owner's promised reference styles.
No actual references have been supplied in this chat/repo work package. Real
subject selection, exact output typography, title/claim/source review and human
small-screen evaluation remain required; no click-through or revenue prediction.
Do not generate a false before/after claim just because two panels are available.

Actual Episode13 draft comparison is documented in PACKAGING_PROOF.md. It uses
the local-only thumbnailproof command and retains all saved project data.
