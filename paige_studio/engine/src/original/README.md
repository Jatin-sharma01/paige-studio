# Original animation library — start here

Open [docs/ANIMATION_CATALOG.md](../../../docs/ANIMATION_CATALOG.md) for every preview, exact source paths, commands, checks and limitations. Metadata lives in [catalog.json](../../../library/original/catalog.json); the preview runner uses this same catalogue.

| Need | Folder |
|---|---|
| Character renderer, heads, rear view | [characters/](characters/) |
| Clothing/outfits | [wardrobe/](wardrobe/) |
| Walking/queue/cart schedules | [actions/locomotion/](actions/locomotion/) |
| Handshake | [actions/social/](actions/social/) |
| Exchange, pickup, reading, writing, hammer schedules | [actions/props/](actions/props/) |
| Expression/gesture timing presets | [actions/performance/](actions/performance/) |
| Reusable objects, grips, furniture, cart artwork | [props/](props/) |
| Backgrounds | [environments/](environments/) |
| Full composed scene fixtures | [scenes/](scenes/) |
| Shared gait, body, arm, transform math | [rig/](rig/) |

```powershell
npm run animationcatalog -- --search paper
npm run animationcatalog -- --category transport
npm run animationpreview -- --cart
npm run animationtest
npm run animationcatalog -- --check
```

Tests live beside the math/action they verify. Compositions register in engine/previews/original_entry.tsx; the shared runner is cli/previewOriginal.ts. Generated media remains in out/motion_lab/original_character and can be recreated with its catalogue command. Clearing previews must not remove this shared source library.

Use [docs/ANIMATION_LIBRARY.md](../../../docs/ANIMATION_LIBRARY.md) for expansion/coverage, [docs/log/ANIMATION_HANDOFF.md](../../../docs/log/ANIMATION_HANDOFF.md) to resume, and [component notes](docs/COMPONENT_NOTES.md) for API history/limitations. Older flat paths map through library/original/relocations.json. After the split, contactWrist belongs to rig/contact.ts, rotateToolPoint to rig/geometry.ts, document artwork to props/documents/DocumentProp.tsx, and the cast fixture to scenes/studies/CharacterProof.tsx.

Add new reusable code to its category, add co-located tests where meaningful, register the scene and catalogue entry, regenerate the index, typecheck, run animationtest, render/inspect a short preview, and update the handoff. All current compositions remain isolated prototypes; no production scenes.json integration is implied.

Reusable composition: see docs/SCENE_RECIPES.md at the studio root. library/original/recipes.ts defines presets; scenes/SceneRecipe.tsx combines stage components. PaperReview/PaperWriting are reusable groups, while ReadingProof/WritingProof provide complete preview fixtures. scenes/explainers contains the isolated Episode 13 mechanism trial. Structured planning lives separately in library/original/sceneChoice.ts; see docs/SCENE_CHOICE_ASSISTANCE.md.
