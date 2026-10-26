import sys
import urllib.request
import urllib.parse
import json

sys.stdout.reconfigure(encoding='utf-8')

files = [
    'File:Andrea Appiani - General Desaix - WGA00782.jpg',
    'File:Louis charles desaix.jpg',
    'File:Jean Broc - "Death of general Desaix".jpg',
    'File:Regnault - Mort de Desaix à Marengo, 14 juin 1800.jpg',
    'File:Louisiana Purchase Treaty, Page 1 (5553723360).jpg',
    "File:Duc d'Enghien - Nanine Vallain - Musée Condé.jpeg",
    'File:Louis-Antoine de Bourbon-Condé.jpg',
    'File:Hennequin - Napoléon Ier distribue les croix de la légion d\'honneur au camp de Boulogne le 16 août 1804 (grand).jpg',
    'File:Camp de Boulogne, an XII (1804), ND2795.jpg',
    'File:Charles Thévenin - Reddition de la ville d\'Ulm.jpg',
    'File:Charles Meynier Michel Ney.jpg'
]

for f in files:
    url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={urllib.parse.quote(f)}&prop=imageinfo&iiprop=url|size&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudioBot/1.0 (contact@example.com)'})
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.load(resp)
            p = list(data['query']['pages'].values())[0]
            if 'imageinfo' in p:
                ii = p['imageinfo'][0]
                print(f, ii['width'], 'x', ii['height'], ii['url'])
    except Exception as e:
        print(f, 'ERROR:', e)
