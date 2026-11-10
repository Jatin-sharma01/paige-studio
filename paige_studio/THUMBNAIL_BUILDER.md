# Native thumbnail builder

Open Thumbnails in Paige Studio. The builder works without Claude or a copied
episode template. It uses existing images from this project; no AI images are
generated automatically. Three original starter layouts are available:

- Subject + headline: a large image beside one to three words.
- Evidence + banner: image with a separate bottom text band.
- Two-image contrast: independent image crops under one headline.

Choose images, set the video title/headline, accent colour, image zoom and each
image's crop focus. The layout preview and320/160px feed previews update locally.
Save design writes thumbnails.json but does not render/export. Draw saved design
uses the existing Pillow thumbnail renderer and displays its exact output below.
A release.json destination is required for that existing draw/export path; draft
creation itself does not require an episode final folder.

The SVG layout preview approximates text fitting. Exact exported typography is
the Pillow render, not the browser sketch. Source geometry is shared by both.
Current designs use project images, not the portrait-cutout library; the existing
portrait/template tooling remains available below. Owner-reference layouts,
freeform layer dragging, multi-image upload, undo history and caption/title
quality evaluation remain separate tasks. No click-through improvement is claimed.

Select a saved native design to edit it, or New design to create another. Reload
saved designs discards local form edits and loads the current plan. Concurrent
plan edits cause a conflict instead of being overwritten. Other authored
thumbnails, picked IDs, portrait prompts and plan metadata are preserved. Old
thumbnail-card text edits update native builder settings too.

API: GET/POST /api/thumbs/builder, with explicit project identity and revision.
Save validates layouts/fields/text length/crop/zoom/colour and real image paths,
refuses external junction targets, preserves malformed plans and blocks frozen
projects. Writes use temp/rename. Existing thumbnail mutation routes now have a
delivered-project guard; the new builder also checks at the store boundary.
There is no global lock against independent external processes writing the same
plan. Source matching/licence checks remain editorial responsibilities.

Source: review/shared/thumbnailBuilder.ts; review/server/thumbnailBuilder.ts;
review/app/ThumbnailBuilder.tsx. New Pillow primitives frame and box are in
agents/thumbs/thumbs.py. Source images are cropped without stretching.

Verification:

```powershell
node --import tsx review/server/thumbnailBuilder.test.ts
node --import tsx review/server/thumbnailRender.test.ts
npm run typecheck
npm run studiocheck -- --render-proof
```

The actual renderer test uses synthetic images in a scoped temporary directory
and retains three layouts/feed proofs under out/studio_checks/thumbnail_designs.
It does not create/edit thumbnails in Episode13 or any other real episode.
Current browser interaction/layout QA is unavailable in Work settings; unit,
production-build and renderer checks are not a substitute for browser QA.
