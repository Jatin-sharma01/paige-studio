import json, os, subprocess, sys

sys.stdout.reconfigure(encoding='utf-8')

cwd = r'c:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\paige_studio'
project_dir = os.path.join(cwd, 'projects', 'east_india_company')
assets_dir = os.path.join(project_dir, 'assets')
index_path = os.path.join(assets_dir, 'index.json')
requests_path = os.path.join(assets_dir, 'requests.json')

batch7 = [
    {
        'id': 'r209',
        'name': 'tea_chests_loading_canton',
        'file': os.path.join(project_dir, 'scratch', 'r209_packing_tea_1800.jpg'),
        'shows': "Chinese export painting from around 1800 showing the packing and preparation of tea for Europe in a Canton warehouse courtyard, with a European supercargo in a tricorn hat negotiating with a Chinese hong merchant, porters carrying fresh baskets of tea leaves, and workers treading and packing tea into wooden chests in open bays.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:Tea_Production_in_China_001.jpg",
        'credit': "Chinese artist, c. 1800 / Wikimedia Commons"
    },
    {
        'id': 'r212',
        'name': 'ghazipur_opium_factory_print',
        'file': os.path.join(project_dir, 'scratch', 'r212_opium_stacking.jpg'),
        'shows': "Walter S. Sherwill's 1851 tinted lithograph of the stacking room in the East India Company's opium factory, showing multi-tiered wooden shelves holding thousands of round opium balls, Indian factory workers transporting and examining cakes, and a British supervisor inspecting production.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:Opium_manufactory_at_Patna,_India._Wellcome_V0019154.jpg",
        'credit': "Walter S. Sherwill (1851) / Wellcome Collection (V0019154)"
    },
    {
        'id': 'r233',
        'name': 'map_doctrine_of_lapse_annexations',
        'file': os.path.join(project_dir, 'scratch', 'r233_map_1856.jpg'),
        'shows': "J. H. Colton's 1855-1856 engraved map of Hindostan or British India, showing the British possessions and territories annexed under Lord Dalhousie's Doctrine of Lapse including Awadh, Nagpur, Satara, Jhansi, and the Punjab highlighted in pink wash.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:1855_Colton_Map_of_India_-_Geographicus_-_India-colton-1855.jpg",
        'credit': "J. H. Colton (1855) / Geographicus Rare Antique Maps / Wikimedia Commons"
    },
    {
        'id': 'r244',
        'name': 'sikh_gurkha_regiments_1857',
        'file': os.path.join(project_dir, 'scratch', 'r244_sikh_beato.jpg'),
        'shows': "Felice Beato's 1858 photograph of Sikh sappers of the Indian Army in Lucknow during the 1857-1858 uprising, showing troops in turbans, white dhotis, and crossbelts posing with muskets and fixed bayonets beside British officers.",
        'license': 'public-domain',
        'source': "https://commons.wikimedia.org/wiki/File:Sikh_Sappers_and_Miners_1858.jpg",
        'credit': "Felice Beato (1858) / Wikimedia Commons"
    },
    {
        'id': 'r245',
        'name': 'government_of_india_act_1858_text',
        'file': os.path.join(project_dir, 'scratch', 'r245_gov_india_act.jpg'),
        'shows': "First printed page of the Government of India Act 1858 (21 & 22 Vict. c. 106) from The Statutes of the United Kingdom, titled 'An Act for the better Government of India' (2d August 1858), transferring the government and territories from the East India Company to the British Crown.",
        'license': 'public-domain',
        'source': "https://archive.org/details/statutesunitedk03britgoog",
        'credit': "Eyre and Spottiswoode, Printers to the Queen's Most Excellent Majesty (1858) / Archive.org"
    },
    {
        'id': 'r246',
        'name': 'queen_victoria_proclamation_1858',
        'file': os.path.join(project_dir, 'scratch', 'r246_proclamation.jpg'),
        'shows': "Official printed text of Queen Victoria's Proclamation of 1 November 1858 published at Allahabad, titled 'Proclamation by the Queen in Council to the Princes, Chiefs, and People of India', announcing the assumption of direct royal government over India from the East India Company and appointing Viscount Canning first Viceroy.",
        'license': 'public-domain',
        'source': "https://archive.org/details/queens-proclamation",
        'credit': "House of Commons Parliamentary Paper / Eyre and Spottiswoode / Archive.org"
    },
    {
        'id': 'r249',
        'name': 'east_india_company_dissolution_1874_times',
        'file': os.path.join(project_dir, 'scratch', 'r249_dissolution.jpg'),
        'shows': "First printed page of the East India Stock Dividend Redemption Act 1873 (36 & 37 Vict. c. 17) from The Public General Statutes (1873), titled 'An Act to provide for the Redemption or Commutation of the Dividend on the Capital Stock of the East India Company... and for the Dissolution of the East India Company'.",
        'license': 'public-domain',
        'source': "https://archive.org/details/india.history.resource.92253",
        'credit': "George Edward Eyre and William Spottiswoode, Printers to the Queen's Most Excellent Majesty (1873) / Archive.org"
    }
]

# Run fetch.py for each item
for item in batch7:
    file_uri = 'file:///' + item['file'].replace('\\', '/')
    cmd = [
        sys.executable,
        'agents/downloader/fetch.py',
        'get',
        'east_india_company',
        file_uri,
        '--name', item['name'],
        '--request', item['id'],
        '--shows', item['shows'],
        '--license', item['license'],
        '--source', item['source'],
        '--credit', item['credit']
    ]
    print(f"\n--- Running fetch for {item['id']} ({item['name']}) ---")
    res = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True)
    print("STDOUT:", res.stdout.strip())
    if res.stderr:
        print("STDERR:", res.stderr.strip())

# Update requests.json status to downloaded
with open(requests_path, 'r', encoding='utf-8') as f:
    reqs_data = json.load(f)

b7_ids = {x['id'] for x in batch7}
for r in reqs_data['requests']:
    if r['id'] in b7_ids:
        r['status'] = 'downloaded'

with open(requests_path, 'w', encoding='utf-8') as f:
    json.dump(reqs_data, f, indent=2, ensure_ascii=False)

print("\nBatch 7 fetch and updates completed!")
