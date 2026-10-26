import urllib.request
from PIL import Image

url = "https://upload.wikimedia.org/wikipedia/commons/b/bf/Daniell_Bengal_village.JPG"
req = urllib.request.Request(url, headers={'User-Agent': 'EastIndiaCompanyDocProject/3.0'})
with urllib.request.urlopen(req) as resp:
    data = resp.read()

out_p = "projects/east_india_company/scratch/daniell_village.jpg"
with open(out_p, "wb") as f:
    f.write(data)

im = Image.open(out_p)
print(f"Daniell village: {im.size}")
