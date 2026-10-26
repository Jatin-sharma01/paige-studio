import urllib.request
import urllib.parse
import json

url = 'https://commons.wikimedia.org/w/api.php?action=query&list=categorymembers&cmtitle=Category:Mir_Jafar&cmlimit=50&format=json'
req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-Video-Workflow)'})
with urllib.request.urlopen(req) as resp:
    data = json.load(resp)

members = data['query']['categorymembers']
titles = [m['title'] for m in members if m['title'].startswith('File:')]
print('Total files:', len(titles))

for chunk in [titles[i:i+20] for i in range(0, len(titles), 20)]:
    u = 'https://commons.wikimedia.org/w/api.php?action=query&titles=' + urllib.parse.quote('|'.join(chunk)) + '&prop=imageinfo&iiprop=size|url&format=json'
    r = urllib.request.Request(u, headers={'User-Agent': 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-Video-Workflow)'})
    with urllib.request.urlopen(r) as res:
        d = json.load(res)
    for p in d['query']['pages'].values():
        if 'imageinfo' in p:
            ii = p['imageinfo'][0]
            print(p['title'], '->', f"{ii['width']}x{ii['height']}")
