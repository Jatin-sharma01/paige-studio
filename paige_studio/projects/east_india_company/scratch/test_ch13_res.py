import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

test_files = [
    'The last known photograph of Bahadur Shah II, taken while he was a captive in the Red Fort, awaiting trial.jpg',
    'Equestrian painting of Lakshmibai, the Rani of Jhansi, Central India, perhaps Jhansi, ca.1860.jpg',
    '"Capture of the King of Delhi by Captain Hodson".jpg',
    'James Ramsay, 1st Marquess of Dalhousie by Sir John Watson-Gordon.jpg',
    'British Pattern 1853 Rifle-NMAH-AHB2015q027987.jpg',
    'Death of Colonel Finnis in Meerat, 1857.jpg',
    'India; ruins of the \'Cashmere Gate\' at a water bastion near Delhi Wellcome V0037556.jpg',
    'Felice Beato (British, born Italy - (Ruins of the Residency) - Google Art Project.jpg',
    'The Indian Mutiny 1857-1859 Q69827.jpg',
    'Group photograph of the 23rd Sikh Pioneer Regiment posing with Sikh war veterans of the Indian Rebellion of 1857, circa late 19th century.jpg',
    'Saint Helena Act 1833 (UKPGA Will4-3-4-85).pdf'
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
