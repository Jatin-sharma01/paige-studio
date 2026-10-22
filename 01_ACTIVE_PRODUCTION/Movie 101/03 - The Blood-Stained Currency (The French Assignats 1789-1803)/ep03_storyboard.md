# Episode 03: The Blood-Stained Currency
## Storyboard (paper-cut, Vox style)

Master audio: 19:30.77 (1170.77s), 24 fps. 236 shots, average 5.0s per shot.
Shot types in this storyboard: ARC 7, DOC 12, MG 43, PC 148, PNT 21, TXT 5. Cuts re-timed to the Whisper word timings on 21 Oct 2026 (`scratch/retime_storyboard_to_audio.py`).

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
- Pexels, Pixabay, or Mixkit (CC0 or free license) for modern stock: printing press, banknote counting, foundry pour, farmland, bonfire. (Place Vendome and Banque de France are now PNT and DOC shots: modern footage shows buildings that did not exist yet.)
- Search terms: "letterpress printing close up", "banknote printing", "bronze foundry pouring", "vineyard aerial France", "bonfire night", "Paris street crowd 1900 film", "French mobilization 1914".

### Audio notes found while storyboarding
1. **Chronology slip in Act 2.** The Varennes line (June 1791) plays after "By the middle of 1792", then "Then the war came". If you can move that 10 second clip (08:34.71 to 08:44.31) to just before "In 1791, the government issued small notes" (07:11.01) the order fixes itself. The storyboard follows the audio as it is now. Shots 113 and 114 are the ones that would move.
2. **Possible mispronunciations.** The transcript shows "leavers", "Knicker", "Asinat", "Gordon", "Van Dohm", "Thermador", "du Pont de Namur", "Louis door", "acres" for livres, Necker, assignat, Gaudin, Vendome, Thermidor, Du Pont de Nemours, louis d'or, and ecus. If the audio really says those, regenerate those lines. If it is only the transcription tool, ignore this.
3. **"By April, eight."** Reads as "By April 8" in the transcript. Check the audio says "eight percent" clearly. The storyboard shows the note shrinking to 8%.


## COLD HOOK

00:00.00 to 01:23.58 | 24 shots

| Shot | Time (start to end) | Dur | Frames | Type | Narration | Visual and motion | Overlay / SFX |
|---|---|---|---|---|---|---|---|
| 001 | 00:00.00 to 00:02.50 | 2.5s | 0-60 | TXT | February 25th, 1793, | Black. Typewriter stamps the date on a parchment card, ink thud. Crowd murmur fades up under it. | SFX stamp thud, distant crowd |
| 002 | 00:02.50 to 00:05.46 | 3.0s | 60-131 | ARC | Paris, hundreds of women push into the grocer's shops | Real crowd-rush clip (public domain street footage), desaturated, navy duotone, burned into a torn-paper frame. Fast push-in. | Tag: ILLUSTRATIVE FOOTAGE |
| 003 | 00:05.46 to 00:07.08 | 1.6s | 131-170 | PC | near the river Seine. | Paper-cut Paris rooftops. Seine as a blue paper ribbon sliding across. A red pin drops on a small grocer's shop. | Paper slide SFX |
| 004 | 00:07.08 to 00:10.12 | 3.0s | 170-243 | PC | They want soap and sugar, and they want them cheap. | Grocer's interior, layered shelves with soap bars and sugar cones. Women silhouettes at the counter, parallax drift. |  |
| 005 | 00:10.12 to 00:11.75 | 1.6s | 243-282 | PC | The shopkeepers name a price, | Shopkeeper cutout holds up a high price tag. Tag pops forward in 3D parallax. |  |
| 006 | 00:11.75 to 00:13.83 | 2.1s | 282-332 | PC | and the crowd names a lower one. | Women raise a smaller tag, crimson. Both tags jitter side by side, the big one shrinks. |  |
| 007 | 00:13.83 to 00:16.92 | 3.1s | 332-406 | PC | When a shopkeeper refuses, the crowd pushes past the counter | Crowd layers surge forward, counter slides aside, shopkeeper flung back on his heels. | Wood crash, crowd shout |
| 008 | 00:16.92 to 00:19.00 | 2.1s | 406-456 | PC | and empties the shelves. | Shelves cleared item by item, goods fly into sacks. Last bar of soap drops, bounces. |  |
| 009 | 00:19.00 to 00:24.21 | 5.2s | 456-581 | PC | Nobody in that street is short of money. Their pockets are stuffed with it. | Close-up of a woman's apron pocket stuffed with paper notes, spilling over. | Rustle SFX |
| 010 | 00:24.21 to 00:29.21 | 5.0s | 581-701 | DOC | Crisp paper notes stamped with the seal of the French Republic, promising to be worth their | Real assignat scan (public domain collection image). Slow push-in on the seal. Paper-cut sparkle on the stamp. | Label: ASSIGNAT |
| 011 | 00:29.21 to 00:33.46 | 4.2s | 701-803 | ARC | printed value. But a single loaf of bread now costs more notes | Real banknote-printing or counting stock footage, red-tinted. Notes cascade off a machine. Cut to a loaf of bread. | Machine hum |
| 012 | 00:33.46 to 00:35.25 | 1.8s | 803-846 | MG | than a worker can carry home, | JS paper graphic: scale with one loaf on the left, stack of notes growing on the right until the scale slams down. Counter spinning. | Counter ticking SFX |
| 013 | 00:35.25 to 00:39.08 | 3.8s | 846-938 | PC | and the grocers know it. The paper is dying in their hands. | Three grocer faces, grim. Cut to a hand holding a note that wilts, yellows and crumbles into paper confetti. | Crumple SFX, low drone |
| 014 | 00:39.08 to 00:45.12 | 6.0s | 938-1083 | PC | France had been through this once before. Grandparents in that crowd remembered 1720. | Pull back to the crowd, one elderly couple highlighted in a spotlight cutout. Date stamp 1720 slams in crimson. | Stamp thud |
| 015 | 00:45.12 to 00:48.54 | 3.4s | 1083-1165 | PNT | When John Law promised that paper money could replace gold, | Public domain portrait of John Law in a torn-paper frame, slow Ken Burns. Gold coins fade out of the frame, notes fade in. |  |
| 016 | 00:48.54 to 00:53.08 | 4.5s | 1165-1274 | PNT | that experiment ruined the country. Families who trusted the Royal Bank lost | Public domain 1720 engraving of the rue Quincampoix crowd, animated in 2.5D. Crowd rushes in, then scatters. | Crowd roar then silence |
| 017 | 00:53.08 to 00:58.71 | 5.6s | 1274-1409 | PC | their savings in a matter of months. For 70 years the French taught their children one lesson, | Family at a table. Mother sweeps the coin jar into an empty purse. Father leans down to a child, finger raised. |  |
| 018 | 00:58.71 to 01:00.50 | 1.8s | 1409-1452 | TXT | paper money lies. | Full-frame type card. 'PAPER MONEY LIES.' in Cinzel, crimson stamp over navy. Hard slam, brief screen shake. | Hit SFX |
| 019 | 01:00.50 to 01:06.71 | 6.2s | 1452-1601 | PNT | Then 1789 arrived and a new set of leaders took power. They were educated men. | Public domain drawing of the National Assembly (Tennis Court Oath). 2.5D parallax, date 1789 slides in. |  |
| 020 | 01:06.71 to 01:11.46 | 4.8s | 1601-1715 | PC | They had studied John Law's mistakes, and they insisted they would never repeat them. | Deputies in a row, pile of books on a table. One book labeled LAW 1720 is held up, nodding heads, hands raised in a pledge. |  |
| 021 | 01:11.46 to 01:14.25 | 2.8s | 1715-1782 | ARC | They fired up the printing presses anyway. | Real printing press footage (vintage letterpress or modern press). Red filter, rhythmic press stomps on beat. | Press thump SFX |
| 022 | 01:14.25 to 01:16.71 | 2.5s | 1782-1841 | PC | This time they said the money was backed by land. | Paper-cut press feeds a note that unfolds into a map of France with a golden 'BACKED BY LAND' seal. |  |
| 023 | 01:16.71 to 01:19.92 | 3.2s | 1841-1918 | ARC | Real, physical French dirt. | Real farmland footage (CC0 stock), hands scooping soil, aerial vineyard rows. Slight sepia grade. | Wind |
| 024 | 01:19.92 to 01:23.58 | 3.7s | 1918-2006 | PC | And that promise would end with a guillotine standing in the public square. | Cobblestone square at dusk. A guillotine silhouette rises from the ground as a black paper shape, no detail, shadow only. Title card slams in at the end: THE BLOOD-STAINED CURRENCY, Episode 03. | Low drone, title hit, 0.3s black |

## ACT 1: THE BANKRUPT REVOLUTION & THE LAND MIRAGE

01:23.58 to 05:52.75 | 51 shots

| Shot | Time (start to end) | Dur | Frames | Type | Narration | Visual and motion | Overlay / SFX |
|---|---|---|---|---|---|---|---|
| 025 | 01:23.58 to 01:28.08 | 4.5s | 2006-2114 | PC | Start in the summer of 1789. The Bastille has fallen. | Bastille towers in layered grey paper. Tower pieces peel away and tumble. Date stamp: JULY 14, 1789. | Stone crash, crowd cheer |
| 026 | 01:28.08 to 01:30.88 | 2.8s | 2114-2181 | PC | King Louis XVI is still on his throne, | Small king on a big throne, crown tilted. Paper layers drift past in the foreground. |  |
| 027 | 01:30.88 to 01:37.71 | 6.8s | 2181-2345 | PNT | but real authority has shifted to a room full of lawyers and provincial deputies, calling themselves the National Assembly. | Public domain painting of the Assembly hall. Zoom into the benches, crowd of deputies as flat cutouts. |  |
| 028 | 01:37.71 to 01:41.00 | 3.3s | 2345-2424 | PC | In the streets, people are cheering for liberty. | Street crowd with tricolor ribbons, paper confetti in the air, hats thrown up. | Cheer SFX |
| 029 | 01:41.00 to 01:46.88 | 5.9s | 2424-2565 | PC | In the finance ministry, clerks are staring at an empty vault. The vault was nearly bare. | Clerks in a row at desks. Vault door swings open: empty. A single paper moth flutters out. | Creak, moth flutter |
| 030 | 01:46.88 to 01:55.08 | 8.2s | 2565-2762 | PNT | France had spent decades borrowing money to fight Britain, including an expensive naval war, in support of the American Revolution. | Public domain naval battle painting (Battle of the Chesapeake). Animated smoke layers, flags as paper cutouts. | Cannon boom |
| 031 | 01:55.08 to 01:59.96 | 4.9s | 2762-2879 | MG | The bills landed all at once in the late 1780s. Interest on the royal debt | Invoices drop onto a desk in a growing pile. Cut to a budget pie chart in paper style. Debt interest slice grows in crimson. | Paper thud |
| 032 | 01:59.96 to 02:04.88 | 4.9s | 2879-2997 | PC | swallowed about half of the crowns spending each year, and lenders had grown wary. | Pie slice fills half the plate. A group of bankers turn their backs one by one. |  |
| 033 | 02:04.88 to 02:08.96 | 4.1s | 2997-3095 | MG | The royal debts were estimated at four to five billion livres. | Ledger page. Counter rolls up to 4 to 5 BILLION LIVRES in Cinzel. Zero columns slide in. | Counter SFX |
| 034 | 02:08.96 to 02:15.62 | 6.7s | 3095-3255 | PNT | That cash shortage was the main reason the estates general met in the first place. The king needed tax money. | Public domain engraving of the opening of the Estates-General. King holds out an empty hat toward the crowd. |  |
| 035 | 02:15.62 to 02:20.42 | 4.8s | 3255-3370 | PC | He got a revolution instead, and the new government inherited every unpaid loan. | The hat is replaced by a crowd with raised fists. A pile of IOU notes dumps onto the Assembly's table. | Thud |
| 036 | 02:20.42 to 02:28.71 | 8.3s | 3370-3569 | PC | In August 1789, the finance minister, Jacques Necker, appealed to the public. He asked for a loan of 30 million livres, | Date stamp AUGUST 1789. Necker cutout at a podium holding a poster: LOAN 30,000,000 LIVRES. |  |
| 037 | 02:28.71 to 02:32.92 | 4.2s | 3569-3670 | PC | investors nervous about the instability, barely responded. | Wealthy investors with purses clutched tight to their chest, shaking their heads. |  |
| 038 | 02:32.92 to 02:39.29 | 6.4s | 3670-3823 | MG | He tried again with a bigger loan of 80 million at a higher interest rate, and got much the same answer. | Two bars labeled LOAN REQUESTED and LOAN RAISED. Requested bar climbs, raised bar is a tiny sliver. | Deflating SFX |
| 039 | 02:39.29 to 02:47.33 | 8.0s | 3823-4016 | PC | The public was keeping its money close. The new government couldn't collect taxes. Under the old regime, taxes were hated, and | Purse locked with a padlock. Tax collector at a door, villagers shut the shutters. |  |
| 040 | 02:47.33 to 02:51.58 | 4.2s | 4016-4118 | PC | in the excitement of revolution, many people simply stopped paying them. | Villagers tear up a tax roll and toss the pieces into the air like confetti. | Paper tear SFX |
| 041 | 02:51.58 to 02:55.96 | 4.4s | 4118-4223 | PC | It couldn't borrow, because nobody wanted to lend to an unstable regime. | A row of banker doors slam shut one after another. CLOSED signs flip. | Door slams |
| 042 | 02:55.96 to 03:00.83 | 4.9s | 4223-4340 | PC | The assembly had one option left, and that option carried the ghost of John Law. | Dark corridor, one small door at the end. Behind it, a translucent paper ghost of John Law drifts forward. | Low whisper |
| 043 | 03:00.83 to 03:05.71 | 4.9s | 4340-4457 | PC | Then a churchman offered an escape hatch. On October 10, 1789, | A trapdoor in the floor swings open as a paper hatch. Date stamp OCT 10, 1789 on the left. |  |
| 044 | 03:05.71 to 03:11.33 | 5.6s | 4457-4592 | PNT | Charles Maurice de Talleyrand, the Bishop of Autun, stood before the assembly. | Public domain portrait of Talleyrand as a cutout. He rises into frame at a tribune in layered paper. Name tag slides in. | Name card in Cinzel |
| 045 | 03:11.33 to 03:14.79 | 3.5s | 4592-4675 | PC | He proposed that the state take over the property of the Catholic Church. | A large cathedral cutout. A giant paper hand labeled STATE reaches in from the side. |  |
| 046 | 03:14.79 to 03:18.71 | 3.9s | 4675-4769 | PC | A bishop was proposing to seize the wealth of his own institution. | Bishop hands the cathedral's keys to the state, with a smirk. Camera push-in on the keys. |  |
| 047 | 03:18.71 to 03:25.29 | 6.6s | 4769-4927 | PC | Talleyrand would go on to serve one French regime after another for decades, and this speech showed why. | Talleyrand stays in place while flags behind him swap: king, republic, empire. Only his coat changes color. | Quick flag swaps |
| 048 | 03:25.29 to 03:29.88 | 4.6s | 4927-5037 | MG | The prize was enormous. The church owned roughly a tenth of the land in France. | Paper-cut map of France. One tenth of the territory lifts off in gold paper. |  |
| 049 | 03:29.88 to 03:35.38 | 5.5s | 5037-5169 | PC | Wheatfields, vineyards, forests, abbeys, and valuable buildings in the cities. | Icons pop onto the map: wheat, grapes, trees, abbey, city blocks. Each pops with a paper snap. | Snap SFX |
| 050 | 03:35.38 to 03:43.96 | 8.6s | 5169-5375 | MG | Historians estimate its value at two to three billion livres. Generations of wills and royal gifts had piled wealth into church hands, | Counter: 2 to 3 BILLION LIVRES. Deeds and wills stack up inside a church cutout. |  |
| 051 | 03:43.96 to 03:48.08 | 4.1s | 5375-5474 | PC | and the clergy were largely exempt from the regular taxes everyone else paid. | Tax bills handed to farmers and merchants. A priest steps around the queue with an EXEMPT stamp. | Stamp thud |
| 052 | 03:48.08 to 03:52.96 | 4.9s | 5474-5591 | PC | On November 2, 1789, the assembly passed the motion. | Date stamp NOV 2, 1789. Deputies' hands rise in a vote, paper hands in a wave. |  |
| 053 | 03:52.96 to 03:56.42 | 3.5s | 5591-5674 | DOC | All church property was placed at the disposal of the nation. | Decree page close-up (public domain scan, French). The phrase highlights with a crimson typewriter underline. | Typewriter SFX |
| 054 | 03:56.42 to 04:04.62 | 8.2s | 5674-5871 | PC | The phrase sounded administrative. The effect was a seizure on a vast scale. Auctions of the confiscated land began in 1790, | A giant NATIONAL PROPERTY stamp slams on a cathedral. Auctioneer's gavel strikes. | Stamp, gavel |
| 055 | 04:04.62 to 04:09.67 | 5.0s | 5871-5992 | PC | and buyers lined up quickly. Now the politicians had a fresh dilemma. | Buyers queue at a notary's office. Politicians scratch their heads in the foreground. |  |
| 056 | 04:09.67 to 04:16.00 | 6.3s | 5992-6144 | PC | They held billions of livres in real estate, but land can't pay an artillery regiment on a Tuesday morning. | Land plot cutouts with price tags. A cannon regiment waits with open hands. A clock reads TUESDAY 9 AM. | Clock tick |
| 057 | 04:16.00 to 04:21.75 | 5.8s | 6144-6282 | PC | It takes months to survey acreage, advertise auctions, and find buyers with cash. | Surveyors with a measuring chain across a field. Calendar pages flip fast. A lone buyer arrives late. |  |
| 058 | 04:21.75 to 04:24.25 | 2.5s | 6282-6342 | PC | The government's bills were due immediately. | Bills with a red DUE NOW tag pile on the desk. A cannon points at the pile. |  |
| 059 | 04:24.25 to 04:29.96 | 5.7s | 6342-6479 | DOC | In December 1789, the assembly created an emergency treasury, the Caisse de l'Extraordinaire, | Office door sign CAISSE DE L'EXTRAORDINAIRE hung in Cinzel. Ledger pages open. | Door sign thunk |
| 060 | 04:29.96 to 04:36.29 | 6.3s | 6479-6631 | MG | to raise cash quickly, it authorized 400 million livres of a new paper security. The assignat. | Counter: 400 MILLION LIVRES. A folded paper unfolds to reveal an assignat. Title in Cinzel: ASSIGNAT. |  |
| 061 | 04:36.29 to 04:41.75 | 5.5s | 6631-6762 | DOC | The first assignats were bonds, not currency. They paid 5% interest, | Assignat close-up with a 5% stamp. Tag reads BOND, NOT MONEY. |  |
| 062 | 04:41.75 to 04:44.96 | 3.2s | 6762-6839 | PC | and each one was secured against confiscated church land. | String ties the assignat to a parcel of land on the map. |  |
| 063 | 04:44.96 to 04:49.21 | 4.2s | 6839-6941 | PC | When someone bought that land, they could pay with assignats, | Buyer hands the clerk an assignat, receives a land deed. |  |
| 064 | 04:49.21 to 04:54.58 | 5.4s | 6941-7070 | PC | and the state promised to destroy the notes it took in, the notes were designed to disappear. | Notes dropped into a furnace. They dissolve into ash that fades off screen. | Flame whoosh |
| 065 | 04:54.58 to 04:57.29 | 2.7s | 7070-7135 | MG | As the land sold, the paper would vanish. | Two bars shrink together: LAND REMAINING and NOTES OUTSTANDING. Both slide to zero. |  |
| 066 | 04:57.29 to 05:02.29 | 5.0s | 7135-7255 | PC | To convince a doubtful public, the plan's backers leaned on their most powerful orator. | Backers push a large Mirabeau cutout toward the tribune. |  |
| 067 | 05:02.29 to 05:07.58 | 5.3s | 7255-7382 | PNT | Honoré Gabriel Riqueti, the Count of Mirabeau, was a mountain of a man with a booming voice | Public domain portrait of Mirabeau, much larger than other figures. Concentric sound-wave rings roll outward. | Low booming voice FX |
| 068 | 05:07.58 to 05:12.75 | 5.2s | 7382-7506 | PC | and heavy debts of his own. Mirabeau knew the country was haunted by 1720, | Mirabeau with pockets overflowing with IOUs. Ghostly 1720 banknotes float through the hall behind him. |  |
| 069 | 05:12.75 to 05:18.96 | 6.2s | 7506-7655 | PC | so he took on the comparison directly. John Law's notes, Mirabeau and his allies argued, | Mirabeau faces the Law ghost across the stage in a Vox-style split-screen. |  |
| 070 | 05:18.96 to 05:24.75 | 5.8s | 7655-7794 | PC | had rested on the hope of profits from distant colonies. The assignat rested on solid ground, | Split-screen. Left: a ship and a swampy Louisiana coast. Right: a solid green field with a farmhouse. |  |
| 071 | 05:24.75 to 05:29.42 | 4.7s | 7794-7906 | PC | a colonial venture could fail, a farm in Normandy couldn't sink into the sea. | Left: ship tips and sinks in paper waves. Right: farm stays still under a calm sun. | Splash SFX |
| 072 | 05:29.42 to 05:34.08 | 4.7s | 7906-8018 | PC | The assembly wanted badly to believe it, some voices warned against it. | Deputies nod eagerly in unison. One deputy in the back raises a hand. |  |
| 073 | 05:34.08 to 05:40.33 | 6.2s | 8018-8168 | PNT | Pierre Samuel du Pont de Nemours, an economist who had served the old regime, argued against the paper plan. | Public domain portrait of Du Pont in a paper frame. Name card slides in. |  |
| 074 | 05:40.33 to 05:46.58 | 6.2s | 8168-8318 | MG | His reasoning was simple. A government that covers a deficit with new paper hasn't removed the deficit. | A hole in the ground labeled DEFICIT. A sheet of paper is laid over it. |  |
| 075 | 05:46.58 to 05:52.75 | 6.2s | 8318-8466 | PC | It has hidden it inside higher prices. He was right, and in 1790 he lost the argument. | The paper covers the hole, but price tags sprout underneath and push it up. Du Pont is voted down by waving hands, he exits frame. | Chapter end, short beat of silence |

## ACT 2: THE PRINTING PRESS

05:52.75 to 09:03.38 | 40 shots

| Shot | Time (start to end) | Dur | Frames | Type | Narration | Visual and motion | Overlay / SFX |
|---|---|---|---|---|---|---|---|
| 076 | 05:52.75 to 05:56.17 | 3.4s | 8466-8548 | PC | The slide began in April 1790. | Date stamp APRIL 1790. A paper slide with a note sitting at the top labeled INTEREST. It starts to slip. | Slide whoosh |
| 077 | 05:56.17 to 06:01.96 | 5.8s | 8548-8687 | MG | The assembly lowered the interest on the notes to 3% and let them circulate as payment. | Interest number drops from 5% to 3% on the note. The note is passed from hand to hand across a market table. |  |
| 078 | 06:01.96 to 06:05.58 | 3.6s | 8687-8774 | PC | A bond that pays good interest stays in an investor's strongbox. | Investor closes a heavy iron strongbox with a bond inside, locks it. | Lock clink |
| 079 | 06:05.58 to 06:08.50 | 2.9s | 8774-8844 | PC | A note that pays almost nothing gets spent. | A note flies out of a pocket and bounces from counter to counter across the frame. |  |
| 080 | 06:08.50 to 06:11.71 | 3.2s | 8844-8921 | PNT | Jacques Necker watched with growing alarm. | Public domain portrait of Necker. Slow push-in. Paper frame cracks at the corner. |  |
| 081 | 06:11.71 to 06:17.83 | 6.1s | 8921-9068 | PC | The Swiss banker understood credit better than anyone in the room, and he opposed the push toward paper money. | Necker at a desk with a balance scale of credit. He shakes his head at a printing press in the background. |  |
| 082 | 06:17.83 to 06:20.50 | 2.7s | 9068-9132 | DOC | In early September 1790 he resigned. | Resignation letter on parchment, quill signs it. Date stamp SEPT 1790. | Quill scratch |
| 083 | 06:20.50 to 06:23.92 | 3.4s | 9132-9214 | PC | He left Paris and went back to Switzerland, | Paper-cut carriage leaves Paris, passes layered mountains. Alpine peaks slide in from the right. | Carriage wheels |
| 084 | 06:23.92 to 06:28.17 | 4.2s | 9214-9316 | PC | and the finances of France passed to the men who wanted the presses. | A circle of deputies rub their hands around a printing press and a ring of keys. |  |
| 085 | 06:28.17 to 06:31.58 | 3.4s | 9316-9398 | PC | With Necker gone, the assembly dropped the last restraint. | A heavy chain on a lever snaps. The lever goes limp. | Chain snap SFX |
| 086 | 06:31.58 to 06:37.17 | 5.6s | 9398-9532 | PC | At the end of September 1790 it stripped the interest from the notes entirely. | The 3% sticker peels off a note and floats away. Note is left blank. |  |
| 087 | 06:37.17 to 06:42.62 | 5.5s | 9532-9663 | PC | Assignats became legal tender and creditors were required to accept them at face value. | A giant LEGAL TENDER stamp slams on the note. Creditor reluctantly accepts the notes at the counter. | Stamp thud |
| 088 | 06:42.62 to 06:47.04 | 4.4s | 9663-9769 | MG | In the same decree, the assembly authorized 800 million livres of new paper | Block labeled 400M. A larger block labeled 800M drops on top. |  |
| 089 | 06:47.04 to 06:51.83 | 4.8s | 9769-9884 | MG | and promised that the total would never pass 1.2 billion livres. | A dashed fence at 1.2 BILLION with a sign: NEVER. Cinzel type. |  |
| 090 | 06:51.83 to 06:57.25 | 5.4s | 9884-10014 | MG | In one decree, the authorized supply tripled and the promise lasted 8 months. | Block stack triples in height. Calendar strip September 1790 to May 1791 runs. The fence cracks. | Crack SFX |
| 091 | 06:57.25 to 07:01.75 | 4.5s | 10014-10122 | MG | In May 1791 the assembly authorized 600 million more. | A new 600M block smashes through the fence and keeps climbing. | Crash SFX |
| 092 | 07:01.75 to 07:05.42 | 3.7s | 10122-10210 | PC | Once the press started rolling, the excuses multiplied. | Press cranking, with speech bubbles shooting out: 'DEFICIT', 'WAR', 'EMERGENCY'. |  |
| 093 | 07:05.42 to 07:11.00 | 5.6s | 10210-10344 | PC | Every budget gap, every provincial revolt, every army contract became a reason for another print run. | Three small scenes in sequence, each triggers the press lever: a ledger hole, a rebel crowd, a soldier's contract. | Lever clunk x3 |
| 094 | 07:11.00 to 07:18.79 | 7.8s | 10344-10531 | PC | In 1791, the government issued small notes down to 5 livres so ordinary people could be paid in paper. | A large note next to a small 5-livre note. A worker receives a wage packet of small notes. |  |
| 095 | 07:18.79 to 07:25.25 | 6.5s | 10531-10686 | MG | By September 1792, about 2.7 billion livres of assignats were circulating in France. | Bar chart in paper style with dated labels: 400M AUTHORIZED (DEC 1789), 1.2B CEILING (SEPT 1790), 2.7B IN CIRCULATION (SEPT 1792). Last bar rises past the screen top. |  |
| 096 | 07:25.25 to 07:32.08 | 6.8s | 10686-10850 | PNT | Mirabeau never saw it. He died in April 1791, still celebrated, long before the worst of it. | Public domain Mirabeau portrait fades to sepia. Date stamp APRIL 1791. A candle flame goes out. |  |
| 097 | 07:32.08 to 07:38.12 | 6.0s | 10850-10995 | PC | The original promise to retire the notes fell apart. Some church land was sold, and some notes were destroyed. | A tiny furnace burns a few notes, while a church plot gets a SOLD sign. |  |
| 098 | 07:38.12 to 07:42.46 | 4.3s | 10995-11099 | PC | But the government printed new ones faster than it retired the old. | A giant press floods the room with notes, covering the furnace. | Paper flood |
| 099 | 07:42.46 to 07:46.83 | 4.4s | 11099-11204 | PC | The market responded with an old rule of economics, Gresham's law. | Title card: GRESHAM'S LAW. A bad coin and a good coin stand at a door. The bad coin shoves the good out. | Shove SFX |
| 100 | 07:46.83 to 07:55.62 | 8.8s | 11204-11415 | MG | Bad money drives out good. People could see the paper losing value month by month, while gold and silver kept theirs, so they held on to their metal. | Two lines on a chart. Paper falls, gold and silver stay flat. |  |
| 101 | 07:55.62 to 08:01.58 | 6.0s | 11415-11558 | PC | Shopkeepers set aside silver écus, and farmers buried gold Louis d'or under barn floors. | Shopkeeper slides écus under a floorboard. A farmer buries a jar of gold in a barn. | Dig SFX |
| 102 | 08:01.58 to 08:04.33 | 2.8s | 11558-11624 | PC | Aristocrats who fled the country took their coin with them. | Carriages leave the city gate with heavy trunks. A trunk bursts open with coin. |  |
| 103 | 08:04.33 to 08:09.58 | 5.2s | 11624-11750 | PC | Within two years, silver and gold had largely vanished from everyday commerce. | A market stall with empty coin trays. Remaining coin icons wink out one by one. |  |
| 104 | 08:09.58 to 08:13.75 | 4.2s | 11750-11850 | PC | Small change ran short too, the assembly turned to church bells. | A church bell lowered from its tower by ropes. | Bell clang |
| 105 | 08:13.75 to 08:20.29 | 6.5s | 11850-12007 | ARC | In 1791, it ordered them melted down and struck into small coins to keep daily trade moving. | Real bronze foundry pour footage (CC0) with a red orange grade and torn-paper frame. Cut to a coin press stamping coins. | Molten metal SFX |
| 106 | 08:20.29 to 08:24.08 | 3.8s | 12007-12098 | PC | Church bells turned into change to prop up a paper promise. | A leaning tower of paper notes propped up by stacks of bell-shaped coins. |  |
| 107 | 08:24.08 to 08:30.08 | 6.0s | 12098-12242 | MG | By the middle of 1792, the assignat was trading in Paris at a steep discount against hard coin. | Same loaf of bread. Two price tags: a small one in coin, a big one in paper. Discount gauge dips. |  |
| 108 | 08:30.08 to 08:34.58 | 4.5s | 12242-12350 | PC | Merchants kept two sets of prices, one for metal and one for paper. | A shop's price board split in two columns: METAL and PAPER. |  |
| 109 | 08:34.58 to 08:40.04 | 5.5s | 12350-12481 | PNT | In June 1791, the king himself tried to flee the country and was caught at Varennes. | Public domain print of the arrest at Varennes. Layered parallax, carriage stopped on the road. | Horses, shouts |
| 110 | 08:40.04 to 08:44.88 | 4.8s | 12481-12597 | PC | Trust in the monarchy broke, and more nobles left, many of them carrying coin. | A crown icon cracks. Carriages file out of Paris in the background. |  |
| 111 | 08:44.88 to 08:46.25 | 1.4s | 12597-12630 | TXT | Then the war came. | Paper rips across the screen, red. WAR in Cinzel. | Drum hit |
| 112 | 08:46.25 to 08:50.08 | 3.8s | 12630-12722 | MG | In April 1792, France declared war on Austria. | Paper-cut Europe. Red arrow from France to Austria. Date stamp APRIL 1792. |  |
| 113 | 08:50.08 to 08:54.67 | 4.6s | 12722-12832 | PC | Armies need food and boots, and every livre of it came off the press. | Boots, bread, and powder kegs feed into a press labeled NEW NOTES. |  |
| 114 | 08:54.67 to 08:57.46 | 2.8s | 12832-12899 | MG | Prices climbed, wages stayed where they were. | Two lines: prices climb steeply, wages flat. |  |
| 115 | 08:57.46 to 09:03.38 | 5.9s | 12899-13041 | PNT | By the winter, the working districts of Paris were hungry, and the people holding the paper were angry. | Public domain print of armed Parisian workers with pikes. Fade to a cold street at night, empty plates on tables. | Wind, low drone |

## ACT 3: THE GUILLOTINE ECONOMY & THE LAW OF THE MAXIMUM

09:03.38 to 13:13.67 | 46 shots

| Shot | Time (start to end) | Dur | Frames | Type | Narration | Visual and motion | Overlay / SFX |
|---|---|---|---|---|---|---|---|
| 116 | 09:03.38 to 09:10.75 | 7.4s | 13041-13218 | PNT | On January 21st 1793 King Louis XVI climbed the steps of the scaffold in the centre of Paris. | Public domain engraving of the scaffold in the Place de la Revolution, crowd as dark layers. Slow push-in. No gore. | Date stamp JAN 21, 1793 |
| 117 | 09:10.75 to 09:15.08 | 4.3s | 13218-13322 | PC | The blade dropped and the executioner held the severed head up to the crowd. | Cut to black on the blade sound. Crowd hats rise in the dark as paper silhouettes. No graphic detail. | Blade thud, silence |
| 118 | 09:15.08 to 09:23.50 | 8.4s | 13322-13524 | MG | The execution hardened Europe against France. Within weeks France was at war with Britain and Holland and soon with Spain as well. | Paper-cut map of Europe. Countries turn red one by one: Britain, Holland, then Spain. |  |
| 119 | 09:23.50 to 09:27.04 | 3.5s | 13524-13609 | PC | Armies pressed on its borders. The treasury was empty. | Armies as marching paper blocks converge on France. Treasury chest opens: empty. |  |
| 120 | 09:27.04 to 09:33.50 | 6.5s | 13609-13764 | PC | Five weeks after the king died the women of Paris emptied the grocery shops, the scene that opened this video. | Replay of the hook's shop shot in a cooler color grade. Date stamp FEB 25, 1793. | Callback |
| 121 | 09:33.50 to 09:37.75 | 4.2s | 13764-13866 | MG | By 1793 the assignat had lost roughly 60% of its value | Note gauge. Value falls from 100 to 40. Crimson highlight on the lost 60. |  |
| 122 | 09:37.75 to 09:42.79 | 5.0s | 13866-13987 | MG | and by August about 5 billion livres of the notes were in circulation. | Counter climbs to 5 BILLION. Ghost of last year's bar (2.7B) sits beneath. |  |
| 123 | 09:42.79 to 09:51.88 | 9.1s | 13987-14205 | PC | The politicians had a choice. They could admit that printing billions of paper notes was wrecking the currency. Or they could blame people. | Fork in the road with two signs: ADMIT IT and BLAME PEOPLE. Politicians walk past the first sign. |  |
| 124 | 09:51.88 to 09:56.38 | 4.5s | 14205-14313 | PNT | The Jacobins, led by Maximilien Robespierre and the Committee of Public Safety, | Public domain portrait of Robespierre in a paper frame. Red cap and name card slide in. |  |
| 125 | 09:56.38 to 10:00.42 | 4.0s | 14313-14410 | PC | chose the people. In their telling the currency was fine. | Currency note with a halo and a CLEAN stamp. A row of shopkeepers in a dock. |  |
| 126 | 10:00.42 to 10:07.38 | 7.0s | 14410-14577 | PC | Rising prices were the work of monopolists and British spies. If high prices are a conspiracy the cure is easy. | Poster cutouts of a fat monopolist and a top-hatted spy. Fingers point at them, GUILTY stamps. |  |
| 127 | 10:07.38 to 10:09.25 | 1.9s | 14577-14622 | TXT | You make high prices a crime. | Type card: HIGH PRICES = CRIME. Gavel strike. | Gavel hit |
| 128 | 10:09.25 to 10:20.33 | 11.1s | 14622-14888 | DOC | On September 29th 1793 the National Convention passed the law of the general maximum. It set legal price ceilings across the entire country for the basic necessities of life. | Decree page with title LOI DU MAXIMUM GENERAL and date stamp. A paper ceiling lid lowers across a map of France. | Heavy lid drop |
| 129 | 10:20.33 to 10:23.38 | 3.0s | 14888-14961 | PC | From grain and flour to firewood and shoes. | A loaf, a flour sack, firewood and a pair of shoes crouched under a low ceiling. |  |
| 130 | 10:23.38 to 10:27.42 | 4.0s | 14961-15058 | MG | Every item was capped at its 1790 price plus one third. | Formula card: 1790 PRICE + 1/3. A ceiling line locks into place on a chart. |  |
| 131 | 10:27.42 to 10:33.83 | 6.4s | 15058-15212 | MG | Wages were capped as well. At 1790 rates plus one half the law ignored arithmetic. | Wage bar capped at +1/2. Arithmetic equation on screen, crimson X strikes it out. | Strike-through SFX |
| 132 | 10:33.83 to 10:38.71 | 4.9s | 15212-15329 | MG | Three years of heavy printing had pushed real prices far above 1790 levels. | Chart: real price line rising far above the capped ceiling line. |  |
| 133 | 10:38.71 to 10:44.12 | 5.4s | 15329-15459 | PC | Selling a sack of flour at the old price plus one third meant selling at a loss. | Flour sack with two tags: COST in crimson, LEGAL PRICE in navy, cost much higher. |  |
| 134 | 10:44.12 to 10:50.67 | 6.5s | 15459-15616 | PC | A baker who obeyed the law couldn't afford new flour. A farmer who drove cattle to the city couldn't cover the cost of feed. | Split-screen. Baker with a cold oven and an empty flour sack. Farmer with a thin cow and an empty feed bag. |  |
| 135 | 10:50.67 to 10:54.83 | 4.2s | 15616-15716 | PC | The convention answered that resistance with the blade. | A guillotine silhouette slides into frame in a dark shadow. Shot holds with a low drone. | Low drone |
| 136 | 10:54.83 to 10:58.58 | 3.8s | 15716-15806 | DOC | 12 days before the maximum it had passed the law of suspects | Decree page, date stamp SEPT 17, 1793. Title: LAW OF SUSPECTS. |  |
| 137 | 10:58.58 to 11:02.96 | 4.4s | 15806-15911 | PC | which let local committees arrest anyone thought to be an enemy of the | Committee table with a list of names. A lantern, a knock on a door, a shadow behind a curtain. | Knock SFX |
| 138 | 11:02.96 to 11:07.79 | 4.8s | 15911-16027 | MG | revolution. Price laws arrived inside a machine already built for arrests. | Gear machine labeled ARRESTS. A cog labeled PRICE LAWS clicks into place. | Mechanical click |
| 139 | 11:07.79 to 11:17.25 | 9.5s | 16027-16254 | PC | In 1793 the government passed harsh currency decrees. Trading gold or silver coin at a premium over paper brought six years in irons. | A coin wrapped in shackles with a 6 YEARS tag. |  |
| 140 | 11:17.25 to 11:20.33 | 3.1s | 16254-16328 | PC | Hoarding essential goods became a capital crime. | A grain sack stamped CAPITAL CRIME in crimson. | Stamp thud |
| 141 | 11:20.33 to 11:29.75 | 9.4s | 16328-16554 | PC | By the fall of 1793 refusing assignats at face value or charging one price in coin and a higher one in paper could cost a man his life. | Shop counter with two price tags. A blade shadow falls across the shopkeeper's face. |  |
| 142 | 11:29.75 to 11:34.12 | 4.4s | 16554-16659 | DOC | In November the state went further and ordered gold and silver confiscated. | Decree stamp NOV 1793. Officials with sacks collect gold and silver coins from a doorway. | Coin clink |
| 143 | 11:34.12 to 11:37.62 | 3.5s | 16659-16743 | PC | A shopkeeper who named two prices was risking his neck. | A shopkeeper holds two tags, sweating, eyes darting. |  |
| 144 | 11:37.62 to 11:43.71 | 6.1s | 16743-16889 | PC | Fear spread through daily commerce. Neighbors informed on shopkeepers to settle old grudges. | Eyes in windows. A letter slides under a door. A neighbor with a notebook whispers to an official. | Whisper |
| 145 | 11:43.71 to 11:47.25 | 3.5s | 16889-16974 | PC | People accused local butchers of hiding meat in their cellars. | A butcher's cellar door cracks open. Meat hooks swing in the dark. |  |
| 146 | 11:47.25 to 11:54.04 | 6.8s | 16974-17137 | PC | Among those sent to the scaffold were merchants and dealers. Sent there beside aristocrats and politicians. | Cart silhouette rolling with a row of figures: aprons beside powdered wigs. Shot stays distant and dark. | Cart wheels, drums |
| 147 | 11:54.04 to 11:58.58 | 4.5s | 17137-17246 | PC | Forged notes made things worse. Counterfeit assignats were circulating | A real note and a fake note under a magnifying glass. The two look identical. |  |
| 148 | 11:58.58 to 12:04.33 | 5.8s | 17246-17384 | MG | and French leaders pointed at their foreign enemies above all Britain. Forgery was real. | Map arrow from Paris pointing at Britain. Magnifying glass hovers over the English Channel. |  |
| 149 | 12:04.33 to 12:10.62 | 6.3s | 17384-17535 | PC | How much of it came from abroad and who organized it is a question historians still argue over. | Two historian cutouts in a debate, speech bubbles with '?' marks. The question mark grows. |  |
| 150 | 12:10.62 to 12:15.54 | 4.9s | 17535-17653 | MG | What matters here is the effect. The government couldn't tell its own overprinting from sabotage | Two streams of notes labeled OVERPRINTING and SABOTAGE merge into one stream. |  |
| 151 | 12:15.54 to 12:21.42 | 5.9s | 17653-17794 | PC | and neither could the public. For a few months terror pushed prices down on the official boards | Official price board lowered by guards with pikes. Prices read low. |  |
| 152 | 12:21.42 to 12:27.00 | 5.6s | 17794-17928 | PC | but a government can outlaw a price. It can't force anyone to produce. | ILLEGAL stamp on a price tag. In the background, a factory and a field stand still. |  |
| 153 | 12:27.00 to 12:30.83 | 3.8s | 17928-18020 | PC | Inspectors and troops seized grain from farms at the capped price. | Soldiers load sacks from a farm onto a cart while the farmer pleads. |  |
| 154 | 12:30.83 to 12:36.50 | 5.7s | 18020-18156 | PC | Farmers stopped bringing grain to market. The risk was too high and the profit was gone. | Empty road to Paris. A farmer turns his cart around. |  |
| 155 | 12:36.50 to 12:38.79 | 2.3s | 18156-18211 | PC | Millers shut their water wheels. | Water wheel slows and stops. Water drops stop. | Wheel creak, silence |
| 156 | 12:38.79 to 12:46.08 | 7.3s | 18211-18386 | PC | Butchers closed their doors and hung signs saying the shelves were bare. The official price of bread was low and the bread was gone | Butcher's sign: BARE. Bakery window with a low price tag and an empty shelf. |  |
| 157 | 12:46.08 to 12:53.46 | 7.4s | 18386-18563 | PC | and illicit black market took its place. Real food moved after dark behind shuttered windows and through cellar doors. | Night scene. A cellar door opens to lantern light, bread passed from hand to hand. | Night ambience |
| 158 | 12:53.46 to 13:00.92 | 7.5s | 18563-18742 | PC | In that market nobody wanted assignats. People traded in hoarded silver or swapped goods directly. | An assignat is pushed back across the table. A silver coin is accepted. |  |
| 159 | 13:00.92 to 13:03.38 | 2.5s | 18742-18801 | PC | A bag of flour for a pair of boots. | Swap animation: flour sack on the left, boots on the right, hands trade. |  |
| 160 | 13:03.38 to 13:07.75 | 4.4s | 18801-18906 | PC | Paris went hungry while the government held rooms full of newly printed cash. | Split-screen. Left: bread line in the snow. Right: a government room with bales of banknotes to the ceiling. |  |
| 161 | 13:07.75 to 13:13.67 | 5.9s | 18906-19048 | PC | The state had made its money a matter of life and death and the machine was about to consume the men who built it. | The printing press gears turn. A cog catches the sleeve of a deputy and pulls him slowly in. | Gear clank, tension drone |

## ACT 4: THE PLACE VENDOME BONFIRE & NAPOLEON'S GOLD

13:13.67 to 18:10.21 | 60 shots

| Shot | Time (start to end) | Dur | Frames | Type | Narration | Visual and motion | Overlay / SFX |
|---|---|---|---|---|---|---|---|
| 162 | 13:13.67 to 13:21.00 | 7.3s | 19048-19224 | PNT | On July 27th, 1794, the 9th of Thermidor, the National Convention, turned on Robespierre. | Public domain painting of the Convention uproar. Date stamp 27 JULY 1794 / 9 THERMIDOR. | Crowd uproar |
| 163 | 13:21.00 to 13:25.50 | 4.5s | 19224-19332 | PC | Deputies who feared they were next on his lists shouted him down from the podium. | Deputies with open mouths, sound waves converge on Robespierre. He shrinks at the podium. |  |
| 164 | 13:25.50 to 13:29.75 | 4.2s | 19332-19434 | PC | The following day, Robespierre was carried in a cart to the guillotine. | Cart silhouette at dawn with a crowd as paper layers. Shot holds distant. No gore. | Drums |
| 165 | 13:29.75 to 13:35.75 | 6.0s | 19434-19578 | PC | The terror ended within days, and with the terror gone, the economic dam gave way. | The blade shadow lifts out of frame. Behind it, a paper dam wall cracks. Water begins to leak. | Crack, rush of water |
| 166 | 13:35.75 to 13:39.92 | 4.2s | 19578-19678 | DOC | In December 1794, the Convention repealed the law of the General Maximum. | Decree page with a REPEALED stamp over the Maximum text. | Stamp thud |
| 167 | 13:39.92 to 13:44.62 | 4.7s | 19678-19791 | MG | Without the guillotine to enforce the ceilings, prices broke loose. | The ceiling lid lifts off. Price tags shoot upward like rockets. |  |
| 168 | 13:44.62 to 13:46.08 | 1.5s | 19791-19826 | MG | They went vertical. | Line chart goes straight up. Hard cut to black. | Hit |
| 169 | 13:46.08 to 13:52.25 | 6.2s | 19826-19974 | PC | The government still couldn't collect enough in taxes, so it kept printing to pay its troops and its clerks. | Clerks at desks receive pay envelopes of paper. A press runs in the background. |  |
| 170 | 13:52.25 to 13:58.29 | 6.0s | 19974-20119 | MG | By the summer of 1795, 14 billion livres of assignats were in circulation. | Counter: 14 BILLION LIVRES with a stack of notes growing in the background. |  |
| 171 | 13:58.29 to 14:06.17 | 7.9s | 20119-20308 | MG | By 1796, the total issued had reached about 45 billion, many times the amount that existed in 1792. | Bar chart. 2.7B bar shrinks to a sliver beside the 45B bar, scale break marker. |  |
| 172 | 14:06.17 to 14:08.62 | 2.5s | 20308-20367 | TXT | The currency was in full hyperinflation. | Type card: HYPERINFLATION. Crimson stamp, paper edges burn at the corners. | Alarm tone |
| 173 | 14:08.62 to 14:14.17 | 5.5s | 20367-20500 | MG | In August 1794, the assignat was worth about 30% of its face value. | A note drawn at full size shrinks to 30%. Percent counter ticks down. Date stamp AUG 1794. |  |
| 174 | 14:14.17 to 14:17.58 | 3.4s | 20500-20582 | MG | By February 1795, it was worth 17%. | Same note shrinks to 17%. Date stamp FEB 1795. |  |
| 175 | 14:17.58 to 14:22.54 | 5.0s | 20582-20701 | MG | By April, eight. Shops changed their prices by the day. | Note shrinks to 8%. A shop price board flips rapidly through new numbers. | Flip SFX |
| 176 | 14:22.54 to 14:28.75 | 6.2s | 20701-20850 | PC | Workers rushed to spend their wages the moment they were paid, because by evening the same paper bought less. | Worker sprints to a bakery clutching notes. Clock hands spin from morning to night as the notes shrink in his hand. | Clock whirr |
| 177 | 14:28.75 to 14:36.08 | 7.3s | 20850-21026 | MG | When the presses were smashed in February 1796, the assignat was worth less than half of 1% of its printed value. | The note shrinks to a speck. Counter reads LESS THAN 0.5%. The speck drops and bounces on the floor. |  |
| 178 | 14:36.08 to 14:43.88 | 7.8s | 21026-21213 | PNT | In the spring of 1795, starving crowds forced their way into the convention hall, shouting for bread. | Public domain painting of the crowd in the Convention hall (Prairial 1795). Animated parallax, hands reaching. | Crowd, shouts for bread |
| 179 | 14:43.88 to 14:49.21 | 5.3s | 21213-21341 | PC | Troops cleared the room, the government could put down a riot, but it couldn't feed a city. | Soldiers with bayonets march in. Crowd retreats. An empty bread basket sits on the floor. |  |
| 180 | 14:49.21 to 14:51.62 | 2.4s | 21341-21399 | PC | Some people did well out of the collapse. | A single smiling man in a top hat stands center, spotlight on him. |  |
| 181 | 14:51.62 to 14:59.54 | 7.9s | 21399-21589 | PC | Buyers of churchland paid in assignats that had lost most of their value, so the land cost them very little in real terms. | Auction scene. A buyer hands over a thin stack of near worthless notes and receives a giant deed with a farm on it. | Gavel |
| 182 | 14:59.54 to 15:02.25 | 2.7s | 21589-21654 | PC | Those with coin or connections got the best of it. | Two buyers shake hands, one with a purse of coin, one with a letter of introduction. |  |
| 183 | 15:02.25 to 15:04.71 | 2.5s | 21654-21713 | PC | The peasant whose savings sat in paper got nothing. | A peasant turns out his pocket: gray, faded notes fall out. Nothing else. | Soft piano |
| 184 | 15:04.71 to 15:10.96 | 6.2s | 21713-21863 | PC | By early 1796, the newly formed directory admitted the assignat was dead. | Five directors at a table with a tombstone-shaped note: ASSIGNAT 1790-1796. |  |
| 185 | 15:10.96 to 15:17.88 | 6.9s | 21863-22029 | PNT | On February 19, 1796, in the Place Vendôme, the government held a funeral for its own currency. | Public domain 18th-century engraving or plan of the Place Vendome (then Place Louis-le-Grand / Place des Piques), before the column existed. Slow push-in, black paper ribbons across the frame. Date stamp FEB 19, 1796. Do not use modern footage: the column in it was built in 1810. | Tolling bell |
| 186 | 15:17.88 to 15:23.04 | 5.2s | 22029-22153 | PC | Officials hauled out the copper printing plates, the presses and the paper stock. | Carts haul copper plates, presses, and paper bales into a cobblestone square. | Cart rumble |
| 187 | 15:23.04 to 15:28.46 | 5.4s | 22153-22283 | PC | Workers smashed the machinery with sledgehammers, piled it up and set it on fire. | Sledgehammers swing in sync. Pile builds. A match drops. Paper flames ignite. | Hammer hits, flame whoosh |
| 188 | 15:28.46 to 15:31.88 | 3.4s | 22283-22365 | ARC | A bonfire in the heart of Paris announced that the printing was over. | Real bonfire footage (CC0) in navy-orange grade, burned into a paper frame. Fire reflects off silhouettes of buildings. | Fire crackle |
| 189 | 15:31.88 to 15:38.88 | 7.0s | 22365-22533 | PC | The notes already in people's hands weren't in the fire. They just sat in drawers, worth almost nothing. | Hands hold notes in front of the bonfire. Cut to a drawer sliding open: grey notes lie inside. | Drawer slide |
| 190 | 15:38.88 to 15:41.21 | 2.3s | 22533-22589 | PC | The directory tried one last maneuver. | Directors huddle over a new plan sketch. A single lightbulb flickers on in paper. |  |
| 191 | 15:41.21 to 15:49.50 | 8.3s | 22589-22788 | DOC | In March 1796, it issued a new paper note, the Mandat territorial, redeemable for land at a fixed price without auction. | Mandat territorial note (public domain scan) beside a land deed. Arrow links them. Date stamp MARCH 1796. |  |
| 192 | 15:49.50 to 15:51.79 | 2.3s | 22788-22843 | PC | The public refused to be fooled twice. | Crowd crosses arms and turns their backs in unison. |  |
| 193 | 15:51.79 to 15:58.21 | 6.4s | 22843-22997 | MG | The Mandat lost most of its value within months, and in February 1797 the government cancelled it. | Mandat note melts as the calendar flips from March 1796 to February 1797. CANCELLED stamp slams. | Stamp thud |
| 194 | 15:58.21 to 16:02.17 | 4.0s | 22997-23092 | PC | France was left with no paper money anyone trusted. | Empty wallet opens: dust and a single moth. |  |
| 195 | 16:02.17 to 16:06.17 | 4.0s | 23092-23188 | PC | For the next few years, people bought and sold with coin and barter. | Market table with coins and goods swapping hands. A chicken exchanged for a coin purse. |  |
| 196 | 16:06.17 to 16:09.17 | 3.0s | 23188-23260 | PC | Then came the soldier who would clean up the wreckage. | Doorway at sunrise. A small man in a bicorne hat silhouetted in the light. | Door creak, orchestral swell |
| 197 | 16:09.17 to 16:16.00 | 6.8s | 23260-23424 | PNT | He'd first made his name in Paris in October 1795, when a young artillery officer named Napoleon Bonaparte | Public domain portrait of young Bonaparte. Date stamp OCT 1795. |  |
| 198 | 16:16.00 to 16:22.42 | 6.4s | 23424-23578 | PC | fired cannon into a royalist uprising and saved the convention the government owed him. | Cannons fire down a street, paper smoke clouds. Royalist crowd scatters. | Cannon boom |
| 199 | 16:22.42 to 16:25.12 | 2.7s | 23578-23643 | PC | And the army was starting to matter more than the assembly. | Balance scale tips from ASSEMBLY to ARMY. |  |
| 200 | 16:25.12 to 16:33.00 | 7.9s | 23643-23832 | PNT | In November 1799, the coup of 18 Brumaire made general Napoleon Bonaparte first consul of France. | Public domain painting of Bonaparte at Saint-Cloud. Date stamp 18 BRUMAIRE / NOV 1799. |  |
| 201 | 16:33.00 to 16:37.17 | 4.2s | 23832-23932 | PC | He'd come up through the army, and the army had lived off this money. | Soldiers receive pay in assignats. |  |
| 202 | 16:37.17 to 16:40.29 | 3.1s | 23932-24007 | PC | Contractors demanded metal, and soldiers went short. | Contractor pushes back the notes and holds out a hand for coin. A soldier's boot sole flaps open. |  |
| 203 | 16:40.29 to 16:44.50 | 4.2s | 24007-24108 | PC | Napoleon distrusted irredeemable paper for the rest of his career. | Napoleon silhouette, arms crossed, kicks a banknote into a paper sea. | Splash |
| 204 | 16:44.50 to 16:49.08 | 4.6s | 24108-24218 | DOC | On January 18th, 1800, he founded the Banque de France. | Founding statutes of the Banque de France, 1800 (public domain scan, Gallica). Slow push-in on the title. Date stamp JAN 18, 1800. |  |
| 205 | 16:49.08 to 16:53.62 | 4.5s | 24218-24327 | PC | Unlike John Law's royal bank, this one was built on capital from private shareholders. | Split-screen. Left: a crumbling Royal Bank of 1720. Right: shareholders pool coin into a sturdy new bank. |  |
| 206 | 16:53.62 to 17:00.88 | 7.2s | 24327-24501 | PC | Its notes could be redeemed on demand for gold or silver coin, and its lending was kept under tight control. | A note walks up to the counter and is handed coins. A padlock clicks on a ledger. | Lock click |
| 207 | 17:00.88 to 17:05.25 | 4.4s | 24501-24606 | PNT | Napoleon named Martin Michel Charles Gaudin as Minister of Finance. | Public domain portrait of Gaudin in a paper frame. Name card slides in. |  |
| 208 | 17:05.25 to 17:09.88 | 4.6s | 24606-24717 | MG | Gaudin spent nearly 15 years rebuilding the French tax system. | Timeline bar 1799 to 1814 fills. A sketch of tax offices builds on top. |  |
| 209 | 17:09.88 to 17:17.58 | 7.7s | 24717-24902 | PC | He built an administration of salaried, ranked officials, and brought back the indirect taxes the revolution had abolished. | Org chart pyramid of tax officials with ranks. Barrels and salt sacks drop beside it with price tags. |  |
| 210 | 17:17.58 to 17:22.21 | 4.6s | 24902-25013 | PC | For the first time in a decade, France could work out what it was owed and collect it, | Ledger totals fill in line by line. Coins drop into a chest. | Coin drop |
| 211 | 17:22.21 to 17:26.17 | 4.0s | 25013-25108 | PC | a government that can collect taxes doesn't need a printing press. | The printing press gets covered by a dust sheet. A padlock clicks shut. |  |
| 212 | 17:26.17 to 17:32.38 | 6.2s | 25108-25257 | DOC | On March 28, 1803, the Law of 7 Germinal, Year 11, created the franc germinal. | Law text on a decree page. A coin spins into focus. Date stamp MARCH 28, 1803. |  |
| 213 | 17:32.38 to 17:34.46 | 2.1s | 25257-25307 | PC | One franc was fixed by weight. | A coin on a balance scale. |  |
| 214 | 17:34.46 to 17:40.83 | 6.4s | 25307-25460 | MG | Five grams of silver, nine tenths pure, or 290.32 milligrams of pure gold. | Two scales. 5 g silver with 9/10 pure label. 290.32 mg gold. Equal-value tag between them. |  |
| 215 | 17:40.83 to 17:43.96 | 3.1s | 25460-25535 | MG | That put the two metals at a ratio of 15.5 to 1. | Ratio card: 15.5 : 1. Two coin stacks. |  |
| 216 | 17:43.96 to 17:49.67 | 5.7s | 25535-25672 | MG | The franc kept that definition for 111 years, apart from two suspensions of convertibility, | Timeline 1803 to 1914 with a flat line. Two small gaps highlighted. |  |
| 217 | 17:49.67 to 17:56.04 | 6.4s | 25672-25825 | MG | From 1848 to 1850, and from 1870 to 1878, | Gap labels grow: 1848-1850 and 1870-1878. |  |
| 218 | 17:56.04 to 17:58.92 | 2.9s | 25825-25894 | PC | it outlasted empires and republics alike, | A parade of regimes passes in order: emperor, king, republic, emperor, republic. The coin stays in the center unchanged. |  |
| 219 | 17:58.92 to 18:02.54 | 3.6s | 25894-25981 | ARC | and held until the First World War in 1914. | Real 1914 French mobilization footage or poster scan (public domain). Date stamp 1914. | Drum roll |
| 220 | 18:02.54 to 18:08.08 | 5.5s | 25981-26114 | PC | Napoleon paid for his campaigns with taxes and with indemnities taken from defeated states. | Map. Tax carts and chests from conquered cities flow into Paris. |  |
| 221 | 18:08.08 to 18:10.21 | 2.1s | 26114-26165 | PC | He never turned to the printing press. | The press sits under a dust sheet. Napoleon passes by without looking. |  |

## CLOSING & RESOLUTION

18:10.21 to 19:30.75 | 15 shots

| Shot | Time (start to end) | Dur | Frames | Type | Narration | Visual and motion | Overlay / SFX |
|---|---|---|---|---|---|---|---|
| 222 | 18:10.21 to 18:14.83 | 4.6s | 26165-26276 | MG | Twice in 75 years, France tried to print its way out of ruin. | Timeline 1720 and 1790 side by side. Two crumpled banknotes. |  |
| 223 | 18:14.83 to 18:23.33 | 8.5s | 26276-26480 | PC | In 1720, John Law told the public that paper was better than gold, because it was backed by the limitless potential of overseas trade. | Law portrait with ships and a Louisiana map behind him. A giant note floats above. |  |
| 224 | 18:23.33 to 18:28.75 | 5.4s | 26480-26610 | PC | In 1790, the revolutionary leaders told the public that this time was different, | Deputies hold a sign: THIS TIME IS DIFFERENT. |  |
| 225 | 18:28.75 to 18:33.96 | 5.2s | 26610-26735 | PC | because their paper was anchored to the soil of France. The collateral changed, | Ship icon swaps with a field icon under the same note. | Swap SFX |
| 226 | 18:33.96 to 18:35.67 | 1.7s | 26735-26776 | PC | the ending was identical. | Two ash piles, side by side, same shape. | Soft thud |
| 227 | 18:35.67 to 18:39.96 | 4.3s | 26776-26879 | PC | In both cases, the early notes brought a brief burst of relief. | Both notes glow golden for a second, then dim. |  |
| 228 | 18:39.96 to 18:44.21 | 4.2s | 26879-26981 | PC | In both, the politicians couldn't resist the ease of the printing press, | A wigged politician and a red-cap politician place hands on the same press lever. |  |
| 229 | 18:44.21 to 18:48.75 | 4.5s | 26981-27090 | PC | and the bill landed on ordinary citizens whose savings turned to ash. | A family holds a bill. Their savings jar crumbles into ash. |  |
| 230 | 18:48.75 to 18:53.17 | 4.4s | 27090-27196 | PC | This channel exists to track down the mechanics behind moments like this. | Noesis stickman character with a magnifying glass over a pile of banknotes. Channel name NOESIS on a paper tag. | Brand sting |
| 231 | 18:53.17 to 19:02.42 | 9.2s | 27196-27418 | PC | The financial crises that shaped civilization were rarely accidents. They were built by people who convinced themselves they'd found a way around basic arithmetic. | People build a ladder against a wall labeled ARITHMETIC. The wall keeps getting taller. |  |
| 232 | 19:02.42 to 19:09.12 | 6.7s | 27418-27579 | PC | If you want to understand how central banks and debt systems were built over the last 300 years, | Series card: THE INVISIBLE CARTEL. Timeline from 1694 through 1720 to the 1790s with episode chips 01, 02, 03. |  |
| 233 | 19:09.12 to 19:15.50 | 6.4s | 27579-27732 | PC | hit subscribe. We're uncovering the hidden economics behind the crises that shaped civilization. | Subscribe button in paper style, bell icon swings. | Bell ding |
| 234 | 19:15.50 to 19:21.00 | 5.5s | 27732-27864 | PC | The leaders of the French Revolution changed the calendar and executed their king. | Revolutionary calendar page and a king's crown on a pedestal. |  |
| 235 | 19:21.00 to 19:26.46 | 5.5s | 27864-27995 | PC | They put the guillotine in the public square to force their citizens to value their paper. | Square at dusk. Guillotine silhouette with a banknote pinned to its frame. |  |
| 236 | 19:26.46 to 19:30.75 | 4.3s | 27995-28098 | PC | Governments can execute shopkeepers, but they can't execute arithmetic. | A blade shadow sweeps over a giant equation. The equation stays untouched. Fade to parchment. End card: THE INVISIBLE CARTEL, Episode 03. | Final hit, 0.6s tail |
