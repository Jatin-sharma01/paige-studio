TASK: T01
COMMIT: resolve with git log -1 --format=%H --grep="^T01:"
FILES CHANGED: Cast.tsx, theme.ts, history_rig_v2.tsx, ZIRO_STYLE_BIBLE.md, codex/review/QUEUE.md, codex/review/reports/T01_report.md. npm run menu also regenerated ENGINE_MENU.md locally.
WHAT NOW EXISTS:
castFromRecipe(recipe) and CastLook.recipe
RigHead
RigSkin
RigHair
RigBeard
RigGlasses
RigHat
RigGarment
RigAccessory
RigExpression
RigBrow
RigNose
RigGaze
RigPose
RigHand
RigBuild
RigHeight
RigView
RigStance
COMMANDS RUN:
npm run beats -- obama_bailout (before and after): compiled. Both SHA-256 values 66915bf4277925b62457ff5f9dc06bd1f7fa68cf4b8cd83cb718aed78a41d282.
npx --no-install tsc --noEmit -p .: exit 0.
npm run menu: exit 0, 57 types, 41 cast, zero parse warnings.
node out/history_format/stills_props.mjs: rendered 140 fixture frames and 41 legacy guest frames.
remotion still: generated full-size hero frames 136–138.
Pillow: assembled sheets and compared 41 original guest PNGs, all pixel-identical.
STILLS: [turnaround 1](../../out/history_format/t01/turnaround_1.jpg), [turnaround 2](../../out/history_format/t01/turnaround_2.jpg), [turnaround 3](../../out/history_format/t01/turnaround_3.jpg), [hair](../../out/history_format/t01/hair.jpg), [beard](../../out/history_format/t01/beard.jpg), [headwear](../../out/history_format/t01/headwear.jpg), [garment](../../out/history_format/t01/garment.jpg), [expressions](../../out/history_format/t01/expressions.jpg), [phone-size faces](../../out/history_format/t01/faces_120.jpg), [group](../../out/history_format/t01/group.jpg), [hero group](../../out/history_format/t01/hero_136.png), [hero front](../../out/history_format/t01/hero_137.png), [hero three-quarter](../../out/history_format/t01/hero_138.png).
SELF-CHECK:
PASS — 41 old cast looks pixel-identical using the K2 single-look PNGs, which have directly matched input fixtures. The era montage uses a different composition.
PASS — 72 turnaround views and labelled hair, beard, headwear and garment sheets.
PARTLY — all 12 figures visible at 320 px, but some narrow silhouettes are too similar without costume colour or face details.
PARTLY — all 12 expressions visible in face crops. Smug and smirk are difficult to distinguish at phone size.
PASS — menu lists the recipe and new unions.
SMALL-SIZE CHECK: close expressions, thin glasses and similar garment silhouettes need the closer crop. Side silhouettes are narrower than the other views.
NOT DONE / UNSURE: No new beat fields, so types.ts and beat validation were unchanged. The existing pose-key path drives recipe arms, but exact five-frame easing and scene prop anchoring across builds and seated stances were not verified. The later golden manifest does not exist yet. Use RigV2Proof frames 0–136 as T21 candidates.
ENGINE REQUESTS: T05 should verify the held-prop anchor against the recipe hand after view, width, height and stance transforms.
