import urllib.request
from PIL import Image

url = "https://upload.wikimedia.org/wikipedia/commons/2/21/Indian_-_Leaf_from_Bound_Collection_of_20_Miniatures_Depicting_Village_Life_-_Walters_35176A.jpg"
req = urllib.request.Request(url, headers={'User-Agent': 'EastIndiaCompanyDocProject/1.0'})
with urllib.request.urlopen(req) as resp:
    data = resp.read()

out_path = "projects/east_india_company/scratch/walters_35176a.jpg"
with open(out_path, "wb") as f:
    f.write(data)

im = Image.open(out_path)
print(f"Saved: {im.size}, mode: {im.mode}")
