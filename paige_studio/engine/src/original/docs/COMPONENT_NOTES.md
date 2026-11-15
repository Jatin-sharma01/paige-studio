# Original illustrated animation prototypes

Fresh vector artwork and deterministic motion, independent of legacy character rig and Noesis assets. Visual direction: `design/original_animation/approved_visual_direction.png`. The implementation is still simpler than that reference.

## Component notes

- `cartMotion.ts`, `PushCart.tsx`, `CartProof.tsx`: two-hand constant-speed cart push on flat ground. Shared gait distance drives cart translation and wheel rotation; explicit hand targets compensate moving torso/lean. HistoricalSetting foreground=false removes parked set-dressing props from the route. Current geometry is fixed/right-facing; no stopping, turning, terrain suspension or load shifting. This is original moving push-cart art distinct from the static tow-cart prop.

- `writing.ts`, `WritingDesk.tsx`, `WritingProof.tsx`: two-arm standing writing with matched nib/ink paths, pen lifts, paper support and a generic signing-style mark variant. Fixed right-facing stage; no genuine historical signatures. Default edit cuts to hand detail without resetting animation; pass edited=false for wide-only. Changing pen geometry, paper position or desk height needs retargeting/testing.

- `reading.ts`/`ReadingProof.tsx` add a supported-paper reading/pointing study. `OriginalCharacter` now supports backHandTarget/backHandAttachment/backHandAngle alongside front arm targets/attachments; `headPitch` adds neck-centred tilt. Back attachment is drawn behind torso/head/front arm, so place held objects outside the torso silhouette if they must remain visible. New defaults preserve existing callers. Pointing hand uses a fingertip anchor; don't resize its geometry without updating reading.ts/tests. Current reading stage is fixed and right-facing.

- `HeldHammer.tsx`, `toolMotion.ts`, `ToolProof.tsx`: held/carrying hammer plus three-strike workshop action. `frontHandAttachment` replaces free-hand art at the solved wrist; `frontHandAngle` is torso-local rotation. Tool includes grip artwork; geometry/contact anchors are documented in toolMotion. The working fixture is right-facing with fixed worker/nail coordinates. Whole-shot placement is supported; arbitrary actor/target relocation needs retargeting. Hammer pickup/put-down is now demonstrated by pickup.ts/PickupProof.tsx with explicit ownership; arbitrary props/positions still need retargeting.

- See `paige_studio/docs/ANIMATION_LIBRARY.md` for the current inventory and expansion plan. Only working prototypes are listed as built.
- `wardrobe.ts` overlays office/work-shirt/apron/tunic outfit settings onto an identity. `PeriodClothing.tsx` supplies profile cloth silhouettes; optional cap and boots reuse the current head/leg rig. Boot shafts follow the shin, separately from shoe roll. These are generic history-inspired studies, not verified historical costumes.
- `performances.ts` supplies deterministic idle/explain/greeting/concern timing on existing gesture primitives.
- `HistoricalSetting.tsx` supplies market/workshop layouts on a 1600x900 SVG stage, with rear `activity`, main `children` and foreground prop layers. `PeriodProps.tsx` contains static generic crate/barrel/sack/cart/hammer/shovel artwork; hammer hold/carry/work is now animated via HeldHammer/ToolProof; other tool use is unfinished.

- `BankLobby.tsx` draws an original fictional banking hall on a 1600x900 SVG stage. Pass rear figures via `activity`, main actors via `children`; counter occlusion and foreground furnishings are ordered explicitly. This is generic illustration, not a reconstruction of a real bank. Foreground and environment are reusable with other stage content.
- `LobbyProof.tsx` puts the accepted exchange into that environment with four background actors and grounded shadows. The main interaction uses `translate(288,143) scale(0.8)` as one group. `edited={true}` adds static wide/medium/wide cuts at 1.65 and 5.1 seconds without resetting action time. Background activity remains simple idle/gesture accents.

- `DocumentExchange.tsx` supplies one reusable two-actor paper/folder handoff. Call `<DocumentExchange t={localTime} kind="folder" giverLook={lookA} receiverLook={lookB}/>` inside an SVG. The entire action fits the 1280x900 test stage with feet at (460,840)/(820,840); place it by transforming the whole interaction. It is not yet configurable for arbitrary individual actor positions or prop dimensions.
- `exchange.ts` schedules offer, shared hold, release and receive. One continuous prop transform supplies both grip points. Grip artwork overlays the document edges and replaces free hands only during contact. `exchange.test.ts` verifies attachment, reach, ownership and seek determinism. Prop art is generic illustration, not historical evidence.

- `ProfileCoat.tsx` owns the side-view torso artwork for all three garment builds. Side-panel shading/pocket/vent are visible; shirt opening and a single collar leaf stay at the forward edge. No central tie, paired front lapels or central buttons on a profile body. Mirror the entire actor for left-facing shots. A head turn does not turn the torso; future front/three-quarter bodies need their own correctly occluded artwork.

- `OriginalCharacter` in `CharacterProof.tsx` draws articulated clothing, body, face, hands and shoes. `t` is local animation time; `look` supplies colors and tailored/broad/longcoat garment geometry, glasses, beard and hair details.
- `walking={false}` enables planted waiting stance. Different `t` offsets give characters independent breathing, blinking and head motion.
- `gesture` from zero to one lifts the front hand. The caller owns timing; it is an illustrative gesture, not synchronized speech or a full interaction system.
- `locomotion={{elapsed, blend}}` provides a scheduled walk that advances then settles. `elapsed` counts gait seconds; `blend` transitions between standing and walking. The current world position follows `elapsed * STRIDE / CYCLE`.
- `StreetProof` is a fictional original environment and composition. Eight people advance in front-to-back order after a door opens; the first person takes two strides toward the opening; a foreground pedestrian crosses the composition. Doorway clipping places the first person within the opening at the end.
- `queue.ts` supplies seek-safe schedules; `motion.ts` supplies feet and knees. No random values are evaluated during rendering.
- Walk hip height now respects both ankle reach constraints with 118/118 segment lengths. Foot lift and shoe pitch have eased contact boundaries. Forearms lag shoulder swing; wrists follow forearms.
- `accentAt(t,start,hold)` creates a raise/hold/settle envelope for gestures/reactions. `reaction` on OriginalCharacter adds a restrained torso lean with feet left grounded.
- `clothing.ts` draws one closed sleeve outline and constrains gesture reach. Sleeves and torso share local coordinates/rotation. Keep this invariant when adding handshakes or prop actions. `--clothing` tests raised and reaching poses for all three garment builds; the separate handshake fixture exercises two-person contact.
- `interaction.ts` and `HandshakeProof.tsx` now implement an isolated two-person handshake. A world-space clasp point drives both wrists. OriginalCharacter `frontHandTarget` is torso-local; the fixture converts standing scale/facing/idle offset with `contactWrist`. The helper now accounts for the rig's hip-centred torso rotation and horizontal root travel via optional `rotation`/`travelX` arguments. It does not account for arbitrary transforms on ancestor SVG groups. `frontHandOpacity` allows a short transition to shared clasp artwork. Production scene integration remains unfinished.
- `posture.ts` shares the exact body offsets between artwork and contact solving. `handshakeLeanAt` adds staggered greeting lean/recovery; pass its negative as `reaction` because positive reaction recoils. Contact remains shared during leaning.
- Queue travel uses integrated smooth velocity ramps; acceleration/deceleration retime the gait and root together.
- `OriginalHead.tsx` supplies a drawn profile-to-three-quarter attention turn and neutral/concerned/pleasant expressions. `headTurn` and `expression` on OriginalCharacter control them. This turns the head only, leaving the body in profile.
- `RearCharacter.tsx` is separately drawn rear-view body/clothing/head artwork. `DirectionProof.tsx` tests rear walking. It does not yet transition seamlessly from the profile character. Its foot-lift motion is preliminary and does not implement world-planted depth steps.

Use inside an SVG. The character's base hip x is 240; standing shoe sole is y=754. To place a waiting figure's feet at `(x,y)` with scale `s`, wrap it in `translate(x,y) scale(s) translate(-240,-754)`. Walking adds its own horizontal travel. Do not translate an additional travel path unless intentional; doing both causes foot sliding.

## Run from paige_studio

```powershell
npm run typecheck
npx tsx engine/src/original/rig/motion.test.ts
npx tsx engine/src/original/actions/locomotion/queue.test.ts
npm run animationpreview -- --street
npm run animationpreview -- --heads
npm run animationpreview -- --direction
npm run animationpreview -- --motion
npx tsx engine/src/original/rig/clothing.test.ts
npm run animationpreview -- --clothing
npx tsx engine/src/original/actions/social/handshake.test.ts
npm run animationpreview -- --handshake
npx tsx engine/src/original/actions/props/exchange.test.ts
npm run animationpreview -- --exchange
npm run animationpreview -- --paper
npm run animationpreview -- --lobby
npm run animationpreview -- --lobby-edit
npm run animationpreview -- --wardrobe
npm run animationpreview -- --historical
npx tsx engine/src/original/actions/props/toolMotion.test.ts
npx tsx engine/src/original/actions/props/pickup.test.ts
npx tsx engine/src/original/actions/props/reading.test.ts
npm run animationpreview -- --reading
npx tsx engine/src/original/actions/props/writing.test.ts
npm run animationpreview -- --writing
npm run animationpreview -- --signing
npx tsx engine/src/original/actions/locomotion/cartMotion.test.ts
npm run animationpreview -- --cart
npm run animationpreview -- --pickup
npm run animationpreview -- --hammer
npm run animationpreview -- --tool-carry
```

With no flags, render the three-second cast study. The street proof renders six seconds into `out/motion_lab/original_character/street.mp4`. The canonical isolated entry is `engine/previews/original_entry.tsx` (old scratch entry forwards to it); production Root and episode scene schemas do not import it.

## Known limits and next steps

- Body remains profile. Head can turn toward a three-quarter view. Draw body/limb directional variants before a full walking turn.
- Six looks share face contours; glasses, hair and beard vary. Art still needs more distinctive proportions and detail to meet the approved reference.
- During walking/standing blend the feet can reposition slightly; pure walking stance is world-planted, but locomotion transitions need closer visual polish.
- Door swing uses a flattened side projection, without a physical door thickness or handle contact.
- First-person entry uses a diagonal screen-space path and a doorway clip late in the movement. It needs directional views, a properly grounded threshold path and full depth occlusion before production use. The person stops inside the visible opening rather than disappearing into the building.
- Handshake and document exchange have isolated contact fixtures; two-person conversation, directed eye contact and lip sync remain unfinished.
- No production scene integration or animation-options editor yet. Keep isolated until the new scene contract is designed and approved.
