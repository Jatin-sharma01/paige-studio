import urllib.request
import urllib.parse
import json

filenames = [
    'Old Fort William plate33.jpg',
    'Old Fort William plate9.jpg',
    'Fort William, Calcutta, 1735.jpg',
    'Calcutta, 1756.png',
    "The Black hole' june 20 1756.jpg",
    'Hartes Schicksal einniger Engeländer in einem Gefängnis 1757.jpg',
    "The Old Fort, the Playhouse, Holwell's Monument from Views of Calcutta.jpg",
    'John Zephaniah Holwell.jpg',
    'William Hoare (1707-1792) - The Drake Family, Fernhill, Berkshire - BATVG , P , 1991.14 - Bath Assembly Rooms.jpg',
    'Edward Fisher - Charles Watson Esq , Vice-Admiral of the White - B1977.14.11797 - Yale Center for British Art.jpg',
    'Charles Watson (1714-1757).jpg',
    'Capture de Chandernagor en 1757 par la Royal Navy.jpg',
    'Robert Clive, 1st Baron Clive by Thomas Gainsborough.jpg',
    "Mir Ja'afar.jpg",
    'Mir Jaffar, Nawab of Murshidabad, with a courtier and attendants (6124504029).jpg',
    'The Ghost of Omichund (BM 1868,0808.10033).jpg',
    'Mir Jafar and his son Miran delivering the Treaty of 1757 to William Watts.jpg',
    'Dominic Serres, the Elder - The Capture of Chandernagore, March 1757 RMG BHC0378.tiff'
]

titles = '|'.join(['File:' + f for f in filenames])
url = 'https://commons.wikimedia.org/w/api.php?action=query&titles=' + urllib.parse.quote(titles) + '&prop=imageinfo&iiprop=size|url|mime&format=json'
req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-Video-Workflow)'})

with urllib.request.urlopen(req) as resp:
    data = json.load(resp)

pages = data['query']['pages']
for pid, p in pages.items():
    title = p['title']
    if 'imageinfo' in p:
        info = p['imageinfo'][0]
        w, h = info['width'], info['height']
        mime = info['mime']
        print(f'{title}: {w}x{h}, {mime}')
    else:
        print(f'{title}: NOT FOUND')
