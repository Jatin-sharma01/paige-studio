import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

test_files = [
    'Stanford\'s map of India, 1857 (cropped to eastern zone).jpg',
    'Felice A. Beato (British, 1830-1906) - Interior of the Secundra Bagh after the Slaughter of 2,000 Rebels by the 93rd Highlanders and 4th Punjab Regiment - 2019.170.3 - Cleveland Museum of Art.jpg',
    'Felice A. Beato (British, 1830-1906) - The Secundra Bagh, Showing the Breach and Gateway - 2019.170.37 - Cleveland Museum of Art.jpg',
    'East India House, Leadenhall Street.jpg',
    'East India House 1800.jpg',
    '1893 map of British India.jpg',
    'Map of the Indian Empire, 1909.jpg'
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
