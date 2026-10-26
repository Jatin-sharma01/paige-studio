import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

test_files = [
    'Foreign factories, Canton.jpg',
    'A tea plantation in China with workers packing the tea into Wellcome V0019209.jpg',
    'Tea Packing For Export (7194589422).jpg',
    'A busy examining hall in the opium factory at Patna, India. Wellcome V0019156.jpg',
    'A busy balling room in the opium factory at Patna, India. Li Wellcome V0019155.jpg',
    'A busy mixing room in the opium factory at Patna, India. Lit Wellcome V0019159.jpg',
    'William Hodges - A Mosque at Gazipoor (Ghazipur) - B1978.43.1754 - Yale Center for British Art.jpg',
    'The opium clipper Lanrick.jpg',
    'William John Huggins - The opium ships at Lintin, China, 1824.jpg',
    'Portrait of Lin Zexu.jpeg',
    '清 佚名 《清宣宗道光皇帝朝服像》.jpg',
    'Destroying Chinese war junks, by E. Duncan (1843).jpg',
    'The Hon. E.I. Co. Iron Steam Ship Nemesis, ... with boats of Sulphur, Calliope, Larne and Starling, destroying the Chinese War Junks, in Anson\'s Bay, Jany 7th 1841 PAH8893.jpg',
    'Treaty of Nanking (part of).png',
    'Western Ships in Victoria Harbor, Hong Kong, circa 1845.jpg',
    'The American Flora. Vol. 2, 1855 - pl. 34 Papaver somniferum (8079590663).jpg',
    'Papaver somniferum (BM 1899,0713.208.14).jpg'
]

titles = '|'.join(['File:' + f for f in test_files])
url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={urllib.parse.quote(titles)}&prop=imageinfo&iiprop=size|url|extmetadata&format=json"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) PaigeStudio/1.0'})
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
