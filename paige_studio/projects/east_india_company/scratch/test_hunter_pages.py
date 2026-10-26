import urllib.request
import urllib.parse
from PIL import Image
import io
import sys

sys.stdout.reconfigure(encoding='utf-8')

for n in [5, 7, 9, 11, 13, 15, 25, 35, 45, 55, 65]:
    url = f"https://archive.org/download/annalsofruralben00huntuoft/page/n{n}_w1600.jpg"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req) as resp:
            data = resp.read()
            img = Image.open(io.BytesIO(data))
            print(f"Page n{n}: {img.width}x{img.height}")
    except Exception as e:
        print(f"Page n{n}: ERROR {e}")
