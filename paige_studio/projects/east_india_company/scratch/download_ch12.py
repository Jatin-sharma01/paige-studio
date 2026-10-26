import sys
from pathlib import Path
import urllib.parse
import hashlib
import time

sys.stdout.reconfigure(encoding='utf-8')

fetch_dir = Path(r"C:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\paige_studio\agents\downloader")
sys.path.insert(0, str(fetch_dir))
import fetch

class Args:
    def __init__(self, **kwargs):
        self.project = 'east_india_company'
        self.kind = 'image'
        self.by = 'Antigravity'
        for k, v in kwargs.items():
            setattr(self, k, v)

def get_commons_url(clean, size=1920):
    clean = clean.strip().replace(" ", "_")
    m = hashlib.md5(clean.encode('utf-8')).hexdigest()
    enc = urllib.parse.quote(clean)
    if size:
        return f"https://upload.wikimedia.org/wikipedia/commons/thumb/{m[0]}/{m[0:2]}/{enc}/{size}px-{enc}"
    else:
        return f"https://upload.wikimedia.org/wikipedia/commons/{m[0]}/{m[0:2]}/{enc}"

items = [
    {
        'request': 'r206',
        'name': 'canton_thirteen_factories_painting',
        'url': get_commons_url("William Daniell - The European Factories, Canton - Google Art Project.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:William_Daniell_-_The_European_Factories,_Canton_-_Google_Art_Project.jpg',
        'kind': 'image',
        'title': 'The European Factories at Canton by William Daniell',
        'shows': 'Grand panoramic view of the Thirteen Factories at Canton with foreign national flags flying along the Pearl River waterfront, William Daniell',
        'license': 'public-domain',
        'credit': 'William Daniell / Google Art Project'
    },
    {
        'request': 'r207',
        'name': 'canton_waterfront_ships_export_painting',
        'url': get_commons_url("Whampoa Anchorage, by Youqua, c. 1850, oil on canvas - Peabody Essex Museum - DSC07368.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Whampoa_Anchorage,_by_Youqua,_c._1850,_oil_on_canvas_-_Peabody_Essex_Museum_-_DSC07368.jpg',
        'kind': 'image',
        'title': 'Whampoa Anchorage with Western shipping by Youqua',
        'shows': 'Oil painting of foreign East Indiamen and clipper ships anchored at Whampoa Reach on the Pearl River, Peabody Essex Museum',
        'license': 'public-domain',
        'credit': 'Youqua / Peabody Essex Museum'
    },
    {
        'request': 'r208',
        'name': 'chinese_tea_plantation_export_painting',
        'url': get_commons_url("A tea plantation in China with workers packing the tea into Wellcome V0019209.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:A_tea_plantation_in_China_with_workers_packing_the_tea_into_Wellcome_V0019209.jpg',
        'kind': 'image',
        'title': 'Tea plantation and cultivation in China',
        'shows': 'Gouache painting showing Chinese laborers cultivating, harvesting and processing tea leaves on terraced hillside plantations, Wellcome Collection',
        'license': 'cc-by',
        'credit': 'Wellcome Collection'
    },
    {
        'request': 'r209',
        'name': 'tea_chests_loading_canton',
        'url': get_commons_url("Tea Packing For Export (7194589422).jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Tea_Packing_For_Export_(7194589422).jpg',
        'kind': 'image',
        'title': 'Packing tea chests for export at Canton',
        'shows': 'Chinese merchants and workers treading and sealing processed tea into lead-lined wooden chests for Western export, Peabody Essex Museum',
        'license': 'cc-by-sa',
        'credit': 'Peabody Essex Museum / Wikimedia Commons'
    },
    {
        'request': 'r210',
        'name': 'opium_poppy_field_patna',
        'url': get_commons_url("A busy balling room in the opium factory at Patna, India. Li Wellcome V0019155.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:A_busy_balling_room_in_the_opium_factory_at_Patna,_India._Li_Wellcome_V0019155.jpg',
        'kind': 'image',
        'title': 'The Balling Room at the Patna Opium Factory',
        'shows': 'Indian workers manufacturing and rolling crude opium paste into uniform export cakes inside the Company\'s Patna factory, by Walter S. Sherwill',
        'license': 'cc-by',
        'credit': 'Wellcome Collection / Walter S. Sherwill'
    },
    {
        'request': 'r211',
        'name': 'patna_opium_factory_sherwill',
        'url': get_commons_url("A busy examining hall in the opium factory at Patna, India. Wellcome V0019156.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:A_busy_examining_hall_in_the_opium_factory_at_Patna,_India._Wellcome_V0019156.jpg',
        'kind': 'image',
        'title': 'The Examining Hall, Opium Factory at Patna by Sherwill',
        'shows': 'Lithograph of the vast inspecting hall where Company civil servants assay and classify jars of raw poppy latex delivered by cultivators',
        'license': 'cc-by',
        'credit': 'Wellcome Collection / Walter S. Sherwill'
    },
    {
        'request': 'r212',
        'name': 'ghazipur_opium_factory_print',
        'url': get_commons_url("William Hodges - A Mosque at Gazipoor (Ghazipur) - B1978.43.1754 - Yale Center for British Art.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:William_Hodges_-_A_Mosque_at_Gazipoor_(Ghazipur)_-_B1978.43.1754_-_Yale_Center_for_British_Art.jpg',
        'kind': 'image',
        'title': 'Ghazipur on the Ganges by William Hodges',
        'shows': 'View of Ghazipur on the Ganges, principal center of the East India Company\'s opium monopoly processing and manufacture, by William Hodges',
        'license': 'public-domain',
        'credit': 'William Hodges / Yale Center for British Art'
    },
    {
        'request': 'r213',
        'name': 'opium_chests_stacking_patna',
        'url': get_commons_url("A busy mixing room in the opium factory at Patna, India. Lit Wellcome V0019159.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:A_busy_mixing_room_in_the_opium_factory_at_Patna,_India._Lit_Wellcome_V0019159.jpg',
        'kind': 'image',
        'title': 'Mixing and Stacking Opium at the Patna Factory',
        'shows': 'Vast storage and processing room with hundreds of earthen pots and shelves filled with drying opium cakes, lithograph by Walter S. Sherwill',
        'license': 'cc-by',
        'credit': 'Wellcome Collection / Walter S. Sherwill'
    },
    {
        'request': 'r214',
        'name': 'opium_clipper_huggins_painting',
        'url': get_commons_url("The opium clipper Lanrick.jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:The_opium_clipper_Lanrick.jpg',
        'kind': 'image',
        'title': 'The Opium Clipper Lanrick under full sail',
        'shows': 'Fine marine painting of the armed British opium clipper Lanrick cutting through ocean swells carrying Indian opium to the China coast',
        'license': 'public-domain',
        'credit': 'National Maritime Museum, Greenwich'
    },
    {
        'request': 'r215',
        'name': 'lintin_island_opium_receiving_ships',
        'url': get_commons_url("William John Huggins - The opium ships at Lintin, China, 1824.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:William_John_Huggins_-_The_opium_ships_at_Lintin,_China,_1824.jpg',
        'kind': 'image',
        'title': 'The Opium Ships at Lintin Island by William John Huggins',
        'shows': 'Grand oil painting of British and American armed receiving hulks and opium clippers anchored in the roads off Lintin Island, Pearl River Estuary',
        'license': 'public-domain',
        'credit': 'William John Huggins / National Maritime Museum'
    },
    {
        'request': 'r216',
        'name': 'lin_zexu_portrait',
        'url': get_commons_url("Portrait of Lin Zexu.jpeg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Portrait_of_Lin_Zexu.jpeg',
        'kind': 'image',
        'title': 'Portrait of Imperial Commissioner Lin Zexu',
        'shows': 'Official portrait of Qing Imperial Commissioner Lin Zexu in mandarin robes and rank badge, leader of the anti-opium campaign at Canton',
        'license': 'public-domain',
        'credit': 'National Palace Museum / Palace Museum'
    },
    {
        'request': 'r217',
        'name': 'lin_zexu_opium_destruction_humen',
        'url': get_commons_url("Destruction of opium in 1839.jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:Destruction_of_opium_in_1839.jpg',
        'kind': 'image',
        'title': 'Destruction of British Opium at Humen (1839)',
        'shows': 'Historical illustration of Chinese laborers mixing 20,000 confiscated British chests of opium with lime and salt water in stone pits at Humen beach',
        'license': 'public-domain',
        'credit': 'Guangdong Museum'
    },
    {
        'request': 'r218',
        'name': 'lin_letter_to_queen_victoria_1839',
        'url': "https://archive.org/download/chineserepositor8318unse/page/n15_w1600.jpg",
        'source': 'https://archive.org/details/chineserepositor8318unse',
        'kind': 'document',
        'title': 'Lin Zexu\'s Letter to Queen Victoria (Chinese Repository, 1839)',
        'shows': 'Printed English text of Commissioner Lin\'s famous letter appealing to Queen Victoria\'s conscience against the British opium trade',
        'license': 'public-domain',
        'credit': 'The Chinese Repository (1839) / Internet Archive'
    },
    {
        'request': 'r219',
        'name': 'daoguang_emperor_portrait',
        'url': get_commons_url("清 佚名 《清宣宗道光皇帝朝服像》.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:%E6%B8%85_%E4%BD%9A%E5%90%8D_%E3%80%8A%E6%B8%85%E5%AE%A3%E5%AE%97%E9%81%93%E5%85%89%E7%9A%87%E5%B8%9D%E6%9C%9D%E6%9C%8D%E5%83%8F%E3%80%8B.jpg',
        'kind': 'image',
        'title': 'The Daoguang Emperor in Imperial Court Robes',
        'shows': 'Full-length formal imperial portrait of the Daoguang Emperor seated on the Dragon Throne in yellow embroidered ceremonial robe, Palace Museum Beijing',
        'license': 'public-domain',
        'credit': 'Palace Museum, Beijing'
    },
    {
        'request': 'r220',
        'name': 'nemesis_destroying_junks_duncan_1843',
        'url': get_commons_url("The Hon. E.I. Co. Iron Steam Ship Nemesis, ... with boats of Sulphur, Calliope, Larne and Starling, destroying the Chinese War Junks, in Anson's Bay, Jany 7th 1841 PAH8893.jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:The_Hon._E.I._Co._Iron_Steam_Ship_Nemesis%2C_..._with_boats_of_Sulphur%2C_Calliope%2C_Larne_and_Starling%2C_destroying_the_Chinese_War_Junks%2C_in_Anson%27s_Bay%2C_Jany_7th_1841_PAH8893.jpg',
        'kind': 'image',
        'title': 'The Nemesis destroying Chinese War Junks by E. Duncan (1843)',
        'shows': 'Famous coloured aquatint showing the East India Company iron paddle frigate Nemesis launching Congreve rockets and blowing up Chinese war junks in Anson\'s Bay',
        'license': 'public-domain',
        'credit': 'E. Duncan / National Maritime Museum, Greenwich'
    },
    {
        'request': 'r221',
        'name': 'first_opium_war_painting_chuenpi',
        'url': get_commons_url("Volage & Hyacinth in Chuenpee.jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:Volage_%26_Hyacinth_in_Chuenpee.jpg',
        'kind': 'image',
        'title': 'HMS Volage and Hyacinth engaging Chinese junks at Chuenpi (1839)',
        'shows': 'Naval action between Royal Navy warships and Admiral Guan Tianpei\'s Chinese junk fleet at the mouth of the Pearl River, initiating the First Opium War',
        'license': 'public-domain',
        'credit': 'National Maritime Museum'
    },
    {
        'request': 'r222',
        'name': 'treaty_of_nanjing_signing_platt',
        'url': get_commons_url("The Signing of the Treaty of Nanking.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:The_Signing_of_the_Treaty_of_Nanking.jpg',
        'kind': 'image',
        'title': 'The Signing of the Treaty of Nanking by John Platt (1846)',
        'shows': 'Large oil painting depicting Sir Henry Pottinger and Qing Imperial Commissioners Qiying, Yilibu, and Niujian signing the Treaty of Nanking aboard HMS Cornwallis',
        'license': 'public-domain',
        'credit': 'Captain John Platt / National Army Museum'
    },
    {
        'request': 'r223',
        'name': 'treaty_of_nanjing_document',
        'url': get_commons_url("Treaty of Nanking (part of).png", None),
        'source': 'https://commons.wikimedia.org/wiki/File:Treaty_of_Nanking_(part_of).png',
        'kind': 'document',
        'title': 'The Treaty of Nanking (1842) - Original Manuscript',
        'shows': 'Scan of the bilingual English-Chinese articles of the Treaty of Nanking ceding Hong Kong and opening five treaty ports',
        'license': 'public-domain',
        'credit': 'National Archives UK / National Palace Museum'
    },
    {
        'request': 'r224',
        'name': 'palmerston_portrait',
        'url': get_commons_url("Henry John Temple, 3rd Viscount Palmerston by John Partridge.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Henry_John_Temple,_3rd_Viscount_Palmerston_by_John_Partridge.jpg',
        'kind': 'image',
        'title': 'Lord Palmerston by John Partridge',
        'shows': 'Portrait of British Foreign Secretary Lord Palmerston who authorized military action and gunboat diplomacy in the First Opium War, National Portrait Gallery',
        'license': 'public-domain',
        'credit': 'John Partridge / National Portrait Gallery, London'
    },
    {
        'request': 'r225',
        'name': 'hong_kong_1840s_view',
        'url': get_commons_url("Western Ships in Victoria Harbor, Hong Kong, circa 1845.jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:Western_Ships_in_Victoria_Harbor,_Hong_Kong,_circa_1845.jpg',
        'kind': 'image',
        'title': 'Victoria Harbour, Hong Kong, circa 1845',
        'shows': 'Early colonial export painting of British ships in Victoria Harbour with the newly founded settlement of Victoria under Victoria Peak',
        'license': 'public-domain',
        'credit': 'Hong Kong Museum of Art'
    },
    {
        'request': 'r226',
        'name': 'map_treaty_ports_china_1842',
        'url': get_commons_url("1899 United States Government Commercial map of China, showing treaty ports, ports of foreign control, railways, telegraphs, waterways.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:1899_United_States_Government_Commercial_map_of_China,_showing_treaty_ports,_ports_of_foreign_control,_railways,_telegraphs,_waterways.jpg',
        'kind': 'map',
        'title': 'Map of China showing Treaty Ports and Foreign Concessions',
        'shows': 'Comprehensive government map highlighting the original treaty ports of Canton, Amoy, Fuchow, Ningpo, and Shanghai opened under British treaties',
        'license': 'public-domain',
        'credit': 'US Government / Library of Congress'
    },
    {
        'request': 'r227',
        'name': 'opium_smoking_den_china_engraving',
        'url': get_commons_url("Chinese opium smokers.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Chinese_opium_smokers.jpg',
        'kind': 'image',
        'title': 'Chinese Opium Smokers in a Den',
        'shows': 'Detailed 19th-century engraving of Chinese men reclining on bamboo couches with opium pipes and lamps inside an urban smoking house',
        'license': 'public-domain',
        'credit': 'Wellcome Collection'
    },
    {
        'request': 'r228',
        'name': 'opium_auction_calcutta_notice',
        'url': "https://archive.org/download/b33674310/page/n5_w1600.jpg",
        'source': 'https://archive.org/details/b33674310',
        'kind': 'document',
        'title': 'Calcutta Government Papers on Opium Monopoly and Revenue',
        'shows': 'Title page and revenue minutes published by the Calcutta government on the Company\'s Bengal opium sales and fiscal returns',
        'license': 'public-domain',
        'credit': 'Calcutta Government Papers / Wellcome Library / Internet Archive'
    },
    {
        'request': 'r229',
        'name': 'opium_poppy_botanical_plate',
        'url': get_commons_url("The American Flora. Vol. 2, 1855 - pl. 34 Papaver somniferum (8079590663).jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:The_American_Flora._Vol._2,_1855_-_pl._34_Papaver_somniferum_(8079590663).jpg',
        'kind': 'image',
        'title': 'Botanical Plate of Papaver somniferum (Opium Poppy)',
        'shows': 'Coloured botanical lithograph of the white opium poppy showing flower, foliage, seed pod and capsule, American Flora (1855)',
        'license': 'public-domain',
        'credit': 'Biodiversity Heritage Library / Wikimedia Commons'
    }
]

print(f"Total Chapter 12 items to download: {len(items)}")
for item in items:
    print(f"\n--- Downloading {item['request']}: {item['name']} ---")
    args = Args(
        request=item['request'],
        name=item['name'],
        url=item['url'],
        source=item['source'],
        kind=item['kind'],
        title=item['title'],
        shows=item['shows'],
        license=item['license'],
        credit=item['credit']
    )
    try:
        fetch.cmd_get(args)
    except Exception as e:
        print(f"ERROR downloading {item['name']}: {e}")
    time.sleep(1.2)

print("\nFinished Chapter 12 downloads.")
