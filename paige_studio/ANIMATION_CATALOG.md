# Original animation catalogue

Generated from `library/original/catalog.json`. Run `npm run animationcatalog -- --write-index` after changing the catalogue.

Entries are prototype/study assets with documented limits. Reviewed clips can be installed and assigned through existing production video layers; no new scene schema is required. Source files are permanent shared code; MP4 previews are regenerable output.

Find by category: `npm run animationcatalog -- --category transport`. Search: `npm run animationcatalog -- --search paper`. Validate: `npm run animationcatalog -- --check`.

## Folder map

| Category | Source folder |
|---|---|
| Characters | `engine/src/original/characters/` |
| Clothing/outfits | `engine/src/original/wardrobe/` |
| Actions | `engine/src/original/actions/` (locomotion, social, props, performance) |
| Props | `engine/src/original/props/` (documents, hands, furniture, vehicles) |
| Backgrounds | `engine/src/original/environments/` |
| Composed scenes | `engine/src/original/scenes/` (interactions, transport, environments, studies) |
| Shared motion/contact math | `engine/src/original/rig/` |
| Tests | Next to the module they verify; run all with `npm run animationtest` |
| Preview entry / runner | `engine/previews/original_entry.tsx` / `cli/previewOriginal.ts` |

## characters

### Original clothed Paige host in board and corner layouts (paige-host)

- Scene: [engine/src/original/scenes/documentary/HostProof.tsx](engine/src/original/scenes/documentary/HostProof.tsx)
- Parts: [engine/src/original/characters/OriginalPaigeHost.tsx](engine/src/original/characters/OriginalPaigeHost.tsx), [engine/src/original/actions/performance/hostPerformance.ts](engine/src/original/actions/performance/hostPerformance.ts), [engine/src/original/characters/OriginalHead.tsx](engine/src/original/characters/OriginalHead.tsx), [engine/src/original/wardrobe/ProfileCoat.tsx](engine/src/original/wardrobe/ProfileCoat.tsx)
- Preview: `npm run animationpreview -- --paige-host`
- Output: [paige_host.mp4](out/motion_lab/original_character/paige_host.mp4)
- Checks: `npx tsx engine/src/original/actions/performance/hostPerformance.test.ts`
- Limits: Opt-in original host for board/full/kinetic layouts. Profile body and subtle head attention only. Four presets, no legacy pose keys or held contact, no phoneme lip sync or whole-body turns. Classic remains default.

### Rear-direction studies (direction)

- Scene: [engine/src/original/scenes/studies/DirectionProof.tsx](engine/src/original/scenes/studies/DirectionProof.tsx)
- Parts: [engine/src/original/characters/RearCharacter.tsx](engine/src/original/characters/RearCharacter.tsx)
- Preview: `npm run animationpreview -- --direction`
- Output: [direction.mp4](out/motion_lab/original_character/direction.mp4)
- Checks: Visual fixture; no dedicated numeric test.
- Limits: Preliminary rear stepping; no seamless profile/rear turn.

### Head attention and expression studies (heads)

- Scene: [engine/src/original/scenes/studies/HeadProof.tsx](engine/src/original/scenes/studies/HeadProof.tsx)
- Parts: [engine/src/original/characters/OriginalHead.tsx](engine/src/original/characters/OriginalHead.tsx)
- Preview: `npm run animationpreview -- --heads`
- Output: [heads.mp4](out/motion_lab/original_character/heads.mp4)
- Checks: Visual fixture; no dedicated numeric test.
- Limits: Head-only attention turn; shared simplified face proportions.

### Original profile cast walk (cast)

- Scene: [engine/src/original/scenes/studies/CharacterProof.tsx](engine/src/original/scenes/studies/CharacterProof.tsx)
- Parts: [engine/src/original/characters/OriginalCharacter.tsx](engine/src/original/characters/OriginalCharacter.tsx)
- Preview: `npm run animationpreview -- --cast`
- Output: [cast_walk.mp4](out/motion_lab/original_character/cast_walk.mp4)
- Checks: `npx tsx engine/src/original/rig/motion.test.ts`
- Limits: Six looks/three builds; approved concept quality not yet reached.

## composition

### Read, sign and exchange paperwork (workflow)

- Scene: [engine/src/original/scenes/SceneRecipe.tsx](engine/src/original/scenes/SceneRecipe.tsx)
- Parts: [library/original/recipes.ts](library/original/recipes.ts)
- Preview: `npm run animationpreview -- --workflow`
- Output: [paperwork_workflow.mp4](out/motion_lab/original_character/paperwork_workflow.mp4)
- Checks: `npx tsx engine/src/original/scenes/recipes.test.ts`
- Limits: Eighteen-second illustrative montage of three completed actions, with cuts between stages; not documentary evidence.

### Reusable scene recipe preview (recipe)

- Scene: [engine/src/original/scenes/SceneRecipe.tsx](engine/src/original/scenes/SceneRecipe.tsx)
- Parts: [library/original/recipes.ts](library/original/recipes.ts), [engine/src/original/scenes/interactions/PaperReview.tsx](engine/src/original/scenes/interactions/PaperReview.tsx), [engine/src/original/scenes/interactions/PaperWriting.tsx](engine/src/original/scenes/interactions/PaperWriting.tsx), [library/original/previewOptions.ts](library/original/previewOptions.ts), [library/original/clipPlan.ts](library/original/clipPlan.ts), [engine/src/original/scenes/transport/CrateCarry.tsx](engine/src/original/scenes/transport/CrateCarry.tsx), [engine/src/original/scenes/interactions/CrateHandling.tsx](engine/src/original/scenes/interactions/CrateHandling.tsx), [engine/src/original/actions/locomotion/journey.ts](engine/src/original/actions/locomotion/journey.ts)
- Preview: `npm run animationpreview -- --recipe-preview`
- Output: [scene_recipe.mp4](out/motion_lab/original_character/scene_recipe.mp4)
- Checks: `npx tsx engine/src/original/scenes/recipes.test.ts`
- Limits: Fixed-geometry original recipes; cast/clothing/framing/timing controls, short render/install/assign/restore workflow. Constraints and browser-QA limitation remain documented.

## crowds

### Five-person service queue with occupancy-aware departures (civic-queue)

- Scene: [engine/src/original/scenes/documentary/CivicQueue.tsx](engine/src/original/scenes/documentary/CivicQueue.tsx)
- Parts: [engine/src/original/actions/locomotion/queueReservations.ts](engine/src/original/actions/locomotion/queueReservations.ts), [engine/src/original/actions/locomotion/journey.ts](engine/src/original/actions/locomotion/journey.ts), [engine/src/original/environments/CivicStage.tsx](engine/src/original/environments/CivicStage.tsx)
- Preview: `npm run animationpreview -- --civic-queue`
- Output: [civic_queue.mp4](out/motion_lab/original_character/civic_queue.mp4)
- Checks: `npx tsx engine/src/original/actions/locomotion/queueReservations.test.ts`; `npx tsx engine/src/original/actions/locomotion/journey.test.ts`
- Limits: One authored forward lane, five profiles, sampled body/shoe envelopes and deferred departures; no overtaking, free pathfinding, contact or verified historical event. civic-queue wide recipe.

### Ten-person planted two-lane foot traffic (civic-traffic)

- Scene: [engine/src/original/scenes/documentary/CivicTraffic.tsx](engine/src/original/scenes/documentary/CivicTraffic.tsx)
- Parts: [engine/src/original/actions/locomotion/crowdTraffic.ts](engine/src/original/actions/locomotion/crowdTraffic.ts), [engine/src/original/actions/locomotion/journey.ts](engine/src/original/actions/locomotion/journey.ts), [engine/src/original/environments/CivicStage.tsx](engine/src/original/environments/CivicStage.tsx)
- Preview: `npm run animationpreview -- --civic-traffic`
- Output: [civic_traffic.mp4](out/motion_lab/original_character/civic_traffic.mp4)
- Checks: `npx tsx engine/src/original/actions/locomotion/crowdTraffic.test.ts`; `npx tsx engine/src/original/actions/locomotion/journey.test.ts`
- Limits: Two fixed depth lanes, leader-first starts, ten actors from six recurring profiles. Separation-checked choreography; no reactive navigation, turns, dialogue, verified historical event or period outfits. Recipe civic-crossing, wide only.

### Original18-person standing ensemble (civic-crowd)

- Scene: [engine/src/original/scenes/documentary/CivicCrowd.tsx](engine/src/original/scenes/documentary/CivicCrowd.tsx)
- Parts: [engine/src/original/actions/performance/crowd.ts](engine/src/original/actions/performance/crowd.ts), [engine/src/original/environments/CivicStage.tsx](engine/src/original/environments/CivicStage.tsx)
- Preview: `npm run animationpreview -- --civic-crowd`
- Output: [civic_crowd.mp4](out/motion_lab/original_character/civic_crowd.mp4)
- Checks: `npx tsx engine/src/original/actions/performance/crowd.test.ts`
- Limits: 18 standing figures, three depth rows, six recurring profiles, staggered gestures. No locomotion, avoidance, dialogue, event reconstruction or verified period costumes. Recipe civic-gathering uses wide framing only.

## documentary

### Original civic discussion and rally ensemble (documentary-stage)

- Scene: [engine/src/original/scenes/documentary/StageProof.tsx](engine/src/original/scenes/documentary/StageProof.tsx)
- Parts: [engine/src/original/scenes/documentary/OriginalStage.tsx](engine/src/original/scenes/documentary/OriginalStage.tsx), [engine/src/original/environments/CivicStage.tsx](engine/src/original/environments/CivicStage.tsx), [engine/src/original/actions/performance/stagePerformance.ts](engine/src/original/actions/performance/stagePerformance.ts)
- Preview: `npm run animationpreview -- --documentary-stage`
- Output: [documentary_stage.mp4](out/motion_lab/original_character/documentary_stage.mp4)
- Checks: `npx tsx engine/src/original/actions/performance/stagePerformance.test.ts`
- Limits: Symbolic profile actors, not historical likenesses or reconstructed rooms. Explicit cast; held kneeling pose has no descent/recovery. No legacy prop/contact, travel, camera or lip sync. Opt-in on existing stage shots.

## environments

### Market and workshop studies (historical)

- Scene: [engine/src/original/scenes/environments/HistoricalProof.tsx](engine/src/original/scenes/environments/HistoricalProof.tsx)
- Parts: [engine/src/original/environments/HistoricalSetting.tsx](engine/src/original/environments/HistoricalSetting.tsx), [engine/src/original/props/PeriodProps.tsx](engine/src/original/props/PeriodProps.tsx)
- Preview: `npm run animationpreview -- --historical`
- Output: [historical_settings.mp4](out/motion_lab/original_character/historical_settings.mp4)
- Checks: `npx tsx engine/src/original/actions/props/exchange.test.ts`
- Limits: Generic illustrative environments; not specific historical locations.

### Bank lobby with wide/detail edit (lobby-edit)

- Scene: [engine/src/original/scenes/environments/LobbyProof.tsx](engine/src/original/scenes/environments/LobbyProof.tsx)
- Parts: [engine/src/original/environments/BankLobby.tsx](engine/src/original/environments/BankLobby.tsx), [engine/src/original/scenes/interactions/DocumentExchange.tsx](engine/src/original/scenes/interactions/DocumentExchange.tsx)
- Preview: `npm run animationpreview -- --lobby-edit`
- Output: [bank_lobby_edit.mp4](out/motion_lab/original_character/bank_lobby_edit.mp4)
- Checks: `npx tsx engine/src/original/actions/props/exchange.test.ts`
- Limits: Generic lobby; static cuts, no production episode integration.

### Bank lobby wide scene (lobby)

- Scene: [engine/src/original/scenes/environments/LobbyProof.tsx](engine/src/original/scenes/environments/LobbyProof.tsx)
- Parts: [engine/src/original/environments/BankLobby.tsx](engine/src/original/environments/BankLobby.tsx), [engine/src/original/scenes/interactions/DocumentExchange.tsx](engine/src/original/scenes/interactions/DocumentExchange.tsx)
- Preview: `npm run animationpreview -- --lobby`
- Output: [bank_lobby.mp4](out/motion_lab/original_character/bank_lobby.mp4)
- Checks: `npx tsx engine/src/original/actions/props/exchange.test.ts`
- Limits: Background actors have restrained idle/gesture accents.

### Bank street and queue (street)

- Scene: [engine/src/original/scenes/environments/StreetProof.tsx](engine/src/original/scenes/environments/StreetProof.tsx)
- Parts: [engine/src/original/actions/locomotion/queue.ts](engine/src/original/actions/locomotion/queue.ts)
- Preview: `npm run animationpreview -- --street`
- Output: [street.mp4](out/motion_lab/original_character/street.mp4)
- Checks: `npx tsx engine/src/original/actions/locomotion/queue.test.ts`
- Limits: Door entry/directional approach remains preliminary.

## explanation

### Source-backed initial bailout purchase mechanism trial (bailout-mechanism)

- Scene: [engine/src/original/scenes/explainers/BailoutMechanismProof.tsx](engine/src/original/scenes/explainers/BailoutMechanismProof.tsx)
- Parts: [library/original/sceneChoice.ts](library/original/sceneChoice.ts)
- Preview: `npm run animationpreview -- --bailout-mechanism`
- Output: [bailout_mechanism.mp4](out/motion_lab/original_character/bailout_mechanism.mp4)
- Checks: Visual fixture; no dedicated numeric test.
- Limits: Promoted as an illustrative existing-video layer in Episode13; initial proposal only, voice span1136.1–1145.9. Does not authenticate the private handoff or describe completed spending.

## interaction

### Two-hand counter crate lift and replacement (crate-counter)

- Scene: [engine/src/original/scenes/interactions/CrateCounterProof.tsx](engine/src/original/scenes/interactions/CrateCounterProof.tsx)
- Parts: [engine/src/original/actions/props/crateCounter.ts](engine/src/original/actions/props/crateCounter.ts), [engine/src/original/scenes/interactions/CrateHandling.tsx](engine/src/original/scenes/interactions/CrateHandling.tsx), [engine/src/original/props/furniture/CrateCounter.tsx](engine/src/original/props/furniture/CrateCounter.tsx), [engine/src/original/props/CarriedCrate.tsx](engine/src/original/props/CarriedCrate.tsx)
- Preview: `npm run animationpreview -- --crate-counter`
- Output: [crate_counter.mp4](out/motion_lab/original_character/crate_counter.mp4)
- Checks: `npx tsx engine/src/original/actions/props/crateCounter.test.ts`; `npx tsx engine/src/original/rig/clothing.test.ts`
- Limits: Fixed supported-height small crate, two side grips, returns to same counter. No floor lifting, variable load, full-body turns or hand/load physics.

## locomotion

### Original front-to-profile-to-rear planted body turn (body-turn)

- Scene: [engine/src/original/scenes/studies/TurnProof.tsx](engine/src/original/scenes/studies/TurnProof.tsx)
- Parts: [engine/src/original/characters/TurningCharacter.tsx](engine/src/original/characters/TurningCharacter.tsx), [engine/src/original/actions/locomotion/turnInPlace.ts](engine/src/original/actions/locomotion/turnInPlace.ts), [engine/src/original/wardrobe/SleeveDetails.tsx](engine/src/original/wardrobe/SleeveDetails.tsx), [engine/src/original/scenes/documentary/CivicTurn.tsx](engine/src/original/scenes/documentary/CivicTurn.tsx)
- Preview: `npm run animationpreview -- --body-turn`
- Output: [body_turn.mp4](out/motion_lab/original_character/body_turn.mp4)
- Checks: `npx tsx engine/src/original/actions/locomotion/turnInPlace.test.ts`
- Limits: Stationary half turn, modern coats only. Four alternating planted steps. Separate front/profile/rear wardrobe planes, no moving turns, held props, historical attire or cloth simulation. Recipe civic-turn is wide only.

## movement

### Walk, gesture and reaction studies (motion)

- Scene: [engine/src/original/scenes/studies/MotionProof.tsx](engine/src/original/scenes/studies/MotionProof.tsx)
- Parts: [engine/src/original/rig/motion.ts](engine/src/original/rig/motion.ts), [engine/src/original/actions/performance/performances.ts](engine/src/original/actions/performance/performances.ts)
- Preview: `npm run animationpreview -- --motion`
- Output: [motion.mp4](out/motion_lab/original_character/motion.mp4)
- Checks: `npx tsx engine/src/original/rig/motion.test.ts`
- Limits: Pure stance planted; blends and rear/depth gait remain unfinished.

## paperwork

### Write with a pen at a desk (writing)

- Scene: [engine/src/original/scenes/interactions/WritingProof.tsx](engine/src/original/scenes/interactions/WritingProof.tsx)
- Parts: [engine/src/original/actions/props/writing.ts](engine/src/original/actions/props/writing.ts), [engine/src/original/props/furniture/WritingDesk.tsx](engine/src/original/props/furniture/WritingDesk.tsx)
- Preview: `npm run animationpreview -- --writing`
- Output: [writing_desk.mp4](out/motion_lab/original_character/writing_desk.mp4)
- Checks: `npx tsx engine/src/original/actions/props/writing.test.ts`
- Limits: Fixed standing right-facing desk/pen geometry; generic marks.

### Generic signing-style flourish (signing)

- Scene: [engine/src/original/scenes/interactions/WritingProof.tsx](engine/src/original/scenes/interactions/WritingProof.tsx)
- Parts: [engine/src/original/actions/props/writing.ts](engine/src/original/actions/props/writing.ts), [engine/src/original/props/furniture/WritingDesk.tsx](engine/src/original/props/furniture/WritingDesk.tsx)
- Preview: `npm run animationpreview -- --signing`
- Output: [signing_desk.mp4](out/motion_lab/original_character/signing_desk.mp4)
- Checks: `npx tsx engine/src/original/actions/props/writing.test.ts`
- Limits: Style variant of writing, not an authentic signature.

### Support paper and point to a line (reading)

- Scene: [engine/src/original/scenes/interactions/ReadingProof.tsx](engine/src/original/scenes/interactions/ReadingProof.tsx)
- Parts: [engine/src/original/actions/props/reading.ts](engine/src/original/actions/props/reading.ts), [engine/src/original/props/documents/DocumentProp.tsx](engine/src/original/props/documents/DocumentProp.tsx)
- Preview: `npm run animationpreview -- --reading`
- Output: [reading_pointing.mp4](out/motion_lab/original_character/reading_pointing.mp4)
- Checks: `npx tsx engine/src/original/actions/props/reading.test.ts`
- Limits: Fixed right-facing staging; simplified fingertip and gaze.

### Exchange a paper (paper)

- Scene: [engine/src/original/scenes/interactions/ExchangeProof.tsx](engine/src/original/scenes/interactions/ExchangeProof.tsx)
- Parts: [engine/src/original/actions/props/exchange.ts](engine/src/original/actions/props/exchange.ts), [engine/src/original/scenes/interactions/DocumentExchange.tsx](engine/src/original/scenes/interactions/DocumentExchange.tsx)
- Preview: `npm run animationpreview -- --paper`
- Output: [paper_exchange.mp4](out/motion_lab/original_character/paper_exchange.mp4)
- Checks: `npx tsx engine/src/original/actions/props/exchange.test.ts`
- Limits: Fixed two-person geometry and prop size.

### Exchange a folder (exchange)

- Scene: [engine/src/original/scenes/interactions/ExchangeProof.tsx](engine/src/original/scenes/interactions/ExchangeProof.tsx)
- Parts: [engine/src/original/actions/props/exchange.ts](engine/src/original/actions/props/exchange.ts), [engine/src/original/scenes/interactions/DocumentExchange.tsx](engine/src/original/scenes/interactions/DocumentExchange.tsx)
- Preview: `npm run animationpreview -- --exchange`
- Output: [folder_exchange.mp4](out/motion_lab/original_character/folder_exchange.mp4)
- Checks: `npx tsx engine/src/original/actions/props/exchange.test.ts`
- Limits: Fixed two-person geometry and prop size.

## posture

### Lower to one knee and rise (kneel-transition)

- Scene: [engine/src/original/scenes/documentary/CivicPosture.tsx](engine/src/original/scenes/documentary/CivicPosture.tsx)
- Parts: [engine/src/original/actions/performance/postureTransition.ts](engine/src/original/actions/performance/postureTransition.ts), [engine/src/original/props/furniture/SideBench.tsx](engine/src/original/props/furniture/SideBench.tsx), [engine/src/original/rig/posture.ts](engine/src/original/rig/posture.ts)
- Preview: `npm run animationpreview -- --kneel-transition`
- Output: [kneel_transition.mp4](out/motion_lab/original_character/kneel_transition.mp4)
- Checks: `npx tsx engine/src/original/actions/performance/postureTransition.test.ts`
- Limits: One profile performer, planted foot steps and lower/hold/recover. Wide only. Bench action supports short laborer shirt only; no long-coat seat drape, held contact, balance/cloth simulation or event reconstruction.

### Sit, rest and stand on a supported bench (seated-transition)

- Scene: [engine/src/original/scenes/documentary/CivicPosture.tsx](engine/src/original/scenes/documentary/CivicPosture.tsx)
- Parts: [engine/src/original/actions/performance/postureTransition.ts](engine/src/original/actions/performance/postureTransition.ts), [engine/src/original/props/furniture/SideBench.tsx](engine/src/original/props/furniture/SideBench.tsx), [engine/src/original/rig/posture.ts](engine/src/original/rig/posture.ts)
- Preview: `npm run animationpreview -- --seated-transition`
- Output: [seated_transition.mp4](out/motion_lab/original_character/seated_transition.mp4)
- Checks: `npx tsx engine/src/original/actions/performance/postureTransition.test.ts`
- Limits: One profile performer, planted foot steps and lower/hold/recover. Wide only. Bench action supports short laborer shirt only; no long-coat seat drape, held contact, balance/cloth simulation or event reconstruction.

## social

### Reach, clasp, shake and release (handshake)

- Scene: [engine/src/original/scenes/interactions/HandshakeProof.tsx](engine/src/original/scenes/interactions/HandshakeProof.tsx)
- Parts: [engine/src/original/actions/social/handshake.ts](engine/src/original/actions/social/handshake.ts), [engine/src/original/rig/contact.ts](engine/src/original/rig/contact.ts)
- Preview: `npm run animationpreview -- --handshake`
- Output: [handshake.mp4](out/motion_lab/original_character/handshake.mp4)
- Checks: `npx tsx engine/src/original/actions/social/handshake.test.ts`
- Limits: Standing fixed-scale/facing fixture; stylized hands.

## tools

### Pick up and put down a hammer (pickup)

- Scene: [engine/src/original/scenes/interactions/PickupProof.tsx](engine/src/original/scenes/interactions/PickupProof.tsx)
- Parts: [engine/src/original/actions/props/pickup.ts](engine/src/original/actions/props/pickup.ts), [engine/src/original/props/hands/HeldHammer.tsx](engine/src/original/props/hands/HeldHammer.tsx)
- Preview: `npm run animationpreview -- --pickup`
- Output: [tool_pickup.mp4](out/motion_lab/original_character/tool_pickup.mp4)
- Checks: `npx tsx engine/src/original/actions/props/pickup.test.ts`
- Limits: Fixed hammer/bench/actor geometry; not arbitrary prop pickup.

### Three hammer strikes (hammer)

- Scene: [engine/src/original/scenes/interactions/ToolProof.tsx](engine/src/original/scenes/interactions/ToolProof.tsx)
- Parts: [engine/src/original/actions/props/toolMotion.ts](engine/src/original/actions/props/toolMotion.ts), [engine/src/original/props/hands/HeldHammer.tsx](engine/src/original/props/hands/HeldHammer.tsx)
- Preview: `npm run animationpreview -- --hammer`
- Output: [hammer_workshop.mp4](out/motion_lab/original_character/hammer_workshop.mp4)
- Checks: `npx tsx engine/src/original/actions/props/toolMotion.test.ts`
- Limits: Fixed right-facing workshop and nail position.

### Hold and walk carrying a hammer (tool-carry)

- Scene: [engine/src/original/scenes/interactions/ToolProof.tsx](engine/src/original/scenes/interactions/ToolProof.tsx)
- Parts: [engine/src/original/props/hands/HeldHammer.tsx](engine/src/original/props/hands/HeldHammer.tsx), [engine/src/original/actions/props/toolMotion.ts](engine/src/original/actions/props/toolMotion.ts)
- Preview: `npm run animationpreview -- --tool-carry`
- Output: [tool_carry.mp4](out/motion_lab/original_character/tool_carry.mp4)
- Checks: `npx tsx engine/src/original/rig/motion.test.ts`
- Limits: One-handed hammer grip; no acquisition/release.

## transport

### Crate carry with planted start and stop (crate-journey)

- Scene: [engine/src/original/scenes/transport/CarryProof.tsx](engine/src/original/scenes/transport/CarryProof.tsx)
- Parts: [engine/src/original/actions/locomotion/journey.ts](engine/src/original/actions/locomotion/journey.ts), [engine/src/original/actions/locomotion/carryMotion.ts](engine/src/original/actions/locomotion/carryMotion.ts), [engine/src/original/scenes/transport/CrateCarry.tsx](engine/src/original/scenes/transport/CrateCarry.tsx), [engine/src/original/rig/posture.ts](engine/src/original/rig/posture.ts)
- Preview: `npm run animationpreview -- --carry-journey`
- Output: [crate_journey.mp4](out/motion_lab/original_character/crate_journey.mp4)
- Checks: `npx tsx engine/src/original/actions/locomotion/journey.test.ts`; `npx tsx engine/src/original/actions/locomotion/carryMotion.test.ts`
- Limits: Fixed four-step right-facing journey, already carrying a small crate; planted start/end. No pickup, set-down, turning, obstacles or variable load physics.

### Two-hand crate carry (crate-carry)

- Scene: [engine/src/original/scenes/transport/CarryProof.tsx](engine/src/original/scenes/transport/CarryProof.tsx)
- Parts: [engine/src/original/actions/locomotion/carryMotion.ts](engine/src/original/actions/locomotion/carryMotion.ts), [engine/src/original/props/CarriedCrate.tsx](engine/src/original/props/CarriedCrate.tsx), [engine/src/original/characters/OriginalCharacter.tsx](engine/src/original/characters/OriginalCharacter.tsx), [engine/src/original/scenes/transport/CrateCarry.tsx](engine/src/original/scenes/transport/CrateCarry.tsx)
- Preview: `npm run animationpreview -- --carry-crate`
- Output: [crate_carry.mp4](out/motion_lab/original_character/crate_carry.mp4)
- Checks: `npx tsx engine/src/original/actions/locomotion/carryMotion.test.ts`; `npx tsx engine/src/original/rig/motion.test.ts`; `npx tsx engine/src/original/rig/clothing.test.ts`
- Limits: Fixed right-facing constant-speed carry of one small crate; starts/ends already holding it. No lift/place/stop/turn, variable load physics or historical reconstruction.

### Push a loaded cart (cart)

- Scene: [engine/src/original/scenes/transport/CartProof.tsx](engine/src/original/scenes/transport/CartProof.tsx)
- Parts: [engine/src/original/actions/locomotion/cartMotion.ts](engine/src/original/actions/locomotion/cartMotion.ts), [engine/src/original/props/vehicles/PushCart.tsx](engine/src/original/props/vehicles/PushCart.tsx)
- Preview: `npm run animationpreview -- --cart`
- Output: [cart_push.mp4](out/motion_lab/original_character/cart_push.mp4)
- Checks: `npx tsx engine/src/original/actions/locomotion/cartMotion.test.ts`; `npx tsx engine/src/original/rig/motion.test.ts`
- Limits: Right-facing flat ground; constant speed only. No turning or stop/start.

## wardrobe

### Late-1780s French formal clothing and salon approach (french-formal-dress)

- Scene: [engine/src/original/scenes/environments/SalonGreeting.tsx](engine/src/original/scenes/environments/SalonGreeting.tsx)
- Parts: [engine/src/original/wardrobe/periods/FrenchFormal.tsx](engine/src/original/wardrobe/periods/FrenchFormal.tsx), [engine/src/original/environments/SalonBackdrop.tsx](engine/src/original/environments/SalonBackdrop.tsx), [engine/src/original/wardrobe/SleeveDetails.tsx](engine/src/original/wardrobe/SleeveDetails.tsx), [engine/src/original/actions/locomotion/journey.ts](engine/src/original/actions/locomotion/journey.ts)
- Preview: `npm run animationpreview -- --french-formal`
- Output: [french_formal.mp4](out/motion_lab/original_character/french_formal.mp4)
- Checks: `npx tsx engine/src/original/wardrobe/periods/frenchFormal.test.ts`; `npx tsx engine/src/original/actions/locomotion/journey.test.ts`; `npx tsx engine/src/original/scenes/recipes.test.ts`
- Limits: Sourced late-1780s French formal menswear inspiration, not an exact historical person/room/event, worker attire or all-period kit. Costume restricted to supported salon-greeting, wide profile, no holding/seating/turning. See PERIOD_WARDROBE.md.

### Broad-body fit across four outfits and both facings (body-fit)

- Scene: [engine/src/original/scenes/studies/BodyFitProof.tsx](engine/src/original/scenes/studies/BodyFitProof.tsx)
- Parts: [engine/src/original/wardrobe/bodyShape.ts](engine/src/original/wardrobe/bodyShape.ts), [engine/src/original/wardrobe/ProfileCoat.tsx](engine/src/original/wardrobe/ProfileCoat.tsx), [engine/src/original/wardrobe/PeriodClothing.tsx](engine/src/original/wardrobe/PeriodClothing.tsx)
- Preview: `npm run animationpreview -- --body-fit`
- Output: [broad_body_fit.mp4](out/motion_lab/original_character/broad_body_fit.mp4)
- Checks: `npx tsx engine/src/original/rig/clothing.test.ts`
- Limits: Eight-second visual fixture: standing, reaching, mirrored reach and walking. Generic costumes; not a full directional turn or cloth simulation.

### Work shirt, apron and tunic studies (wardrobe)

- Scene: [engine/src/original/scenes/studies/WardrobeProof.tsx](engine/src/original/scenes/studies/WardrobeProof.tsx)
- Parts: [engine/src/original/wardrobe/wardrobe.ts](engine/src/original/wardrobe/wardrobe.ts), [engine/src/original/wardrobe/PeriodClothing.tsx](engine/src/original/wardrobe/PeriodClothing.tsx), [engine/src/original/wardrobe/SleeveDetails.tsx](engine/src/original/wardrobe/SleeveDetails.tsx)
- Preview: `npm run animationpreview -- --wardrobe`
- Output: [wardrobe.mp4](out/motion_lab/original_character/wardrobe.mp4)
- Checks: `npx tsx engine/src/original/rig/clothing.test.ts`; `npx tsx engine/src/original/rig/motion.test.ts`
- Limits: Generic history-inspired studies; no verified date/region accuracy.

### Raised/reaching coat continuity (clothing)

- Scene: [engine/src/original/scenes/studies/ClothingProof.tsx](engine/src/original/scenes/studies/ClothingProof.tsx)
- Parts: [engine/src/original/rig/clothing.ts](engine/src/original/rig/clothing.ts), [engine/src/original/wardrobe/ProfileCoat.tsx](engine/src/original/wardrobe/ProfileCoat.tsx), [engine/src/original/wardrobe/SleeveDetails.tsx](engine/src/original/wardrobe/SleeveDetails.tsx)
- Preview: `npm run animationpreview -- --clothing`
- Output: [clothing.mp4](out/motion_lab/original_character/clothing.mp4)
- Checks: `npx tsx engine/src/original/rig/clothing.test.ts`
- Limits: Profile coat artwork; no frontal/whole-body turn.

## Adding an animation

Put source in its category; keep tests beside motion logic. Add a scene/composition and one catalogue entry with sources, flag, output, tests and limits. Run catalogue check, typecheck, animationtest and the new short preview. Update ANIMATION_HANDOFF.md. Never add shared source to disposable project scratch.

Older handoff entries use old flat filenames. `library/original/relocations.json` maps them to current files. Extracted contact math is in rig/contact.ts; transforms in rig/geometry.ts; document art in props/documents/DocumentProp.tsx; cast preview in scenes/studies/CharacterProof.tsx.
