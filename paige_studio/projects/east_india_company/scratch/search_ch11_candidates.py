import urllib.request
import urllib.parse
import json
import time
import sys

sys.stdout.reconfigure(encoding='utf-8')

test_files = [
    # r188
    "Warren Hastings by Joshua Reynolds.jpg",
    # r189
    "Warren Hastings by Tilly Kettle.jpg",
    # r190
    "Philip Francis by James Lonsdale.jpg",
    "Sir Philip Francis by James Lonsdale.jpg",
    "Philip Francis by John Hoppner.jpg",
    # r191
    "DUEL BETWEEN WARREN HASTINGS AND PHILIP FRANCIS..gif",
    # r192
    "Thomas Daniell - The Chutes of the Ganges at Benares - Google Art Project.jpg",
    "Thomas Daniell - Dasaswamedh Ghat, Benares - B1977.14.15249 - Yale Center for British Art.jpg",
    "Thomas Daniell - Benares - B2000.6.177 - Yale Center for British Art.jpg",
    "Shivala Ghat, Varanasi.jpg",
    # r193
    "Faizabad palace.jpg",
    "Gulab Bari, Faizabad.jpg",
    "Faizabad Fort.jpg",
    # r194
    "Johann Zoffany - Asaf-ud-Daula, Nawab of Awadh.jpg",
    "Nawab Asaf-ud-Daula.jpg",
    "Asaf-ud-Daula.jpg",
    # r195
    "William Pitt the Younger by John Hoppner.jpg",
    "William Pitt the Younger by John Hoppner (cropped).jpg",
    "William Pitt by John Hoppner.jpg",
    # r196
    "East India Company Act 1784.jpg",
    "Pitt's India Act 1784.jpg",
    # r197
    "Henry Dundas, 1st Viscount Melville by Sir Henry Raeburn.jpg",
    "Henry Dundas, 1st Viscount Melville by Sir Thomas Lawrence.jpg",
    # r198
    "Edmund Burke by Sir Joshua Reynolds.jpg",
    "Edmund Burke by studio of Sir Joshua Reynolds.jpg",
    # r199
    "Trial of Warren Hastings in Westminster Hall.jpg",
    "The Trial of Warren Hastings in Westminster Hall, 1788 by Edward Dayes.jpg",
    "The Trial of Warren Hastings 1788.jpg",
    # r200
    "Westminster Hall by Thomas Rowlandson and Augustus Pugin.jpg",
    "Microcosm of London Plate 097 - Westminster Hall.jpg",
    # r201
    "Richard Brinsley Sheridan by Sir Joshua Reynolds.jpg",
    "Richard Brinsley Sheridan by John Hoppner.jpg",
    # r202
    "Charles James Fox by Karl Anton Hickel.jpg",
    "Charles James Fox by Sir Joshua Reynolds.jpg",
    # r203
    "James Gillray - The Political Banditti assailing the Saviour of India.jpg",
    # r204
    "Articles of Charge against Warren Hastings.jpg",
    # r205
    "Daylesford House.jpg",
    "Daylesford House, Gloucestershire.jpg"
]

# Query commons API in chunks
for i in range(0, len(test_files), 20):
    chunk = test_files[i:i+20]
    titles = '|'.join(['File:' + f for f in chunk])
    url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={urllib.parse.quote(titles)}&prop=imageinfo&iiprop=size|url|extmetadata&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 PaigeStudio/1.0'})
    try:
        with urllib.request.urlopen(req) as resp:
            d = json.load(resp)
        for p in d['query']['pages'].values():
            if 'imageinfo' in p:
                ii = p['imageinfo'][0]
                meta = ii.get('extmetadata', {})
                lic = meta.get('LicenseShortName', {}).get('value', 'Unknown')
                print(f"FOUND: {p['title']} -> {ii['width']}x{ii['height']} ({lic})")
            else:
                pass
    except Exception as e:
        print("ERROR:", e)
    time.sleep(1.2)
