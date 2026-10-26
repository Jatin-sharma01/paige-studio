import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

candidates = [
    # r015
    "File:Two silver rupee coins from the Bengal Presidency, during the reign of Shah Alam II in Company Raj, minted in Old Calcutta Mint, photographed from a personal collection in West Bengal, India, by Yogabrata Chakraborty on August 19, 2023.jpg",
    "File:East India Company Silver Rupee 1835 William IV King.jpg",
    "File:Silver Rupee coins of the Bengal Presidency, struck in the name of Mughal emperor Shah Alam II, photographed by Yogabrata Chakraborty.jpg",
    # r021
    "File:The Lahore Gate, detail from the 'The Delhi Panorama', by Mazhar Ali Khan, 1846.jpg",
    "File:The Delhi Gate, detail from the 'The Delhi Panorama', by Mazhar Ali Khan, 1846.jpg",
    # r050
    "File:Sir Thomas Roe at the court of Ajmer, 1614.jpg",
    "File:Mural in St Stephen's Hall - Sir Thomas Roe at the court of Ajmer, 1614.jpg",
    "File:Jahangir and Sir Thomas Roe.jpg"
]

for t in candidates:
    t_enc = urllib.parse.quote(t)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={t_enc}&prop=imageinfo&iiprop=url|size&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': 'EICDocBot/1.0'})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            data = json.loads(r.read().decode('utf-8'))
            pages = data.get('query', {}).get('pages', {})
            for pid, pdata in pages.items():
                if 'imageinfo' in pdata:
                    info = pdata['imageinfo'][0]
                    print(f"FOUND: {t} -> {info['width']}x{info['height']} ({info['size']} bytes)")
                    print(f"  URL: {info['url']}")
                else:
                    print(f"NOT FOUND: {t}")
    except Exception as e:
        print(f"ERR {t}: {e}")
