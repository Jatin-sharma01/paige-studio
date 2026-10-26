import urllib.request
from PIL import Image

url = "https://upload.wikimedia.org/wikipedia/commons/e/e7/Near_Bandell_on_the_River_Hoogly_-_British_Library_X432_4%288%29.jpg"
req = urllib.request.Request(url, headers={'User-Agent': 'EastIndiaCompanyDocProject/3.0'})
with urllib.request.urlopen(req) as resp:
    data = resp.read()

out_p = "projects/east_india_company/scratch/near_bandell.jpg"
with open(out_p, "wb") as f:
    f.write(data)

im = Image.open(out_p)
print(f"Near Bandell: {im.size}")
