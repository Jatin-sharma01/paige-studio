# Reusable original scene authoring

Recipes are available in the review animation workspace for draft/render/install/assignment through the existing video layer. New recipes do not automatically change production episodes. Start with ANIMATION_CATALOG.md for exact source/action/test locations.

## Choose and render

Run from paige_studio:

```powershell
npm run animationpreview -- --list-recipes
npm run animationpreview -- --recipe workshop-order
npm run animationpreview -- --recipe bank-exchange --cast-pair 1,4 --delay 0.5 --speed 0.75
npm run animationpreview -- --recipe workshop-order --cast-pair 1,0 --outfits laborer,craftsperson --framing edited
npm run animationpreview -- --workflow
```

| Preset | Setting | Action |
|---|---|---|
| salon-greeting | Invented salon | Planted approach and a returned greeting in referenced formal dress |
| civic-turn | Civic stage | Planted half-turn; original modern coats only |
| civic-queue | Civic service desk | Wait and advance on one occupancy-reserved route |
| civic-crossing | Civic stage | Ten actors walking fixed depth-separated paths |
| civic-gathering | Civic stage | Standing18-person ensemble |
| civic-seated-rest | Civic stage | Sit/hold/stand; short laborer shirt required |
| civic-kneel | Civic stage | Lower/hold/rise on one knee |
| bank-review | Bank lobby | Read and point at paper |
| bank-signing | Bank lobby | Make an illustrative written mark |
| bank-exchange | Bank lobby | Hand over paper |
| workshop-order | Workshop | Hand over an order paper |
| market-receipt | Market lane | Hand over a receipt paper |
| market-carry | Market lane | Carry one small crate while walking |
| market-arrival | Market lane | Start, take four loaded steps, stop |
| workshop-lift | Workshop | Grip, lift and replace a small crate on a counter |

A preset combines environment, two cast identities, clothing, action, prop and framing. The workshop and market are generic history-inspired illustrations. Their period/region, clothing and accessories must be checked before literal historical use. A generic mark is not a real signature.

Cast indices are 0–5; see characters/OriginalCharacter.tsx and the --cast preview. --cast-pair selects two identities while retaining the preset's outfit choices. In writing and crate-carry scenes only the first identity performs. --outfits selects two of original/laborer/craftsperson/traveler; original retains each identity’s usual coat. --framing wide or edited selects full staging or the existing action insert cuts. Costumes keep their known profile/fit limitations. --delay is 0–3 seconds and --speed is .5–2. Timing follows localTime = clamp((shotTime-delay)*speed, 0, 6); contact and prop timing use that same clock. Delay holds the starting action pose; it is not a newly authored anticipation. Speed changes movement speed, so inspect the result rather than treating every allowed value as equally natural.

Recipe duration expands to delay + 6/speed, plus one terminal frame. Invalid recipe/cast/timing controls fail before bundling. Custom choices receive a filename suffix; normal named previews retain their existing filename. A JSON sidecar records resolved preset, input options, frame count and FPS. Outputs are under out/motion_lab/original_character and are regenerable; sidecars describe settings, not a snapshot/version of source code. Repeat identical settings intentionally replaces that preview.

--workflow makes an eighteen-second read/write/exchange montage. Cast and clothes persist; hard cuts allow paper/desk placement to reset. This is not continuous prop ownership across all three actions.

## Author a new preset

Add it to library/original/recipes.ts using existing supported action/set geometry, then test/render it and update catalogue/notes. SceneRecipe.tsx composes reusable PaperReview, PaperWriting and DocumentExchange stages. Do not change hand targets or independent actor/prop transforms without retargeting and contact checks. Current stages have fixed heights/scales/profile direction. Front/depth turns, sitting and arbitrary tool sizes are not supported.

Before production integration, define a reviewable additive builder/asset contract, preserve voice/word anchors, and run the normal check/syncaudit/clip workflow. Reusable illustration does not replace factual documents or event evidence.

## Prepare an episode integration candidate

```powershell
npm run animationpack -- out/motion_lab/original_character/recipe_workshop_order_cast1-0_laborer-craftsperson_edited.json --duration 6
```

animationpack reads the render-settings sidecar and its silent MP4, probes media duration/frame count, and writes a .package.json beside the preview. It records the MP4 SHA256, dimensions, resolved authoring inputs, a candidate asset entry and a typed existing VideoLayer. The candidate uses contain, grade none and volume zero to preserve composition/colour and separate narration. --from may trim the clip; duration/from must fit actual frames. Regenerate/retime rather than silently loop/freeze. Paths must resolve inside out/. A narrated comparison clip is deliberately rejected.

This is a review package, not an installer: no asset copy, index mutation, scene change or builder integration occurs. The proposed asset path is not yet available to an episode. Review the visual/evidence fit, deliberately install the chosen silent clip under the project assets/clips path, retain regeneration settings/provenance outside temporary output, and modify its plan only through the normal edit checkpoints. Both engine schema.ts VideoLayer and layers/Media.tsx already support this media route; direct live-editable original scene options are future work. The package hash fingerprints rendered media, not the entire source revision. Automated syncaudit cannot see word/number timing baked into pixels; inspect embedded labels against voice anchors manually.

## Verify through the real episode engine

```powershell
npm run animationplayback -- out/motion_lab/original_character/recipe_workshop_order_cast1-0_laborer-craftsperson_edited.package.json
```

This checks package timing/source hash, stages the chosen clip in a temporary public directory and renders a short single-scene fixture through the existing Episode/FullLayout/VideoLayer pipeline. It writes generated props, copied clip, bundle and episode_playback.mp4 under the preview playback directory. No real project's scenes or asset index is touched. Regenerate the package if the preview changes. Explicit theme whiteboard prevents inheriting the template's unresolved theme placeholder. The proof is silent and half-size, intended to catch consumer-path problems; verify transitions/narration separately when preparing a real edit.

## Review-app scene drafts

Open the Animations view in the project review page. Choose a shot and recipe, adjust cast/clothing/framing/timing, play the live original animation, then Save draft for this shot. Load saved draft restores controls; Reload saved drafts refreshes external changes. Saving replaces that shot's draft only. Drafts survive rebuilds in review/animation_drafts.json; the current edit stays in place. Shot changes trigger conflict checks rather than silently binding an old choice to a new edit. Delivered projects allow inspection only. Actual browser visual QA is still pending in this environment; API and persistence tests pass.

```powershell
npm run animationdraft -- obama_bailout s134
```

This requires a real saved draft for that scene; s134 is an example, not a draft that was automatically created. It renders temporary output, refuses stale scene fingerprints, and changes no installed clip or scene.

## Deliberate installation and later regeneration

```powershell
npm run animationinstall -- obama_bailout out/motion_lab/original_character/<preview>.package.json
npm run animationinstall -- obama_bailout out/motion_lab/original_character/<preview>.package.json --apply
npm run animationregenerate -- obama_bailout <installed-clip-filename.mp4>
```

Replace angle-bracket placeholders. The first command is a dry run. Apply copies only a selected verified silent clip under assets/clips with a content-hash suffix, retains its authoring/provenance record in review/original_animations and adds its asset-index entry. It returns an existing video layer for a deliberate plan edit. It does not assign the clip to the episode, change approvals or rebuild anything. Installed paths/settings survive clearing generated previews. Conflicting media or metadata are preserved with an error, not overwritten; interrupted installs may leave copies requiring review. Regeneration uses current code and writes only temporary preview output; historical exact pixels need that original source revision. A new render must be packaged/reviewed/promoted separately. Frozen projects are protected.

Crate carry is also indexed separately as --carry-crate. The market-carry recipe reuses that same motion/stage, so it can use cast/clothing/timing controls, workspace drafts and the package/install path. It currently supports wide framing only; unsupported detail framing is rejected rather than clipping a moving performer. The worker starts and ends already carrying the object at walking speed. Pickup, set-down, stopping, turns, variable load sizes/weights and heavy-load physics remain unfinished. Both hand targets and the crate follow the shared body/travel clock; no separate decorative arm loop is used.

## New grounded actions

--carry-journey previews the planted travel variant; market-arrival is its recipe. The explicit-foot pose keeps stance feet fixed while accelerating/settling the body. It starts and ends loaded; no pickup or set-down is implied. --crate-counter previews supported-height crate handling; workshop-lift is its recipe. Both side grips arrive before lifting, the same crate returns to the same counter, and hands withdraw after support resumes. Generic outfit/place evidence limits still apply.

## Render and install from the workspace

Save the shot draft, then Render saved draft preview. Progress and Stop preview render apply only to this short animation (at most ~15.03sec under the current timing controls). Watch the completed silent MP4; Install reviewed clip in project assets retains media/provenance and leaves the current video edit in place. A changed draft/shot requires review and rerender. Installing is not episode assignment or approval. A running preview blocks project switching until completion/stop. Runtime jobs are not resumed after server restart, but drafts survive and can regenerate them. Outputs remain under out/<project>/animations/<job-id> with request/settings/package metadata; no automatic cleanup.

API/lifecycle, actual renderer and package/installer tests pass. Browser visual testing is unavailable in this session, so the new controls still need interaction/layout QA. npm run animationrendertest runs the opt-in short job-renderer proof; animationreviewtest runs fast draft/installer/job lifecycle checks. No full episode render is part of either.

## Original standing ensemble (11 November2026)

Nine recipes now include civic-gathering:18standing original figures across three depth rows with independent gestures. Use action=gather/setting=civic in the planner; wide framing only. Same workspace draft/render/install/assign path. No period/event evidence, locomotion, avoidance or unique18-face claim. See CROWD_SCENES.md.
