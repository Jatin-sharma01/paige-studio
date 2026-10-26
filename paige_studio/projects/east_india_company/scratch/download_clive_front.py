import urllib.request
from PIL import Image

for n in [5, 6, 8]:
    u = f"https://archive.org/download/lordclivesspeech00cliviala/page/n{n}_w1600.jpg"
    req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req) as resp:
            data = resp.read()
        out = f"projects/east_india_company/scratch/clive_p{n}.jpg"
        with open(out, "wb") as f:
            f.write(data)
        im = Image.open(out)
        print(f"Clive p{n}: {im.size}")
    except Exception as e:
        print(f"Error {n}: {e}")
