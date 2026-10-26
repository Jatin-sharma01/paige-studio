import urllib.request
import urllib.parse
import json

queries = [
    "Surat Baldaeus",
    "Surat 1600s",
    "Fort St George",
    "Palampore",
    "Thomas Roe",
    "Muslin Dhaka"
]

for q in queries:
    # Test with and without filetype:bitmap
    for modifier in ["", " filetype:bitmap"]:
        query_str = q + modifier
        url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(query_str)}&srnamespace=6&srlimit=3&format=json"
        req = urllib.request.Request(url, headers={'User-Agent': 'EICAssetDownloader/1.0'})
        try:
            with urllib.request.urlopen(req, timeout=10) as r:
                res = json.loads(r.read().decode('utf-8'))
                hits = [x['title'] for x in res.get('query', {}).get('search', [])]
                print(f"[{query_str}] -> {len(hits)} hits: {hits[:2]}")
        except Exception as e:
            print(f"[{query_str}] -> ERR: {e}")
