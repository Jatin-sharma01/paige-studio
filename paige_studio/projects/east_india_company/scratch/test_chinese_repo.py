import urllib.request
from PIL import Image
import io
import sys

sys.stdout.reconfigure(encoding='utf-8')

# Test Chinese Repository for Lin Zexu letter
for n in [9, 15, 25]:
    url = f"https://archive.org/download/chineserepositor08cant/page/n{n}_w1600.jpg"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req) as resp:
            data = resp.read()
            img = Image.open(io.BytesIO(data))
            print(f"Chinese Repository page n{n}: {img.width}x{img.height}")
    except Exception as e:
        print(f"Chinese Repository n{n}: {e}")

# Test Opium revenue Calcutta papers
for n in [5, 7]:
    url = f"https://archive.org/download/b33674310/page/n{n}_w1600.jpg"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req) as resp:
            data = resp.read()
            img = Image.open(io.BytesIO(data))
            print(f"Opium revenue page n{n}: {img.width}x{img.height}")
    except Exception as e:
        print(f"Opium revenue n{n}: {e}")
