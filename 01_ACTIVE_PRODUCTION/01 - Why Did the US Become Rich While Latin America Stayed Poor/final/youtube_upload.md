# Video 01: YouTube upload

Files (local, not in git): `final/why_us_rich_latin_america_poor_final.mp4` (34:39, 1080p30), `final/thumbnail_a_it_was_richer.jpg`, `final/thumbnail_b_so_why_poor.jpg`.

## Titles

1. **Latin America Was Richer. So What Happened?** (pick; pairs with thumbnail A)
2. Why Latin America Stayed Poor (It Started Rich) (pairs with thumbnail B)
3. Same Desert, Different Fate: Why Latin America Fell Behind
4. Why the U.S. Got Rich and Latin America Didn't
5. Why Latin America Is Poorer Than the U.S. (The Real Reason)

## Description (paste below the line)

---

Three hundred years ago, the richest cities in the Americas were in the south. Mexico City had 100,000 people and a royal university; Potosí was larger and wealthier than London, Madrid or Paris. Boston was a muddy village. So how did the poorest corner of the New World become the richest superpower on Earth, while the land of silver and gold fell behind?

It starts in Nogales: one city, cut in two by a fence. Same soil, same climate, same people. Completely different lives. From Cortés and the silver mines of Potosí to the Headright System and the House of Burgesses, caudillos, banking cartels, the United Fruit Company, the 1954 coup in Guatemala and the debt crisis of the 1980s, this is the 400-year story of why institutions decide the fate of nations.

Chapters
0:00 The Nogales Paradox
3:33 The Two Conquests
7:03 The Extractive Trap
10:27 Accidental Democracy
13:45 Independence and Chaos
17:03 The Industrial Divide
20:28 The Tragedy of Argentina
23:55 The Banana Republics
27:32 The Debt Trap
31:29 The Law of Prosperity

Sources
[ADD THE SOURCE LIST HERE BEFORE PUBLISHING: every chart in the video says "Sources in the description". The script has no source list yet.]

Images and maps
Globe imagery: NASA Blue Marble (public domain); terrain: Mapzen; borders: Natural Earth (public domain).
Archival pictures from Wikimedia Commons, the Library of Congress and other public domain collections. Creative Commons credits:
Anual / Wikimedia Commons, CC BY 3.0
Claus Ableiter / Wikimedia Commons, CC BY-SA 3.0
Colonial Williamsburg / Wikimedia Commons, CC BY-SA 4.0
Comisión Mexicana de Filmaciones / Wikimedia Commons, CC BY-SA 2.0
Diliff / Wikimedia Commons, CC BY 2.5
Elnogalense / Wikimedia Commons, CC BY-SA 3.0
Gildardo Sánchez / Wikimedia Commons, CC BY 2.0
Ian Poellet / Wikimedia Commons, CC BY-SA 4.0
Jerry "Woody" / Wikimedia Commons, CC BY-SA 2.0
Jheremycg / Wikimedia Commons, CC BY-SA 4.0
Joe Ravi / Wikimedia Commons, CC BY-SA 3.0
Ken Lund / Wikimedia Commons, CC BY-SA 2.0
Kenneth C. Zirkel / Wikimedia Commons, CC BY-SA 3.0
Los Angeles Times / Wikimedia Commons, CC BY 4.0
Nicholas Hartmann / Wikimedia Commons, CC BY-SA 4.0
CarlosVdeHabsburgo, derivative by Koppchen / Wikimedia Commons, CC BY-SA 4.0
STMicroelectronics / Wikimedia Commons, CC BY 3.0
Salvador Vitanza / Wikimedia Commons, CC BY-SA 2.5
wbaron / Wikimedia Commons, CC BY-SA 3.0

This video is for education. It simplifies a complex history; where historians disagree, the narration follows the sources listed above.

---

## Before publishing

- Add the source list (see above).
- Two script points to check: chapter 1 says US households earn "over $35,000", chapter 10 says "$30,000"; and the Walter Wriston quote is missing from the voice-over at 27:55 (it goes from "famously declared:" straight to the next line).

## Thumbnails (for Antigravity or any agent)

Made by `thumbnail_src/make_thumbnail.py` and `make.py` in this folder (the copies in `scratch/` are temporary):
1. Globe frame: `paige_studio/projects/zz_thumb/globe/shots.js` (shot `thumb`: Latin American countries red at 0.62 opacity, the US grey), rendered with
   `node agents/globe/render.mjs "globe.html?project=zz_thumb&shot=thumb&terrain=0&credit=0" --frames 30 --fps 30 --out ../../out/thumb_globe.mp4 --workers 1 --stills 29` from `paige_studio/agents/globe` → `out/thumb_globe_still_f29.png`.
2. Paige: `npm run still zz_thumb 1.5` (Paige pointing on white) → `out/zz_thumb/still_1.5s.png`.
3. `python final/thumbnail_src/make_thumbnail.py` composes both with the words (edit the two `make(...)` lines at the end for other words) → `out/why_us_rich_latin_america_poor/thumbnail_a.jpg`, `thumbnail_b.jpg`.

## Thumbnail D (added 28 Oct 2026)

`thumbnail_d_torn_collage.jpg`: torn-paper collage, Baldwin Locomotive Works (industrial America) against a Bolivar portrait (Latin America), "AMERICA GOT RICH WHILE LATIN AMERICA STAYED POOR". Maker script: `thumbnail_src/make_thumbnail_d.py`. Both pictures are public domain.
