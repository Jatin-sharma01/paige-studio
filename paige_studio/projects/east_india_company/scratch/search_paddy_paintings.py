import urllib.request
import urllib.parse
import json
import time

time.sleep(1)
USER_AGENT = 'EastIndiaCompanyDocProject/3.0 (academic_doc@historymedia.org)'

queries = [
    "rice harvest India",
    "paddy fields India watercolor",
    "paddy India drawing",
    "rice cultivation India painting",
    "harvest Bengal",
    "Bengal agriculture watercolor"
]

for q in queries:
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(q)}&srnamespace=6&srlimit=8&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            data = json.loads(r.read().decode('utf-8'))
            items = data.get('query', {}).get('search', [])
            print(f"=== {q} ({len(items)}) ===")
            for x in items:
                print(" ", x['title'])
    except Exception as e:
        print(f"Error {q}: {e}")
    time.sleep(1.5)
