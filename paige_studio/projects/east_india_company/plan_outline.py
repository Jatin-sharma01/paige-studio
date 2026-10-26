"""Writes plan.md (sign-off 1) for the East India Company video from the outline below and the aligned voice.

    python projects/east_india_company/plan_outline.py

Each row: first sentence number | scene type | what we see | pictures (file names from assets/requests.json).
Sentence numbers and times come from scratch/sentences.txt (python agents/builder/sentences.py east_india_company);
re-run both after the voice changes and the times follow. Scene types:
  K kinetic-hook   CH full-chapter-card   B full-broll-image   D full-document   G full-globe-map
  H host-painting  HC host-close-talk     ST host-stats-row    MC host-money-counter  CL host-checklist  TL host-life-timeline
  PP stage-paper-print   S2 stage-two-characters   CMP stage-compare
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
KINDS = {
    'K': 'kinetic / kinetic-hook', 'CH': 'full / full-chapter-card', 'B': 'full / full-broll-image', 'D': 'full / full-document',
    'G': 'full / full-globe-map', 'H': 'host / host-painting', 'HC': 'host / host-close-talk', 'ST': 'host / host-stats-row',
    'MC': 'host / host-money-counter', 'CL': 'host / host-checklist', 'TL': 'host / host-life-timeline',
    'PP': 'stage / stage-paper-print', 'S2': 'stage / stage-two-characters', 'CMP': 'stage / stage-compare',
}

CHAPTERS = {
    1: ('The Company with an Army (cold hook)', 0), 2: ('1600: Pepper and a Monopoly', 24), 3: ('Foothold: Surat, Madras, Bombay, Calcutta', 64),
    4: ('The Rival Company and the 1708 Merger', 112), 5: ('Bengal: The Richest Province', 151), 6: ('Calcutta, the Black Hole, the Conspiracy', 180),
    7: ('Plassey and the Payout', 232), 8: ('Buxar and the Diwani', 285), 9: ('Bengal Under the Company: The Famine of 1770', 333),
    10: ('1772: Too Big to Fail', 369), 11: ('Hastings, Burke and the Trial', 417), 12: ('Opium, Tea and the Road to War', 453),
    13: ('The End: 1813, 1857, 1874', 497),
}

ROWS = """
0 | B | Delhi, September 1803: the Company's army enters the city (picture, then the general's portrait) | battle_of_delhi_1803_print, gerard_lake_portrait
1 | B | Lake and the blind emperor Shah Alam II at the Red Fort; caption "Delhi, 1803" | lake_shah_alam_delhi_1803, shah_alam_ii_portrait
1@operated | PP | Richard Wellesley's portrait: Lake's orders came from the Governor-General in Calcutta | richard_wellesley_portrait
2 | K | One line on a plain screen: "That army belonged to a corporation." (corporation in the accent colour) |
3 | ST | Host beside two numbers: "about 200,000 soldiers (Dalrymple)" and "twice the regular British Army" | sepoy_infantry_company_army
6 | B | East India House, Leadenhall Street, London: the owners sit here | east_india_house_leadenhall_1800
7 | CL | Host beside a list that builds as she says it: signed treaties, minted coin, ran courts, built fortresses | company_rupee_coin_arcot
8 | B | The directors in their court room, quill pens and ledgers | east_india_house_court_room
10 | B | Map of India in 1805, the Company's territory shaded | map_india_1805_company_rule
11 | G | Globe turns to Bengal; pin on Plassey, June 1757 |
12 | B | Clive and Mir Jafar after Plassey (Hayman), then Clive's portrait | clive_mir_jafar_after_plassey_hayman, robert_clive_dance_portrait
13 | ST | Host beside three numbers: "about 3,000 men", "tens of thousands against", "about 24 lost" | sepoy_infantry_company_army
14 | B | A pepper plant (botanical plate): "It started in 1600 with pepper" | pepper_peppercorns_plate
15 | B | India in 1750, then in 1805: the map changes | map_india_1750_political, map_india_1805_company_rule
16 | K | "Collecting taxes by force was wildly lucrative." |
17 | K | "After 1765, tax collection replaced trade." |
18 | K | "Sovereign power became the core product." |
19 | B | London politicians: Lord North's portrait | lord_north_portrait_dance
21 | K | "Too big to fail", two centuries before the phrase |
22 | D | The Regulating Act of 1773, first page | regulating_act_1773_text
23 | HC | Host speaks to the viewer: "This is the story of how a company turned itself into a state" |
24 | CH | Chapter card "1600: Pepper and a Monopoly" over a pepper-harvest plate | pepper_harvest_linschoten
25 | B | Loading pepper sacks on a ship | pepper_sacks_loading_ship_dutch
26 | B | A Portuguese carrack under sail: the route round Africa was a secret | portuguese_carrack_print
28 | H | Host beside Linschoten's plate of Goa and the spice trade | linschoten_goa_spice_market
29 | B | Venice and the Rialto: merchants who marked up the price | venice_rialto_1500s
30 | G | Globe turns to Indonesia; pin on Bantam, Dutch fleets arrive in the 1590s |
31 | B | The Dutch fleet at Bantam, 1596; then the port of Bantam | dutch_first_fleet_bantam_1596, bantam_java_1600s_view
32 | B | Map of the Spice Islands: nutmeg, mace and cloves | map_spice_islands_moluccas_blaeu
33 | H | Host beside London in 1600 (Visscher): the merchants had had enough | london_1600_visscher_view
34 | D | The 1599 subscription list: about eighty merchants at Founders' Hall | joint_stock_subscription_list_1599
36 | PP | Elizabeth I's portrait as a paper print: "the royal charter, 31 December 1600" | elizabeth_i_armada_portrait
37 | D | The charter itself, first page, the company's full name highlighted | eic_royal_charter_1600
38 | B | Trade routes map: the monopoly east of the Cape of Good Hope | map_indian_ocean_trade_routes_1600s
40 | PP | Thomas Smythe's portrait: first governor | thomas_smythe_portrait
41 | MC | Host beside a counter: "about £70,000 from a few hundred merchants" |
42 | HC | Host explains: voyages were funded one at a time, shared profit or loss | east_indiaman_ship_painting
47 | B | February 1601: an Elizabethan galleon stands in for the Red Dragon | elizabethan_galleon_painting
48 | PP | James Lancaster's portrait | james_lancaster_portrait
50 | G | Globe: route London, round Africa, to Sumatra and Bantam |
51 | B | Pepper and a captured Portuguese ship: the first voyage's cargo | pepper_harvest_linschoten, east_indiamen_off_england_1700s
54 | K | "Two grim realities." Then: scurvy and fever killed dozens |
57 | B | The Dutch company's ships (Vroom) | voc_ships_vroom_painting
58 | B | The VOC's house in Amsterdam, then its monogram | voc_headquarters_amsterdam, voc_logo_flag_1600s
59 | CMP | Side by side: VOC "over £500,000" against the English "about £70,000" (about eight times) | voc_logo_flag_1600s, eic_coat_of_arms_1600s
60 | H | Host beside the Spice Islands map again, a different view: Dutch forts and a monopoly | map_spice_islands_moluccas_blaeu
63 | K | "They turned their eyes west, toward the Mughal Empire." |
64 | CH | Chapter card "Foothold" over Jahangir's portrait | jahangir_portrait_mughal
65 | B | Bichitr's painting: Jahangir with kings below him, James I among them | jahangir_preferring_sufi_to_kings_bichitr
67 | H | Host beside the Mughal court: the English looked like rough sailors | roe_jahangir_audience
68 | PP | James I's portrait: his gift was English wool | king_james_i_portrait
69 | G | Globe turns to Surat in Gujarat; pin on Swally Hole: "they needed to prove they were useful" |
70 | B | The Battle of Swally Hole, November 1612 | battle_of_swally_1612_painting
71 | B | Captain Thomas Best's ships in the fight (no portrait of him exists); caption "Best at Swally" | thomas_best_portrait
73 | B | Surat in the 1600s | surat_view_1600s
76 | H | Host beside the English factory house at Surat, after the 1613 decree | surat_english_factory_house
77 | PP | Sir Thomas Roe's portrait: first ambassador, 1615 | thomas_roe_portrait
80 | HC | Host paraphrases Roe's warning: keep to the sea, forts cost money |
84 | H | Host beside the English factory house at Surat: a "factory" was a warehouse | surat_english_factory_house
88 | B | Painted cotton (chintz) made for export | indian_chintz_palampore_1700s
90 | B | Dacca muslin and calico: weavers and a woman in muslin | dacca_muslin_painting, indian_company_school_weaver
92 | B | London's calico craze, a print of the 1700s | calico_craze_london_print
93 | H | Host beside villagers at work: printers, weavers, silver advanced to middlemen | indian_company_school_weaver
96 | K | "The company abandoned Roe's rule against fortresses." |
97 | G | Globe turns to the Coromandel Coast; pin on Madras, 1639 |
98 | B | A plan of Fort St George and Madras | madras_plan_1700
100 | PP | Catherine of Braganza's portrait: Bombay came in her dowry | catherine_of_braganza_portrait
101 | G | Globe turns to Bombay on India's west coast |
102 | B | Map of the island of Bombay, seven marshy islands | bombay_island_1670s_map
103 | PP | Charles II's portrait: he leased Bombay for a token rent | charles_ii_portrait_wright
104 | B | Bombay Castle and its harbour | bombay_castle_1700s_view
105 | G | Globe turns to the Hooghly delta in Bengal |
106 | B | Job Charnock's tomb in Calcutta; caption "1690, according to company records" | job_charnock_mausoleum_calcutta
107 | B | Fort William and Calcutta, 1754 | fort_william_calcutta_van_ryne_1754
108 | G | Three pins: Madras, Bombay, Calcutta, "three footholds by 1700" |
110 | K | "They were still trading posts." |
111 | B | India in 1750 as the Mughal centre cracks | map_india_1750_political
112 | CH | Chapter card "The Rival Company and the 1708 Merger" over the old East India House | east_india_house_1700s_engraving
113 | B | Change Alley: merchants outside the monopoly lobby | exchange_alley_london_print
115 | B | An interloper's armed ship | interloper_ship_pirate_painting
117 | PP | Thomas Pitt's portrait: interloper | thomas_pitt_kneller_portrait
118 | B | Old Sarum from the air: the "rotten borough" he bought, about 1690 | old_sarum_aerial_photo
119 | B | The diamond Pitt bought years later (410 carats) | pitt_regent_diamond_louvre
120 | B | London coffee houses, Change Alley | exchange_alley_london_print
122 | PP | Sir Josiah Child's portrait | josiah_child_portrait
124 | MC | Host beside a counter: "10,000 guineas in gold" for James II | james_ii_portrait
125 | B | William of Orange lands at Torbay, 1688 | glorious_revolution_william_landing
127 | PP | William III's portrait | william_iii_portrait
128 | PP | The Duke of Leeds' portrait: impeached in 1695 | duke_of_leeds_osborne_portrait
129 | B | The Royal Exchange: 1698, the king needs two million pounds | royal_exchange_london_1700
132 | D | The 1698 Act that created the New Company | new_company_east_india_1698_act
133 | S2 | Two merchants from rival companies outbid each other over a bolt of cloth | exchange_alley_london_print
135 | K | "Both corporations bought parliamentary seats." |
136 | K | "The cutthroat competition was bleeding both balance sheets dry." |
138 | PP | Godolphin's portrait: the arbitrator, 1708 | godolphin_kneller_portrait
139 | D | The 1708 award that merged the two companies | united_company_loan_treasury_1708
140 | B | The arms of the United Company | eic_arms_later_1700s
141 | B | The Bank of England in the early 1700s | bank_of_england_1700s_threadneedle
142 | MC | Host beside a counter: "£3.2 million to the Treasury at 5 percent" |
144 | CMP | Side by side: what the Company needs from Parliament / what Parliament needs from the Company | eic_arms_later_1700s, bank_of_england_1700s_threadneedle
148 | K | "The alliance made the company an engine of state finance." |
151 | CH | Chapter card "Bengal: The Richest Province" over the Nawabs' palace at Murshidabad | murshidabad_palace_hazarduari
152 | B | Map: Bengal in the Mughal world | map_india_1750_political
153 | ST | Host beside "about a quarter of world output (Maddison's estimate)" | bengal_rice_fields_company_school
154 | B | Rice harvest on the Ganges delta | bengal_rice_fields_company_school
155 | B | Dacca, then fine muslin | dacca_city_view_1790, dacca_muslin_painting
156 | K | "The silver problem": Britain sold little India wanted |
157 | B | Silver coins shipped to Bengal | company_rupee_coin_arcot
159 | G | Globe: Hooghly river pins for Chandernagore, Chinsurah and Calcutta |
160 | B | Chandernagore (French) and Chinsurah (Dutch) factories | chandernagore_french_factory, chinsurah_dutch_factory
161 | K | "The political order protecting that wealth was beginning to crumble." |
162 | PP | Aurangzeb's portrait: died in 1707 | aurangzeb_portrait_bichitr
164 | B | Mughal succession wars, then Nadir Shah sacks Delhi, 1739 | nadir_shah_sack_of_delhi_1739
165 | B | The Peacock Throne carried off; Nadir Shah's portrait | peacock_throne_painting, nadir_shah_portrait
166 | H | Host beside the map: India breaks into regions | map_india_1750_political
167 | B | Murshidabad, the Nawabs' capital | murshidabad_palace_hazarduari
168 | PP | Murshid Quli Khan and Alivardi Khan, two portraits | murshid_quli_khan_portrait, alivardi_khan_portrait
169 | B | The Jagat Seths' house at Murshidabad | jagat_seth_house_murshidabad
170 | B | Bankers and moneychangers (shroffs) in Bengal | jagat_seth_bankers_painting
171 | HC | Host: "the Bank of England of Bengal" (attributed to Dalrymple) |
174 | K | The beehive saying, attributed to Dalrymple |
175 | B | Ships on the Hooghly | hooghly_river_ships_daniell
177 | K | "April 1756: eighty-year-old Alivardi Khan dies." |
178 | PP | Siraj ud-Daulah's portrait, age 23 | siraj_ud_daulah_portrait
179 | K | "The delicate peace ... vanished within months." |
180 | CH | Chapter card "Calcutta, the Black Hole, the Conspiracy" over Fort William | fort_william_calcutta_van_ryne_1754
181 | B | The English factory at Cossimbazar, near Murshidabad | cossimbazar_english_factory
182 | K | "Siraj had good reason to suspect the British." |
184 | B | Company servants and private trade: dastak passes sold | company_servants_private_trade_print
187 | K | Krishna Das flees to Calcutta; the council shelters him |
188 | B | Old Fort William, 1750s | calcutta_old_fort_view_1750s
189 | B | The plan of Fort William as Governor Drake's council argues (no portrait of Drake exists) | calcutta_fort_william_plan_1756
191 | G | Globe: Siraj's march from Murshidabad down the Hooghly to Calcutta, June 1756 |
192 | B | Plan of Fort William at the siege | calcutta_fort_william_plan_1756
193 | B | The capture of Calcutta, 1756 | siege_of_calcutta_1756_painting
196 | K | "Drake made a shameful choice." |
197 | B | Ships on the Hooghly as the governor sails away | hooghly_british_ships_calcutta_1757
198 | PP | John Zephaniah Holwell's portrait | holwell_portrait
200 | K | "Holwell raised a white flag." |
202 | B | The Black Hole of Calcutta (19th-century engraving) | black_hole_calcutta_engraving
203 | ST | Host beside "Holwell: 146 held, 123 died"; "Historians: doubted" |
204 | H | Host beside the Holwell monument | black_hole_monument_calcutta
205 | D | Title page of Holwell's narrative | holwell_narrative_title_page
206 | G | Globe: Madras to Calcutta, the relief fleet |
207 | PP | Robert Clive's portrait, age 31 | clive_young_portrait_1750s
208 | PP | Admiral Charles Watson's portrait | admiral_watson_portrait
209 | B | British ships on the Hooghly, January 1757 | hooghly_british_ships_calcutta_1757
210 | B | Capture of Chandernagore, March 1757 | capture_of_chandernagore_1757_serres
211 | D | The Treaty of Alinagar | treaty_of_alinagar_1757
212 | K | "Clive had no intention of keeping the peace." |
216 | PP | Mir Jafar's portrait | mir_jafar_portrait
217 | B | The Jagat Seths' house again, a different view | jagat_seth_house_murshidabad
219 | K | "The Jagat Seths offered the company extensive credit" (attributed to Dalrymple) |
221 | PP | Omichund's portrait: the go-between | omichund_amir_chand_portrait
223 | MC | Host beside a counter: "3 million rupees" |
225 | CMP | Two treaties: red paper (promises Omichund) / white paper (the real terms) | treaty_clive_mir_jafar_1757
228 | K | "Clive had Watson's signature forged." |
229 | S2 | Omichund is shown the red treaty and smiles; Clive's clerk watches | treaty_clive_mir_jafar_1757
230 | H | Host: British officers and Indian financiers against a young ruler | mir_jafar_portrait
231 | G | Globe: Calcutta north to Murshidabad, spring 1757 |
232 | CH | Chapter card "Plassey and the Payout" over the battle painting | plassey_battle_painting
233 | B | Plassey battle painting | plassey_battle_painting
234 | ST | Host beside "about 3,000 men" and "tens of thousands" | robert_clive_dance_portrait
235 | B | The Nawab's cavalry | mir_madan_or_nawab_cavalry
236 | PP | Clive's portrait | robert_clive_dance_portrait
237 | B | Clive's council of war | clive_council_of_war_plassey
238 | K | "He sat alone in a mango grove for an hour." |
239 | B | Clive at Plassey (19th-century painting) | plassey_battle_plan_orme
241 | B | Clive at Plassey (19th-century painting) | clive_at_plassey_painting
243 | K | "At noon, a monsoon storm broke." |
245 | S2 | Company gunners drag tarpaulins over the powder; the Nawab's gunners have none | clive_at_plassey_painting
248 | B | Cavalry charge across the mud | mir_madan_or_nawab_cavalry
250 | K | "Canister shot at point-blank range." |
252 | PP | Siraj's portrait: "Siraj panicked" | siraj_ud_daulah_portrait
253 | S2 | Siraj puts his turban at Mir Jafar's feet; Mir Jafar bows and does nothing | mir_jafar_portrait
257 | B | Siraj flees and is captured | siraj_ud_daulah_flight_capture
259 | ST | Host beside "about 24 killed" against "about 500" | plassey_battle_painting
261 | K | "Through treachery and a rainstorm, Clive had conquered Bengal." |
263 | B | Mir Jafar installed as Nawab | mir_jafar_installed_nawab_painting
264 | MC | Host beside a counter: "22 million rupees" |
265 | CL | Host beside the shares of the 22 million: company costs, merchants' losses, prize money | treaty_clive_mir_jafar_1757
267 | B | Murshidabad palace; Clive reportedly wrote it equalled London | murshidabad_palace_hazarduari
268 | B | Treasure: jewels and coin | murshidabad_treasury_jewels_mughal
269 | ST | Host beside "Contemporaries: several million pounds" and "Modern: about 17 to 20 million rupees" | silver_rupee_murshidabad_mint
270 | B | Boats on the Hooghly carrying silver down to Calcutta | boats_laden_hooghly_silver_daniell
271 | B | Calcutta boom: a Company servant's house | calcutta_boom_nabob_house
272 | MC | Host beside a counter: "about £200,000 in cash, then a £27,000 a year jagir" | clive_jagir_grant_1759_document
274 | B | Clive before the Commons, 1773; "astonished at my own moderation" (reportedly) | clive_before_commons_inquiry_1773
275 | PP | Omichund's portrait again | omichund_amir_chand_portrait
277 | S2 | Omichund is told the red paper was a trick and faints | treaty_clive_mir_jafar_1757
279 | B | A Company gomastah and weavers | bengal_weavers_flogged_company_gomasta
280 | B | Company servants in the private trade | company_servants_private_trade_print
282 | B | Bengal's weavers | indian_weavers_village_1700s
283 | K | "The political master of eastern India." |
285 | CH | Chapter card "Buxar and the Diwani" over Mir Qasim's portrait | mir_qasim_portrait
288 | B | Jewels and plate sold to pay the Company | murshidabad_treasury_jewels_mughal
290 | G | Globe: Murshidabad to Munger in Bihar |
291 | B | Munger fort | munger_fort_photo
293 | B | Mir Qasim's drilled infantry | mir_qasim_army_european_drill
294 | K | "The breaking point arrived over internal trade." |
295 | B | Grain merchants (banias) | bengal_grain_merchants_baniya_painting
297 | K | "In 1763 he abolished all internal customs duties for everyone." |
299 | B | Patna, 1763 | patna_massacre_1763_print
301 | G | Globe: flight to Awadh |
303 | PP | Shuja-ud-Daulah's and Shah Alam II's portraits | shuja_ud_daula_portrait_kettle, shah_alam_ii_portrait
304 | ST | Host beside "about 40,000 against about 7,000" | buxar_battle_map_plan
305 | B | The Battle of Buxar, 22 October 1764 | buxar_battle_painting
306 | PP | Major Hector Munro's portrait | hector_munro_portrait
307 | B | Plan of Buxar | buxar_battle_map_plan
309 | K | "Buxar was far more decisive than Plassey." |
312 | G | Globe: Allahabad, August 1765 |
313 | B | Allahabad Fort | allahabad_fort_photo
314 | B | Benjamin West's painting: Shah Alam II grants the Diwani to Clive | shah_alam_ii_with_clive_allahabad
316 | MC | Host beside a counter: "26 lakh rupees a year (about £260,000)" |
317 | D | The farman of 1765 with "Diwani" highlighted, then the Treaty of Allahabad's text | diwani_farman_1765, treaty_of_allahabad_1765_text
318 | B | Map of Bengal, Bihar and Orissa, 1765, "about 20 million people" | map_bengal_bihar_orissa_1765
319 | CMP | On whiteboard: the Nawab keeps justice and police and has no money / the Company takes the revenue and has no duties | eic_arms_later_1700s
322 | HC | Host explains the old Mughal split: Nazim and Diwan |
325 | K | "This was the decisive turning point." |
326 | K | "After 1765 the company no longer needed to export silver." |
327 | B | A zamindar collecting land revenue | revenue_collection_zamindar_company_school
329 | B | Sepoys paid from Bengal taxes | sepoy_infantry_company_army
330 | K | "The flow of centuries had reversed." |
332 | K | "A sovereign landlord extracting imperial tribute." |
333 | CH | Chapter card "Bengal Under the Company: The Famine of 1770" over a monsoon sky | monsoon_clouds_india_painting
334 | B | A Bengal village grain store | bengal_village_granary_painting
336 | K | "Those safety buffers no longer existed." |
337 | B | The Company's revenue board | company_diwan_court_calcutta_1770
338 | B | The Calcutta council chamber | calcutta_council_chamber_1770s
340 | K | "Peasant families were living on the edge of survival." |
341 | B | Monsoon sky that fails | monsoon_clouds_india_painting
342 | B | An abandoned village overgrown (stands in for the famine; no pictures of it exist) | bengal_jungle_overgrown_ruins_daniell
343 | K | "Rivers were choked with unburied corpses." (plain text only) |
345 | K | "Starving mothers offering their children for sale." (plain text only) |
346 | B | Map of Birbhum and Purnea | map_bengal_districts_birbhum_purnea
347 | K | "The loss of life was severe." |
348 | ST | Host beside "estimates: 1 to 10 million" and "Hastings, 1772: about one third of Bengal" | warren_hastings_lemuel_abbott
349 | D | Hastings's 1772 letter to the directors | hastings_letter_to_directors_1772
351 | K | "Historians also debate how much responsibility the Company bore." |
352 | B | The failed monsoon: ripe paddy that never filled | bengal_rice_harvest_ripe_paddy
355 | B | Famine relief that never came; Becher's warnings to the Calcutta council | bengal_village_granary_painting, richard_becher_or_murshidabad_resident
358 | B | Grain merchants again: speculation charged by critics | bengal_grain_merchants_baniya_painting
360 | B | The land tax, collected from the cultivators | revenue_collection_zamindar_company_school
361 | H | The Writers' Buildings, Calcutta, where Cartier and the council sat (no portrait of him exists) | calcutta_council_chamber_1770s
363 | ST | Host beside "1771 revenue at least as high as before" | company_diwan_court_calcutta_1770
366 | B | Jungle where villages stood | bengal_jungle_overgrown_ruins_daniell
368 | D | Hunter's "Annals of Rural Bengal": a third of the land fallow | hunter_annals_famine_chapter, hunter_annals_rural_bengal_title
369 | CH | Chapter card "1772: Too Big to Fail" over the directors | east_india_house_1770s_directors
370 | B | The Company's court room | east_india_house_court_room
372 | MC | Host beside a counter: "£400,000 a year to the Treasury" |
373 | MC | Host beside a counter: "12.5 percent dividend" |
375 | CL | Host beside what drained the cash: Mysore war / the Treasury fee / the dividend | east_india_house_1770s_directors
376 | PP | Hyder Ali's portrait, then the first Mysore war | hyder_ali_portrait, first_mysore_war_painting
377 | B | East India House; then tea being packed, for the unsold stock | leadenhall_street_warehouses_tea, tea_chests_loading_canton
378 | K | "In June 1772, the house of cards collapsed." |
379 | B | A 1772 print of fashionable speculators (the Macaroni dressing room), for Fordyce and his bank | alexander_fordyce_banker
380 | B | A British print of the 1772 panic | credit_crisis_1772_london_caricature
382 | K | "Credit froze across Europe." |
383 | B | The Bank of England in the 1770s | bank_of_england_1770s_view
384 | MC | Host beside a counter: "over £1 million short" |
386 | K | "The world's most powerful corporation was bankrupt." |
387 | PP | Lord North's portrait: the directors apply for a loan | lord_north_portrait_dance
390 | B | The Bank of England: what ministers feared | bank_of_england_1770s_view
391 | K | "The company had become too big to fail." |
392 | PP | General Burgoyne's portrait: the Commons investigates | burgoyne_portrait_reynolds
394 | K | "The company could not be allowed to fail." |
396 | MC | Host beside a counter: "about £1.5 million loan, spring 1773" | regulating_act_1773_text
399 | CL | The Regulating Act: Governor-General of Bengal / council of four / Supreme Court in Calcutta | regulating_act_1773_text
402 | D | The Tea Act, royal assent 10 May 1773 | tea_act_1773_text
403 | B | The Company's tea sold to America | east_india_house_1770s_directors, tea_chests_loading_canton
404 | CMP | American merchants and smugglers (Dutch tea) / the Company's tea | colonial_boycott_tea_broadside_1773
405 | K | "Ministers assumed colonists would welcome cheaper tea." |
407 | D | A Boston broadside against the Company's tea | colonial_boycott_tea_broadside_1773
409 | G | Globe: Boston, New York, Philadelphia pins |
410 | PP | Samuel Adams' portrait | samuel_adams_copley_portrait
411 | B | Old South Meeting House; then the harbour map | old_south_meeting_house_1770s, boston_harbor_1770s_map
413 | B | The Boston Tea Party, 16 December 1773 (Currier) | boston_tea_party_currier_1846
414 | ST | Host beside "342 chests" and "over 45 tons of tea" | boston_tea_party_sartain_1846
415 | B | A tea chest from the night (museum photo), then "The Bostonians Paying the Excise-Man" | tea_chest_east_india_company_1773, bostonians_paying_excise_man_1774
416 | K | "The corporate bailout ignited the rebellion that would split the empire." |
417 | CH | Chapter card "Hastings, Burke and the Trial" over Hastings' portrait | hastings_reynolds_portrait_1766
418 | B | Hastings as Governor-General | hastings_governor_general_calcutta_painting
419 | K | "He arrived at seventeen as an obscure clerk." |
421 | B | The Calcutta council chamber | calcutta_council_chamber_1770s
422 | K | "Hastings governed under impossible pressure." |
424 | PP | Philip Francis's portrait | philip_francis_portrait
425 | B | The duel, August 1780 | hastings_francis_duel_print
427 | H | Host beside India in the 1780s: French and Maratha threats | map_india_1750_political
428 | K | "He extorted heavy subsidies from Indian rulers." |
429 | B | Benares and Chait Singh | chait_singh_benares_ghats_daniell
430 | PP | Asaf-ud-Daula and the Begums' Faizabad | asaf_ud_daula_portrait, begums_of_awadh_faizabad_print
431 | K | "In London, these actions provoked outrage." |
432 | PP | William Pitt the Younger's portrait | pitt_the_younger_hoppner
433 | D | Pitt's India Act, 1784; the Board of Control | pitts_india_act_1784_text, board_of_control_dundas_portrait
435 | K | "When Hastings returned in 1785, his enemies were waiting." |
436 | PP | Edmund Burke's portrait | edmund_burke_reynolds_portrait
439 | D | Burke's articles of charge | burke_charges_hastings_printed_1786
440 | B | The trial in Westminster Hall, February 1788 | trial_of_warren_hastings_westminster_hall
441 | B | Westminster Hall | westminster_hall_interior_1790
442 | K | "Four days of speeches." |
443 | PP | Hastings's portrait: his defence | hastings_reynolds_portrait_1766
446 | PP | Fox and Sheridan | charles_james_fox_portrait, sheridan_reynolds_portrait
448 | B | A caricature of the impeachment | gillray_hastings_caricature
449 | K | "Seven exhausting years." |
451 | K | "April 1795: acquitted on all charges." |
452 | B | Daylesford, Hastings's home | daylesford_house_hastings
453 | CH | Chapter card "Opium, Tea and the Road to War" over the Canton factories | canton_thirteen_factories_painting
454 | B | Tea cultivation in China | chinese_tea_plantation_export_painting
455 | B | Packing tea at Canton | tea_chests_loading_canton
456 | B | The Canton waterfront | canton_waterfront_ships_export_painting
457 | K | "The Chinese Emperor wanted nothing Britain had to sell." |
460 | K | "Tons of British silver poured into Canton." |
462 | K | "The directors found their answer in the poppy fields of Bengal." |
463 | B | Poppy fields at Patna; a botanical plate | opium_poppy_field_patna, opium_poppy_botanical_plate
464 | G | Globe: Patna, Benares and Ghazipur pins |
466 | B | The opium factory at Patna | patna_opium_factory_sherwill
467 | B | Chests stacked at Patna | opium_chests_stacking_patna
468 | ST | Host beside "about 140 pounds a chest" | ghazipur_opium_factory_print
469 | K | "Selling opium in China was illegal." |
470 | TL | Host beside a short timeline: 1796 ban, 1800 ban again |
471 | D | A Calcutta opium sale notice | opium_auction_calcutta_notice
475 | CL | On whiteboard: how the fiction worked: Company auctions in Calcutta / country traders sail to China / middlemen distribute | opium_auction_calcutta_notice
476 | B | An opium clipper | opium_clipper_huggins_painting
477 | B | Lintin Island receiving ships | lintin_island_opium_receiving_ships
479 | ST | Host beside "4,000 chests (1800) to over 40,000 (1839)" | opium_smoking_den_china_engraving
481 | K | "The economic flow reversed." |
483 | CL | On whiteboard: opium to China / silver to India / tea to London | tea_chests_loading_canton
485 | K | "By 1839 the Qing court had to act." |
486 | PP | Lin Zexu and the Daoguang Emperor | lin_zexu_portrait, daoguang_emperor_portrait
487 | D | Lin's letter to Queen Victoria | lin_letter_to_queen_victoria_1839
489 | B | The blockade of the factories at Canton | canton_thirteen_factories_painting
490 | ST | Host beside "more than 20,000 chests" and "over 1,000 tons" | lin_zexu_portrait
491 | B | Lin Zexu destroys the opium at Humen, June 1839 | lin_zexu_opium_destruction_humen
492 | K | "British merchants screamed for war." |
493 | PP | Lord Palmerston; the Nemesis | palmerston_portrait, nemesis_destroying_junks_duncan_1843
494 | B | The First Opium War | first_opium_war_painting_chuenpi
495 | B | The Treaty of Nanjing, 1842: signing, ports map, Hong Kong | treaty_of_nanjing_signing_platt, map_treaty_ports_china_1842, hong_kong_1840s_view, treaty_of_nanjing_document
496 | K | "The trade built on the Company's Bengal opium monopoly led to war." |
497 | CH | Chapter card "The End: 1813, 1857, 1874" over Haileybury | haileybury_east_india_college
498 | B | East India House, Manchester's attack on the monopoly | east_india_house_leadenhall_1800
499 | TL | Host beside a timeline: 1813, 1833, 1857, 1858, 1874 |
500 | D | The Charter Act of 1833 | charter_act_1833_text
501 | K | "After 1833 the company stopped trading altogether." |
502 | B | The court room, an administrative board now | east_india_house_court_room
503 | MC | Host beside a counter: "10.5 percent a year, from Indian taxes" |
504 | K | "A large army, a large part of India, and it was operating on borrowed time." |
505 | K | "The explosion arrived in May 1857." |
506 | B | Map of the states annexed by Dalhousie | map_doctrine_of_lapse_annexations
507 | PP | Lord Dalhousie's portrait | dalhousie_portrait
509 | B | The Enfield rifle and its paper cartridge | enfield_p1853_rifle_cartridge
510 | K | "Cow fat offensive to Hindus, pig fat offensive to Muslims." |
512 | B | Sepoys at Meerut mutiny on 10 May 1857 and march to Delhi | meerut_1857_mutiny_print
513 | PP | Bahadur Shah Zafar's portrait | bahadur_shah_zafar_portrait
514 | B | Map of 1857: where the rebellion spread | map_india_1857_company_rule
516 | B | Lucknow's Residency and Cawnpore | lucknow_residency_ruins_beato, cawnpore_1857_print
517 | B | The storming of the Kashmiri Gate | delhi_1857_kashmiri_gate_assault
518 | H | Host beside Humayun's Tomb: the emperor is captured | hodson_captures_bahadur_shah, humayuns_tomb_delhi_photo
519 | B | Delhi after the siege | delhi_1857_ruins_beato_photo
520 | B | Sikh and Gurkha regiments | sikh_gurkha_regiments_1857
521 | K | "The rebellion sealed the company's fate." |
523 | D | The Government of India Act, August 1858 | government_of_india_act_1858_text
524 | D | Queen Victoria's 1858 proclamation | queen_victoria_proclamation_1858
525 | B | The Raj replaces the Company: British India under the Crown | british_raj_india_map_1893
526 | B | Victoria, Empress of India, 1876 and 1877 | queen_victoria_empress_of_india_1877
527 | B | East India House demolished, 1861 | east_india_house_demolition_1861
528 | D | June 1874: the Company dissolved | east_india_company_dissolution_1874_times
529 | K | "The Times reportedly marked the dissolution ..." |
530 | HC | Host: the name was bought in 2010 and is now a London shop |
531 | HC | Host looks at the viewer; the subscribe line, then a short wave |
"""


def load_sentences():
    out = {}
    for line in (HERE / 'scratch' / 'sentences.txt').read_text(encoding='utf8').splitlines():
        m = re.match(r'\s*(\d+)\s+([\d.]+)\s+(.*)', line)
        if m:
            out[int(m.group(1))] = (float(m.group(2)), m.group(3))
    return out


def clock(t):
    return f'{int(t // 60)}:{int(t % 60):02d}'


def main():
    sents = load_sentences()
    words = json.loads((HERE / 'audio' / 'voice.tight.words.json').read_text(encoding='utf8'))
    end = float(words[-1]['end'])
    requests = json.loads((HERE / 'assets' / 'requests.json').read_text(encoding='utf8'))['requests']
    names = {r['name'] for r in requests}
    norm = lambda w: re.sub(r'[^a-z]', '', w.lower())
    problems = []
    rows = []
    for line in ROWS.strip().splitlines():
        s, kind, what, assets = [p.strip() for p in line.split('|', 3)]
        num, _, anchor = s.partition('@')
        rows.append((int(num), kind, what, [a.strip() for a in assets.split(',') if a.strip()], anchor))

    def start_of(s, anchor):
        t0 = sents[s][0]
        if not anchor:
            return t0, ' '.join(sents[s][1].split()[:7])
        for k, w in enumerate(words):
            if w['start'] >= t0 - 0.05 and norm(w['word']) == norm(anchor):
                return w['start'], ' '.join(x['word'] for x in words[k:k + 7])
        problems.append(f'sentence {s}: word {anchor} not found')
        return t0, ''

    for i, (s, kind, what, assets, anchor) in enumerate(rows):
        if kind not in KINDS:
            problems.append(f'unknown type {kind} at sentence {s}')
        if s not in sents:
            problems.append(f'no sentence {s}')
        if i and s < rows[i - 1][0]:
            problems.append(f'sentence {s} is before the previous row')
        if i and s == rows[i - 1][0] and not anchor:
            problems.append(f'sentence {s} starts two scenes; give the second a word anchor like {s}@word')
        for a in assets:
            if a not in names:
                problems.append(f'sentence {s}: no request named {a}')
    for i in range(3, len(rows)):
        if len({r[1] for r in rows[i - 3:i + 1]}) == 1:
            problems.append(f'four {rows[i][1]} scenes in a row ending at sentence {rows[i][0]}')
    if problems:
        sys.exit(chr(10).join(problems))

    # 1. scenes with times
    scenes = []
    for i, (s, kind, what, assets, anchor) in enumerate(rows):
        t0, first = start_of(s, anchor)
        t1 = start_of(rows[i + 1][0], rows[i + 1][4])[0] if i + 1 < len(rows) else end
        ch = max(k for k, v in CHAPTERS.items() if v[1] <= s)
        scenes.append({'s': s, 't0': t0, 't1': t1, 'kind': kind, 'what': what, 'assets': assets, 'first': first, 'ch': ch, 'cont': False, 'anchor': anchor})

    # 2. cut long scenes: at most 6.5 s in the opening 90 s, 13 s elsewhere, so the picture or the line changes
    starts = sorted((v[0], k) for k, v in sents.items())
    out = []
    for sc in scenes:
        dur = sc['t1'] - sc['t0']
        limit = 6.5 if sc['t0'] < 90 else 12
        if dur <= limit or sc['kind'] == 'CH':
            out.append(sc)
            continue
        per = 6.0 if sc['t0'] < 90 else 9.5
        inside = [(t, n) for t, n in starts if sc['t0'] + 1.5 < t < sc['t1'] - 1.5]
        cuts, part_start = [], sc['t0']
        for i, (t, n) in enumerate(inside):
            nxt = inside[i + 1][0] if i + 1 < len(inside) else sc['t1']
            if t - part_start >= per or nxt - part_start > 13.5:
                cuts.append((t, n))
                part_start = t
        cuts = sorted(set(cuts))
        bounds = [(sc['t0'], None)] + cuts
        pics = sc['assets']
        for j, (bt, bn) in enumerate(bounds):
            nxt = bounds[j + 1][0] if j + 1 < len(bounds) else sc['t1']
            if j == 0:
                out.append({**sc, 't1': nxt})
                continue
            kind = sc['kind']
            what = sc['what']
            if kind == 'K':
                what = 'Next line on screen: "' + ' '.join(sents[bn][1].split()[:9]) + '..."'
            elif kind in ('B', 'PP', 'H'):
                what = 'Continues: ' + ('the next picture' if len(pics) > j else 'a slow second view of the same picture, or a mark drawn on it') + f' ({sc["what"][:60]})'
            else:
                kind = 'H' if pics else 'HC'
                what = f'Host beside the picture while she goes on ({sc["what"][:60]})'
            extra = [pics[j]] if len(pics) > j else (pics[-1:] if pics else [])
            out.append({'s': bn, 't0': bt, 't1': nxt, 'kind': kind, 'what': what, 'assets': extra, 'first': ' '.join(sents[bn][1].split()[:7]), 'ch': sc['ch'], 'cont': True, 'anchor': ''})
    scenes = out

    used = {a for sc in scenes for a in sc['assets']}
    unused = sorted(names - used)
    lines = []
    last_ch = 0
    long_left = []
    for i, sc in enumerate(scenes, 1):
        if sc['ch'] != last_ch:
            lines.append(f"| | | | **Chapter {sc['ch']}: {CHAPTERS[sc['ch']][0]}** | | |")
            last_ch = sc['ch']
        lines.append(f"| s{i:03d} | {clock(sc['t0'])} | {sc['first']}... | {KINDS[sc['kind']]} | {sc['what']} | {', '.join(sc['assets']) or '-'} |")
        if sc['t1'] - sc['t0'] > 14 and sc['kind'] != 'CH':
            long_left.append((f's{i:03d}', round(sc['t1'] - sc['t0'], 1)))
    per = {}
    for r in requests:
        per.setdefault(r['chapter'], [0, 0, 0])
        per[r['chapter']][0] += 1
        per[r['chapter']][1] += r['name'] in used
        per[r['chapter']][2] += r['use'] != 'image'
    nl = chr(10)
    header = '| Chapter | Requested | Used in the plan | Maps and documents among them |' + nl + '|---|---|---|---|'
    assets_table = header + nl + nl.join(f'| {c} | {a} | {b} | {d} |' for c, (a, b, d) in per.items())
    kinds = {}
    for sc in scenes:
        kinds[sc['kind']] = kinds.get(sc['kind'], 0) + 1
    n = len(scenes)
    stats = ', '.join(f'{k} {v}' for k, v in sorted(kinds.items(), key=lambda kv: -kv[1]))
    plan = (HERE / 'plan_head.md').read_text(encoding='utf8')
    plan = plan.replace('{{SCENE_COUNT}}', str(n)).replace('{{AVG}}', f'{end / n:.1f}').replace('{{STATS}}', stats)
    plan = plan.replace('{{LONG}}', ', '.join(f'{a} ({b} s)' for a, b in long_left) or 'none')
    table = '| Id | Time | Narration (first words) | Layout / template | What we see | Pictures |' + nl + '|---|---|---|---|---|---|' + nl + nl.join(lines)
    plan = plan.replace('{{GLOBES}}', str(kinds.get('G', 0))).replace('{{SCENES}}', table).replace('{{ASSETS}}', assets_table)
    plan = plan.replace('{{UNUSED}}', f'{len(unused)} of {len(names)}' + (': ' + ', '.join(unused) if unused else ''))
    (HERE / 'plan.md').write_text(plan, encoding='utf8')
    print(f'{n} scenes, average {end / n:.1f} s, {len(unused)} requests unused; still over 14 s: {long_left}')
    return scenes


if __name__ == '__main__':
    main()
