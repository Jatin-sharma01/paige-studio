# Episode 03: The Blood-Stained Currency
## Storyboard (paper-cut, Vox style)

Master audio: 19:30.77 (1170.77s), 24 fps. 236 shots, average 5.0s per shot.
Shot types in this storyboard: ARC 9, DOC 11, MG 43, PC 148, PNT 20, TXT 5.

### Shot type key
- **PC**: paper-cut animation (layered cutouts, parallax, drop shadows). The core look, built in JS.
- **MG**: motion graphic in the same paper style (charts, counters, gauges, maps, timelines).
- **PNT**: public domain painting, print, or engraving, animated in 2.5D (parallax, slow push-in) inside a torn-paper frame.
- **DOC**: close-up of a primary source document or banknote scan, with paper-cut overlays and typewriter highlights.
- **ARC**: real-world or archival video clip. Graded to match the paper look (see below).
- **TXT**: full-frame type card.

### Look bible (carried over from Episode 02)
- Palette: parchment #f8f5eb, navy #0f141f, crimson #b22222. Crimson is for money, danger, stamps, and anything lost.
- Fonts: Cinzel for date stamps, titles, and big type cards. EB Garamond for captions and small labels.
- Paper-cut rules: every figure is a flat cutout with a hard edge and a soft drop shadow on the layer below. Subtle paper grain on every layer. Characters move by sliding, rotating, and swinging on pivots, not by morphing. Animate "on twos" (12 fps feel) inside the 24 fps timeline. Parallax between at least three depth layers. Slight camera drift on every shot.
- Transitions: paper slide, paper tear, page turn, stamp thud. Hard cut on the big beats (PAPER MONEY LIES, They went vertical).
- Date stamps: Cinzel, crimson, slammed in with a thud. Every dated beat gets one.
- ARC grade: desaturate, push toward navy shadows and parchment highlights, add film grain, and put the clip inside a torn-paper frame with a small drop shadow. Clips that are not from the period (nothing exists from 1793) get a small corner tag: ILLUSTRATIVE FOOTAGE.
- Violence rule: no gore. Executions are shown as silhouettes, shadows, or a cut to black. Crowds are paper layers.

### Reusable asset list (build once, reuse across shots)
Characters: shopkeeper, women crowd (6 variants), grocer, deputies (wigs, red caps), Louis XVI, John Law, Mirabeau, Talleyrand, Necker, Du Pont, Robespierre, Napoleon (young and First Consul), Gaudin, bankers, peasants, soldiers, tax collector, clerks.
Props: assignat (large and small), mandat territorial, old 1720 note, coin variants (louis d'or, ecu, copper), loaf of bread, flour sack, price tags (3 sizes), printing press, furnace, strongbox, ledger, scale, church, bell tower, bell, foundry, guillotine silhouette, tumbril silhouette, cathedral, farm, ship, carriage, bonfire, Place Vendome column, Banque de France building.
Graphic kit: counter widget, bar chart, line chart, pie chart, gauge, timeline strip, date stamp, decree page frame, torn-paper frame.

### Archival and real-world clip sources
Use public domain or CC0 only, and keep a license log per clip.
- Internet Archive (Prelinger Archives), Library of Congress, and Wikimedia Commons for old film and public domain prints. Gallica (BnF), Paris Musees, Carnavalet, Met, and Rijksmuseum open access for paintings and engravings.
- Pexels, Pixabay, or Mixkit (CC0 or free license) for modern stock: printing press, banknote counting, foundry pour, farmland, bonfire, Place Vendome, Banque de France.
- Search terms: "letterpress printing close up", "banknote printing", "bronze foundry pouring", "vineyard aerial France", "bonfire night", "Place Vendome column", "Paris street crowd 1900 film", "French mobilization 1914".

### Audio notes found while storyboarding
1. **Chronology slip in Act 2.** The Varennes line (June 1791) plays after "By the middle of 1792", then "Then the war came". If you can move that 10 second clip (08:34.71 to 08:44.31) to just before "In 1791, the government issued small notes" (07:11.01) the order fixes itself. The storyboard follows the audio as it is now. Shots 113 and 114 are the ones that would move.
2. **Possible mispronunciations.** The transcript shows "leavers", "Knicker", "Asinat", "Gordon", "Van Dohm", "Thermador", "du Pont de Namur", "Louis door", "acres" for livres, Necker, assignat, Gaudin, Vendome, Thermidor, Du Pont de Nemours, louis d'or, and ecus. If the audio really says those, regenerate those lines. If it is only the transcription tool, ignore this.
3. **"By April, eight."** Reads as "By April 8" in the transcript. Check the audio says "eight percent" clearly. The storyboard shows the note shrinking to 8%.


## COLD HOOK

00:00.00 to 01:23.69 | 24 shots

| Shot | Time (start to end) | Dur | Frames | Type | Narration | Visual and motion | Overlay / SFX |
|---|---|---|---|---|---|---|---|
| 001 | 00:00.00 to 00:02.60 | 2.6s | 0-62 | TXT | February 25th, 1793, | Black. Typewriter stamps the date on a parchment card, ink thud. Crowd murmur fades up under it. | SFX stamp thud, distant crowd |
| 002 | 00:02.60 to 00:04.60 | 2.0s | 62-110 | ARC | Paris, hundreds of women push into the grocers' shops | Real crowd-rush clip (public domain street footage), desaturated, navy duotone, burned into a torn-paper frame. Fast push-in. | Tag: ILLUSTRATIVE FOOTAGE |
| 003 | 00:04.60 to 00:07.20 | 2.6s | 110-173 | PC | ...near the river Seine. | Paper-cut Paris rooftops. Seine as a blue paper ribbon sliding across. A red pin drops on a small grocer's shop. | Paper slide SFX |
| 004 | 00:07.20 to 00:09.60 | 2.4s | 173-230 | PC | They want soap and sugar, and they want them cheap. | Grocer's interior, layered shelves with soap bars and sugar cones. Women silhouettes at the counter, parallax drift. |  |
| 005 | 00:09.60 to 00:11.88 | 2.3s | 230-285 | PC | The shopkeepers name a price, | Shopkeeper cutout holds up a high price tag. Tag pops forward in 3D parallax. |  |
| 006 | 00:11.88 to 00:14.50 | 2.6s | 285-348 | PC | and the crowd names a lower one. | Women raise a smaller tag, crimson. Both tags jitter side by side, the big one shrinks. |  |
| 007 | 00:14.50 to 00:17.90 | 3.4s | 348-430 | PC | When a shopkeeper refuses, the crowd pushes past the counter | Crowd layers surge forward, counter slides aside, shopkeeper flung back on his heels. | Wood crash, crowd shout |
| 008 | 00:17.90 to 00:21.00 | 3.1s | 430-504 | PC | and empties the shelves. | Shelves cleared item by item, goods fly into sacks. Last bar of soap drops, bounces. |  |
| 009 | 00:21.00 to 00:24.32 | 3.3s | 504-584 | PC | Nobody in that street is short of money. Their pockets are stuffed with it. | Close-up of a woman's apron pocket stuffed with paper notes, spilling over. | Rustle SFX |
| 010 | 00:24.32 to 00:29.22 | 4.9s | 584-701 | DOC | Crisp paper notes stamped with the seal of the French Republic, | Real assignat scan (public domain collection image). Slow push-in on the seal. Paper-cut sparkle on the stamp. | Label: ASSIGNAT |
| 011 | 00:29.22 to 00:32.20 | 3.0s | 701-773 | ARC | printed value. But a single loaf of bread now costs more notes | Real banknote-printing or counting stock footage, red-tinted. Notes cascade off a machine. Cut to a loaf of bread. | Machine hum |
| 012 | 00:32.20 to 00:35.38 | 3.2s | 773-849 | MG | than a worker can carry home, | JS paper graphic: scale with one loaf on the left, stack of notes growing on the right until the scale slams down. Counter spinning. | Counter ticking SFX |
| 013 | 00:35.38 to 00:40.52 | 5.1s | 849-972 | PC | and the grocers know it. The paper is dying in their hands. | Three grocer faces, grim. Cut to a hand holding a note that wilts, yellows and crumbles into paper confetti. | Crumple SFX, low drone |
| 014 | 00:40.52 to 00:44.20 | 3.7s | 972-1061 | PC | France had been through this once before. Grandparents in that crowd remembered 1720. | Pull back to the crowd, one elderly couple highlighted in a spotlight cutout. Date stamp 1720 slams in crimson. | Stamp thud |
| 015 | 00:44.20 to 00:47.34 | 3.1s | 1061-1136 | PNT | When John Law promised that paper money could replace gold, | Public domain portrait of John Law in a torn-paper frame, slow Ken Burns. Gold coins fade out of the frame, notes fade in. |  |
| 016 | 00:47.34 to 00:53.38 | 6.0s | 1136-1281 | PNT | that experiment ruined the country. Families who trusted the Royal Bank lost... | Public domain 1720 engraving of the rue Quincampoix crowd, animated in 2.5D. Crowd rushes in, then scatters. | Crowd roar then silence |
| 017 | 00:53.38 to 00:58.82 | 5.4s | 1281-1412 | PC | ...their savings in a matter of months. For 70 years the French taught their children one lesson, | Family at a table. Mother sweeps the coin jar into an empty purse. Father leans down to a child, finger raised. |  |
| 018 | 00:58.82 to 01:01.40 | 2.6s | 1412-1474 | TXT | paper money lies. | Full-frame type card. 'PAPER MONEY LIES.' in Cinzel, crimson stamp over navy. Hard slam, brief screen shake. | Hit SFX |
| 019 | 01:01.40 to 01:06.82 | 5.4s | 1474-1604 | PNT | Then 1789 arrived and a new set of leaders took power. They were educated men. | Public domain drawing of the National Assembly (Tennis Court Oath). 2.5D parallax, date 1789 slides in. |  |
| 020 | 01:06.82 to 01:11.58 | 4.8s | 1604-1718 | PC | They had studied John Law's mistakes, and they insisted they would never repeat them. | Deputies in a row, pile of books on a table. One book labeled LAW 1720 is held up, nodding heads, hands raised in a pledge. |  |
| 021 | 01:11.58 to 01:14.20 | 2.6s | 1718-1781 | ARC | They fired up the printing presses anyway. | Real printing press footage (vintage letterpress or modern press). Red filter, rhythmic press stomps on beat. | Press thump SFX |
| 022 | 01:14.20 to 01:16.72 | 2.5s | 1781-1841 | PC | This time they said the money was backed by land. | Paper-cut press feeds a note that unfolds into a map of France with a golden 'BACKED BY LAND' seal. |  |
| 023 | 01:16.72 to 01:20.00 | 3.3s | 1841-1920 | ARC | Real, physical French dirt. | Real farmland footage (CC0 stock), hands scooping soil, aerial vineyard rows. Slight sepia grade. | Wind |
| 024 | 01:20.00 to 01:23.69 | 3.7s | 1920-2009 | PC | And that promise would end with a guillotine standing in the public square. | Cobblestone square at dusk. A guillotine silhouette rises from the ground as a black paper shape, no detail, shadow only. Title card slams in at the end: THE BLOOD-STAINED CURRENCY, Episode 03. | Low drone, title hit, 0.3s black |

## ACT 1: THE BANKRUPT REVOLUTION & THE LAND MIRAGE

01:23.69 to 05:52.85 | 51 shots

| Shot | Time (start to end) | Dur | Frames | Type | Narration | Visual and motion | Overlay / SFX |
|---|---|---|---|---|---|---|---|
| 025 | 01:23.69 to 01:27.50 | 3.8s | 2009-2100 | PC | Start in the summer of 1789. The Bastille has fallen. | Bastille towers in layered grey paper. Tower pieces peel away and tumble. Date stamp: JULY 14, 1789. | Stone crash, crowd cheer |
| 026 | 01:27.50 to 01:30.99 | 3.5s | 2100-2184 | PC | King Louis XVI is still on his throne, | Small king on a big throne, crown tilted. Paper layers drift past in the foreground. |  |
| 027 | 01:30.99 to 01:36.50 | 5.5s | 2184-2316 | PNT | but real authority has shifted to a room full of lawyers... | Public domain painting of the Assembly hall. Zoom into the benches, crowd of deputies as flat cutouts. |  |
| 028 | 01:36.50 to 01:41.53 | 5.0s | 2316-2437 | PC | ...In the streets, people are cheering for liberty. | Street crowd with tricolor ribbons, paper confetti in the air, hats thrown up. | Cheer SFX |
| 029 | 01:41.53 to 01:47.97 | 6.4s | 2437-2591 | PC | In the finance ministry, clerks are staring at an empty vault. | Clerks in a row at desks. Vault door swings open: empty. A single paper moth flutters out. | Creak, moth flutter |
| 030 | 01:47.97 to 01:53.33 | 5.4s | 2591-2720 | PNT | France had spent decades borrowing money to fight Britain, including an expensive naval war... | Public domain naval battle painting (Battle of the Chesapeake). Animated smoke layers, flags as paper cutouts. | Cannon boom |
| 031 | 01:53.33 to 02:00.00 | 6.7s | 2720-2880 | MG | The bills landed all at once in the late 1780s. Interest on the royal debt... | Invoices drop onto a desk in a growing pile. Cut to a budget pie chart in paper style. Debt interest slice grows in crimson. | Paper thud |
| 032 | 02:00.00 to 02:04.99 | 5.0s | 2880-3000 | PC | ...swallowed about half of the crown's spending, and lenders had grown wary. | Pie slice fills half the plate. A group of bankers turn their backs one by one. |  |
| 033 | 02:04.99 to 02:10.57 | 5.6s | 3000-3134 | MG | The royal debts were estimated at four to five billion livres. | Ledger page. Counter rolls up to 4 to 5 BILLION LIVRES in Cinzel. Zero columns slide in. | Counter SFX |
| 034 | 02:10.57 to 02:16.31 | 5.7s | 3134-3271 | PNT | That cash shortage was the main reason the Estates General met. The king needed tax money. | Public domain engraving of the opening of the Estates-General. King holds out an empty hat toward the crowd. |  |
| 035 | 02:16.31 to 02:22.75 | 6.4s | 3271-3426 | PC | He got a revolution instead, and the new government inherited every unpaid loan. | The hat is replaced by a crowd with raised fists. A pile of IOU notes dumps onto the Assembly's table. | Thud |
| 036 | 02:22.75 to 02:28.83 | 6.1s | 3426-3572 | PC | In August 1789, the finance minister, Jacques Necker, asked for a loan of 30 million livres. | Date stamp AUGUST 1789. Necker cutout at a podium holding a poster: LOAN 30,000,000 LIVRES. |  |
| 037 | 02:28.83 to 02:34.53 | 5.7s | 3572-3709 | PC | Investors, nervous about the instability, barely responded. | Wealthy investors with purses clutched tight to their chest, shaking their heads. |  |
| 038 | 02:34.53 to 02:40.59 | 6.1s | 3709-3854 | MG | He tried again with a bigger loan of 80 million, and got much the same answer. | Two bars labeled LOAN REQUESTED and LOAN RAISED. Requested bar climbs, raised bar is a tiny sliver. | Deflating SFX |
| 039 | 02:40.59 to 02:47.21 | 6.6s | 3854-4013 | PC | The public was keeping its money close. The new government couldn't collect taxes. | Purse locked with a padlock. Tax collector at a door, villagers shut the shutters. |  |
| 040 | 02:47.21 to 02:51.75 | 4.5s | 4013-4122 | PC | ...in the excitement of revolution, many people simply stopped paying them. | Villagers tear up a tax roll and toss the pieces into the air like confetti. | Paper tear SFX |
| 041 | 02:51.75 to 02:56.85 | 5.1s | 4122-4244 | PC | It couldn't borrow, because nobody wanted to lend to an unstable regime. | A row of banker doors slam shut one after another. CLOSED signs flip. | Door slams |
| 042 | 02:56.85 to 03:02.33 | 5.5s | 4244-4376 | PC | The Assembly had one option left, and that option carried the ghost of John Law. | Dark corridor, one small door at the end. Behind it, a translucent paper ghost of John Law drifts forward. | Low whisper |
| 043 | 03:02.33 to 03:05.00 | 2.7s | 4376-4440 | PC | Then a churchman offered an escape hatch. On October 10th, 1789... | A trapdoor in the floor swings open as a paper hatch. Date stamp OCT 10, 1789 on the left. |  |
| 044 | 03:05.00 to 03:10.11 | 5.1s | 4440-4563 | PNT | Charles Maurice de Talleyrand, the Bishop of Autun, stood before the Assembly. | Public domain portrait of Talleyrand as a cutout. He rises into frame at a tribune in layered paper. Name tag slides in. | Name card in Cinzel |
| 045 | 03:10.11 to 03:15.45 | 5.3s | 4563-4691 | PC | He proposed that the state take over the property of the Catholic Church. | A large cathedral cutout. A giant paper hand labeled STATE reaches in from the side. |  |
| 046 | 03:15.45 to 03:20.71 | 5.3s | 4691-4817 | PC | A bishop was proposing to seize the wealth of his own institution. | Bishop hands the cathedral's keys to the state, with a smirk. Camera push-in on the keys. |  |
| 047 | 03:20.71 to 03:27.03 | 6.3s | 4817-4969 | PC | Talleyrand would go on to serve one French regime after another for decades... | Talleyrand stays in place while flags behind him swap: king, republic, empire. Only his coat changes color. | Quick flag swaps |
| 048 | 03:27.03 to 03:32.43 | 5.4s | 4969-5098 | MG | The prize was enormous. The Church owned roughly a tenth of the land in France. | Paper-cut map of France. One tenth of the territory lifts off in gold paper. |  |
| 049 | 03:32.43 to 03:39.00 | 6.6s | 5098-5256 | PC | Wheatfields, vineyards, forests, abbeys, and valuable buildings in the cities. | Icons pop onto the map: wheat, grapes, trees, abbey, city blocks. Each pops with a paper snap. | Snap SFX |
| 050 | 03:39.00 to 03:44.09 | 5.1s | 5256-5378 | MG | Historians estimate its value at two to three billion livres. Generations of wills and royal gifts had piled wealth... | Counter: 2 to 3 BILLION LIVRES. Deeds and wills stack up inside a church cutout. |  |
| 051 | 03:44.09 to 03:48.07 | 4.0s | 5378-5474 | PC | ...and the clergy were largely exempt from the regular taxes everyone else paid. | Tax bills handed to farmers and merchants. A priest steps around the queue with an EXEMPT stamp. | Stamp thud |
| 052 | 03:48.07 to 03:53.07 | 5.0s | 5474-5594 | PC | On November 2, 1789, the Assembly passed the motion. | Date stamp NOV 2, 1789. Deputies' hands rise in a vote, paper hands in a wave. |  |
| 053 | 03:53.07 to 03:58.47 | 5.4s | 5594-5723 | DOC | All church property was placed 'at the disposal of the nation.' | Decree page close-up (public domain scan, French). The phrase highlights with a crimson typewriter underline. | Typewriter SFX |
| 054 | 03:58.47 to 04:04.73 | 6.3s | 5723-5874 | PC | The effect was a seizure on a vast scale. Auctions of the confiscated land began in 1790... | A giant NATIONAL PROPERTY stamp slams on a cathedral. Auctioneer's gavel strikes. | Stamp, gavel |
| 055 | 04:04.73 to 04:09.77 | 5.0s | 5874-5994 | PC | ...and buyers lined up quickly. Now the politicians had a fresh dilemma. | Buyers queue at a notary's office. Politicians scratch their heads in the foreground. |  |
| 056 | 04:09.77 to 04:18.05 | 8.3s | 5994-6193 | PC | They held billions of livres in real estate, but land can't pay an artillery regiment on a Tuesday morning. | Land plot cutouts with price tags. A cannon regiment waits with open hands. A clock reads TUESDAY 9 AM. | Clock tick |
| 057 | 04:18.05 to 04:21.87 | 3.8s | 6193-6285 | PC | It takes months to survey acreage, advertise auctions, and find buyers with cash. | Surveyors with a measuring chain across a field. Calendar pages flip fast. A lone buyer arrives late. |  |
| 058 | 04:21.87 to 04:27.01 | 5.1s | 6285-6408 | PC | The government's bills were due immediately. | Bills with a red DUE NOW tag pile on the desk. A cannon points at the pile. |  |
| 059 | 04:27.01 to 04:32.77 | 5.8s | 6408-6546 | DOC | In December 1789, the Assembly created an emergency treasury, the Caisse de l'Extraordinaire... | Office door sign CAISSE DE L'EXTRAORDINAIRE hung in Cinzel. Ledger pages open. | Door sign thunk |
| 060 | 04:32.77 to 04:38.87 | 6.1s | 6546-6693 | MG | ...to raise cash quickly, it authorized 400 million livres of a new paper security. The assignat. | Counter: 400 MILLION LIVRES. A folded paper unfolds to reveal an assignat. Title in Cinzel: ASSIGNAT. |  |
| 061 | 04:38.87 to 04:44.97 | 6.1s | 6693-6839 | DOC | The first assignats were bonds, not currency. They paid 5% interest... | Assignat close-up with a 5% stamp. Tag reads BOND, NOT MONEY. |  |
| 062 | 04:44.97 to 04:48.83 | 3.9s | 6839-6932 | PC | ...and each one was secured against confiscated church land. | String ties the assignat to a parcel of land on the map. |  |
| 063 | 04:48.83 to 04:49.31 | 0.5s | 6932-6943 | PC | When someone bought that land, they could pay with assignats, | Buyer hands the clerk an assignat, receives a land deed. |  |
| 064 | 04:49.31 to 04:54.71 | 5.4s | 6943-7073 | PC | and the state promised to destroy the notes it took in. The notes were designed to disappear. | Notes dropped into a furnace. They dissolve into ash that fades off screen. | Flame whoosh |
| 065 | 04:54.71 to 04:58.99 | 4.3s | 7073-7176 | MG | As the land sold, the paper would vanish. | Two bars shrink together: LAND REMAINING and NOTES OUTSTANDING. Both slide to zero. |  |
| 066 | 04:58.99 to 05:02.43 | 3.4s | 7176-7258 | PC | To convince a doubtful public, the plan's backers leaned on their most powerful orator. | Backers push a large Mirabeau cutout toward the tribune. |  |
| 067 | 05:02.43 to 05:07.57 | 5.1s | 7258-7382 | PNT | Honore Gabriel Riqueti, the Count of Mirabeau, was a mountain of a man with a booming voice... | Public domain portrait of Mirabeau, much larger than other figures. Concentric sound-wave rings roll outward. | Low booming voice FX |
| 068 | 05:07.57 to 05:12.85 | 5.3s | 7382-7508 | PC | ...and heavy debts of his own. Mirabeau knew the country was haunted by 1720. | Mirabeau with pockets overflowing with IOUs. Ghostly 1720 banknotes float through the hall behind him. |  |
| 069 | 05:12.85 to 05:19.07 | 6.2s | 7508-7658 | PC | So he took on the comparison directly. John Law's notes, Mirabeau and his allies argued... | Mirabeau faces the Law ghost across the stage in a Vox-style split-screen. |  |
| 070 | 05:19.07 to 05:24.85 | 5.8s | 7658-7796 | PC | ...had rested on the hope of profits from distant colonies. The assignat rested on solid ground, | Split-screen. Left: a ship and a swampy Louisiana coast. Right: a solid green field with a farmhouse. |  |
| 071 | 05:24.85 to 05:29.53 | 4.7s | 7796-7909 | PC | A colonial venture could fail. A farm in Normandy couldn't sink into the sea. | Left: ship tips and sinks in paper waves. Right: farm stays still under a calm sun. | Splash SFX |
| 072 | 05:29.53 to 05:35.19 | 5.7s | 7909-8045 | PC | The Assembly wanted badly to believe it. Some voices warned against it. | Deputies nod eagerly in unison. One deputy in the back raises a hand. |  |
| 073 | 05:35.19 to 05:40.49 | 5.3s | 8045-8172 | PNT | Pierre Samuel du Pont de Nemours, an economist who had served the old regime, argued against the paper plan. | Public domain portrait of Du Pont in a paper frame. Name card slides in. |  |
| 074 | 05:40.49 to 05:45.45 | 5.0s | 8172-8291 | MG | His reasoning was simple. A government that covers a deficit with new paper hasn't removed the deficit. | A hole in the ground labeled DEFICIT. A sheet of paper is laid over it. |  |
| 075 | 05:45.45 to 05:52.85 | 7.4s | 8291-8468 | PC | It has hidden it inside higher prices. He was right, and in 1790 he lost the argument. | The paper covers the hole, but price tags sprout underneath and push it up. Du Pont is voted down by waving hands, he exits frame. | Chapter end, short beat of silence |

## ACT 2: THE PRINTING PRESS

05:52.85 to 09:03.49 | 40 shots

| Shot | Time (start to end) | Dur | Frames | Type | Narration | Visual and motion | Overlay / SFX |
|---|---|---|---|---|---|---|---|
| 076 | 05:52.85 to 05:56.27 | 3.4s | 8468-8550 | PC | The slide began in April 1790. | Date stamp APRIL 1790. A paper slide with a note sitting at the top labeled INTEREST. It starts to slip. | Slide whoosh |
| 077 | 05:56.27 to 06:02.09 | 5.8s | 8550-8690 | MG | The Assembly lowered the interest on the notes to 3% and let them circulate as payment. | Interest number drops from 5% to 3% on the note. The note is passed from hand to hand across a market table. |  |
| 078 | 06:02.09 to 06:05.69 | 3.6s | 8690-8777 | PC | A bond that pays good interest stays in an investor's strongbox. | Investor closes a heavy iron strongbox with a bond inside, locks it. | Lock clink |
| 079 | 06:05.69 to 06:08.63 | 2.9s | 8777-8847 | PC | A note that pays almost nothing gets spent. | A note flies out of a pocket and bounces from counter to counter across the frame. |  |
| 080 | 06:08.63 to 06:11.81 | 3.2s | 8847-8923 | PNT | Jacques Necker watched with growing alarm. | Public domain portrait of Necker. Slow push-in. Paper frame cracks at the corner. |  |
| 081 | 06:11.81 to 06:17.95 | 6.1s | 8923-9071 | PC | The Swiss banker understood credit better than anyone in the room, and he opposed the push toward paper money. | Necker at a desk with a balance scale of credit. He shakes his head at a printing press in the background. |  |
| 082 | 06:17.95 to 06:20.51 | 2.6s | 9071-9132 | DOC | In early September 1790 he resigned. | Resignation letter on parchment, quill signs it. Date stamp SEPT 1790. | Quill scratch |
| 083 | 06:20.51 to 06:24.03 | 3.5s | 9132-9217 | PC | He left Paris and went back to Switzerland, | Paper-cut carriage leaves Paris, passes layered mountains. Alpine peaks slide in from the right. | Carriage wheels |
| 084 | 06:24.03 to 06:28.27 | 4.2s | 9217-9318 | PC | and the finances of France passed to the men who wanted the presses. | A circle of deputies rub their hands around a printing press and a ring of keys. |  |
| 085 | 06:28.27 to 06:31.69 | 3.4s | 9318-9401 | PC | With Necker gone, the Assembly dropped the last restraint. | A heavy chain on a lever snaps. The lever goes limp. | Chain snap SFX |
| 086 | 06:31.69 to 06:37.27 | 5.6s | 9401-9534 | PC | At the end of September 1790 it stripped the interest from the notes entirely. | The 3% sticker peels off a note and floats away. Note is left blank. |  |
| 087 | 06:37.27 to 06:42.75 | 5.5s | 9534-9666 | PC | Assignats became legal tender, and creditors were required to accept them at face value. | A giant LEGAL TENDER stamp slams on the note. Creditor reluctantly accepts the notes at the counter. | Stamp thud |
| 088 | 06:42.75 to 06:47.05 | 4.3s | 9666-9769 | MG | In the same decree, the Assembly authorized 800 million livres of new paper... | Block labeled 400M. A larger block labeled 800M drops on top. |  |
| 089 | 06:47.05 to 06:51.97 | 4.9s | 9769-9887 | MG | ...and promised that the total would never pass 1.2 billion livres. | A dashed fence at 1.2 BILLION with a sign: NEVER. Cinzel type. |  |
| 090 | 06:51.97 to 06:57.35 | 5.4s | 9887-10016 | MG | In one decree, the authorized supply tripled, and the promise lasted 8 months. | Block stack triples in height. Calendar strip September 1790 to May 1791 runs. The fence cracks. | Crack SFX |
| 091 | 06:57.35 to 07:01.89 | 4.5s | 10016-10125 | MG | In May 1791, the Assembly authorized 600 million more. | A new 600M block smashes through the fence and keeps climbing. | Crash SFX |
| 092 | 07:01.89 to 07:05.55 | 3.7s | 10125-10213 | PC | Once the press started rolling, the excuses multiplied. | Press cranking, with speech bubbles shooting out: 'DEFICIT', 'WAR', 'EMERGENCY'. |  |
| 093 | 07:05.55 to 07:11.01 | 5.5s | 10213-10344 | PC | Every budget gap, every provincial revolt, every army contract became a reason for another print run. | Three small scenes in sequence, each triggers the press lever: a ledger hole, a rebel crowd, a soldier's contract. | Lever clunk x3 |
| 094 | 07:11.01 to 07:18.93 | 7.9s | 10344-10534 | PC | In 1791, the government issued small notes, down to 5 livres, so ordinary people could be paid in paper. | A large note next to a small 5-livre note. A worker receives a wage packet of small notes. |  |
| 095 | 07:18.93 to 07:25.35 | 6.4s | 10534-10688 | MG | By September 1792, about 2.7 billion livres of assignats were circulating in France. | Bar chart in paper style: 400M, 1.2B, 2.7B. Last bar rises past the screen top. |  |
| 096 | 07:25.35 to 07:32.21 | 6.9s | 10688-10853 | PNT | Mirabeau never saw it. He died in April 1791, still celebrated, long before the worst of it. | Public domain Mirabeau portrait fades to sepia. Date stamp APRIL 1791. A candle flame goes out. |  |
| 097 | 07:32.21 to 07:38.11 | 5.9s | 10853-10995 | PC | The original promise to retire the notes fell apart. Some church land was sold, and some notes were destroyed. | A tiny furnace burns a few notes, while a church plot gets a SOLD sign. |  |
| 098 | 07:38.11 to 07:42.59 | 4.5s | 10995-11102 | PC | But the government printed new ones faster than it retired the old. | A giant press floods the room with notes, covering the furnace. | Paper flood |
| 099 | 07:42.59 to 07:46.95 | 4.4s | 11102-11207 | PC | The market responded with an old rule of economics, Gresham's Law. | Title card: GRESHAM'S LAW. A bad coin and a good coin stand at a door. The bad coin shoves the good out. | Shove SFX |
| 100 | 07:46.95 to 07:55.73 | 8.8s | 11207-11418 | MG | Bad money drives out good. People could see the paper losing value month by month, while gold and silver kept theirs. | Two lines on a chart. Paper falls, gold and silver stay flat. |  |
| 101 | 07:55.73 to 08:01.69 | 6.0s | 11418-11561 | PC | Shopkeepers set aside silver écus, and farmers buried gold louis d'or under barn floors. | Shopkeeper slides écus under a floorboard. A farmer buries a jar of gold in a barn. | Dig SFX |
| 102 | 08:01.69 to 08:04.33 | 2.6s | 11561-11624 | PC | Aristocrats who fled the country took their coin with them. | Carriages leave the city gate with heavy trunks. A trunk bursts open with coin. |  |
| 103 | 08:04.33 to 08:09.71 | 5.4s | 11624-11753 | PC | Within two years, silver and gold had largely vanished from everyday commerce. | A market stall with empty coin trays. Remaining coin icons wink out one by one. |  |
| 104 | 08:09.71 to 08:13.89 | 4.2s | 11753-11853 | PC | Small change ran short too. The Assembly turned to church bells. | A church bell lowered from its tower by ropes. | Bell clang |
| 105 | 08:13.89 to 08:20.41 | 6.5s | 11853-12010 | ARC | In 1791, it ordered them melted down and struck into small coins... | Real bronze foundry pour footage (CC0) with a red orange grade and torn-paper frame. Cut to a coin press stamping coins. | Molten metal SFX |
| 106 | 08:20.41 to 08:24.19 | 3.8s | 12010-12101 | PC | Church bells turned into change to prop up a paper promise. | A leaning tower of paper notes propped up by stacks of bell-shaped coins. |  |
| 107 | 08:24.19 to 08:30.21 | 6.0s | 12101-12245 | MG | By the middle of 1792, the assignat was trading in Paris at a steep discount against hard coin. | Same loaf of bread. Two price tags: a small one in coin, a big one in paper. Discount gauge dips. |  |
| 108 | 08:30.21 to 08:34.71 | 4.5s | 12245-12353 | PC | Merchants kept two sets of prices, one for metal and one for paper. | A shop's price board split in two columns: METAL and PAPER. |  |
| 109 | 08:34.71 to 08:40.17 | 5.5s | 12353-12484 | PNT | In June 1791, the king himself tried to flee the country and was caught at Varennes. | Public domain print of the arrest at Varennes. Layered parallax, carriage stopped on the road. | Horses, shouts |
| 110 | 08:40.17 to 08:45.01 | 4.8s | 12484-12600 | PC | Trust in the monarchy broke, and more nobles left, many of them carrying coin. | A crown icon cracks. Carriages file out of Paris in the background. |  |
| 111 | 08:45.01 to 08:46.39 | 1.4s | 12600-12633 | TXT | Then the war came. | Paper rips across the screen, red. WAR in Cinzel. | Drum hit |
| 112 | 08:46.39 to 08:50.21 | 3.8s | 12633-12725 | MG | In April 1792, France declared war on Austria. | Paper-cut Europe. Red arrow from France to Austria. Date stamp APRIL 1792. |  |
| 113 | 08:50.21 to 08:54.77 | 4.6s | 12725-12834 | PC | Armies need food and boots, and every livre of it came off the press. | Boots, bread, and powder kegs feed into a press labeled NEW NOTES. |  |
| 114 | 08:54.77 to 08:57.47 | 2.7s | 12834-12899 | MG | Prices climbed. Wages stayed where they were. | Two lines: prices climb steeply, wages flat. |  |
| 115 | 08:57.47 to 09:03.49 | 6.0s | 12899-13044 | PNT | By the winter, the working districts of Paris were hungry, and the people holding the paper were angry. | Public domain print of armed Parisian workers with pikes. Fade to a cold street at night, empty plates on tables. | Wind, low drone |

## ACT 3: THE GUILLOTINE ECONOMY & THE LAW OF THE MAXIMUM

09:03.49 to 13:13.73 | 46 shots

| Shot | Time (start to end) | Dur | Frames | Type | Narration | Visual and motion | Overlay / SFX |
|---|---|---|---|---|---|---|---|
| 116 | 09:03.49 to 09:10.85 | 7.4s | 13044-13220 | PNT | On January 21st, 1793, King Louis XVI climbed the steps of the scaffold... | Public domain engraving of the scaffold in the Place de la Revolution, crowd as dark layers. Slow push-in. No gore. | Date stamp JAN 21, 1793 |
| 117 | 09:10.85 to 09:15.19 | 4.3s | 13220-13325 | PC | The blade dropped, and the executioner held the severed head up to the crowd. | Cut to black on the blade sound. Crowd hats rise in the dark as paper silhouettes. No graphic detail. | Blade thud, silence |
| 118 | 09:15.19 to 09:20.69 | 5.5s | 13325-13457 | MG | The execution hardened Europe against France. Within weeks, France was at war with Britain and Holland, and soon with Spain as well. | Paper-cut map of Europe. Countries turn red one by one: Britain, Holland, then Spain. |  |
| 119 | 09:20.69 to 09:27.15 | 6.5s | 13457-13612 | PC | Armies pressed on its borders. The treasury was empty. | Armies as marching paper blocks converge on France. Treasury chest opens: empty. |  |
| 120 | 09:27.15 to 09:33.00 | 5.9s | 13612-13752 | PC | Five weeks after the king died, the women of Paris emptied the grocery shops, the scene that opened this video. | Replay of the hook's shop shot in a cooler color grade. Date stamp FEB 25, 1793. | Callback |
| 121 | 09:33.00 to 09:40.07 | 7.1s | 13752-13922 | MG | By 1793, the assignat had lost roughly 60% of its value... | Note gauge. Value falls from 100 to 40. Crimson highlight on the lost 60. |  |
| 122 | 09:40.07 to 09:45.69 | 5.6s | 13922-14057 | MG | ...and by August about 5 billion livres of the notes were in circulation. | Counter climbs to 5 BILLION. Ghost of last year's bar (2.7B) sits beneath. |  |
| 123 | 09:45.69 to 09:51.99 | 6.3s | 14057-14208 | PC | The politicians had a choice. They could admit that printing billions of paper notes was wrecking the currency. Or they could blame people. | Fork in the road with two signs: ADMIT IT and BLAME PEOPLE. Politicians walk past the first sign. |  |
| 124 | 09:51.99 to 09:56.49 | 4.5s | 14208-14316 | PNT | The Jacobins, led by Maximilien Robespierre and the Committee of Public Safety, | Public domain portrait of Robespierre in a paper frame. Red cap and name card slide in. |  |
| 125 | 09:56.49 to 10:01.75 | 5.3s | 14316-14442 | PC | chose the people. In their telling, the currency was fine. | Currency note with a halo and a CLEAN stamp. A row of shopkeepers in a dock. |  |
| 126 | 10:01.75 to 10:07.51 | 5.8s | 14442-14580 | PC | Rising prices were the work of monopolists and British spies. If high prices are a conspiracy, the cure is easy. | Poster cutouts of a fat monopolist and a top-hatted spy. Fingers point at them, GUILTY stamps. |  |
| 127 | 10:07.51 to 10:10.50 | 3.0s | 14580-14652 | TXT | You make high prices a crime. | Type card: HIGH PRICES = CRIME. Gavel strike. | Gavel hit |
| 128 | 10:10.50 to 10:18.97 | 8.5s | 14652-14855 | DOC | On September 29th, 1793, the National Convention passed the Law of the General Maximum. It set legal price ceilings... | Decree page with title LOI DU MAXIMUM GENERAL and date stamp. A paper ceiling lid lowers across a map of France. | Heavy lid drop |
| 129 | 10:18.97 to 10:26.05 | 7.1s | 14855-15025 | PC | ...from grain and flour to firewood and shoes. | A loaf, a flour sack, firewood and a pair of shoes crouched under a low ceiling. |  |
| 130 | 10:26.05 to 10:29.80 | 3.8s | 15025-15115 | MG | Every item was capped at its 1790 price plus one third. | Formula card: 1790 PRICE + 1/3. A ceiling line locks into place on a chart. |  |
| 131 | 10:29.80 to 10:33.95 | 4.2s | 15115-15215 | MG | Wages were capped as well, at 1790 rates plus one half. The law ignored arithmetic. | Wage bar capped at +1/2. Arithmetic equation on screen, crimson X strikes it out. | Strike-through SFX |
| 132 | 10:33.95 to 10:39.41 | 5.5s | 15215-15346 | MG | Three years of heavy printing had pushed real prices far above 1790 levels. | Chart: real price line rising far above the capped ceiling line. |  |
| 133 | 10:39.41 to 10:46.01 | 6.6s | 15346-15504 | PC | Selling a sack of flour at the old price plus one third meant selling at a loss. | Flour sack with two tags: COST in crimson, LEGAL PRICE in navy, cost much higher. |  |
| 134 | 10:46.01 to 10:50.67 | 4.7s | 15504-15616 | PC | A baker who obeyed the law couldn't afford new flour. A farmer who drove cattle to the city couldn't cover the cost of feed. | Split-screen. Baker with a cold oven and an empty flour sack. Farmer with a thin cow and an empty feed bag. |  |
| 135 | 10:50.67 to 10:54.00 | 3.3s | 15616-15696 | PC | The Convention answered that resistance with the blade. | A guillotine silhouette slides into frame in a dark shadow. Shot holds with a low drone. | Low drone |
| 136 | 10:54.00 to 11:00.00 | 6.0s | 15696-15840 | DOC | Twelve days before the Maximum, it had passed the Law of Suspects... | Decree page, date stamp SEPT 17, 1793. Title: LAW OF SUSPECTS. |  |
| 137 | 11:00.00 to 11:03.85 | 3.9s | 15840-15932 | PC | ...which let local committees arrest anyone thought to be an enemy of the Revolution. | Committee table with a list of names. A lantern, a knock on a door, a shadow behind a curtain. | Knock SFX |
| 138 | 11:03.85 to 11:10.57 | 6.7s | 15932-16094 | MG | The price laws arrived inside a machine already built for arrests. | Gear machine labeled ARRESTS. A cog labeled PRICE LAWS clicks into place. | Mechanical click |
| 139 | 11:10.57 to 11:16.80 | 6.2s | 16094-16243 | PC | In 1793, the government passed harsh currency decrees. Trading coin at a premium over paper brought six years in irons. | A coin wrapped in shackles with a 6 YEARS tag. |  |
| 140 | 11:16.80 to 11:22.77 | 6.0s | 16243-16386 | PC | Hoarding essential goods became a capital crime. | A grain sack stamped CAPITAL CRIME in crimson. | Stamp thud |
| 141 | 11:22.77 to 11:28.61 | 5.8s | 16386-16527 | PC | By the fall of 1793, refusing assignats at face value, or charging one price in coin and a higher one in paper, could cost a man his life. | Shop counter with two price tags. A blade shadow falls across the shopkeeper's face. |  |
| 142 | 11:28.61 to 11:34.79 | 6.2s | 16527-16675 | DOC | In November, the state went further and ordered gold and silver confiscated. | Decree stamp NOV 1793. Officials with sacks collect gold and silver coins from a doorway. | Coin clink |
| 143 | 11:34.79 to 11:38.00 | 3.2s | 16675-16752 | PC | A shopkeeper who named two prices was risking his neck. | A shopkeeper holds two tags, sweating, eyes darting. |  |
| 144 | 11:38.00 to 11:46.33 | 8.3s | 16752-16952 | PC | Fear spread through daily commerce. Neighbors informed on shopkeepers to settle old grudges. | Eyes in windows. A letter slides under a door. A neighbor with a notebook whispers to an official. | Whisper |
| 145 | 11:46.33 to 11:49.50 | 3.2s | 16952-17028 | PC | People accused local butchers of hiding meat in their cellars. | A butcher's cellar door cracks open. Meat hooks swing in the dark. |  |
| 146 | 11:49.50 to 11:55.00 | 5.5s | 17028-17160 | PC | Among those sent to the scaffold were merchants and dealers, beside aristocrats and politicians. | Cart silhouette rolling with a row of figures: aprons beside powdered wigs. Shot stays distant and dark. | Cart wheels, drums |
| 147 | 11:55.00 to 11:59.67 | 4.7s | 17160-17272 | PC | Forged notes made things worse. Counterfeit assignats were circulating, | A real note and a fake note under a magnifying glass. The two look identical. |  |
| 148 | 11:59.67 to 12:05.17 | 5.5s | 17272-17404 | MG | and French leaders pointed at their foreign enemies, above all Britain. Forgery was real. | Map arrow from Paris pointing at Britain. Magnifying glass hovers over the English Channel. |  |
| 149 | 12:05.17 to 12:11.79 | 6.6s | 17404-17563 | PC | How much of it came from abroad, and who organized it, is a question historians still argue over. | Two historian cutouts in a debate, speech bubbles with '?' marks. The question mark grows. |  |
| 150 | 12:11.79 to 12:16.93 | 5.1s | 17563-17686 | MG | What matters here is the effect. The government couldn't tell its own overprinting from sabotage... | Two streams of notes labeled OVERPRINTING and SABOTAGE merge into one stream. |  |
| 151 | 12:16.93 to 12:22.97 | 6.0s | 17686-17831 | PC | ...and neither could the public. For a few months, terror pushed prices down on the official boards. | Official price board lowered by guards with pikes. Prices read low. |  |
| 152 | 12:22.97 to 12:29.59 | 6.6s | 17831-17990 | PC | But a government can outlaw a price. It can't force anyone to produce. | ILLEGAL stamp on a price tag. In the background, a factory and a field stand still. |  |
| 153 | 12:29.59 to 12:32.00 | 2.4s | 17990-18048 | PC | Inspectors and troops seized grain from farms at the capped price. | Soldiers load sacks from a farm onto a cart while the farmer pleads. |  |
| 154 | 12:32.00 to 12:38.00 | 6.0s | 18048-18192 | PC | Farmers stopped bringing grain to market. The risk was too high, and the profit was gone. | Empty road to Paris. A farmer turns his cart around. |  |
| 155 | 12:38.00 to 12:41.87 | 3.9s | 18192-18285 | PC | Millers shut their water wheels. | Water wheel slows and stops. Water drops stop. | Wheel creak, silence |
| 156 | 12:41.87 to 12:47.49 | 5.6s | 18285-18420 | PC | Butchers closed their doors and hung signs saying the shelves were bare. The official price of bread was low, and the bread was gone. | Butcher's sign: BARE. Bakery window with a low price tag and an empty shelf. |  |
| 157 | 12:47.49 to 12:53.63 | 6.1s | 18420-18567 | PC | An illicit black market took its place. Real food moved after dark, behind shuttered windows and through cellar doors. | Night scene. A cellar door opens to lantern light, bread passed from hand to hand. | Night ambience |
| 158 | 12:53.63 to 12:59.89 | 6.3s | 18567-18717 | PC | In that market, nobody wanted assignats. People traded in hoarded silver, or swapped goods directly. | An assignat is pushed back across the table. A silver coin is accepted. |  |
| 159 | 12:59.89 to 13:05.95 | 6.1s | 18717-18863 | PC | A bag of flour for a pair of boots. | Swap animation: flour sack on the left, boots on the right, hands trade. |  |
| 160 | 13:05.95 to 13:09.00 | 3.0s | 18863-18936 | PC | Paris went hungry while the government held rooms full of newly printed cash. | Split-screen. Left: bread line in the snow. Right: a government room with bales of banknotes to the ceiling. |  |
| 161 | 13:09.00 to 13:13.73 | 4.7s | 18936-19050 | PC | The state had made its money a matter of life and death, and the machine was about to consume the men who built it. | The printing press gears turn. A cog catches the sleeve of a deputy and pulls him slowly in. | Gear clank, tension drone |

## ACT 4: THE PLACE VENDOME BONFIRE & NAPOLEON'S GOLD

13:13.73 to 18:10.33 | 60 shots

| Shot | Time (start to end) | Dur | Frames | Type | Narration | Visual and motion | Overlay / SFX |
|---|---|---|---|---|---|---|---|
| 162 | 13:13.73 to 13:21.13 | 7.4s | 19050-19227 | PNT | On July 27th, 1794, the 9th of Thermidor, the National Convention turned on Robespierre. | Public domain painting of the Convention uproar. Date stamp 27 JULY 1794 / 9 THERMIDOR. | Crowd uproar |
| 163 | 13:21.13 to 13:25.63 | 4.5s | 19227-19335 | PC | Deputies who feared they were next on his lists shouted him down from the podium. | Deputies with open mouths, sound waves converge on Robespierre. He shrinks at the podium. |  |
| 164 | 13:25.63 to 13:29.89 | 4.3s | 19335-19437 | PC | The following day, Robespierre was carried in a cart to the guillotine. | Cart silhouette at dawn with a crowd as paper layers. Shot holds distant. No gore. | Drums |
| 165 | 13:29.89 to 13:35.89 | 6.0s | 19437-19581 | PC | The terror ended within days, and with the terror gone, the economic dam gave way. | The blade shadow lifts out of frame. Behind it, a paper dam wall cracks. Water begins to leak. | Crack, rush of water |
| 166 | 13:35.89 to 13:39.91 | 4.0s | 19581-19678 | DOC | In December 1794, the Convention repealed the Law of the General Maximum. | Decree page with a REPEALED stamp over the Maximum text. | Stamp thud |
| 167 | 13:39.91 to 13:44.75 | 4.8s | 19678-19794 | MG | Without the guillotine to enforce the ceilings, prices broke loose. | The ceiling lid lifts off. Price tags shoot upward like rockets. |  |
| 168 | 13:44.75 to 13:46.21 | 1.5s | 19794-19829 | MG | They went vertical. | Line chart goes straight up. Hard cut to black. | Hit |
| 169 | 13:46.21 to 13:52.35 | 6.1s | 19829-19976 | PC | The government still couldn't collect enough in taxes, so it kept printing to pay its troops and its clerks. | Clerks at desks receive pay envelopes of paper. A press runs in the background. |  |
| 170 | 13:52.35 to 13:58.43 | 6.1s | 19976-20122 | MG | By the summer of 1795, 14 billion livres of assignats were in circulation. | Counter: 14 BILLION LIVRES with a stack of notes growing in the background. |  |
| 171 | 13:58.43 to 14:06.27 | 7.8s | 20122-20310 | MG | By 1796, the total issued had reached about 45 billion, many times the amount that existed in 1792. | Bar chart. 2.7B bar shrinks to a sliver beside the 45B bar, scale break marker. |  |
| 172 | 14:06.27 to 14:08.75 | 2.5s | 20310-20370 | TXT | The currency was in full hyperinflation. | Type card: HYPERINFLATION. Crimson stamp, paper edges burn at the corners. | Alarm tone |
| 173 | 14:08.75 to 14:14.27 | 5.5s | 20370-20502 | MG | In August 1794, the assignat was worth about 30% of its face value. | A note drawn at full size shrinks to 30%. Percent counter ticks down. Date stamp AUG 1794. |  |
| 174 | 14:14.27 to 14:17.59 | 3.3s | 20502-20582 | MG | By February 1795, it was worth 17%. | Same note shrinks to 17%. Date stamp FEB 1795. |  |
| 175 | 14:17.59 to 14:22.65 | 5.1s | 20582-20704 | MG | By April, eight. Shops changed their prices by the day. | Note shrinks to 8%. A shop price board flips rapidly through new numbers. | Flip SFX |
| 176 | 14:22.65 to 14:28.85 | 6.2s | 20704-20852 | PC | Workers rushed to spend their wages the moment they were paid, because by evening the same paper bought less. | Worker sprints to a bakery clutching notes. Clock hands spin from morning to night as the notes shrink in his hand. | Clock whirr |
| 177 | 14:28.85 to 14:36.07 | 7.2s | 20852-21026 | MG | When the presses were smashed in February 1796, the assignat was worth less than half of 1% of its printed value. | The note shrinks to a speck. Counter reads LESS THAN 0.5%. The speck drops and bounces on the floor. |  |
| 178 | 14:36.07 to 14:44.01 | 7.9s | 21026-21216 | PNT | In the spring of 1795, starving crowds forced their way into the Convention hall, shouting for bread. | Public domain painting of the crowd in the Convention hall (Prairial 1795). Animated parallax, hands reaching. | Crowd, shouts for bread |
| 179 | 14:44.01 to 14:49.31 | 5.3s | 21216-21343 | PC | Troops cleared the room. The government could put down a riot, but it couldn't feed a city. | Soldiers with bayonets march in. Crowd retreats. An empty bread basket sits on the floor. |  |
| 180 | 14:49.31 to 14:51.73 | 2.4s | 21343-21402 | PC | Some people did well out of the collapse. | A single smiling man in a top hat stands center, spotlight on him. |  |
| 181 | 14:51.73 to 14:59.65 | 7.9s | 21402-21592 | PC | Buyers of Church land paid in assignats that had lost most of their value, so the land cost them very little in real terms. | Auction scene. A buyer hands over a thin stack of near worthless notes and receives a giant deed with a farm on it. | Gavel |
| 182 | 14:59.65 to 15:02.35 | 2.7s | 21592-21656 | PC | Those with coin or connections got the best of it. | Two buyers shake hands, one with a purse of coin, one with a letter of introduction. |  |
| 183 | 15:02.35 to 15:04.69 | 2.3s | 21656-21713 | PC | The peasant whose savings sat in paper got nothing. | A peasant turns out his pocket: gray, faded notes fall out. Nothing else. | Soft piano |
| 184 | 15:04.69 to 15:11.07 | 6.4s | 21713-21866 | PC | By early 1796, the newly formed Directory admitted the assignat was dead. | Five directors at a table with a tombstone-shaped note: ASSIGNAT 1790-1796. |  |
| 185 | 15:11.07 to 15:17.99 | 6.9s | 21866-22032 | ARC | On February 19th, 1796, in the Place Vendome, the government held a funeral for its own currency. | Real Place Vendome footage (public domain or CC0) with the column in the center. Add black paper ribbons across the frame. Date stamp FEB 19, 1796. | Tolling bell |
| 186 | 15:17.99 to 15:23.15 | 5.2s | 22032-22156 | PC | Officials hauled out the copper printing plates, the presses, and the paper stock. | Carts haul copper plates, presses, and paper bales into a cobblestone square. | Cart rumble |
| 187 | 15:23.15 to 15:28.57 | 5.4s | 22156-22286 | PC | Workers smashed the machinery with sledgehammers, piled it up and set it on fire. | Sledgehammers swing in sync. Pile builds. A match drops. Paper flames ignite. | Hammer hits, flame whoosh |
| 188 | 15:28.57 to 15:31.89 | 3.3s | 22286-22365 | ARC | A bonfire in the heart of Paris announced that the printing was over. | Real bonfire footage (CC0) in navy-orange grade, burned into a paper frame. Fire reflects off silhouettes of buildings. | Fire crackle |
| 189 | 15:31.89 to 15:38.99 | 7.1s | 22365-22536 | PC | The notes already in people's hands weren't in the fire. They just sat in drawers, worth almost nothing. | Hands hold notes in front of the bonfire. Cut to a drawer sliding open: grey notes lie inside. | Drawer slide |
| 190 | 15:38.99 to 15:41.33 | 2.3s | 22536-22592 | PC | The Directory tried one last maneuver. | Directors huddle over a new plan sketch. A single lightbulb flickers on in paper. |  |
| 191 | 15:41.33 to 15:49.61 | 8.3s | 22592-22791 | DOC | In March 1796, it issued a new paper note, the mandat territorial, redeemable for land at a fixed price without auction. | Mandat territorial note (public domain scan) beside a land deed. Arrow links them. Date stamp MARCH 1796. |  |
| 192 | 15:49.61 to 15:51.91 | 2.3s | 22791-22846 | PC | The public refused to be fooled twice. | Crowd crosses arms and turns their backs in unison. |  |
| 193 | 15:51.91 to 15:58.21 | 6.3s | 22846-22997 | MG | The mandat lost most of its value within months, and in February 1797 the government cancelled it. | Mandat note melts as the calendar flips from March 1796 to February 1797. CANCELLED stamp slams. | Stamp thud |
| 194 | 15:58.21 to 16:02.27 | 4.1s | 22997-23094 | PC | France was left with no paper money anyone trusted. | Empty wallet opens: dust and a single moth. |  |
| 195 | 16:02.27 to 16:06.27 | 4.0s | 23094-23190 | PC | For the next few years, people bought and sold with coin and barter. | Market table with coins and goods swapping hands. A chicken exchanged for a coin purse. |  |
| 196 | 16:06.27 to 16:09.29 | 3.0s | 23190-23263 | PC | Then came the soldier who would clean up the wreckage. | Doorway at sunrise. A small man in a bicorne hat silhouetted in the light. | Door creak, orchestral swell |
| 197 | 16:09.29 to 16:16.01 | 6.7s | 23263-23424 | PNT | He'd first made his name in Paris in October 1795, when a young artillery officer named Napoleon Bonaparte... | Public domain portrait of young Bonaparte. Date stamp OCT 1795. |  |
| 198 | 16:16.01 to 16:22.55 | 6.5s | 23424-23581 | PC | ...fired cannon into a royalist uprising and saved the Convention. The government owed him. | Cannons fire down a street, paper smoke clouds. Royalist crowd scatters. | Cannon boom |
| 199 | 16:22.55 to 16:25.11 | 2.6s | 23581-23643 | PC | And the army was starting to matter more than the assembly. | Balance scale tips from ASSEMBLY to ARMY. |  |
| 200 | 16:25.11 to 16:33.13 | 8.0s | 23643-23835 | PNT | In November 1799, the coup of 18 Brumaire made General Napoleon Bonaparte First Consul of France. | Public domain painting of Bonaparte at Saint-Cloud. Date stamp 18 BRUMAIRE / NOV 1799. |  |
| 201 | 16:33.13 to 16:37.29 | 4.2s | 23835-23935 | PC | He'd come up through the army, and the army had lived off this money. | Soldiers receive pay in assignats. |  |
| 202 | 16:37.29 to 16:40.41 | 3.1s | 23935-24010 | PC | Contractors demanded metal, and soldiers went short. | Contractor pushes back the notes and holds out a hand for coin. A soldier's boot sole flaps open. |  |
| 203 | 16:40.41 to 16:44.61 | 4.2s | 24010-24111 | PC | Napoleon distrusted irredeemable paper for the rest of his career. | Napoleon silhouette, arms crossed, kicks a banknote into a paper sea. | Splash |
| 204 | 16:44.61 to 16:49.19 | 4.6s | 24111-24221 | ARC | On January 18th, 1800, he founded the Banque de France. | Real modern footage of the Banque de France building (CC0 or own capture). Date stamp JAN 18, 1800. |  |
| 205 | 16:49.19 to 16:53.61 | 4.4s | 24221-24327 | PC | Unlike John Law's royal bank, this one was built on capital from private shareholders. | Split-screen. Left: a crumbling Royal Bank of 1720. Right: shareholders pool coin into a sturdy new bank. |  |
| 206 | 16:53.61 to 17:01.01 | 7.4s | 24327-24504 | PC | Its notes could be redeemed on demand for gold or silver coin, and its lending was kept under tight control. | A note walks up to the counter and is handed coins. A padlock clicks on a ledger. | Lock click |
| 207 | 17:01.01 to 17:05.39 | 4.4s | 24504-24609 | PNT | Napoleon named Martin Michel Charles Gaudin as Minister of Finance. | Public domain portrait of Gaudin in a paper frame. Name card slides in. |  |
| 208 | 17:05.39 to 17:09.99 | 4.6s | 24609-24720 | MG | Gaudin spent nearly 15 years rebuilding the French tax system. | Timeline bar 1799 to 1814 fills. A sketch of tax offices builds on top. |  |
| 209 | 17:09.99 to 17:17.69 | 7.7s | 24720-24905 | PC | He built an administration of salaried, ranked officials, and brought back the indirect taxes the Revolution had abolished. | Org chart pyramid of tax officials with ranks. Barrels and salt sacks drop beside it with price tags. |  |
| 210 | 17:17.69 to 17:22.21 | 4.5s | 24905-25013 | PC | For the first time in a decade, France could work out what it was owed and collect it, | Ledger totals fill in line by line. Coins drop into a chest. | Coin drop |
| 211 | 17:22.21 to 17:26.27 | 4.1s | 25013-25110 | PC | a government that can collect taxes doesn't need a printing press. | The printing press gets covered by a dust sheet. A padlock clicks shut. |  |
| 212 | 17:26.27 to 17:32.49 | 6.2s | 25110-25260 | DOC | On March 28, 1803, the Law of Seven Germinal, Year 11, created the Franc Germinal. | Law text on a decree page. A coin spins into focus. Date stamp MARCH 28, 1803. |  |
| 213 | 17:32.49 to 17:34.59 | 2.1s | 25260-25310 | PC | One franc was fixed by weight. | A coin on a balance scale. |  |
| 214 | 17:34.59 to 17:40.95 | 6.4s | 25310-25463 | MG | Five grams of silver, nine tenths pure, or 290.32 milligrams of pure gold. | Two scales. 5 g silver with 9/10 pure label. 290.32 mg gold. Equal-value tag between them. |  |
| 215 | 17:40.95 to 17:44.37 | 3.4s | 25463-25545 | MG | That put the two metals at a ratio of 15.5 to 1. | Ratio card: 15.5 : 1. Two coin stacks. |  |
| 216 | 17:44.37 to 17:49.65 | 5.3s | 25545-25672 | MG | The franc kept that definition for 111 years, apart from two suspensions of convertibility, | Timeline 1803 to 1914 with a flat line. Two small gaps highlighted. |  |
| 217 | 17:49.65 to 17:55.00 | 5.3s | 25672-25800 | MG | from 1848 to 1850, and from 1870 to 1878. | Gap labels grow: 1848-1850 and 1870-1878. |  |
| 218 | 17:55.00 to 17:59.03 | 4.0s | 25800-25897 | PC | It outlasted empires and republics alike, | A parade of regimes passes: king, emperor, republic. The coin stays in the center unchanged. |  |
| 219 | 17:59.03 to 18:02.67 | 3.6s | 25897-25984 | ARC | and held until the First World War in 1914. | Real 1914 French mobilization footage or poster scan (public domain). Date stamp 1914. | Drum roll |
| 220 | 18:02.67 to 18:08.21 | 5.5s | 25984-26117 | PC | Napoleon paid for his campaigns with taxes and with indemnities taken from defeated states. | Map. Tax carts and chests from conquered cities flow into Paris. |  |
| 221 | 18:08.21 to 18:10.33 | 2.1s | 26117-26168 | PC | He never turned to the printing press. | The press sits under a dust sheet. Napoleon passes by without looking. |  |

## CLOSING & RESOLUTION

18:10.33 to 19:30.77 | 15 shots

| Shot | Time (start to end) | Dur | Frames | Type | Narration | Visual and motion | Overlay / SFX |
|---|---|---|---|---|---|---|---|
| 222 | 18:10.33 to 18:14.00 | 3.7s | 26168-26256 | MG | Twice in 75 years, France tried to print its way out of ruin. | Timeline 1720 and 1790 side by side. Two crumpled banknotes. |  |
| 223 | 18:14.00 to 18:22.27 | 8.3s | 26256-26454 | PC | In 1720, John Law told the public that paper was better than gold, because it was backed by the limitless potential of overseas trade. | Law portrait with ships and a Louisiana map behind him. A giant note floats above. |  |
| 224 | 18:22.27 to 18:28.87 | 6.6s | 26454-26613 | PC | In 1790, the revolutionary leaders told the public that this time was different, | Deputies hold a sign: THIS TIME IS DIFFERENT. |  |
| 225 | 18:28.87 to 18:34.65 | 5.8s | 26613-26752 | PC | because their paper was anchored to the soil of France. The collateral changed. | Ship icon swaps with a field icon under the same note. | Swap SFX |
| 226 | 18:34.65 to 18:37.00 | 2.3s | 26752-26808 | PC | The ending was identical. | Two ash piles, side by side, same shape. | Soft thud |
| 227 | 18:37.00 to 18:40.97 | 4.0s | 26808-26903 | PC | In both cases, the early notes brought a brief burst of relief. | Both notes glow golden for a second, then dim. |  |
| 228 | 18:40.97 to 18:45.85 | 4.9s | 26903-27020 | PC | In both, the politicians couldn't resist the ease of the printing press, | A wigged politician and a red-cap politician place hands on the same press lever. |  |
| 229 | 18:45.85 to 18:51.87 | 6.0s | 27020-27165 | PC | and the bill landed on ordinary citizens whose savings turned to ash. | A family holds a bill. Their savings jar crumbles into ash. |  |
| 230 | 18:51.87 to 18:55.50 | 3.6s | 27165-27252 | PC | This channel exists to track down the mechanics behind moments like this. | Noesis Bedroom logo and character with a magnifying glass over banknotes. | Brand sting |
| 231 | 18:55.50 to 19:02.41 | 6.9s | 27252-27418 | PC | The financial crises that shaped civilization were rarely accidents. They were built by people who convinced themselves they'd found a way around basic arithmetic. | People build a ladder against a wall labeled ARITHMETIC. The wall keeps getting taller. |  |
| 232 | 19:02.41 to 19:09.25 | 6.8s | 27418-27582 | PC | If you want to understand how central banks and debt systems were built over the last 300 years, | Series card: THE INVISIBLE CARTEL. Timeline from 1694 through 1720 to the 1790s with episode chips 01, 02, 03. |  |
| 233 | 19:09.25 to 19:15.61 | 6.4s | 27582-27735 | PC | hit subscribe. We're uncovering the hidden economics behind the crises that shaped civilization. | Subscribe button in paper style, bell icon swings. | Bell ding |
| 234 | 19:15.61 to 19:21.57 | 6.0s | 27735-27878 | PC | The leaders of the French Revolution changed the calendar and executed their king. | Revolutionary calendar page and a king's crown on a pedestal. |  |
| 235 | 19:21.57 to 19:26.97 | 5.4s | 27878-28007 | PC | They put the guillotine in the public square to force their citizens to value their paper. | Square at dusk. Guillotine silhouette with a banknote pinned to its frame. |  |
| 236 | 19:26.97 to 19:30.77 | 3.8s | 28007-28098 | PC | Governments can execute shopkeepers, but they can't execute arithmetic. | A blade shadow sweeps over a giant equation. The equation stays untouched. Fade to parchment. End card: THE INVISIBLE CARTEL, Episode 03. | Final hit, 0.6s tail |
