import urllib.request
from PIL import Image

url = "https://upload.wikimedia.org/wikipedia/commons/2/20/Bodleian_Library_Indian_paintings_MS._Douce_Or._a.3_fol04r.jpg"
req = urllib.request.Request(url, headers={'User-Agent': 'EastIndiaCompanyDocProject/3.0'})
with urllib.request.urlopen(req) as resp:
    data = resp.read()

out_p = "projects/east_india_company/scratch/bodleian_fol04r.jpg"
with open(out_p, "wb") as f:
    f.write(data)

im = Image.open(out_p)
print(f"Bodleian fol04r: {im.size}")
