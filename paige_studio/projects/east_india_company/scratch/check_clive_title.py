import urllib.request
import json
from PIL import Image
import io

url_meta = "https://archive.org/metadata/lordclivesspeech00cliviala"
req = urllib.request.Request(url_meta, headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req, timeout=10) as r:
        data = json.loads(r.read().decode('utf-8'))
        print("Files count:", len(data.get('files', [])))
        for f in data.get('files', []):
            if f.get('name').endswith('.jp2') or 'thumb' in f.get('name') or 'title' in f.get('name').lower():
                print(f.get('name'), f.get('format'))
except Exception as e:
    print(f"Error: {e}")

# Let's test page 1 or 2 or 3 of lordclivesspeech00cliviala
# Archive.org standard: https://archive.org/download/lordclivesspeech00cliviala/page/n3_w1600.jpg
for n in [1, 2, 3, 4, 5, 6, 7]:
    test_u = f"https://archive.org/download/lordclivesspeech00cliviala/page/n{n}_w1600.jpg"
    req_t = urllib.request.Request(test_u, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req_t, timeout=10) as resp:
            d = resp.read()
            im = Image.open(io.BytesIO(d))
            print(f"Page n{n}: {im.size} ({len(d)} bytes)")
    except Exception as e:
        print(f"Page n{n} error: {e}")
