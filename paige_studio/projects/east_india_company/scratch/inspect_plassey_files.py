import urllib.request
import urllib.parse
import json

test_files = [
    'The battle of Plassey, June 23, 1757.jpg',
    'Plassey, 1757.jpg',
    'Battle of Plassey, 1757.jpg',
    'Battle of Plassey.jpg',
    'Plassey1757max.jpg',
    'Plassey War Memorial.jpg',
    'Plassey Monument.jpg',
    'Place of Battle of Plassey.jpg',
    'Clive in the Mango Tope on the eve of Plassey (29574992181).jpg',
    'Clive Examining the Enemy\'s Lines - Battle of Plassey.jpg',
    'TO FIGHT OR NOT TO FIGHT. CLIVE\'S SOLITARY REFLECTIONS BEFORE THE BATTLE OF PLASSEY.gif',
    'The Nawab\'s artillery at Plassey.jpg',
    'Arrival of the Nawab before Clive\'s position at Plassey.png',
    'Lord Clive meeting with Mir Jafar after the Battle of Plassey.jpg',
    'The tomb of Seraj-ud-daullah.jpg',
    'TombSirajUdDaulah.jpg'
]

titles = '|'.join(['File:' + f for f in test_files])
url = 'https://commons.wikimedia.org/w/api.php?action=query&titles=' + urllib.parse.quote(titles) + '&prop=imageinfo&iiprop=size|url|mime&format=json'
req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-Video-Workflow)'})

with urllib.request.urlopen(req) as resp:
    data = json.load(resp)

for p in data['query']['pages'].values():
    if 'imageinfo' in p:
        info = p['imageinfo'][0]
        print(f"{p['title']}: {info['width']}x{info['height']}, {info['mime']}")
    else:
        print(f"{p['title']}: NOT FOUND")
