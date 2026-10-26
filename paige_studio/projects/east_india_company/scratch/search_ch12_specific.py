import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

test_files = [
    # r206
    'Thirteen Factories Guangzhou 1805.jpg',
    'Thirteen Factories in Guangzhou.jpg',
    'A View of the Foreign Factories at Canton.jpg',
    'View of the Foreign Factories at Canton MET DP278575.jpg',
    'The "Thirteen Factories" at Canton, China MET DP149845.jpg',
    # r207
    'View of Whampoa Reach and the Anchorage, Canton River.jpg',
    'Whampoa Reach, with Foreign and Chinese Craft.jpg',
    'Whampoa Anchorage, China MET DP149844.jpg',
    # r217
    'Destruction of Opium at Humen.jpg',
    'Humen opium destruction.jpg',
    'Lin Zexu at Humen.jpg',
    # r221
    'Battle of Chuenpi.jpg',
    'Battle of Chuenpee.jpg',
    'The Battle of Chuenpi, 3 November 1839.jpg',
    'Capture of Chusan.jpg',
    # r226
    'Treaty Ports China 1842.png',
    'Treaty ports of China 1842.jpg',
    'Map of the Treaty Ports of China.jpg',
    'China 1842 treaty ports map.jpg'
]

titles = '|'.join(['File:' + f for f in test_files])
url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={urllib.parse.quote(titles)}&prop=imageinfo&iiprop=size|url|extmetadata&format=json"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 PaigeStudio/1.0'})
try:
    with urllib.request.urlopen(req) as resp:
        d = json.load(resp)
    for p in d['query']['pages'].values():
        if 'imageinfo' in p:
            ii = p['imageinfo'][0]
            print(f"FOUND: {p['title']} -> {ii['width']}x{ii['height']}")
            print(f"  url: {ii['url']}")
        else:
            pass
except Exception as e:
    print("ERROR:", e)
