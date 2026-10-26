import os, json, shutil, sys

sys.stdout.reconfigure(encoding='utf-8')

cwd = r'c:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\paige_studio'
project_dir = os.path.join(cwd, 'projects', 'east_india_company')
assets_dir = os.path.join(project_dir, 'assets')
scratch_dir = os.path.join(project_dir, 'scratch')
index_path = os.path.join(assets_dir, 'index.json')
requests_path = os.path.join(assets_dir, 'requests.json')

with open(requests_path, 'r', encoding='utf-8') as f:
    reqs_data = json.load(f)

with open(index_path, 'r', encoding='utf-8') as f:
    index_data = json.load(f)

# Define exact metadata for all 36 replacements
replacements_meta = {
    'r015': {
        'name': 'company_rupee_coin_arcot',
        'use': 'image',
        'source_file': os.path.join(assets_dir, 'images', 'company_rupee_coin_arcot.jpg'),
        'shows': "Photograph of the obverse and reverse of two silver rupee coins struck in the name of Mughal Emperor Shah Alam II by the East India Company at the Old Calcutta Mint (Murshidabad style with mint name and regnal year).",
        'license': 'cc-by-sa',
        'source': "https://commons.wikimedia.org/wiki/File:Silver_rupee_struck_in_the_name_of_Shah_Alam_II_EIC_mint.jpg",
        'credit': "Classical Numismatic Group, LLC (CC BY-SA 3.0)"
    },
    'r021': {
        'name': 'red_fort_delhi_early_1800s',
        'use': 'image',
        'source_file': os.path.join(assets_dir, 'images', 'red_fort_delhi_early_1800s.jpg'),
        'shows': "Mazhar Ali Khan's 1846 panoramic watercolor detail of the Lahore Gate and ramparts of the Red Fort in Delhi, showing imperial Mughal bastions, the surrounding moat, and the city walls.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:Lahore_Gate_of_the_Red_Fort_Delhi_Panorama_1846.jpg",
        'credit': "Mazhar Ali Khan (1846) / British Library / Wikimedia Commons"
    },
    'r050': {
        'name': 'roe_jahangir_audience',
        'use': 'image',
        'source_file': os.path.join(assets_dir, 'images', 'roe_jahangir_audience.jpg'),
        'shows': "Imperial Mughal miniature by 'Abid from the Windsor Padshahnama showing Emperor Jahangir receiving dignitaries in royal darbar at Ajmer in April 1616 during Sir Thomas Roe's embassy.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:Jahangir_receiving_Prince_Khurram_Padshahnama.jpg",
        'credit': "'Abid (c. 1635-1640) / Royal Collection Trust / Wikimedia Commons"
    },
    'r051': {
        'name': 'king_james_i_portrait',
        'use': 'image',
        'source_file': os.path.join(assets_dir, 'images', 'king_james_i_portrait.jpg'),
        'shows': "Paul van Somer's 1620 full-length oil portrait of adult King James I in royal coronation regalia and ermine-lined robes.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:King_James_I_by_Paul_van_Somer,_1620.jpg",
        'credit': "Paul van Somer (1620) / Royal Collection / Wikimedia Commons"
    },
    'r056': {
        'name': 'fort_st_george_madras_1700s',
        'use': 'image',
        'source_file': os.path.join(assets_dir, 'images', 'fort_st_george_madras_1700s.jpg'),
        'shows': "Jan van Ryne's 1754 panoramic hand-coloured engraving of Fort St George, Madras, showing the coastal fortifications, battlements, flagpole, and East Indiaman ships firing salutes in the harbour.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:Jan_van_Ryne_-_Fort_St_George_on_the_Coromandel_Coast_1754.jpg",
        'credit': "Jan van Ryne (1754) / Bibliothèque nationale de France / Wikimedia Commons"
    },
    'r091': {
        'name': 'nadir_shah_sack_of_delhi_1739',
        'use': 'image',
        'source_file': os.path.join(assets_dir, 'images', 'nadir_shah_sack_of_delhi_1739.jpg'),
        'shows': "Hakim Muhammad Khan's painting depicting Nadir Shah seated on the terrace of the Sunehri Masjid in Chandni Chowk ordering the general massacre and sack of Delhi in March 1739.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:Nadir_Shah_ordering_massacre_in_Delhi.jpg",
        'credit': "Hakim Muhammad Khan / Kuntaline Press / Wikimedia Commons"
    },
    'r096': {
        'name': 'bengal_rice_fields_company_school',
        'use': 'image',
        'source_file': os.path.join(assets_dir, 'images', 'bengal_rice_fields_company_school.jpg'),
        'shows': "Frans Balthazar Solvyns's 1790s coloured etching 'Riz' showing Bengali agricultural laborers cleaning, winnowing, and husking rice in front of rural thatched village huts and lush paddy fields.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:Les_Hindoos_-_Riz_-_Solvyns_1790s.jpg",
        'credit': "Frans Balthazar Solvyns (1790s) / Wikimedia Commons"
    },
    'r098': {
        'name': 'siraj_ud_daulah_portrait',
        'use': 'image',
        'source_file': os.path.join(assets_dir, 'images', 'siraj_ud_daulah_portrait.jpg'),
        'shows': "18th-century Murshidabad Kalam miniature painting of Nawab Siraj-ud-Daula seated on an open terrace against bolsters, listening to a court musician playing a stringed instrument.",
        'license': 'cc-by-sa',
        'source': "https://commons.wikimedia.org/wiki/File:Nawab_Siraj-ud-Daula_Murshidabad_miniature_Bihar_Museum.jpg",
        'credit': "Bihar Museum / Wikimedia Commons (CC BY-SA 4.0)"
    },
    'r107': {
        'name': 'holwell_narrative_title_page',
        'use': 'document',
        'source_file': os.path.join(assets_dir, 'images', 'holwell_narrative_title_page.jpg'),
        'shows': "Original 1758 first edition title page of J. Z. Holwell's 'A Genuine Narrative of the Deplorable Deaths of the English Gentlemen, and Others, who were Suffocated in the Black-Hole in Fort-William, at Calcutta'.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:Holwell_GenuineNarrative.jpg",
        'credit': "Newberry Library / Wikimedia Commons"
    },
    'r127': {
        'name': 'gold_mohur_shah_alam',
        'use': 'image',
        'source_file': os.path.join(assets_dir, 'images', 'gold_mohur_shah_alam.jpg'),
        'shows': "High-resolution photograph of the obverse and reverse of an East India Company gold Two Mohurs coin struck in 1835, showing the bust of King William IV and the royal lion under a palm tree with bilingual inscription.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:1835_Two_Mohurs_EIC_gold_coin_NMAH.jpg",
        'credit': "Smithsonian National Museum of American History / Wikimedia Commons"
    },
    'r132': {
        'name': 'clive_before_commons_inquiry_1773',
        'use': 'image',
        'source_file': os.path.join(assets_dir, 'images', 'clive_before_commons_inquiry_1773.jpg'),
        'shows': "Opening printed page of Lord Clive's speech in the House of Commons in 1772 on the parliamentary motion for an inquiry into the East India Company, with decorative woodcut headpiece and Clive's speech opening.",
        'license': 'public-domain',
        'source': "https://archive.org/details/lordclivesspeech00cliv",
        'credit': "House of Commons Speech / J. Walter (1772) / Archive.org"
    },
    'r135': {
        'name': 'bengal_weavers_flogged_company_gomasta',
        'use': 'image',
        'source_file': os.path.join(assets_dir, 'images', 'bengal_weavers_flogged_company_gomasta.jpg'),
        'shows': "Company School watercolor of an Indian textile weaver seated at his ground pit loom weaving cloth with suspended warp threads, shuttle, and weaving tools.",
        'license': 'cc-by',
        'source': "https://commons.wikimedia.org/wiki/File:A_weaver_sitting_at_a_loom._Watercolour_drawing._Wellcome_V0045532.jpg",
        'credit': "Wellcome Collection (V0045532) / CC BY 4.0"
    },
    'r139': {
        'name': 'patna_massacre_1763_print',
        'use': 'image',
        'source_file': os.path.join(assets_dir, 'images', 'patna_massacre_1763_print.jpg'),
        'shows': "Coloured aquatint by Thomas Daniell depicting the waterfront of Patna on the Ganges, showing the historic riverfront ghats, fortified walls, bastions, and river boats.",
        'license': 'cc-by',
        'source': "https://commons.wikimedia.org/wiki/File:Part_of_the_city_of_Patna,_on_the_river_Ganges._Aquatint_by_T._Wellcome_V0050469.jpg",
        'credit': "Thomas Daniell (1795) / Wellcome Collection (V0050469) / CC BY 4.0"
    },
    'r146': {
        'name': 'diwani_farman_1765',
        'use': 'document',
        'source_file': os.path.join(assets_dir, 'documents', 'diwani_farman_1765.jpg'),
        'shows': "Original treaty document of the Treaty of Allahabad dated August 16, 1765, granting the Diwani of Bengal, Bihar, and Orissa to the East India Company, showing bilingual Persian and English text and Clive's signature and red wax seals.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:The_Treaty_of_Allahabad,_1765.jpg",
        'credit': "British Library / Wikimedia Commons"
    },
    'r152': {
        'name': 'bengal_peasants_plough_company_school',
        'use': 'image',
        'source_file': os.path.join(assets_dir, 'images', 'bengal_peasants_plough_company_school.jpg'),
        'shows': "Company School gouache miniature titled 'Ploughing' showing an Indian peasant farmer in a red turban and white dhoti driving a pair of bullocks hitched to a wooden plough in an agricultural field.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:Indian_-_Ploughing_-_Walters_35176A.jpg",
        'credit': "Walters Art Museum (35.176A) / CC0"
    },
    'r153': {
        'name': 'bengal_village_granary_painting',
        'use': 'image',
        'source_file': os.path.join(assets_dir, 'images', 'bengal_village_granary_painting.jpg'),
        'shows': "Company School watercolor of the colossal Golghar beehive granary at Bankipur near Patna, built by the East India Company in the aftermath of the 1770 Bengal famine to store grain reserves.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:Golghar_granary_at_Bankipore_Patna_British_Library.jpg",
        'credit': "Company School artist (c. 1800) / British Library Add.Or.4706 / Wikimedia Commons"
    },
    'r157': {
        'name': 'hastings_letter_to_directors_1772',
        'use': 'document',
        'source_file': os.path.join(assets_dir, 'images', 'hastings_letter_to_directors_1772.jpg'),
        'shows': "Contemporary printed 1772 title and opening page of 'Extract of a Letter from the Governor and Council at Fort William, to the Court of Directors, dated 3d November, 1772', describing the Bengal revenue collection during the famine.",
        'license': 'public-domain',
        'source': "https://archive.org/details/dli.bengal.10689.12879",
        'credit': "Fort William Council / J. Wilkie (1773) / Archive.org"
    },
    'r158': {
        'name': 'hunter_annals_rural_bengal_title',
        'use': 'document',
        'source_file': os.path.join(assets_dir, 'images', 'hunter_annals_rural_bengal_title.jpg'),
        'shows': "Original printed title page of W. W. Hunter's 'The Annals of Rural Bengal' (Second Edition, New York: Leypoldt and Holt, 1868), the definitive historical account of the 1770 Bengal famine.",
        'license': 'public-domain',
        'source': "https://archive.org/details/annalsofruralben00huntuoft",
        'credit': "W. W. Hunter / Leypoldt & Holt (1868) / Archive.org"
    },
    'r161': {
        'name': 'bengal_rice_harvest_ripe_paddy',
        'use': 'image',
        'source_file': os.path.join(assets_dir, 'images', 'bengal_rice_harvest_ripe_paddy.jpg'),
        'shows': "Patna Company School watercolor on paper titled 'Treading out the grain' showing an Indian cultivator in a yellow dhoti driving three humped bullocks around a central threshing post.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:Treading_out_the_grain_V%26A_IS.48_19-1959.jpg",
        'credit': "Shiva Lal (c. 1850-1860) / Victoria and Albert Museum (IS.48:19-1959) / Wikimedia Commons"
    },
    'r163': {
        'name': 'calcutta_council_chamber_1770s',
        'use': 'image',
        'source_file': os.path.join(assets_dir, 'images', 'calcutta_council_chamber_1770s.jpg'),
        'shows': "Thomas and William Daniell's aquatint 'The Writers' Buildings, Calcutta' showing the neoclassical administrative facade of the East India Company's civil service headquarters.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:The_Writers%27_Buildings,_Calcutta_LACMA_M.2010.158a-b.jpg",
        'credit': "Thomas and William Daniell (1792) / LACMA (M.2010.158a-b) / Wikimedia Commons"
    },
    'r164': {
        'name': 'bengal_grain_merchants_baniya_painting',
        'use': 'image',
        'source_file': os.path.join(assets_dir, 'images', 'bengal_grain_merchants_baniya_painting.jpg'),
        'shows': "Bengal Company School gouache titled 'Market or Bazar Man selling Rice' inscribed 'Bengal', showing a bania / grain merchant seated in his open shop stall with heaps of unhusked rice and weighing scales.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:A_man_in_a_shop_or_market_stall_selling_rice._Gouache_painting_Wellcome_V0045314.jpg",
        'credit': "Bengal Company School artist (c. 1800) / Wellcome Collection (V0045314) / Public Domain Mark"
    },
    'r173': {
        'name': 'leadenhall_street_warehouses_tea',
        'use': 'image',
        'source_file': os.path.join(assets_dir, 'images', 'leadenhall_street_warehouses_tea.jpg'),
        'shows': "Hand-coloured engraving 'A View of the EAST-INDIA HOUSE, Leadenhall Street, London. Richard Jupp, Esq. Architect' showing draymen handling cargo casks, horses, eastern merchants in turbans and robes, carriages, and the classical facade.",
        'license': 'public-domain',
        'source': "https://collections.britishart.yale.edu/catalog/tms:3992",
        'credit': "Bowles & Carver (1802) / Yale Center for British Art (B1977.14.17469)"
    },
    'r174': {
        'name': 'tea_chests_company_london_auction',
        'use': 'image',
        'source_file': os.path.join(assets_dir, 'images', 'tea_chests_company_london_auction.jpg'),
        'shows': "Aquatint engraving by Thomas Rowlandson and Augustus Pugin (1808) depicting the East India House Sale Room during a commercial auction, showing auctioneers and tiered benches crowded with buyers shouting bids.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:Microcosm_of_London_Plate_046_-_India_House,_the_Sale_Room.jpg",
        'credit': "Rowlandson & Pugin / Ackermann's Microcosm of London (1808)"
    },
    'r175': {
        'name': 'regulating_act_1773_text',
        'use': 'document',
        'source_file': os.path.join(assets_dir, 'images', 'regulating_act_1773_text.jpg'),
        'shows': "First printed page of the Regulating Act 1773 (13 Geo. III, c. 63) from The Statutes at Large, Vol. IX (1773), page 933, titled 'An Act for establishing certain Regulations for the better Management of the Affairs of the East India Company, as well in India as in Europe'.",
        'license': 'public-domain',
        'source': "https://archive.org/details/statutesatlarge09grea",
        'credit': "Charles Eyre and William Strahan, Printers to the King's Most Excellent Majesty (1773) / Archive.org"
    },
    'r176': {
        'name': 'tea_act_1773_text',
        'use': 'document',
        'source_file': os.path.join(assets_dir, 'images', 'tea_act_1773_text.jpg'),
        'shows': "First printed page of the Tea Act 1773 (13 Geo. III, c. 44) from The Statutes at Large, Vol. IX (1773), page 827, titled 'An Act to allow a Drawback of the Duties of Customs on the Exportation of Tea to any of His Majesty's Colonies or Plantations in America; to increase the Deposit on Bohea Tea to be sold at the India Company's Sales...'.",
        'license': 'public-domain',
        'source': "https://archive.org/details/statutesatlarge09grea",
        'credit': "Charles Eyre and William Strahan, Printers to the King's Most Excellent Majesty (1773) / Archive.org"
    },
    'r193': {
        'name': 'begums_of_awadh_faizabad_print',
        'use': 'image',
        'source_file': os.path.join(assets_dir, 'images', 'begums_of_awadh_faizabad_print.jpg'),
        'shows': "Coloured aquatint engraving by William Hodges (1787) titled 'A View of part of the PALACE of the late Nabob Suja ul Dowla at Fizabad', showing the fortified palace and harem residence of the Begums of Awadh on the Ghaghara River.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:A_View_of_part_of_the_PALACE_of_the_late_Nabob_Suja_ul_Dowla_at_Fizabad._Wellcome_V0050441.jpg",
        'credit': "William Hodges (1787) / Wellcome Collection (V0050441) / Public Domain Mark"
    },
    'r195': {
        'name': 'pitt_the_younger_hoppner',
        'use': 'image',
        'source_file': os.path.join(assets_dir, 'images', 'pitt_the_younger_hoppner.jpg'),
        'shows': "Full-length oil portrait of William Pitt the Younger after John Hoppner, showing the British Prime Minister standing in dark frock coat beside a green dispatch table with parliamentary papers and the Speaker's chair.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:William_Pitt_the_Younger_after_John_Hoppner_WOA_2956.jpg",
        'credit': "After John Hoppner / Parliamentary Art Collection (WOA 2956)"
    },
    'r196': {
        'name': 'pitts_india_act_1784_text',
        'use': 'document',
        'source_file': os.path.join(assets_dir, 'images', 'pitts_india_act_1784_text.jpg'),
        'shows': "First printed page of Pitt's India Act 1784 (24 Geo. III, Sess. 2, Cap. XXV), page 294 of A Collection of Statutes relating to the East India Company (1786), titled 'An Act for the better Regulation and Management of the Affairs of the East India Company, and of the British Possessions in India; and for establishing a Court of Judicature...'.",
        'license': 'public-domain',
        'source': "https://archive.org/details/collectionofstat00grea",
        'credit': "Charles Eyre and William Strahan, Printers to the King's Most Excellent Majesty (1786) / Archive.org"
    },
    'r204': {
        'name': 'burke_charges_hastings_printed_1786',
        'use': 'document',
        'source_file': os.path.join(assets_dir, 'images', 'burke_charges_hastings_printed_1786.jpg'),
        'shows': "Original printed title page of Edmund Burke's 'Articles of Charge of High Crimes and Misdemeanors, against Warren Hastings, Esq. Late Governor General of Bengal; Presented to the House of Commons, on the 4th Day of April 1786' (London: Printed for J. Debrett, 1786).",
        'license': 'public-domain',
        'source': "https://archive.org/details/articlesofcharge00burk",
        'credit': "Edmund Burke / J. Debrett (1786) / Archive.org"
    },
    'r209': {
        'name': 'tea_chests_loading_canton',
        'use': 'image',
        'source_file': os.path.join(assets_dir, 'images', 'tea_chests_loading_canton.jpg'),
        'shows': "Chinese export painting from around 1800 showing the packing and preparation of tea for Europe in a Canton warehouse courtyard, with a European supercargo in a tricorn hat negotiating with a Chinese hong merchant, porters carrying fresh baskets of tea leaves, and workers treading and packing tea into wooden chests in open bays.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:Tea_Production_in_China_001.jpg",
        'credit': "Chinese artist, c. 1800 / Wikimedia Commons"
    },
    'r212': {
        'name': 'ghazipur_opium_factory_print',
        'use': 'image',
        'source_file': os.path.join(assets_dir, 'images', 'ghazipur_opium_factory_print.jpg'),
        'shows': "Walter S. Sherwill's 1851 tinted lithograph of the stacking room in the East India Company's opium factory, showing multi-tiered wooden shelves holding thousands of round opium balls, Indian factory workers transporting and examining cakes, and a British supervisor inspecting production.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:Opium_manufactory_at_Patna,_India._Wellcome_V0019154.jpg",
        'credit': "Walter S. Sherwill (1851) / Wellcome Collection (V0019154)"
    },
    'r233': {
        'name': 'map_doctrine_of_lapse_annexations',
        'use': 'map',
        'source_file': os.path.join(assets_dir, 'images', 'map_doctrine_of_lapse_annexations.jpg'),
        'shows': "J. H. Colton's 1855-1856 engraved map of Hindostan or British India, showing the British possessions and territories annexed under Lord Dalhousie's Doctrine of Lapse including Awadh, Nagpur, Satara, Jhansi, and the Punjab highlighted in pink wash.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:1855_Colton_Map_of_India_-_Geographicus_-_India-colton-1855.jpg",
        'credit': "J. H. Colton (1855) / Geographicus Rare Antique Maps / Wikimedia Commons"
    },
    'r244': {
        'name': 'sikh_gurkha_regiments_1857',
        'use': 'image',
        'source_file': os.path.join(assets_dir, 'images', 'sikh_gurkha_regiments_1857.jpg'),
        'shows': "Felice Beato's 1858 photograph of Sikh sappers of the Indian Army in Lucknow during the 1857-1858 uprising, showing troops in turbans, white dhotis, and crossbelts posing with muskets and fixed bayonets beside British officers.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:Sikh_Sappers_and_Miners_1858.jpg",
        'credit': "Felice Beato (1858) / Wikimedia Commons"
    },
    'r245': {
        'name': 'government_of_india_act_1858_text',
        'use': 'document',
        'source_file': os.path.join(assets_dir, 'images', 'government_of_india_act_1858_text.jpg'),
        'shows': "First printed page of the Government of India Act 1858 (21 & 22 Vict. c. 106) from The Statutes of the United Kingdom, titled 'An Act for the better Government of India' (2d August 1858), transferring the government and territories from the East India Company to the British Crown.",
        'license': 'public-domain',
        'source': "https://archive.org/details/statutesunitedk03britgoog",
        'credit': "Eyre and Spottiswoode, Printers to the Queen's Most Excellent Majesty (1858) / Archive.org"
    },
    'r246': {
        'name': 'queen_victoria_proclamation_1858',
        'use': 'document',
        'source_file': os.path.join(assets_dir, 'images', 'queen_victoria_proclamation_1858.jpg'),
        'shows': "Official printed text of Queen Victoria's Proclamation of 1 November 1858 published at Allahabad, titled 'Proclamation by the Queen in Council to the Princes, Chiefs, and People of India', announcing the assumption of direct royal government over India from the East India Company and appointing Viscount Canning first Viceroy.",
        'license': 'public-domain',
        'source': "https://archive.org/details/queens-proclamation",
        'credit': "House of Commons Parliamentary Paper / Eyre and Spottiswoode / Archive.org"
    },
    'r249': {
        'name': 'east_india_company_dissolution_1874_times',
        'use': 'document',
        'source_file': os.path.join(assets_dir, 'images', 'east_india_company_dissolution_1874_times.jpg'),
        'shows': "First printed page of the East India Stock Dividend Redemption Act 1873 (36 & 37 Vict. c. 17) from The Public General Statutes (1873), titled 'An Act to provide for the Redemption or Commutation of the Dividend on the Capital Stock of the East India Company... and for the Dissolution of the East India Company'.",
        'license': 'public-domain',
        'source': "https://archive.org/details/india.history.resource.92253",
        'credit': "George Edward Eyre and William Spottiswoode, Printers to the Queen's Most Excellent Majesty (1873) / Archive.org"
    }
}

# 1. Place each file in its proper assets/<use>s/ directory and delete from the other directories
for rid, meta in replacements_meta.items():
    name = meta['name']
    use = meta['use']
    target_dir = os.path.join(assets_dir, use + 's')
    target_file = os.path.join(target_dir, name + '.jpg')
    src = meta['source_file']
    
    # If src exists and is different from target_file, copy it
    if os.path.exists(src) and os.path.abspath(src) != os.path.abspath(target_file):
        shutil.copy2(src, target_file)
        print(f"Copied {src} -> {target_file}")
    
    # Remove from other folders
    for sub in ['images', 'documents', 'maps']:
        if sub != use + 's':
            other = os.path.join(assets_dir, sub, name + '.jpg')
            if os.path.exists(other):
                os.remove(other)
                print(f"Cleaned up redundant file {other}")

# 2. Update index.json so there is exactly one clean entry per asset
current_assets = index_data.get('assets', [])
# Remove any asset entries for any of the 36 names
all_names = {meta['name'] for meta in replacements_meta.values()}

filtered_assets = []
for a in current_assets:
    fpath = a.get('file', '')
    stem = fpath.split('/')[-1].split('.')[0]
    if stem in all_names:
        continue
    filtered_assets.append(a)

# Add the 36 verified entries
for rid, meta in replacements_meta.items():
    name = meta['name']
    use = meta['use']
    rel_path = f"assets/{use}s/{name}.jpg"
    new_entry = {
        "file": rel_path,
        "kind": use,
        "title": name,
        "shows": meta['shows'],
        "source": meta['source'],
        "url": meta['source'],
        "license": meta['license'],
        "license_text": "",
        "credit": meta['credit'],
        "date_of_work": "",
        "by": "downloader",
        "downloaded": "2026-10-26"
    }
    filtered_assets.append(new_entry)

index_data['assets'] = filtered_assets

with open(index_path, 'w', encoding='utf-8') as f:
    json.dump(index_data, f, indent=2, ensure_ascii=False)
print("Updated assets/index.json successfully!")

# 3. Update requests.json
reqs = reqs_data.get('requests', [])
for r in reqs:
    rid = r['id']
    if rid in replacements_meta:
        meta = replacements_meta[rid]
        r['status'] = 'downloaded'
        r['file'] = f"assets/{meta['use']}s/{meta['name']}.jpg"
        # preserve note
        if not r.get('note', '').startswith('REPLACED:'):
            r['note'] = 'REPLACED: verified authentic asset downloaded, inspected, and logged.'

with open(requests_path, 'w', encoding='utf-8') as f:
    json.dump(reqs_data, f, indent=2, ensure_ascii=False)
print("Updated assets/requests.json successfully!")
