# Local title, thumbnail and upload-text proof

`npm run thumbnailproof -- PROJECT DRAFT_JSON` validates the existing metadata
and thumbnail settings, checks registered image licences and real paths, and
renders exact Pillow output, 320px/160px proofs and a feed sheet under a unique
`out/PROJECT/packaging_proof/` folder. A draft contains `metadata` (the existing
metadata workspace fields) and `thumbs: [{id, design}]`; each thumbnail title
must match one of the draft title candidates. Report JSON includes media source
and credit records, copy checks and existing episode chapter checks. It does not
write thumbnail or metadata settings into a project or create an upload file.

## Episode 13 local comparison

The working input is `out/obama_bailout/packaging_candidate_draft.json` (local,
ignored). Its description follows the campaign, the 2008 Treasury bailout
fight, the election and the 2009 stimulus. Private source notes tie the packaging
to the approved script and registered assets; no invented opposition meetings,
spending claims or attribution of the initial Treasury draft to Obama.

| Pair | Editorial review |
|---|---|
| From the 2008 Crash to Obama's Stimulus / THE NEXT FIGHT | Recommended first review: covers the full scope; real February 17, 2009 signing distinguishes the stimulus from the earlier bailout. At 160px the words stay clear, but the figures are small, so inspect a stronger crop or different authentic signing frame if available. |
| From the $700 Billion Bailout to Obama's Stimulus / $700B REQUEST | Strong source-first alternative. The registered September 20 draft visually grounds the request. The small preview does not make the document readable; the large text supplies the hook. Keep the request/authorized-spending distinction. |

The first candidate used a smiling Senate portrait and a crash headline. The
emotional and date context was weaker, so the proof uses the actual signing.
Both final candidates use existing public-domain registry entries, with no new
media downloaded. Both title/metadata and actual chapter checks returned no
findings. The exports at 320px and 160px were inspected; no audience or CTR test
was run and no release decision is implied.

Current proof: `out/obama_bailout/packaging_proof/2026-11-10T22-46-45-980Z/`
(`feed.jpg`, `stimulus_signing_160.png`, `treasury_request_320.png`, `report.json`).
Use the saved design and Metadata workspace only when the real episode resumes.
No owner reference style has been provided, so these remain native layouts with
purposeful source images and copy, not replicas of a reference. No uploads,
project draft writes, assets in Git or episode rebuilds.
