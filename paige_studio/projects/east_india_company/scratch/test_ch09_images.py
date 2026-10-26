import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

test_titles = [
    'Mubarak-ud-daula-nawab-of-murshidabad-1770-93-seated-in-durbar-with-sir-john-hadley-doyly-british-resident.jpg',
    'Old Government House, Calcutta by Thomas Daniell.jpg',
    'The Council House, Calcutta by Thomas Daniell.jpg',
    'A View of the Council House and Assembly Rooms, Calcutta.jpg',
    'Government House, Calcutta (1788).jpg',
    'Ploughing in India.jpg',
    'Indian farmer ploughing with bullocks.jpg',
    'A farmer ploughing with two bullocks. Gouache painting by an Indian artist. Wellcome V0045053.jpg',
    'Farmers ploughing a field with oxen. Gouache painting by an Indian artist. Wellcome V0045054.jpg',
    'Two farmers ploughing with oxen. Gouache painting by an Indian artist. Wellcome V0045055.jpg',
    'Cultivator, Bengal.jpg',
    'A storm on the Ganges.jpg',
    'A storm in the Sundarbans.jpg',
    'Thomas Daniell - The Gathering Storm - Google Art Project.jpg'
]

titles = '|'.join(['File:' + f for f in test_titles])
url = 'https://commons.wikimedia.org/w/api.php?action=query&titles=' + urllib.parse.quote(titles) + '&prop=imageinfo&iiprop=size|url|extmetadata&format=json'
req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2 (faceless history channel research)'})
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
