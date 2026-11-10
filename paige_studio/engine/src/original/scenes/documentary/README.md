# Original documentary stages

Reusable renderer: `OriginalStage.tsx`; set art: `../../environments/CivicStage.tsx`;
action adapter: `../../actions/performance/stagePerformance.ts`.

Existing `layout: "stage"` scenes opt in with:

```json
"originalStage": {"cast": [0, 1], "setting": "civic"}
```

Supply one explicit zero-based `ORIGINAL_CAST` identity per existing character.
Settings are `civic` and `rally`: generic drawn environments, never reconstructed
historic locations. Labels remain ordinary scene `texts`, so timing audits still
inspect them. These actors are symbolic figures, not historical likenesses.
The render visibly labels the illustration. Source artwork is our own.

Positions, facing and authored scale are retained; feet are contained at1030px
to leave soles visible. Existing pose names select own gestures, attention,
folded arms, raised hands and reactions. They are expressive approximations,
not finger pointing, clenched-fist anatomy or lip sync. `kneel` is a supported
held one-knee pose entered by a cut, with two118px leg segments. It does not
animate descent/recovery. Deeply flexed trouser knees use a rounded contour.

Legacy held props, keyframe travel/pose changes, talk cues, camera choreography,
photographic backgrounds, objects and cutouts are refused. Author those actions
explicitly before opting in; never silently drop contact or meaningful objects.
Other scenes keep their current renderer. No existing/frozen episode is globally
restyled by adding this component.

Episode13 enables its20 character-stage scenes through the voice-bound
`review/studio_edits.json` originalStages map. Its four paper stages retain their
document renderer. Rebuild reapplies cast/set choices without baking text into
an MP4. Host-layout Paige remains the existing channel host.

Preview: `npm run animationpreview -- --documentary-stage`.
Lookup: `npm run animationcatalog -- --search documentary-stage`.
Checks: `npm run animationtest`, `npm run typecheck`, then project check,
syncaudit and a short actual episode clip. The proof covers discussion, a held
kneel and a four-person reaction ensemble; this is not a full varied-crowd system.

Next action work: authored kneeling descent/recovery, whole-body direction turns,
seated body/garment contact, role-specific wardrobes and independently motivated
crowds. Keep movements/context truthful to narration; do not invent staging as
documentary evidence.
