import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

test_files = [
    'Battle of Buxar -Crown and company- Arthur Edward Mainwaring pg.144.jpg',
    'The Sepoys at Buxar.jpg',
    'Robert Clive, 1st Baron Clive by Nathaniel Dance, (later Sir Nathaniel Dance-Holland, Bt).jpg',
    'Nathaniel Dance-Holland (1735-1811) - Robert Clive (1725–1774), 1st Baron Clive of Plassey, \'Clive of India\' - 1180917 - National Trust.jpg',
    'Thomas Daniell - Pinnace sailing down the Ganges past Monghyr Fort - Google Art Project.jpg',
    'Fort at Monghyr on the river Ganges, India. Coloured etching Wellcome V0050406.jpg',
    'Supreme Court of Judicature at Fort William The New Court House and Chandpam Ghaut from the Views of Calcutta.jpg',
    'An actual survey, of the provinces of Bengal, Bahar &c. (1794) By Major James Rennell.jpg',
    'Chowdhuri Zamindar Janmenjay Mallick Bahadur.jpg',
    'Painting of a soldier from Jalandhar and a Zamindar from a series of twelve paintings, ca.1850.jpg'
]

titles = '|'.join(['File:' + f for f in test_files])
url = 'https://commons.wikimedia.org/w/api.php?action=query&titles=' + urllib.parse.quote(titles) + '&prop=imageinfo&iiprop=size|url|extmetadata&format=json'
req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-Video-Workflow)'})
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
