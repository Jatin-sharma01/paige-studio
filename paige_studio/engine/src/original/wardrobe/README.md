# Wardrobe

Profile coat, cloth silhouettes and outfit presets. Identity stays separate from costume. Historical-inspired outfits have no researched date/region guarantee.

Start with [the library index](../README.md) or paige_studio/docs/ANIMATION_CATALOG.md for exact preview/source/test lookup.

SleeveDetails.tsx clips cuffs, seams and elbow folds to solved sleeves. ProfileCoat/PeriodClothing own the body artwork; keep narrow side-view collar construction. Trouser outline math is in rig/clothing.ts (garmentPath/trouserPath), with co-located tests. Details are stylized; no cloth simulation or historically verified pack is implied.

Broad coat cut: upright back/sloped shoulder contour plus 14-unit rounded sleeve-cap control offset. SleeveDetails must use the same capDepth for clipping. Other cuts retain the default zero cap depth. Do not restore the earlier swollen cyan/blue upper-back outline.

bodyShape.ts now owns the shared broad shoulder/back anatomy for both coat and period garments, plus sleeveCapDepth. Use npm run animationpreview -- --body-fit to inspect the same identity across four outfits, both facings and walking. Do not copy an older upper-body outline into a new costume.
