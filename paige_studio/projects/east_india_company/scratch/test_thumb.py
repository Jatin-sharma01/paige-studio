import hashlib
import urllib.parse
import urllib.request

def get_commons_thumb(title, width=2000):
    if title.startswith("File:"):
        title = title[5:]
    filename = title.strip().replace(" ", "_")
    m = hashlib.md5(filename.encode('utf-8')).hexdigest()
    url_fn = urllib.parse.quote(filename)
    return f"https://upload.wikimedia.org/wikipedia/commons/thumb/{m[0]}/{m[0:2]}/{url_fn}/{width}px-{url_fn}"

title = "Sir Thomas Roe by Michiel Jansz. van Miereveldt.jpg"
u = get_commons_thumb(title, width=2000)
print("Testing URL:", u)

req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}, method='HEAD')
try:
    with urllib.request.urlopen(req, timeout=10) as resp:
        print(f"[OK {resp.status}] Content-Length: {resp.headers.get('Content-Length')}")
except Exception as e:
    print(f"[ERR] {e}")
