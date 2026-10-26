import urllib.request
import urllib.parse
import json

test_files = [
    'Old Court House and Writers Building1786.jpg',
    '1788 dalhouse square.jpg',
    'The Writers Building and the Old Court House.jpg',
    'Old Court House, Calcutta.jpg',
    'Major-General Robert Clive, 1st Baron Clive by Nathaniel Dance (later Dance-Holland).jpg',
    'Robert Clive, 1st Baron Clive by Thomas Gainsborough.jpg',
    'A Zamindar or landowner, Company School, c.1820.jpg',
    'A landholder or zamindar of Bengal.jpg',
    'A munshi or clerk, Company School.jpg'
]

titles = '|'.join(['File:' + f for f in test_files])
url = 'https://commons.wikimedia.org/w/api.php?action=query&titles=' + urllib.parse.quote(titles) + '&prop=imageinfo&iiprop=size|url&format=json'
req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-Video-Workflow)'})
with urllib.request.urlopen(req) as resp:
    d = json.load(resp)

for p in d['query']['pages'].values():
    if 'imageinfo' in p:
        print(p['title'], '->', p['imageinfo'][0]['width'], 'x', p['imageinfo'][0]['height'])
    else:
        print(p['title'], '-> NOT FOUND')
