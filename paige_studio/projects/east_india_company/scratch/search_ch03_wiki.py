import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

USER_AGENT = "AntigravityEICBot/1.0 (educational research; contact@example.com)"

def query_wiki_files(query, limit=10):
    encoded = urllib.parse.quote(query)
    url = f"https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch={encoded}&srnamespace=6&srlimit={limit}&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            data = json.loads(r.read().decode('utf-8'))
        return [hit['title'] for hit in data.get('query', {}).get('search', []) if not hit['title'].lower().endswith(('.pdf', '.djvu', '.svg'))]
    except Exception as e:
        print(f"ERR query {query}: {e}")
        return []

def get_wiki_file_info(title):
    encoded = urllib.parse.quote(title)
    url = f"https://en.wikipedia.org/w/api.php?action=query&titles={encoded}&prop=imageinfo&iiprop=url|size|extmetadata&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            data = json.loads(r.read().decode('utf-8'))
        pages = data.get('query', {}).get('pages', {})
        for _, page in pages.items():
            iis = page.get('imageinfo', [])
            if not iis:
                continue
            ii = iis[0]
            url = ii.get('url', '')
            w = ii.get('width', 0)
            h = ii.get('height', 0)
            meta = ii.get('extmetadata', {})
            lic = meta.get('LicenseShortName', {}).get('value', 'unknown')
            artist = meta.get('Artist', {}).get('value', '')
            desc = meta.get('ImageDescription', {}).get('value', '')
            date = meta.get('DateTimeOriginal', {}).get('value', '')
            return {'url': url, 'width': w, 'height': h, 'license': lic, 'title': title, 'artist': artist, 'date': date, 'desc': desc}
    except Exception as e:
        print(f"ERR info {title}: {e}")
    return None

targets = {
    'r047': ["Jahangir miniature Abu'l Hasan", "Emperor Jahangir portrait", "Jahangir holding portrait of Akbar"],
    'r048': ["Jahangir Preferring a Sufi Shaikh to Kings Bichitr"],
    'r049': ["Sir Thomas Roe Michiel Jansz van Miereveldt"],
    'r050': ["Sir Thomas Roe at the court of Ajmer", "Thomas Roe Jahangir", "Roe at the court of Jahangir"],
    'r051': ["King James I Paul van Somer", "King James I John de Critz", "Portrait of James I Mauritshuis"],
    'r052': ["Fight for three Days between two English East-India-Ships", "Battle of Swally"],
    'r053': ["Red Dragon English ship", "Dragon East India Company Lancaster", "East Indiaman seventeenth century"],
    'r054': ["View of Surat Baldaeus", "Suratte engraving", "Surat factory 17th century", "View of Suratte"],
    'r055': ["English factory Surat", "Dutch factory at Surat", "Factory in Surat", "Surat lodge"],
    'r056': ["Le fort St George sur la cote de Coromandel van Ryne", "Fort St. George, Chennai.jpg"],
    'r057': ["Plan of Fort St George Madras", "Prospect of Fort St George", "Madras map 1700", "Fort St George 1726"],
    'r058': ["Portrait of Catherine of Braganza Wellcome", "Catherine of Braganza Dirk Stoop"],
    'r059': ["King Charles II John Michael Wright", "Charles II Lely"],
    'r060': ["Bombay map 1672", "Island of Bombay Fryer", "Bombay seven islands map", "Map of the Island of Bombay"],
    'r061': ["Bombay Castle 1700s", "Bombay Green print", "View of the Island of Bombay", "Bombay harbour 1700s"],
    'r062': ["A Perspective View of Fort William Jan Van Ryne"],
    'r063': ["The Mausoleum of Job Charnak within the compound of St. John's Church", "Job Charnock's mausoleum"],
    'r064': ["Chintz palampore Coromandel coast", "Palampore Met", "Palampore tree of life"],
    'r065': ["Dacca muslin", "Muslin, Asiatic Society", "Woman wearing muslin India", "Bengal muslin weaver"],
    'r066': ["Calico craze", "Calico Act", "Spitalfields silk weavers London", "English weavers protest calico", "Grisette calico"],
    'r067': ["Weavers Bengal Company School", "Spinning weaving India Company School", "Indian weavers Tashrih al-aqvam", "Tashrih al-aqvam weaver"]
}

for req_id, queries in targets.items():
    print(f"\n=================== {req_id} ===================")
    best_candidate = None
    for q in queries:
        titles = query_wiki_files(q, limit=5)
        for t in titles:
            info = get_wiki_file_info(t)
            if info and (info['width'] >= 1200 or info['height'] >= 1200):
                print(f"  MATCH: {t} ({info['width']}x{info['height']}) [{info['license']}]")
                print(f"    URL: {info['url']}")
                best_candidate = info
                break
        if best_candidate:
            break
    if not best_candidate:
        print("  NO HIT YET - try broader terms")
