# History templates in production

Use this page to author a new history episode with the reference layouts. The research and frame breakdown are in [History workflow](HISTORY_WORKFLOW.md) and [History visual spec](HISTORY_VISUAL_SPEC.md). Paige is the presenter. The maps and evidence are independent source assets, and the reconstructed room is a silent illustration.

## Templates and the reference beats

| Template | Reference | Inputs and timing |
| --- | --- | --- |
| `full-history-locator` | 00:00–00:06.87 and regional map passages | Register the source terrain, choose wide and close centers, then cue the camera and single pin. The locator stays editable in the normal map layer. |
| `full-history-grain-room` | 00:06.87–00:14.13 | Use the illustrated room recipe only for this grain demonstration. Cue the first screen, then the masked reveal and reaction. The artwork is shared. The room is rendered to a silent clip because it uses a custom scene composition. |
| `full-history-evidence` | 00:14.13–00:18.20, plus recurring artifact inserts | Hold a whole scan, add a timed stamp and caption, and optionally bring approved Paige into the corner. Supply the exact image dimensions, credit, and verified catalogue ID or descriptor. |

All three entries are in Studio’s **Scene templates** browser. Search for `full-history-`. The native templates can also be copied into a hand-authored `scenes.json` or builder. A rendered room needs its clip in the project. A new historical action needs its own reusable recipe and source plan.

## Author, build, preview

1. Start a normal new Paige Studio project. Write and source the script. For each beat, record what the picture should explain and the source link. Use the example plan at `engine/previews/history_production_example.json` as the authoring format.
2. Generate narration using the normal Voice Studio workflow, align it and check the transcript. Set the existing project’s `audio` and `words` entries to the aligned pair. Use 30 fps. Keep the narration separate from animation clips.
3. Put the terrain and document assets in the project and log their file, source, license and credit in `assets/index.json`. In the plan, `start` is the phrase that begins a block. The first block may omit it to start at frame 0. Use a unique start phrase in the narration. Event phrases match within their own block. A phrase repeated across multiple blocks is fine. A phrase repeated within the same block needs a more specific anchor.
4. Run a dry build and review the cut frames and cue times. `--apply` installs the complete plan as the project’s scene list after passing the checker. Apply it to the episode you intend to build. The command logs prior scene and asset manifests, candidate scene JSON, checker issues, per-block cue frames, and whether it reused the animation. It keeps old clip files available. Concurrent changes to the scene list or aligned narration cause a retry message.
5. Open Studio to review the result. Run the standard checker, sync audit and short clip preview. Take the existing plan and preview sign-offs before a production export. Use the existing title, thumbnail, publishing and Shorts workflow after edit approval.

```powershell
npm run historybuild -- PROJECT PATH_TO_PLAN.json
npm run historybuild -- PROJECT PATH_TO_PLAN.json --apply
npm run check -- PROJECT
npm run syncaudit -- PROJECT
npm run clip -- PROJECT 0 30
npm run review -- PROJECT
```

`historybuild` uses the project’s existing aligned audio. A new recording changes the timings when its words are realigned. The animation clip key includes the action cues, duration and engine fingerprint. A repeated build with the same inputs reuses the silent clip. Rollback starts with the two `previous.*.json` files in the build receipt. Restore the scene and asset manifests together from the same receipt while the project is idle. The source media and prior render files remain available.

## End-to-end pilot log

The local project `history_workflow_pilot` uses one Voice Studio WAV, 31.27 s at speed 1.2 and 64 steps. Unprompted Whisper large-v3 matched the script exactly. The first section cuts from the Nile Delta locator to the animated grain room, then the Berlin manuscript. The second section reuses the locator and evidence templates for Thebes and the Met letter. That changed the geography, raster crop, evidence aspect ratio, annotation and cue timing without a renderer rewrite. The native map and evidence remained editable in Studio. [NASA GIBS](https://nasa-gibs.github.io/gibs-api-docs/gis-usage/) · [Berlin scan and license](https://commons.wikimedia.org/wiki/File:Papyrus_Berlin_3038_(A).jpg) · [The Met collection record](https://www.metmuseum.org/art/collection/search/554654)

- Cuts are at frames 146, 354, 568 and 715. The room clip is 208 silent frames. The final Studio preview is 939 frames at 30 fps with AAC narration.
- The repeated phrase “follow the Nile” exposed global cue ambiguity. The compiler now scopes event matches to their block, including the final word of a phrase. Regression checks cover repeated in-block cues, repeated cut starts, and phrases crossing a cut.
- Initial preview emitted a missing loudness sidecar request. The pilot now has its generated `audio/history_pilot.levels.json` from the normal alignment meter. Source credits were increased to 40 px after checker review.
- Browser smoke test opened all five scenes, found the three templates through the normal search, and rendered the evidence example.
- Checker reports no errors. The retained warnings are held shots over six seconds and catalogue/license/credit numbers on screen. The sync audit reports zero errors and zero warnings. The shots with longer holds change state inside the block. The build receipt contains the exact findings.
- Reviewed both sides of all four hard cuts and the final Paige and evidence state. Full MP4 decode passed. Subjective listening and long-episode production timing still need a production pass.

This completes the script-to-Studio-preview path for these three templates. The library still needs the reference’s other recurring families, including the book/page spread, comparison charts and additional staged actions. The preview does not certify daily feature-length production, final approval or upload. Episode 13 was left out of the pilot.

Final verification: the dry build preserved the scene-manifest hash. The second apply recorded `reused: true` for the 208-frame room clip. The final checker reported 0 errors, 6 warnings and 3 notes. The sync audit reported 0 errors and 0 warnings. The standard 31.30-second Studio clip rendered in 13.49 seconds on this machine. This is render time only. The local final build receipt is `out/history_workflow_pilot/history-3584eb6f-a5b7-4c04-a48d-7764a81effda/build.json`.

For a fresh pilot checkout, download the Nile terrain and Berlin scan as documented in [History workflow](HISTORY_WORKFLOW.md#connected-opening-checkpoint). The Met letter image is available from the [museum image endpoint](https://collectionapi.metmuseum.org/api/collection/v1/iiif/554654/2250151/main-image). Save it as `assets/documents/met_hieratic_letter.jpg` and log the public-domain source before building.
