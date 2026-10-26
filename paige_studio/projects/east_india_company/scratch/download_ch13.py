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
        'request': 'r230',
        'name': 'haileybury_east_india_college',
        'url': get_commons_url("Haileybury college.jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:Haileybury_college.jpg',
        'kind': 'image',
        'title': 'The East India College at Haileybury',
        'shows': 'Coloured print of the neoclassical facade and quadrangle of Haileybury College in Hertfordshire where the Company\'s civil servants were trained',
        'license': 'public-domain',
        'credit': 'Wikimedia Commons'
    },
    {
        'request': 'r231',
        'name': 'charter_act_1833_text',
        'url': "https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Saint_Helena_Act_1833_%28UKPGA_Will4-3-4-85%29.pdf/page1-1920px-Saint_Helena_Act_1833_%28UKPGA_Will4-3-4-85%29.pdf.jpg",
        'source': 'https://commons.wikimedia.org/wiki/File:Saint_Helena_Act_1833_(UKPGA_Will4-3-4-85).pdf',
        'kind': 'document',
        'title': 'The Government of India Act 1833 (Charter Act 1833)',
        'shows': 'First page of the parliamentary statute (3 & 4 Will. IV, c. 85) ending the Company\'s commercial monopoly and transforming it into a governing body',
        'license': 'public-domain',
        'credit': 'UK National Archives'
    },
    {
        'request': 'r232',
        'name': 'dalhousie_portrait',
        'url': get_commons_url("James Ramsay, 1st Marquess of Dalhousie by Sir John Watson-Gordon.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:James_Ramsay,_1st_Marquess_of_Dalhousie_by_Sir_John_Watson-Gordon.jpg',
        'kind': 'image',
        'title': 'Marquess of Dalhousie by Sir John Watson-Gordon',
        'shows': 'Full-length standing portrait of James Broun-Ramsay, 1st Marquess of Dalhousie, Governor-General of India (1848–1856), National Portrait Gallery',
        'license': 'public-domain',
        'credit': 'Sir John Watson-Gordon / National Portrait Gallery, London'
    },
    {
        'request': 'r233',
        'name': 'map_doctrine_of_lapse_annexations',
        'url': get_commons_url("Stanford's map of India, 1857 (cropped to eastern zone).jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Stanford%27s_map_of_India,_1857_(cropped_to_eastern_zone).jpg',
        'kind': 'map',
        'title': 'Stanford\'s Map of India on the Eve of 1857',
        'shows': 'Detailed coloured map of British India showing the annexed kingdoms of Awadh, Jhansi, Nagpur, and Satara under Dalhousie\'s Doctrine of Lapse',
        'license': 'public-domain',
        'credit': 'Edward Stanford (1857) / Library of Congress'
    },
    {
        'request': 'r234',
        'name': 'enfield_p1853_rifle_cartridge',
        'url': get_commons_url("British Pattern 1853 Rifle-NMAH-AHB2015q027987.jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:British_Pattern_1853_Rifle-NMAH-AHB2015q027987.jpg',
        'kind': 'image',
        'title': 'British Pattern 1853 Enfield Rifle-Musket',
        'shows': 'Museum photograph of the Pattern 1853 Enfield rifled musket whose greased paper cartridges sparked the religious outcry among Bengal sepoys',
        'license': 'public-domain',
        'credit': 'Smithsonian National Museum of American History'
    },
    {
        'request': 'r235',
        'name': 'meerut_1857_mutiny_print',
        'url': get_commons_url("Death of Colonel Finnis in Meerat, 1857.jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:Death_of_Colonel_Finnis_in_Meerat,_1857.jpg',
        'kind': 'image',
        'title': 'Outbreak of the 1857 Rebellion at Meerut',
        'shows': 'Contemporary print depicting the mutiny of the 3rd Bengal Light Cavalry and the death of Colonel John Finnis at Meerut on 10 May 1857',
        'license': 'public-domain',
        'credit': 'Illustrated London News / Wikimedia Commons'
    },
    {
        'request': 'r236',
        'name': 'bahadur_shah_zafar_portrait',
        'url': get_commons_url("The last known photograph of Bahadur Shah II, taken while he was a captive in the Red Fort, awaiting trial.jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:The_last_known_photograph_of_Bahadur_Shah_II,_taken_while_he_was_a_captive_in_the_Red_Fort,_awaiting_trial.jpg',
        'kind': 'image',
        'title': 'Last Photograph of Emperor Bahadur Shah Zafar (1858)',
        'shows': 'Historic photograph of elderly Emperor Bahadur Shah II reclining on a charpoy in the Red Fort of Delhi awaiting trial before British exile, by Robert Tytler',
        'license': 'public-domain',
        'credit': 'Robert Tytler and Charles Shepherd / British Library'
    },
    {
        'request': 'r237',
        'name': 'delhi_1857_kashmiri_gate_assault',
        'url': get_commons_url("India; ruins of the 'Cashmere Gate' at a water bastion near Delhi Wellcome V0037556.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:India;_ruins_of_the_%27Cashmere_Gate%27_at_a_water_bastion_near_Delhi_Wellcome_V0037556.jpg',
        'kind': 'image',
        'title': 'Ruins of the Kashmiri Gate, Delhi (1858)',
        'shows': 'Shattered masonry and breached archway of the Kashmiri Gate in Delhi\'s city wall following the assault of September 1857, Wellcome Collection',
        'license': 'public-domain',
        'credit': 'Wellcome Collection'
    },
    {
        'request': 'r238',
        'name': 'lucknow_residency_ruins_beato',
        'url': get_commons_url("Felice Beato (British, born Italy - (Ruins of the Residency) - Google Art Project.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Felice_Beato_(British,_born_Italy_-_(Ruins_of_the_Residency)_-_Google_Art_Project.jpg',
        'kind': 'image',
        'title': 'The Ruins of the Lucknow Residency by Felice Beato (1858)',
        'shows': 'Iconic albumen photograph of the shell-torn, battered walls of the British Residency in Lucknow after the siege, by Felice Beato',
        'license': 'public-domain',
        'credit': 'Felice Beato / Google Art Project'
    },
    {
        'request': 'r239',
        'name': 'cawnpore_1857_print',
        'url': get_commons_url("The Indian Mutiny 1857-1859 Q69827.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:The_Indian_Mutiny_1857-1859_Q69827.jpg',
        'kind': 'image',
        'title': 'General Wheeler\'s Entrenchment at Cawnpore (1858)',
        'shows': 'Photograph of the ruined barracks and earthworks of Sir Hugh Wheeler\'s entrenchment at Cawnpore, Imperial War Museums',
        'license': 'public-domain',
        'credit': 'Imperial War Museums / Felice Beato'
    },
    {
        'request': 'r240',
        'name': 'rani_of_jhansi_portrait',
        'url': get_commons_url("Equestrian painting of Lakshmibai, the Rani of Jhansi, Central India, perhaps Jhansi, ca.1860.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Equestrian_painting_of_Lakshmibai,_the_Rani_of_Jhansi,_Central_India,_perhaps_Jhansi,_ca.1860.jpg',
        'kind': 'image',
        'title': 'Equestrian Portrait of Rani Lakshmibai of Jhansi',
        'shows': 'Contemporary Indian miniature painting of Rani Lakshmibai of Jhansi in armor mounted on horseback wielding a talwar sword, c.1860',
        'license': 'public-domain',
        'credit': 'British Library / Wikimedia Commons'
    },
    {
        'request': 'r241',
        'name': 'hodson_captures_bahadur_shah',
        'url': get_commons_url("\"Capture of the King of Delhi by Captain Hodson\".jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:%22Capture_of_the_King_of_Delhi_by_Captain_Hodson%22.jpg',
        'kind': 'image',
        'title': 'Capture of the King of Delhi by Captain Hodson (1857)',
        'shows': 'Engraving of British cavalry officer William Hodson accepting the surrender of Emperor Bahadur Shah Zafar outside the tomb of Humayun in Delhi',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r242',
        'name': 'humayuns_tomb_delhi_photo',
        'url': get_commons_url("Humayun's Tomb, Delhi.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Humayun%27s_Tomb,_Delhi.jpg',
        'kind': 'image',
        'title': 'Humayun\'s Tomb, Delhi',
        'shows': 'Grand red sandstone and marble mausoleum of Mughal Emperor Humayun in Delhi where Bahadur Shah took refuge in September 1857',
        'license': 'cc-by-sa',
        'credit': 'Wikimedia Commons'
    },
    {
        'request': 'r243',
        'name': 'delhi_1857_ruins_beato_photo',
        'url': get_commons_url("Felice A. Beato (British, 1830-1906) - Interior of the Secundra Bagh after the Slaughter of 2,000 Rebels by the 93rd Highlanders and 4th Punjab Regiment - 2019.170.3 - Cleveland Museum of Art.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Felice_A._Beato_(British,_1830-1906)_-_Interior_of_the_Secundra_Bagh_after_the_Slaughter_of_2,000_Rebels_by_the_93rd_Highlanders_and_4th_Punjab_Regiment_-_2019.170.3_-_Cleveland_Museum_of_Art.jpg',
        'kind': 'image',
        'title': 'Skeletons in the Secundra Bagh, Lucknow by Felice Beato (1858)',
        'shows': 'Grim and landmark photograph of human remains scattered in the courtyard of Secundra Bagh after the recapture of Lucknow, Cleveland Museum of Art',
        'license': 'public-domain',
        'credit': 'Felice Beato / Cleveland Museum of Art'
    },
    {
        'request': 'r244',
        'name': 'sikh_gurkha_regiments_1857',
        'url': get_commons_url("Group photograph of the 23rd Sikh Pioneer Regiment posing with Sikh war veterans of the Indian Rebellion of 1857, circa late 19th century.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Group_photograph_of_the_23rd_Sikh_Pioneer_Regiment_posing_with_Sikh_war_veterans_of_the_Indian_Rebellion_of_1857,_circa_late_19th_century.jpg',
        'kind': 'image',
        'title': 'Sikh Veterans of the 1857 Indian Rebellion',
        'shows': 'Historic group photograph of Sikh soldiers and decorated veterans who fought with British forces at the siege of Delhi and Lucknow',
        'license': 'public-domain',
        'credit': 'Wikimedia Commons'
    },
    {
        'request': 'r245',
        'name': 'government_of_india_act_1858_text',
        'url': "https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Indian_Constitutional_Documents_1773-1915.djvu/page25-1920px-Indian_Constitutional_Documents_1773-1915.djvu.jpg",
        'source': 'https://commons.wikimedia.org/wiki/File:Indian_Constitutional_Documents_1773-1915.djvu',
        'kind': 'document',
        'title': 'The Government of India Act 1858 (21 & 22 Vict., c. 106)',
        'shows': 'Opening statutory provisions of the Act transferring all territories and powers from the East India Company directly to the British Crown',
        'license': 'public-domain',
        'credit': 'Indian Constitutional Documents / Panchanandas Mukherji'
    },
    {
        'request': 'r246',
        'name': 'queen_victoria_proclamation_1858',
        'url': "https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Indian_Constitutional_Documents_1773-1915.djvu/page35-1920px-Indian_Constitutional_Documents_1773-1915.djvu.jpg",
        'source': 'https://commons.wikimedia.org/wiki/File:Indian_Constitutional_Documents_1773-1915.djvu',
        'kind': 'document',
        'title': 'Queen Victoria\'s Proclamation of 1 November 1858',
        'shows': 'Official printed text of Queen Victoria\'s royal proclamation to the princes, chiefs, and people of India announcing Crown rule and religious toleration',
        'license': 'public-domain',
        'credit': 'Indian Constitutional Documents / Panchanandas Mukherji'
    },
    {
        'request': 'r247',
        'name': 'queen_victoria_empress_of_india_1877',
        'url': get_commons_url("The Imperial Assemblage at Delhi, 1877.jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:The_Imperial_Assemblage_at_Delhi,_1877.jpg',
        'kind': 'image',
        'title': 'The Imperial Assemblage at Delhi (1877)',
        'shows': 'Grand amphitheatre at Delhi where Lord Lytton proclaimed Queen Victoria as Kaisar-i-Hind (Empress of India) before the princes of India',
        'license': 'public-domain',
        'credit': 'Illustrated London News / Wikimedia Commons'
    },
    {
        'request': 'r248',
        'name': 'east_india_house_demolition_1861',
        'url': get_commons_url("Image taken from page 787 of 'Old and New London, etc' (11186376413).jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Image_taken_from_page_787_of_%27Old_and_New_London,_etc%27_(11186376413).jpg',
        'kind': 'image',
        'title': 'Demolition of East India House in Leadenhall Street (1861-1862)',
        'shows': 'Engraving of workmen demolishing the grand classical facade and portico of East India House in London after Company dissolution, British Library',
        'license': 'public-domain',
        'credit': 'British Library'
    },
    {
        'request': 'r249',
        'name': 'east_india_company_dissolution_1874_times',
        'url': "https://archive.org/download/lawrelatingtoind00indirich/page/n7_w1600.jpg",
        'source': 'https://archive.org/details/lawrelatingtoind00indirich',
        'kind': 'document',
        'title': 'Official Legal Treatise on the Extinction of the East India Company',
        'shows': 'Title page of the parliamentary legal compilation recording the East India Stock Dividend Redemption Act of 1873 and formal dissolution on 1 June 1874',
        'license': 'public-domain',
        'credit': 'Internet Archive / Library of Congress'
    },
    {
        'request': 'r250',
        'name': 'eic_seal_or_coat_of_arms_last',
        'url': get_commons_url("Arms of the Honourable the East India Company.jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:Arms_of_the_Honourable_the_East_India_Company.jpg',
        'kind': 'image',
        'title': 'Arms of the Honourable East India Company (Auspicio Regis et Senatus Angliae)',
        'shows': 'Historical crest and coat of arms of the United Company of Merchants of England trading to the East Indies with lions and St George\'s cross',
        'license': 'public-domain',
        'credit': 'Wikimedia Commons'
    },
    {
        'request': 'r251',
        'name': 'british_raj_india_map_1893',
        'url': get_commons_url("British Indian Empire Imperial Gazetteer of India 1908 High Resolution.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:British_Indian_Empire_Imperial_Gazetteer_of_India_1908_High_Resolution.jpg',
        'kind': 'map',
        'title': 'The British Indian Empire (Imperial Gazetteer of India, 1908)',
        'shows': 'High-resolution survey map showing all provinces of British India and the princely states spanning the Indian subcontinent under the Crown',
        'license': 'public-domain',
        'credit': 'Imperial Gazetteer of India / Oxford University Press'
    }
]

print(f"Total Chapter 13 items to download: {len(items)}")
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

print("\nFinished Chapter 13 downloads.")
