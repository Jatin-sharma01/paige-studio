TASK: T03 — PARTIAL, not ready for acceptance
COMMIT: this commit (git log -1 --format=%H -- paige_studio/codex/review/reports/T03_report.md)
FILES CHANGED:
- paige_studio/engine/src/history/Cast.tsx
- paige_studio/engine/src/history/beats.ts
- paige_studio/engine/src/history/Scene.tsx
- paige_studio/cli/historyBeats.ts
- paige_studio/cli/historyMenu.ts
- paige_studio/ZIRO_STYLE_BIBLE.md
- paige_studio/engine/src/history/castPack.ts
- paige_studio/engine/src/history/standins.ts
- paige_studio/engine/src/history/standinExamples.json
- paige_studio/engine/previews/history_standins.tsx
- paige_studio/engine/previews/history_standins.test.ts
- paige_studio/engine/previews/history_standins.golden.json
- paige_studio/codex/review/reports/T03_report.md
- paige_studio/codex/review/QUEUE.md
- paige_studio/ENGINE_MENU.md
WHAT NOW EXISTS:
- Project standins.json loading, with inline overrides; self-contained compiled look resolution.
- Name pills: first/always/never per shot, earliest occurrence chosen for first; small six-person labels avoid collisions.
- Age presets30/45/60/75; temple grey, lines, slight head tilt at75. These are illustrative controls, not historical age evidence.
- Six outfit controls, including actual exposed forearms for rolled sleeves.
- Likeness clamped0..0.7; only brow emphasis, no skin/body/nose/head-width exaggeration.
-40 draft examples (all appearance [VERIFY], identity source URLs logged in each record):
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
- H. D. Deve Gowda
- P. V. Narasimha Rao
- Chandra Shekhar
- Vishwanath Pratap Singh
- Rajiv Gandhi
- Indira Gandhi
- Charan Singh
- Morarji Desai
- Gulzari Lal Nanda
- Lal Bahadur Shastri
- Jawaharlal Nehru
- Angela Merkel
COMMANDS RUN:
- Local tsc --noEmit -p paige_studio: passed.
- Local tsx --test engine/previews/history_standins.test.ts: passed. Source/likeness/base warnings, tag policies, safe feature invariance, age and outfit controls, compiler resolution tested.
- npm run beats -- ../out/history_format/t03 fixture.json: missing-source and excessive-likeness warnings name shot and actor; project-local standins.json loaded.
- npm run beats -- obama_bailout before/after: identical props SHA256 66915BF4277925B62457FF5F9DC06BD1F7FA68CF4B8CD83CB718AED78A41D282.
- npm run menu: passed after transient file-open error retry,64 types,195 props,358 fixtures,zero parse warnings.
- Existing stills_props.mjs:120 draft character stills; local remotion still: pair, seated, outfits. No video, download or push.
STILLS:
- [sheet_1.jpg](../../../out/history_format/t03/sheet_1.jpg)
- [sheet_2.jpg](../../../out/history_format/t03/sheet_2.jpg)
- [sheet_3.jpg](../../../out/history_format/t03/sheet_3.jpg)
- [sheet_4.jpg](../../../out/history_format/t03/sheet_4.jpg)
- [sheet_5.jpg](../../../out/history_format/t03/sheet_5.jpg)
- [sheet_6.jpg](../../../out/history_format/t03/sheet_6.jpg)
- [pair.png](../../../out/history_format/t03/pair.png)
- [seated.png](../../../out/history_format/t03/seated.png)
- [outfits.png](../../../out/history_format/t03/outfits.png)
SELF-CHECK:
-40 stand-ins x3 ages with tags: PARTLY.120 cells rendered and all6 sheets inspected, but these are draft visual proposals, not sourced recognisable likenesses. Their signature field is unknown. Uniform age presets are not evidence a person reached a shown age.
-Pair and six-person hearing: PARTLY. Pair with turned listener passes mechanics. Six seated figures and leg/chair connections checked; label overlap fixed and rerendered. Room is a basic seating proof, not a finished hearing set.
-Validator missing source, likeness>0.7 and unknown base: PASS.
-Visual uncertainty stated: PASS; every example is unverified. Do not use these as finished representations.
SMALL-SIZE CHECK:
-Too many examples share the same suit and hair, and need their names to distinguish them. Small eye lines and grey temples read weakly. Indian examples lack sourced signature clothing/headwear; especially Manmohan Singh is not a credible likeness in this draft. This is a failed visual-library acceptance, not a finished cast.
NOT DONE / UNSURE:
-Identity sources were checked at White House Historical Association, PM India, GOV.UK and the German Chancellor archive. Portrait URLs were found for3 people, but portrait-by-portrait visual verification was not completed. Draft appearance fields are explicitly [VERIFY], not verified facts.
-Library only covers political leaders in4 countries; judges, central bankers and CEOs remain missing.
-Tag rendering is integrated for scene and studio; other templates may resolve looks but do not yet draw pills. Signature strings are notes rather than rendered details.
-Likeness deliberately implements only brow emphasis. Age75 has a slight head tilt, not full torso stoop. Both are narrower than the requested spec.
-Task remains unchecked in QUEUE. No later task started. Existing uncommitted Explain/Player dependency issue from T08 remains unrelated.
ENGINE REQUESTS: finish sourced likeness selection and costume details, full hearing proof, remaining template tags before T03 acceptance.
