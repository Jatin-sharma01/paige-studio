TASK: T03 - revised library, awaiting visual review; remaining limits below
COMMIT: this commit (git log -1 --format=%H -- paige_studio/codex/review/reports/T03_library_review.md)
FILES CHANGED:
- engine/src/history/standinExamples.json
- engine/src/history/Cast.tsx (only closeCrop and connected age stoop)
- engine/src/history/Player.tsx (only StandinTags import and overlay)
- engine/src/history/StandinTags.tsx
- engine/previews/history_standins.tsx
- engine/previews/history_standins.test.ts
- engine/previews/history_standins.golden.json
- ZIRO_STYLE_BIBLE.md
- ENGINE_MENU.md (isolated source-generated menu)
- codex/review/QUEUE.md
- codex/review/reports/T03_library_review.md
WHAT NOW EXISTS:
- Revised 40-example library with clothing, hair, beard, eyewear and signature notes. All example:true. Palette choices are artistic approximations.
- Added judges, central bankers and executives, replacing seven repetitive draft leaders.
- closeCrop: opt-in hair fill follows the head silhouette, avoiding a cap-like ridge; only the Obama example enables it.
- Age75 torso stoop keeps hip/leg and held-prop anchor transformations aligned; default rig behaviour stays unchanged.
- Name-pill overlay in HistoryPlayer for non-scene/non-studio templates; existing scene/studio pills are not duplicated.
- Updated 120 golden fixtures, 119 age presets plus one reference recipe. Age labels explicitly say preset, not historical portrait date.
- Library names:
- Barack Obama
- George W. Bush
- William J. Clinton
- George H. W. Bush
- Ronald Reagan
- Jimmy Carter
- Gerald R. Ford
- Richard M. Nixon
- Lyndon B. Johnson
- John F. Kennedy
- Dwight D. Eisenhower
- Harry S. Truman
- Franklin D. Roosevelt
- Donald Trump
- Joseph R. Biden Jr.
- Rishi Sunak
- Elizabeth Truss
- Boris Johnson
- Theresa May
- Lord Cameron
- Gordon Brown
- Tony Blair
- John Major
- Baroness Thatcher
- Winston Churchill
- Manmohan Singh
- Atal Bihari Vajpayee
- Inder Kumar Gujral
- Rajiv Gandhi
- Indira Gandhi
- Lal Bahadur Shastri
- Jawaharlal Nehru
- Angela Merkel
- Ben Bernanke
- Henry Paulson
- Janet Yellen
- Ruth Bader Ginsburg
- Sonia Sotomayor
- Satya Nadella
- Tim Cook
COMMANDS RUN:
- Local tsx --test engine/previews/history_standins.test.ts engine/previews/history_cast_pack.test.ts from paige_studio: PASS. Added library count/recipe checks and server-render checks for non-scene/studio pill overlays, with no duplicate overlay for scene/studio.
- Local tsc --noEmit -p . from paige_studio: PASS.
- An invocation from repository root without the package tsconfig failed React JSX setup. Running the package command from paige_studio passes; no application runtime failure was observed.
- npm run menu: PASS, zero parse warnings. Committed menu regenerated separately from isolated HEAD plus this task, preserving unrelated working-tree changes.
- npm run beats -- obama_bailout: existing output and regenerated output both SHA256 66915BF4277925B62457FF5F9DC06BD1F7FA68CF4B8CD83CB718AED78A41D282. Existing shot-mix/layout warnings remain. No project source, audio or image changed.
- Existing stills_props.mjs: 120 single-frame proofs, rerendered after caption correction; three Obama cells rerendered after closeCrop fix.
- Local remotion still: pair, hearing, outfits; final versions visually inspected, plus all six final sheets and 320 px hero sheet. No video, downloads or push.
STILLS:
- [sheet_1.jpg](../../../out/history_format/t03_library/sheet_1.jpg)
- [sheet_2.jpg](../../../out/history_format/t03_library/sheet_2.jpg)
- [sheet_3.jpg](../../../out/history_format/t03_library/sheet_3.jpg)
- [sheet_4.jpg](../../../out/history_format/t03_library/sheet_4.jpg)
- [sheet_5.jpg](../../../out/history_format/t03_library/sheet_5.jpg)
- [sheet_6.jpg](../../../out/history_format/t03_library/sheet_6.jpg)
- [pair.png](../../../out/history_format/t03_library/pair.png)
- [hearing.png](../../../out/history_format/t03_library/hearing.png)
- [outfits.png](../../../out/history_format/t03_library/outfits.png)
- [heroes_320.jpg](../../../out/history_format/t03_library/heroes_320.jpg)
SELF-CHECK:
- 40 stand-ins, three age cells where appropriate, name tags: PARTLY. All 40 rendered and inspected, but the age controls are illustrative, not researched age-by-age likenesses. Kennedy's third cell is the reference recipe. Several young presets retain grey hair from the reference recipe. The visual-provenance limitation remains.
- Pair talking, one turned, plus six seated hearing figures: PASS for staging. Pair uses Obama/Bernanke; hearing is explicitly fictional. Faces, garment connections and table/label separation inspected. No claim these people appeared together.
- Validator missing source, high likeness, unknown base: PASS, regression tests rerun.
- Report uncertain examples plainly: PASS, see below.
SMALL-SIZE CHECK:
- Glasses, beard, robe, turban and hair silhouette differences read at 320 px per character. Similar short-haired suited leaders still rely on tags. Hearing names and outfit captions become too small when the entire 1920-wide scene is reduced to 320 px. Eye-bag lines are subtle.
- Indian clothing is approximate: the available robe/sash does not fully depict a sari, and Nehru/Shastri headwear is not implemented. Ginsburg's scarf is an approximation, not a sourced judicial collar. These need review before production.
NOT DONE / UNSURE:
- Correction to T03_followup.md: local portrait files DO exist. The earlier rg search respected ignore rules and missed them. This pass used --no-ignore and inspected real project photographs, not generated thumbnail portraits.
- Viewed source-logged local originals for Obama, Bernanke and Paulson in projects/obama_bailout/assets/images; exact URLs and observed features are logged in their JSON source fields. Source metadata read from that project's assets/index.json. No tracing.
- The other 37 appearance recipes remain proposed from memory [VERIFY], explicitly permitted for examples by T03, not visually verified. Their individual source URLs support identity/role, not the proposed appearance. All age transformations remain unverified.
- The likeness slider still changes only brow emphasis. Head/nose/body distortion is deliberately disabled by the guard; hairline exaggeration is not implemented. T03 is not marked complete while this narrower-than-prompt behaviour and appearance limits remain.
- Cross-template overlay is type-checked and server-render tested, but no full composition screenshot for each other template was made.
- Earlier reports describe earlier checkpoints and are superseded only where this report explicitly says so. Shared working-tree edits were preserved through isolated three-way staging.
ENGINE REQUESTS:
- Review individual likeness proposals before production; source appropriate-era portraits for the 37 unverified examples.
- Decide whether the conservative brow-only likeness control meets the intended art direction before broadening facial exaggeration.
