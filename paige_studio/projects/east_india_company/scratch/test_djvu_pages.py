import urllib.request
from PIL import Image
import io
import sys

sys.stdout.reconfigure(encoding='utf-8')

for p in [1, 5, 10, 15, 20, 25, 30]:
    url = f"https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Indian_Constitutional_Documents_1773-1915.djvu/page{p}-1920px-Indian_Constitutional_Documents_1773-1915.djvu.jpg"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 PaigeStudio/1.0'})
    try:
        with urllib.request.urlopen(req) as resp:
            data = resp.read()
            img = Image.open(io.BytesIO(data))
            print(f"Page {p}: OK ({img.width}x{img.height})")
    except Exception as e:
        print(f"Page {p}: ERROR {e}")
