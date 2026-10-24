# Mistakes log

Every mistake that reached the owner, or nearly did, with the rule that now stops it. Agents read this before planning a video and add to it the same day a new mistake turns up (see RULES.md section 13).

Format:

```
## YYYY-MM-DD · project / scene · short name
What went wrong: ...
Why: ...
Rule now: ... (checker id, or the RULES.md section)
```

---

## 2026-10-22 · demo_studio / s02 · Havana off the edge of the map
What went wrong: the route started in Havana, but the map view ended on a centre and width that left Havana outside the screen box, so the ship appeared from nowhere.
Why: the view was chosen by eye for Europe, not checked against every pin and route point.
Rule now: S10 warns when a pin or route point is outside the view the camera ends on.

## 2026-10-22 · demo_studio / s03 · chart source on top of the bar labels
What went wrong: the small source line under a bar chart was drawn over the bar labels.
Why: the chart layout didn't leave room at the bottom when a source was set.
Rule now: fixed in the engine (engine/src/layers/chart.ts keeps the bottom 110 px free when there is a source). Every chart still needs a source (F03).

## 2026-10-22 · demo_studio / s05 · eyebrows hidden under the hat
What went wrong: the banker's raised eyebrows disappeared behind his top hat brim.
Why: brows were drawn too high on the head for characters with hats.
Rule now: fixed in the engine (brows sit lower, the hat higher). When a look wears a hat, check a still of the face before approving.

## 2026-10-22 · demo · a pose that did not exist
What went wrong: a scene asked for the pose "wave", which wasn't in the library yet, and the render crashed.
Why: names were typed from memory instead of taken from the catalog.
Rule now: L01 lists every unknown name with the nearest real one. Take names from library/CATALOG.md.

## 2026-10-22 · demo_talking · pictures missing in the project's own folder
What went wrong: the video pointed at pictures that only existed in another project's folder, so the render failed.
Why: each project serves its own folder; files elsewhere don't exist for it.
Rule now: A01 checks every file exists inside the project. Copy or download files into projects/<name>/assets/.

## 2026-10-24 · why_us_rich_latin_america_poor / s019, s031 · Paige's hands going backwards
What went wrong: in s019 (shrug) her second hand pointed the wrong way, and in s031 (handsBehind) both hands went backwards.
Why: with her coat, Paige's back arm only shows when it swings behind her; shrug, handsBehind and think all do that.
Rule now: C08 warns on those poses for the host. The kit cycles only front-facing poses (explain, gesture, point, count, present, open, weigh); open and weigh were added for this.

## 2026-10-24 · why_us_rich_latin_america_poor / talking close-ups · Paige facing away from her words
What went wrong: the words popped in on the left while Paige faced right.
Why: the talk template put texts at x 420; Paige faces right by default.
Rule now: scenekit puts talk texts on the side she faces (x 1480). RULES.md section 6.

## 2026-10-24 · why_us_rich_latin_america_poor / globe shots · white crescents behind the moving globe
What went wrong: as the camera moved, the globe's glowing edge left white curves where it had been.
Why: globe.html drew each map frame over the last one without clearing; the map is transparent around the globe.
Rule now: fixed in agents/globe/globe.html (clears to a deep-space gradient every frame). Look at three frames of a new globe shot before rendering all of them.

## 2026-10-24 · review page · clicking a scene showed the one before
What went wrong: clicking a scene card jumped to the right frame but highlighted (and seemed to stay on) the previous scene.
Why: the page found the scene by time while the video starts scenes on rounded frames.
Rule now: fixed in review/app/App.tsx (sceneAt uses the engine's frame rounding).

## 2026-10-24 · why_us_rich_latin_america_poor · downloaded pictures that are not what their names say
What went wrong: "lowell_textile_mills" was a kitchen, "new_england_town_meeting" a book's contents page, "john_foster_dulles" a photo of Ngo Dinh Diem, the Nobel photo's slide reads "Chemistry", the "cathedral" a modern HDR street.
Why: the downloader names files after what it searched for, not what it got.
Rule now: look at a contact sheet of assets/images before planning (agents/builder/README.md step 2). Keep wrong files out of the plan.

## 2026-10-24 · why_us_rich_latin_america_poor · globe clips named after scene numbers
What went wrong: adding four scenes renumbered everything after them, so 28 of 35 rendered globe clips no longer matched their scenes.
Why: clips were named globe_<scene id>.
Rule now: scenekit names each globe clip by a fingerprint of the shot itself (globe_<hash>.mp4) and adopts clips rendered under old names, so a plan change re-renders only shots whose content changed.

## 2026-10-24 · why_us_rich_latin_america_poor · a full render started before the owner finished the edit
What went wrong: a 35-minute render was started while the owner was still reviewing; it was stopped and thrown away.
Rule now: never run the final render until the owner says the edit is final and the checker shows no errors. Review with stills, contact sheets and the review page.
