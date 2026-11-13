# Original clothed Paige host

A Paige-owned profile look uses a plum coat with side seam/pocket, narrow golden
collar and pin, tailored sleeves, glasses and bun. It uses the original clothed
body rig, not the old stick figure or Noesis artwork. Board scenes (either side,
close and wide) and full/kinetic corner appearances are supported. Captions and
scene overlays remain above the new host. The face has subtle head attention,
blinks and mouth opening from local voice levels or word timing. This is speech
activity, not phoneme lip sync or a whole-body turn.

New projects can opt in via top-level `"hostArt": "original"` in scenes.json.
Classic remains default and no current episode opted in during this work. Use
host-original-flow for a compatible source-labelled mechanism board and the
existing host scene/layout. Original host accepts Paige with stand, explain,
wave or think; legacy pose keys/held props/other identities cause C08 and a
renderer refusal. Do not remove authored contact to force a legacy scene into
this mode: use a separate original action or adapt it deliberately. Standalone
stage actors are governed by originalStage, separately from hostArt.

Generic Video preserves the option on rebuild and chooses supported presets,
including end-card wave and director cameo; it does not inject legacy reactions
or fake exact pointing. Existing explicit legacy keys are preserved and flagged.
No breaking schema migration. Existing VO, alignment, content/timing untouched.

From paige_studio:

```powershell
npm run animationpreview -- --paige-host
```

Output out/motion_lab/original_character/paige_host.mp4 is a12s synthetic layout
proof, with no replacement voice generated. The four authored representative
frames (left board, mirrored close board, full cameo with foreground caption,
and notebook cameo) were rendered and inspected in paige_host_contact.png.
Original host tests cover actual checker guards, talk ranges/word-level timing,
repeatable continuous gestures, plus the real generic builder/director hook.
29/29 consolidated checks passed (out/studio_checks/2026-11-10T22-20-07-286Z).
The Episode13 audit refreshed its existing sync report on that first suite run;
subsequent consolidated checks use --no-write. Scene manifest SHA stayed exact.

Source lookup: engine/src/original/characters/OriginalPaigeHost.tsx,
actions/performance/hostPerformance.ts and scenes/documentary/HostProof.tsx.
Native layout integration lives in HostLayout, FullLayout and KineticLayout.
Art still needs owner review and broader body proportions/direction/wardrobes.
