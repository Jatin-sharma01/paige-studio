import urllib.request
from PIL import Image

for n in [40, 41, 42]:
    u = f"https://archive.org/download/b30450548/page/n{n}_w1600.jpg"
    req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req) as resp:
            data = resp.read()
        out = f"projects/east_india_company/scratch/solvyns_weavers_n{n}.jpg"
        with open(out, "wb") as f:
            f.write(data)
        im = Image.open(out)
        print(f"Page n{n}: {im.size}")
    except Exception as e:
        print(f"Error n{n}: {e}")
