# Video 13 visual-choice trial — proposal, not a rebuilt edit

10 November 2026. Compare scenes s134–s137, 1132.61–1175.38 (42.77 sec; approximately 18:52.6–19:35.4). Read the preceding s131–s133 and following s138 for context. Script/voice/times/scenes.json remain unchanged. This is an editorial review of local materials, NOT a new fact check of historical claims or source S11.

## What exists

| Scene | Time | Current choice | Editorial issue to test |
|---|---|---|---|
| s134 | 1132.61–1141.58 | host-close-talk | Narration introduces the draft, but the viewer does not inspect the object being discussed |
| s135 | 1141.58–1149.90 | kinetic-hook | Repeats the funding request in text without explaining the proposed purchase relationship |
| s136 | 1149.90–1166.28 | kinetic-hook | 16.38-sec chalkboard/type-in quotation with existing emphasis; later sampled frames repeat the finished board |
| s137 | 1166.28–1175.38 | kinetic-hook | Summarizes the same money/oversight contrast with another text block |

The three kinetic scenes total 33.80 sec (about 79% of this passage). This is a structural observation, not a measured viewer-retention result.

## Evidence/dependency findings from local asset metadata

- assets/index.json lists `assets/images/placeholder_r011.png` for `paulson_draft_section8_doc`, explicitly described as generated placeholder. It is not a historical document. No verified draft facsimile was identified by this targeted manifest search; inspect all research/assets before treating that as an exhaustive absence.
- The `henry_paulson_ben_bernanke_capitol` asset title describes House Financial Services hearing testimony. Do not present it as an exact photograph of the private office meeting in the narration. This finding is based on the local manifest title, not external image verification.
- The named private phone/meeting/kneeling scenes elsewhere need the same evidence-vs-illustration review. A scene title cannot authenticate an asset.

## Proposed choices and alternatives

| Beat / viewer need | Candidates | Proposed family and reason | Dependencies / constraints |
|---|---|---|---|
| s134: understand that a short draft contains consequential powers | Real draft facsimile; original illustrated paper handling | Evidence-first draft overview if verified facsimile is available; otherwise explicitly illustrative desk/paper shot with narration, followed by sourced typeset text. Object handling can establish attention, not prove the historic handoff | Source/verify draft version and page count; generic reading/pointer component may help but is not integrated or a Paulson likeness |
| s135: understand who supplies money, what is purchased and from whom | Flow/mechanism diagram; large currency counter | A simple labeled purchase relationship using the script's own wording. Introduce parties/resource movement in voice order; amount supports the explanation instead of being the whole scene | Use existing supported layers where possible; validate direction/meaning against source S11; do not imply the initial proposal and eventual enacted program are identical |
| s136: understand the oversight clause | Verified clause detail; typeset sourced excerpt; illustrated meeting | Document detail is strongest when verified. Otherwise retain the existing synchronized type-in/emphasis where useful, improve evidence attribution/detail hierarchy, and label sourced typesetting as an excerpt rather than a scan. A reenactment cannot establish legal wording | Obtain draft/quote traceability; keep version distinction; word-anchor highlights; use readable line breaks and detail changes rather than one unchanged screen |
| s137: understand the contrast and its consequence | Another kinetic summary; comparison/oversight panel; character reaction | Carry the amount/authority relationship forward and simplify to the two relevant conditions. One deliberate pause/reaction may land the implication; avoid restating the preceding full quote | Avoid inventing a numerical measure of oversight or a character's undocumented response. Do not turn editorial shorthand into an unsupported legal conclusion |

## Proposed sequence / authoring work

1. Evidence/object overview establishes draft; a close detail draws attention to the relevant part.
2. A mechanism shot explains the proposed transaction using the approved voice.
3. Return to sourced wording, reveal the clause in reading order and focus attention as the narration proceeds.
4. End with the relationship/implication; transition to public response only when the narration moves there.

These are beat-level choices, not fixed 1:1 replacement scene IDs. Final subdivisions/holds must be decided against aligned word times. Existing 42.77-sec duration and narration are preserved as the review target. Do not add unsupported templates or run a whole rebuild from this note.

## Comparison to evaluate before promotion

Check: does the viewer understand the object, transaction and oversight issue; are documents/images represented honestly; is each visual change motivated; can the quoted text be read without duplicating every spoken word; what new assets/integration are needed; what production time does this add? Do not assume animation wins every beat: this passage needs a document/mechanism more than a decorative crowd, map or handshake.

Next: verify the draft asset/source and choose feasible candidate implementations, then use normal approval/check/syncaudit/short clip workflow for any actual episode change. Current original reading/pointing proof will be generic and isolated. Production integration is a separate design package.

## Rendered baseline check

Rendered the existing edit without rebuilding: `npm run clip obama_bailout 1141.58 20` -> out/obama_bailout/clip_1142.mp4. Inspected eight samples in selection_trial_baseline.png. The first section already uses progressive paper-strip text with amount emphasis; the next uses a chalkboard quotation with a highlighted operative phrase. Several later sampled frames repeat the completed board. Preserve useful timing/emphasis rather than claiming progressive reveal is missing. The proposed gain is a clearer transaction/evidence relationship and motivated detail changes, not merely a different text animation. This check covers 20 seconds of the passage, sampled visually, not full playback or a new edit comparison.

## Source and timed alternative checkpoint — 10 November 2026

The earlier source-research TODO is partially resolved by primary_evidence.md. Genuine draft pages and the proposed purchase mechanism were checked; exact private-handoff provenance and the scope of the oversight summary remain unresolved. scene_intents.json plus scene_choices.md record those separate constraints.

Rendered matched-window baseline with npm run clip obama_bailout 1136.1 9.8 -> out/obama_bailout/clip_1136.mp4. The original scenes file is unchanged. New isolated source is engine/src/original/scenes/explainers/BailoutMechanismProof.tsx; --bailout-mechanism renders 294 frames at 30 FPS. bailout_mechanism_narrated.mp4 combines that preview with the existing voice excerpt 1136.1–1145.9. Both streams were checked as 9.8 sec; no voice was regenerated. Sampled eight visual stages and a detail frame for layout/reveal/arrow direction; this is not full playback or owner acceptance.

Local word anchors: Congress 1.0 sec, amount 1.98, buy 5.2, assets 6.78 relative to the excerpt. Existing s135 starts 1141.58 on toxic, although its displayed sentence begins around 1136.14 and the amount is spoken around 1138.08. A future edit must redistribute beat boundaries against words rather than paste the mechanism into the existing late scene slot. Not fixed in production. Word-file SHA256: 4241512c207f6d6e86357ae97740ef53eccde5e8f09289b27ce336615b6d5bac.

The diagram distinguishes proposed authority from completed spending and the initial proposal from the later program. It illustrates resource directions, not actual completed transactions. Next: review against narration, create provenance-tracked document crops and define additive integration; do not silently replace approved narration or invent historical staging.

Matched baseline sheet mechanism_matched_baseline.png was also inspected: the first four samples retain the previous host/draft card, then the transaction sentence begins revealing late in this excerpt. The alternative introduces participant/authority/amount/process relationships near the recorded words. This identifies a concrete timing/explanation difference; it does not establish audience preference or authorize production replacement.
