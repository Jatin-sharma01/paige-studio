import urllib.request
import json
import urllib.parse

# Let's search Archive.org metadata for Shaw's Charters table of contents or search text
url = "https://archive.org/metadata/dli.ministry.01275"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req) as resp:
        data = json.loads(resp.read().decode('utf-8'))
        print("Title:", data.get('metadata', {}).get('title'))
        print("Files count:", len(data.get('files', [])))
except Exception as e:
    print("ERR:", e)
