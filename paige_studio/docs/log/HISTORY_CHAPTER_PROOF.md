# Wright Flyer chapter proof

## Scope

A 4:10.8 Paige Studio edit with 39 sourced shots and four chapters. The subject is what three records can tell us about the Wright Flyer: the photograph, flight measurements, and the telegram. The sequence practices reference techniques on our own artwork and edit. The working project is `projects/history_wright_chapter`. The earlier 42-second project remains available as a separate proof.

## Production log

1. Built and checked the short staging variant at `projects/history_wright_staging`. The same dunes and original supporting cast served two different actions, preparing a camera and illustrating the Flyer separating from its truck. The original stage renderer now accepts timed poses, prop tracks, fixed-focus camera keys and background parallax in the two new settings.
2. Wrote the chapter from the Wright records and official archival accounts below. The opening promises the camera setup and the scene returns to the photograph at lift-off. A separate workshop demonstrates how a witness could record flight time. The workshop and people are symbolic drawings.
3. Generated narration in four passages with the existing Paige voice profile at speed 1.2 and 64 refinement steps. Regenerated two passages after checking Whisper. The normal pause trim shortened two intervals and removed about 0.71 s. The final unprompted large-v3 run matched 97.4% literally. All 13 logged differences were formatting or spelling, including written-out numbers, dates, “catalogued”, and “Life-Saving”. The audit and untrimmed source takes remain local.
4. Wrote and ran the first-cut report against the aligned narration. The first assembled edit flagged ten long opening shots. Split at changes in action, evidence and framing. The final checker found 0 errors, two pacing warnings and one intentional repeat of the first-flight photograph at the payoff. Other notes include repeated layouts during a continuing action and unused assets from the shared sound pack. Sync audit found 0 errors and 0 warnings.
5. Used the terrain locator at three scales and cued the two telegram endpoints independently. The dashed connector illustrates origin and destination. Its shape does not claim a surveyed telegraph route. Added four ducked music sections at 24 dB below voice, plus a shutter and a brief rolling sound on spoken cues. The sampled shutter clip peaked at −2.9 dBFS. The full mix still needs a continuous listening pass.
6. Verified the 39-shot project in Chrome, the four chapter groups and a chapter jump, and the saved title. Built a thumbnail with the original first-flight photograph and the headline **ONE SHOT**. The title is **How the Wright Brothers Caught Their First Flight on Camera**. The metadata export passed its source and chapter checks. The thumbnail renderer reported no lint warnings.

## Source images and claim references

- First-flight image and source crops. [Library of Congress photograph](https://www.loc.gov/resource/cph.3a53266/) · [Image file](https://tile.loc.gov/storage-services/service/pnp/cph/3a50000/3a53000/3a53200/3a53266v.jpg)
- Camera setup, third flight image, and damage after landing. [Library of Congress collection highlights](https://www.loc.gov/collections/wilbur-and-orville-wright-papers/articles-and-essays/collection-highlights/first-flight/) · [Third-flight image file](https://www.loc.gov/exhibits/dreamofflight/images/wb0076s.jpg)
- Rail, four flight measurements, earlier attempt and repairs. [National Park Service flight record](https://www.nps.gov/places/3-four-powered-flights.htm) · [National Park Service site history](https://www.nps.gov/articles/wright-brothers-national-memorial-site-of-the-first-controlled-powered-flight-teaching-with-historic-places.htm)
- View from the launch area after the fourth flight. [Library of Congress item](https://www.loc.gov/item/2001696559/) · [Image file](https://www.loc.gov/exhibits/dreamofflight/images/wb0077s.jpg)
- Telegram and the time discrepancy. [Library of Congress telegram](https://www.loc.gov/resource/mcc.061/) · [Transmission note](https://www.loc.gov/item/myloc24) · [Telegram image file](https://www.loc.gov/exhibits/dreamofflight/images/wbf0017.jpg)
- Separate stopwatch and instrument resets. [Wright Papers technical account](https://tile.loc.gov/storage-services/service/mss/mss46706/mss46706-03145/mss46706-03145.pdf)

The map uses the same registered NASA GIBS Atlantic raster as the shorter Wright proof. Its acquisition parameters are in [History templates in production](HISTORY_PRODUCTION.md#cross-topic-test-wright-flyer).

## Resume

- The final source plan is `projects/history_wright_chapter/scratch/plan.json`. The script is `projects/history_wright_chapter/script.md`. The one-off authoring helper, earlier take notes, first-cut report and aligned transcript comparisons are under that project's `scratch/`. Media stays in the local project.
- From `paige_studio`, run `npm run review -- history_wright_chapter` for the complete timeline. The final installed build receipt is `out/history_wright_chapter/history-fca5d463-f8b0-4c59-bd0b-5f075b74c462/build.json`.
- Review clips in `out/history_wright_chapter/` start at 0, 17, 56, 177, 208 and 239 seconds. The thumbnail is `thumbnail-preview.png` and the packaging export is `packaging-preview.txt` in the same output folder. This is a review project with local previews and no published master.
- Track active research, asset sourcing, animation authoring and review time separately on the next chapter. This run demonstrated reuse across actions and measured software builds, but did not time the human authoring steps. For a full episode, add a wider period-art and crowd library, finer contact and pose transitions, sourced historic boundaries, a continuous sound and pacing review, and complete delivery sign-offs.
