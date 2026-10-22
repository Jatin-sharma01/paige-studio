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
