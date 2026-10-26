import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

# 1. Search Archive.org for Hunter Annals of Rural Bengal
url = 'https://archive.org/advancedsearch.php?q=title%3A%28Annals+of+Rural+Bengal%29+AND+creator%3A%28Hunter%29&fl[]=identifier,title,year&rows=5&output=json'
req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2 (faceless history channel research)'})
with urllib.request.urlopen(req) as resp:
    d = json.load(resp)
print("=== Archive.org Hunter ===")
for doc in d['response']['docs']:
    print(doc['identifier'], doc.get('title',''), doc.get('year',''))

# 2. Check specific files on Commons
test_files = [
    'Thomas Daniell - Riverside Village, Bengal, Upper India - B2000.6.176 - Yale Center for British Art.jpg',
    'Warren Hastings by Lemuel Francis Abbott.jpg',
    'Ruins in the city of Gaur, West Bengal. Coloured aquatint by Wellcome V0050463.jpg',
    'Grain dealers, Hindoos, Sind (NYPL b13409080-1125579).jpg',
    '1776 Rennell - Dury Wall Map of Bihar and Bengal, India - Geographicus - BaharBengal-dury-1776.jpg',
    'James Rennell 1776 Map of Bengal west of Hugli River.jpg',
    'Paddy West Bengal.jpg',
    'Residency Cemetery, Babulbona in Baharampur 13.jpg'
]

titles = '|'.join(['File:' + f for f in test_files])
url2 = 'https://commons.wikimedia.org/w/api.php?action=query&titles=' + urllib.parse.quote(titles) + '&prop=imageinfo&iiprop=size|url|extmetadata&format=json'
req2 = urllib.request.Request(url2, headers={'User-Agent': 'PaigeStudio/0.2 (faceless history channel research)'})
with urllib.request.urlopen(req2) as resp:
    d2 = json.load(resp)

print("\n=== Commons files ===")
for p in d2['query']['pages'].values():
    if 'imageinfo' in p:
        ii = p['imageinfo'][0]
        meta = ii.get('extmetadata', {})
        lic = meta.get('LicenseShortName', {}).get('value', 'Unknown')
        print(f"FOUND: {p['title']} -> {ii['width']}x{ii['height']} ({lic})")
    else:
        print(f"NOT FOUND: {p['title']}")
