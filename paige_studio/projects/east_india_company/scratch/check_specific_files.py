import urllib.request
import urllib.parse
import json
import time
import sys

sys.stdout.reconfigure(encoding='utf-8')

USER_AGENT = "AntigravityEICBot/1.0 (educational research; contact@example.com)"

check_titles = [
    ("r050", "File:Jahangir investing a courtier with a robe of honour watched by Sir Thomas Roe, English ambassador to the court of Jahangir at Agra from 1615-18, and others.jpg"),
    ("r050_alt", "File:Mural in St Stephen's Hall - Sir Thomas Roe at the court of Ajmer, 1614.jpg"),
    ("r051", "File:King James I of England and VI of Scotland by Arnold van Brounckhorst.jpg"),
    ("r051_alt", "File:Anoniem (Noordelijke Nederlanden) - Portrait of James I (1566-1625), King of England - 105 - Mauritshuis.jpg"),
    ("r053", "File:Battle of Swally.jpg"),
    ("r053_alt", "File:Een gevecht tussen Hollandse en Portugese schepen, SK-A-1364.jpg"),
    ("r060_alt", "File:A Mapp of the Island of Bombay by John Fryer.jpg"),
    ("r060_alt2", "File:Bombay and its environs in 1672.jpg"),
    ("r061_alt", "File:A View of Bombay Green in 1767.jpg"),
    ("r061_alt2", "File:Bombay from the Malabar Hill, 1767.jpg"),
    ("r061_alt3", "File:A View of Bombay Harbour, 1767.jpg"),
    ("r066_alt", "File:Dress in chintz, ca. 1770-1790.jpg"),
    ("r066_alt2", "File:Robe à l'anglaise chintz.jpg"),
    ("r066_alt3", "File:Banyan in chintz, 18th century.jpg")
]

for label, title in check_titles:
    encoded = urllib.parse.quote(title)
    url = f"https://en.wikipedia.org/w/api.php?action=query&titles={encoded}&prop=imageinfo&iiprop=url|size|extmetadata&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=15) as r:
            data = json.loads(r.read().decode('utf-8'))
        pages = data.get('query', {}).get('pages', {})
        for _, page in pages.items():
            iis = page.get('imageinfo', [])
            if not iis:
                continue
            ii = iis[0]
            print(f"[{label}] {ii.get('width')}x{ii.get('height')} | {title}")
            print(f"  URL: {ii.get('url')}")
    except Exception as e:
        print(f"[{label}] ERR: {e}")
    time.sleep(1.0)
