import urllib.request
import urllib.parse
import json

test_files = [
    # r136
    'Nawab Mir Qasim Ali Khan van Bengalen, RP-T-1992-1(R).jpg',
    'Nawab Mir Qasim of Bengal.jpg',
    'Mir Qasim, Nawab of Bengal.jpg',
    # r137
    'Munger Fort, Bihar.jpg',
    'The Fort of Monghyr, upon the River Ganges.jpg',
    'Monghyr Fort Daniell.jpg',
    'Part of the Fort of Monghyr, on the River Ganges Wellcome L0021666.jpg',
    # r138
    'Section of an illustration of Begum Samru and her army, made 1805–26.png',
    'Sepoys of the Bengal Army.jpg',
    'Bengal Native Infantry 1760.jpg',
    # r139
    'The Diaries of three surgeons of Patna, 1763 (1909) (14596116070).jpg',
    'The Monument to the Victims of the Patna Massacre.jpg',
    'Patna Massacre Memorial.jpg',
    # r140
    'Battle of Buxar, 1764.jpg',
    'The Battle of Buxar.jpg',
    'Battle of Buxar.jpg',
    # r141
    'Map of Buxar and its Battle.jpg',
    'Battle of Buxar 1764 map.jpg',
    'Plan of the battle of Buxar.jpg',
    # r142
    'Sir Hector Munro by David Martin.jpg',
    'Sir Hector Munro, 1726 - 1805.jpg',
    # r143
    'Tilly Kettle - Shuja-ud-daula, Nawab of Oudh - Google Art Project.jpg',
    'Shuja-ud-Daula, Nawab of Awadh, with his son Asaf-ud-Daula.jpg',
    # r144
    "Shah 'Alam conveying the grant of the Diwani to Lord Clive.jpg",
    "Benjamin West - Shah 'Alam conveying the grant of the Diwani to Lord Clive.jpg",
    # r145
    'The Chalis Satun, or Hall of Forty Pillars, at Allahabad, Ut Wellcome V0050465.jpg',
    'Fort at Allahabad, on the River Jumna, by Thomas Daniell, 1796.jpg',
    'Part of the Palace in the Fort of Allahabad, on the Jumna.jpg',
    # r146
    "Farman by the Mughal ruler Shah 'Alam II (Asnad.org, 1).jpg",
    'Diwani grant 1765.jpg',
    'Shah Alam Farman 1765.jpg',
    # r147
    'The Treaty of Allahabad, August 16, 1765.jpg',
    'Treaty of Allahabad 1765.jpg',
    # r148
    'An actual survey, of the provinces of Bengal, Bahar &c. (1794) By Major James Rennell.jpg',
    'Rennell Bengal 1776.jpg',
    # r149
    "Robert Clive, 1st Baron Clive by Thomas Gainsborough.jpg",
    "Thomas Gainsborough (1727-1788) (after) - Robert Clive (1725–1774), Baron Clive of Plassey, 'Clive of India' - 1180787.2 - National Trust.jpg",
    "Robert Clive, 1st Baron Clive by Nathaniel Dance.jpg",
    "Nathaniel Dance - Robert Clive - NPG 39.jpg",
    # r150
    'A Zamindar or landowner.jpg',
    'A landholder or zamindar of Bengal.jpg',
    'Indian Revenue Collector (Tahsildar) and Staff - Google Art Project.jpg',
    'Company School painting of a Zamindar.jpg',
    # r151
    'Old Court House and Writers Building1786.jpg',
    'Writers Building and Old Court House, Calcutta.jpg',
    'Writers Buildings, Calcutta by Thomas Daniell.jpg',
    'Writers Building Calcutta 1798.jpg'
]

# Query commons API in chunks
for i in range(0, len(test_files), 20):
    chunk = test_files[i:i+20]
    titles = '|'.join(['File:' + f for f in chunk])
    url = 'https://commons.wikimedia.org/w/api.php?action=query&titles=' + urllib.parse.quote(titles) + '&prop=imageinfo&iiprop=size|url|extmetadata&format=json'
    req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-Video-Workflow)'})
    try:
        with urllib.request.urlopen(req) as resp:
            d = json.load(resp)
        for p in d['query']['pages'].values():
            if 'imageinfo' in p:
                ii = p['imageinfo'][0]
                meta = ii.get('extmetadata', {})
                lic = meta.get('LicenseShortName', {}).get('value', 'Unknown')
                print(f"FOUND: {p['title']} -> {ii['width']}x{ii['height']} ({lic})")
                print(f"       url: {ii['url']}")
            else:
                print(f"NOT FOUND: {p['title']}")
    except Exception as e:
        print("ERROR:", e)
