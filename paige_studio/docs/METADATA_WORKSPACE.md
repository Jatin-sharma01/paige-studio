# Titles, description, tags and upload text

The studio's Titles & description view keeps title candidates, the selected title,
description, tags, title/thumbnail promise and private source notes together.
It shows the current thumbnail candidate and chapter markers for comparison.
This is an authoring/review tool, not an automatic claim verifier or SEO predictor.

Save reviewed draft writes projects/<name>/review/metadata.json with version1,
the source fingerprint and the editable fields. Script/scenes changes mark the
draft stale; source/revision conflicts refuse an overwrite. Frozen projects are
read-only. Reload saved draft discards local form edits. Corrupt/unsupported
metadata is preserved for inspection. Writes use a scoped temp/rename; there is
no global multi-process writer lock.

Download upload text exports only the selected title, public description,
optional current chapters and deduplicated tags. Private source notes and the
internal thumbnail-promise field are excluded. It does not upload to YouTube,
modify a published description or write into the episode final folder.
Unresolved public VERIFY/TODO markers, stale drafts and incomplete descriptions
block export. Source notes are an authoring checklist, not evidence validation.

Chapter exports retain real scene-plan times. Invalid chapter lists must be
reviewed or excluded; the tool never moves markers or invents extra chapters to
make them pass. The export also checks description length after appending markers.
Implementation limits follow the documented100-character title and5000-character
description bounds, with a conservative internal tag-list budget.

Platform references checked11November2026:

- [YouTube chapter requirements](https://support.google.com/youtube/answer/9884579?hl=en):
  a zero-start marker, at least three ascending entries, and each segment at least
  ten seconds. These structural checks do not establish account/video eligibility.
- [YouTube video settings](https://support.google.com/youtube/answer/57404?hl=en):
  title/description limits. Platform acceptance remains a separate upload check.

## Authoring workflow

Read CLAUDE.md, the approved script and the claim sources before drafting.
Develop distinct, concrete title angles tied to an actual question/consequence in
the episode. Record the supporting passage/source in private notes. State what
the title and thumbnail promise together, and verify the video delivers it.
Avoid invented numbers, quotes, certainty or conflict to make packaging stronger.
Descriptions should explain this episode rather than repeat generic channel copy;
include traceable credits/links when needed. Tags should describe the actual
subject. Do not present metadata formatting as demonstrated audience performance.

Owner-reference thumbnail layouts and measured title/thumbnail experiments remain
separate work. The native thumbnail builder is documented in THUMBNAIL_BUILDER.md.

Source: review/app/Metadata.tsx, review/shared/metadata.ts,
review/server/metadata.ts. API GET/POST /api/metadata and
GET /api/metadata/export require explicit project identity; saves also require
the current file revision and script/scenes fingerprint. Browser layout/interaction
QA remains unavailable in this environment.

Run `node --import tsx review/server/metadata.test.ts` or the consolidated
`npm run studiocheck -- --render-proof` suite. Tests use scoped temporary fixtures;
no metadata was authored for Episode13 during this studio-first package.
