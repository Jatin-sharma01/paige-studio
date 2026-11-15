# Original animation library — inventory and expansion plan

**Lookup entry:** [ANIMATION_CATALOG.md](ANIMATION_CATALOG.md) lists exact source files, preview commands, tests and limitations by category. All reusable source is now categorized under engine/src/original/.

Last updated: 11 November 2026. Owner wants a large reusable library for history and money documentaries. This is the current inventory, not a promise that every planned asset is built.

## How the parts fit together

Character identity + clothing + movement + held prop/contact + environment + blocking + shot framing = an authored scene. Reuse the same action across suitable costumes and backgrounds. Do not treat colour swaps as new animations. Original SVG/code only; no Noesis character artwork. Current components live in `engine/src/original/` and integrate through verified video clips or the opt-in existing StageScene renderer.

## Working prototypes with rendered previews

| Category | Exists now | Limits |
|---|---|---|
| Characters | Six profile looks, three body builds, hair/accessories, expressions and attention turn; original Paige host | Face proportions still shared; separate modern-coat half-turn art now available, not general directional rig |
| Modern clothing | Tailored, broad and long coats | Profile construction only; owner approved the corrected side look |
| Additional clothing | Work shirt, apron, belted tunic, cloth cap, boots; referenced late-1780s French formal outfit | Generic outfits remain unsourced; the formal pack is limited to the documented salon action; see PERIOD_WARDROBE.md |
| Locomotion | Planted profile walk, queue, loaded start/stop journey, ten-person two-lane traffic, five-person occupancy-reserved queue | Planted stationary half-turn now supported; moving turns/depth gait remain |
| Posture transitions | Sit/stand with supported work shirt and bench; kneel/rise with held support | Profile/wide only; no held props, balance physics or long-coat seating; see POSTURE_ACTIONS.md |
| Performance timing | Idle attention, explain, raised-hand greeting, concern | Presets on existing arm/reaction rig, not four new motion systems; no finger pointing or lip sync |
| Contact actions | Handshake, paper/folder exchange, hammer hold/carry/work/pickup/place, reading with supported paper/index pointing, pen writing/generic signing mark, two-hand cart push | Fixed two-person stage geometry, simplified hands; prop sizes cannot change without retargeting |
| Environments | Bank exterior, bank lobby, market lane, workshop, civic/rally stage variants | Fictional/generic illustrations; no claim of specific historical location |
| Set dressing/tools | Crate, barrel, sack, handcart, hammer, shovel; workshop also has a drawn saw/vice | Hammer has hold/carry/work contact; other tools remain static; cart push now uses separate PushCart art; digging unfinished |
| Editing | Recipe framing; durable review drafts/render/install/assign;20 original Episode13 character-stage scenes | Browser QA unavailable; richer authored camera choreography remains |

The owner accepted the profile clothing, handshake, exchanges and bank lobby in chat. The newer wardrobe/market/workshop studies have not yet received owner review.

## Documentary stages

28 catalogue previews total. See engine/src/original/scenes/documentary/README.md for existing-stage opt-in, explicit cast, own sets, supported held kneel and action limits. `npm run animationpreview -- --documentary-stage`. This is a small ensemble, not a full crowd engine. The existing channel host has not been redesigned.

## Current outfit API

`dressCharacter(identity, outfitId)` in `wardrobe.ts` retains identity and overlays wardrobe colours/settings. Presets: `office`, `laborer`, `craftsperson`, `traveler`. These are look IDs, NOT evidence of an historical occupation or time period. Optional CharacterLook fields: `garment`, `headwear`, `footwear`. Omitted fields preserve the existing approved coat/shoe appearance. Identity traits such as glasses are retained: check them for the particular episode instead of assuming an outfit preset makes every accessory historically suitable.

Example:

```tsx
const worker = dressCharacter(ORIGINAL_CAST[1], 'craftsperson');
<OriginalCharacter t={localTime} look={worker} walking={false}
  {...performanceAt(localTime, 'explain')}/>
```

`HistoricalSetting kind="market" | "workshop"` uses a 1600x900 stage. Background figures belong in `activity`; main figures in `children`; counters/benches occlude background figures before main actors are drawn. Foreground props render last. Whole interaction groups can be translated/scaled into the scene. `PeriodProp` uses a bottom-centre local anchor (cart wheels extend below the axle anchor). Set dressing does not automatically become a held tool.

## Held tool API

`frontHandAttachment` on OriginalCharacter draws an SVG fragment at the solved wrist; `frontHandAngle` rotates it in torso-local degrees. The attachment must include its own grip art (it replaces the free hand). `HeldHammer` reuses PeriodProp with a documented grip offset and overlays fingers. `toolMotion.ts` contains a right-facing working stage and matching impact geometry; world tool angle is compensated by torso rotation. Do not reuse hammer socket coordinates for other tools. Whole-shot transforms preserve contacts; arbitrary independent actor/target changes need retargeting. Hammer pickup/place now uses explicit bench/character ownership with grip transitions in pickup.ts / PickupProof.tsx; it is a fixed right-facing workshop fixture, not arbitrary prop pickup.

## Building genuinely historical packs

Do not build one universal ancient/medieval outfit and use it everywhere. Scope each pack to the episode's place, date range, climate, social role and activity. Record source references and uncertainty next to the pack. Check silhouette, fastening, fabric, footwear, headwear, armour/uniform insignia if relevant, accessories, architecture, furniture, tools, writing materials and transport together. Skin/hair identity is independent of clothing or occupation.

These first tunic/apron/cap studies deliberately have no date or regional authenticity label. Before using them to depict a specific historical setting, replace or refine incompatible details against references. The market/workshop paper exchange demonstrates contact reuse; it does not assert that its paper, attire and buildings belong to one verified culture or period.

## Expansion queue — not implemented yet

| Work package | Build next | Why |
|---|---|---|
| Hand/contact toolkit | Extend the working hammer pickup/place to more props; extend paper index pointing; cup/handle grasps | Unlocks many scenes without writing a custom grip every time |
| Work actions | Count coins, dig, carry/place crates; expand current cart/writing/reading/pointing/hammer work | Tools need real contact/action, not decorative placement |
| Body actions | Sit/stand, bend/reach, turn, climb steps, walk in depth | Expands staging beyond standing profile conversations |
| Performance | Distinct face proportions, eye targeting, nod/shake, listening and speaking accents | More convincing characters without constant arm waving |
| Crowds | Deterministic roles, spacing, depth ordering, individual action schedules, queue/assembly presets | Crowds must feel varied while keeping focus on the story |
| Wardrobe packs | Episode-scoped regional/date/role variations; dresses/skirts, robes, outerwear and researched uniforms where needed | Coverage beyond the current trouser-based rig; some garments need their own deformation |
| Background packs | House/interior, rural field, road, dock, council chamber, industrial floor, treasury/office | Add reusable spatial layouts with prop/contact anchors |
| Authoring tools | Asset browser, action timing/targets, prop sockets, scene presets, compatible wardrobe filters, contact preview, contact-sheet export | Makes daily production practical; not built yet |
| Production integration | Additive scene contract and builder/review controls after design approval | Isolated previews currently do not rebuild Episode 13 |

## Acceptance for each addition

Save original source plus preview and resume notes. Test contact/reach/continuity when motion math changes. Visually inspect standing, walking and the intended interaction; include both facings and garment overlap where relevant. Keep front garment decoration hidden in profile. Document supported views, prop dimensions, anchors and transforms. Mark research coverage and unfinished limitations honestly. Only promote an animation to production after it works with narration in a real shot.

## Preview commands (from paige_studio)

```powershell
npm run typecheck
npm run animationpreview -- --wardrobe
npm run animationpreview -- --historical
npm run animationpreview -- --lobby-edit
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

Outputs: `out/motion_lab/original_character/wardrobe.mp4` (six seconds: poses then walk), `historical_settings.mp4` (twelve seconds: market then workshop), and `bank_lobby_edit.mp4`. `ANIMATION_HANDOFF.md` remains the primary resume point.

Canonical preview tooling is now engine/previews/original_entry.tsx + cli/previewOriginal.ts. Legacy scratch commands are compatibility wrappers; shared source survives project scratch cleanup. See STUDIO_IMPROVEMENTS.md for script/selection/storage/restructure work.

ReadingProof uses both arm targets: back arm supports a generic paper via attachment, front arm points; headPitch adds a modest reading tilt. Current fixed right-facing stage is not an exact historical portrayal or production episode integration.

WritingDesk/WritingProof share a fixed paper/pen stage. Writing has two styles (note/generic mark), exact ink-to-nib scheduling and pen lifts; marks are illustrative, not genuine signatures or documentary evidence. New previews include static hand-detail framing; production integration remains pending.

CartProof/PushCart use one shared walk distance for body/cart and distance-based wheel rotation. Fixed flat-ground/right-facing constant-speed push; handle acquisition, stopping/turning and arbitrary geometry are unfinished. It is a distinct moving push-cart asset, not the static tow-cart prop.

Clothing polish: wardrobe/SleeveDetails adds clipped cuff/fold details; coats have side welt pockets and subtle stitching; each trouser leg is a single closed articulated contour instead of knee-joined polygons. See catalogue clothing/wardrobe entries for sources and previews.

Shared broad-body fit: wardrobe/bodyShape.ts now keeps coat/workshirt/apron/tunic shoulder/back proportions consistent. The body-fit catalogue entry is an eight-second QA montage, not a new production scene or historically verified pack.

## Reusable authoring and explanatory scenes

Eight recipe presets and a read/write/exchange montage now compose existing action stages; see SCENE_RECIPES.md. Cast/timing controls are available through the preview CLI, with resolved settings saved beside outputs. The 27 catalogue entries include studies and variants, not 24 independent motion systems. A separately sourced/timed Episode 13 purchase-mechanism diagram is an isolated explanatory scene; it is not character animation or a production replacement. Scene-choice assistance is documented in SCENE_CHOICE_ASSISTANCE.md.

Crate carrying now adds a practical transport action: a small crate supported by both hands during planted profile walking. Source/action/contact tests are indexed under transport. market-carry connects the same stage to recipe/workspace controls; this is one new action, not a second animation because it has two preview commands. It is already holding the load throughout; pickup/placement and stops are next work.

New action coverage: market-arrival adds opt-in planted start/four-step/stop travel while loaded; workshop-lift adds two-side-grip acquisition, counter-height lift/hold/replacement/release. Fixed small crate and surface geometry only. Not a floor lift or heavy-load physics model. Pose-based journey gait can be reused by the original rig without changing legacy default walk/queue branches. Both motions are covered by dedicated tests and short rendered proofs. Runtime UI preview/render/install controls now exist; assignment to a rebuild-persistent episode plan still needs implementation.

## Latest crowd package — 11 November2026

29registered previews, nine recipes and16animation test files. civic-gathering adds an18-person original standing ensemble, three depth rows, staggered gestures and existing clothes/cast options. See CROWD_SCENES.md and catalogue category crowds. Six profiles recur; this is not a walking/avoidance crowd engine. Native metadata, thumbnail and template tools are recorded in STUDIO_ROADMAP.md.
