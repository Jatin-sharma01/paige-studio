import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

test_files = [
    # r230
    'East India College, Haileybury (BM 1880,1113.1554).jpg',
    'Haileybury college.jpg',
    # r233
    'India 1857 under the British.jpg',
    'India in 1857.jpg',
    '1857 map of India.jpg',
    # r243
    'Secundra Bagh, Lucknow, 1858 (Felice Beato).jpg',
    'The slaughter in the Secundrabagh, Lucknow, 1858.jpg',
    # r248
    'Demolition of the East India House (1861).jpg',
    'Demolition of East India House, Leadenhall Street.jpg',
    'East India House, Leadenhall Street, London. Wood engraving Wellcome V0013588.jpg',
    # r249
    'East India Stock Dividend Redemption Act 1873.pdf',
    'East India Company dissolution 1874.jpg',
    # r251
    'British Indian Empire 1909 Imperial Gazetteer.jpg',
    'Imperial Gazetteer of India British India map.jpg',
    'Map of the British Indian Empire 1909.jpg',
    '1909 Imperial Gazetteer of India map.jpg'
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
            print(f"NOT FOUND: {p['title']}")
except Exception as e:
    print("ERROR:", e)
