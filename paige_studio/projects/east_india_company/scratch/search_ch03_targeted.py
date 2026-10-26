import sys
import json
import urllib.request
import urllib.parse

sys.stdout.reconfigure(encoding='utf-8')

USER_AGENT = "EICAssetDownloader/1.0 (educational history video project; contact: local)"

def search_commons(query, limit=5):
    encoded = urllib.parse.quote(query + " filetype:bitmap")
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={encoded}&srnamespace=6&srlimit={limit}&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode('utf-8'))
        results = []
        for hit in data.get('query', {}).get('search', []):
            title = hit['title']
            results.append(title)
        return results
    except Exception as e:
        return [f"ERR: {e}"]

def get_image_info(title):
    encoded = urllib.parse.quote(title)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={encoded}&prop=imageinfo&iiprop=url|size|extmetadata&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode('utf-8'))
        pages = data.get('query', {}).get('pages', {})
        for _, page in pages.items():
            ii = page.get('imageinfo', [{}])[0]
            url = ii.get('url', '')
            w = ii.get('width', 0)
            h = ii.get('height', 0)
            meta = ii.get('extmetadata', {})
            lic = meta.get('LicenseShortName', {}).get('value', 'unknown')
            return {'url': url, 'width': w, 'height': h, 'license': lic, 'title': title}
    except Exception as e:
        return {'err': str(e)}

targets = {
    'r047': ["Jahangir holding portrait Akbar", "Jahangir Abu'l Hasan", "Emperor Jahangir portrait", "Jahangir miniature"],
    'r050': ["Sir Thomas Roe Jahangir", "Thomas Roe court Jahangir", "Roe at the court of Jahangir", "Thomas Roe Mughal"],
    'r052': ["Battle of Swally", "Sea fight off Surat 1612", "Thomas Best Surat", "Swally Hole"],
    'r053': ["Captain Thomas Best", "Thomas Best 1612", "Dragon English ship 1600s", "Red Dragon East India Company"],
    'r054': ["Surat Baldaeus", "Suratte 1600s", "View of Surat", "Surat factory 17th century", "Surat Dutch factory"],
    'r055': ["English factory Surat", "Factory at Surat", "Surat English lodge", "Ovington Voyage to Suratt"],
    'r056': ["Fort St George Madras Jan van Ryne", "Fort St George Madras 1754", "View of Fort St George Madras", "Jan van Ryne Fort St George"],
    'r057': ["Plan of Fort St George Madras", "Map Fort St George Madras", "Madras 1700 map", "Fort St George 1726"],
    'r060': ["Bombay map 1670", "Fryer map Bombay", "Bombay seven islands", "Island of Bombay map 1672", "Heber map Bombay"],
    'r061': ["Bombay Castle 1700", "Bombay harbour print 1700", "Bombay green 1700", "View of Bombay Grose", "View of Bombay 1700s"],
    'r062': ["Jan van Ryne Fort William", "Perspective View of Fort William Jan Van Ryne", "Fort William Calcutta 1754"],
    'r064': ["Palampore tree of life", "Palampore Met", "Coromandel chintz 18th century", "Indian chintz cotton 18th century", "Palampore V&A"],
    'r065': ["Dacca muslin", "Dhaka muslin woman", "weavers muslin Dacca", "Bengal muslin", "Muslin dress 18th century"],
    'r066': ["Calico craze London", "Calico Act 1721", "Spitalfields weavers calico", "Indian calico print satire", "Calico riot"],
    'r067': ["Indian weavers Company School", "Spinning weaving India Company School", "Indian cotton weavers painting", "Tashrih al-aqvam weaver"]
}

for req_id, queries in targets.items():
    print(f"=== {req_id} ===")
    found = False
    for q in queries:
        titles = search_commons(q, limit=3)
        if titles and not titles[0].startswith("ERR"):
            for t in titles:
                info = get_image_info(t)
                if info and info.get('width', 0) >= 1200:
                    print(f"  [{q}] -> {t} ({info.get('width')}x{info.get('height')}) [{info.get('license')}]")
                    found = True
            if found:
                break
        else:
            print(f"  [{q}] -> no hits")
    if not found:
        print("  -> NO MATCHES YET")
