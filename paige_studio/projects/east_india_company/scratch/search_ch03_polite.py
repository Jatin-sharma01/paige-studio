import urllib.request
import urllib.parse
import json
import time
import sys

sys.stdout.reconfigure(encoding='utf-8')

USER_AGENT = "AntigravityEICBot/1.0 (educational research; contact@example.com)"

def call_wiki(url):
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=15) as r:
                return json.loads(r.read().decode('utf-8'))
        except urllib.error.HTTPError as e:
            if e.code == 429:
                wait = (attempt + 1) * 8
                print(f"[429 Rate Limit] Waiting {wait}s...", file=sys.stderr)
                time.sleep(wait)
            else:
                print(f"HTTP error {e.code}: {e.reason}", file=sys.stderr)
                return None
        except Exception as e:
            print(f"Request error: {e}", file=sys.stderr)
            time.sleep(2)
    return None

def search_files(query, limit=5):
    encoded = urllib.parse.quote(query)
    url = f"https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch={encoded}&srnamespace=6&srlimit={limit}&format=json"
    data = call_wiki(url)
    time.sleep(1.5)
    if not data:
        return []
    return [hit['title'] for hit in data.get('query', {}).get('search', []) if not hit['title'].lower().endswith(('.pdf', '.djvu', '.svg'))]

def get_info(title):
    encoded = urllib.parse.quote(title)
    url = f"https://en.wikipedia.org/w/api.php?action=query&titles={encoded}&prop=imageinfo&iiprop=url|size|extmetadata&format=json"
    data = call_wiki(url)
    time.sleep(1.5)
    if not data:
        return None
    pages = data.get('query', {}).get('pages', {})
    for _, page in pages.items():
        iis = page.get('imageinfo', [])
        if not iis:
            continue
        ii = iis[0]
        meta = ii.get('extmetadata', {})
        return {
            'title': title,
            'url': ii.get('url', ''),
            'width': ii.get('width', 0),
            'height': ii.get('height', 0),
            'license': meta.get('LicenseShortName', {}).get('value', 'unknown'),
            'artist': meta.get('Artist', {}).get('value', ''),
            'desc': meta.get('ImageDescription', {}).get('value', '')
        }
    return None

queries = {
    'r050': ["Sir Thomas Roe at the court of Ajmer", "Thomas Roe Jahangir Rothenstein", "Roe at the court of Jahangir"],
    'r053': ["Red Dragon 1595", "English East Indiaman 17th century", "The Red Dragon ship", "Battle off Surat 1612"],
    'r057': ["Plan of Fort St George Madras", "Plan of Madras 1750", "Plan of Fort St. George", "Map of Madras 1726"],
    'r060': ["Map of Bombay Fryer", "Bombay 1672 map", "Island of Bombay 1668", "A Mapp of the Island of Bombay"],
    'r061': ["Bombay Castle 1767", "View of Bombay Grose", "View of the Island of Bombay 1700s", "Bombay Green 1767"],
    'r064': ["Chintz palampore Coromandel coast", "Palampore tree of life MET", "Palampore V&A", "Coromandel chintz"],
    'r065': ["Muslin Asiatic Society Heritage Museum", "Woman in muslin Dhaka", "Bengal muslin", "Dacca muslin"],
    'r066': ["Spitalfields riots silk", "The Calico Act", "Satire on English weavers calico", "Grisette calico"],
    'r067': ["Indian weavers Tashrih al-aqvam", "Tashrih al-aqvam weaver", "Weaving Company School", "Spinning Company School"]
}

for req_id, q_list in queries.items():
    print(f"\nTarget: {req_id}")
    found = False
    for q in q_list:
        print(f"  Searching: '{q}'")
        titles = search_files(q, limit=3)
        for t in titles:
            info = get_info(t)
            if info and (info['width'] >= 1400 or info['height'] >= 1400):
                print(f"    FOUND: {t} ({info['width']}x{info['height']}) [{info['license']}]")
                print(f"      URL: {info['url']}")
                found = True
                break
        if found:
            break
    if not found:
        print("    -> No match found in list")
