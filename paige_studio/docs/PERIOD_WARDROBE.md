# Referenced period wardrobe: late 1780s French formal dress

`salon-greeting` combines an original cutaway coat, visible waistcoat edge,
cravat, shaped knee breeches, cream stockings and buckled shoes. A planted
approach ends in a raised greeting and a second character responds. They wear
separate colour palettes. The new salon backdrop is our own invented interior;
no museum image, Noesis character or other borrowed asset is in the scene.

Reference scope: formal menswear in late-1780s France. This is a stylized study
from related objects, not a reproduction of one complete suit or a claim about
what a named person, worker, country or event looked like. Simplified ornament,
hair and setting are illustrative. Additional period, occupation and regional
packs must each have separate references and motion QA.

| Source | Trait referenced |
|---|---|
| [Met cutaway coat, French, 1780–90, 2009.300.840](https://www.metmuseum.org/art/collection/search/159415) | Narrow coat silhouette, cutaway front, long back and coordinating waistcoat/breeches |
| [Met waistcoat, probably French, 1780–89, 2009.300.2908](https://www.metmuseum.org/art/collection/search/157786) | Visible decorative waistcoat; own simplified trim rather than copying embroidery |
| [Met breeches, French, 1787–89, C.I.39.13.253](https://www.metmuseum.org/art/collection/search/90565) | Period- and region-qualified breeches reference |
| [Met court shoes, French, 1780–1800](https://www.metmuseum.org/art/collection/search/156976) | Buckle/strap detail; simplified footwear silhouette |

From paige_studio: `npm run animationpreview -- --recipe salon-greeting` or
`npm run animationpreview -- --recipe salon-greeting --cast-pair 1,4`.
Both rendered, with a close wardrobe/greeting frame inspected. Nominal clip
packaging and actual Episode video-layer playback passed. `--french-formal`
is the catalogue shortcut. No assignment in a real project.

Source: `engine/src/original/wardrobe/periods/FrenchFormal.tsx` and test;
`environments/SalonBackdrop.tsx`; `scenes/environments/SalonGreeting.tsx`.
The cuff follows the solved shin, and sleeve trim is clipped to the continuous
sleeve. The recipe requires the supported period costume for both actors, wide
profile framing only, no props, seats, walking turns or generic cross-period
substitution. The advisor still blocks any claim that this verifies an entire
historical event. 35 previews, 14 recipes and 21 animation test files.
29/29 shared checks including read-only Episode13 checks and short render pass
(out/studio_checks/2026-11-10T22-48-13-840Z/report.json).
