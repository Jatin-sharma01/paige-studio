import urllib.request
from PIL import Image

url = "https://upload.wikimedia.org/wikipedia/commons/4/48/Rice_harvest_in_1790s_India.gif"
req = urllib.request.Request(url, headers={'User-Agent': 'EastIndiaCompanyDocProject/3.0'})
with urllib.request.urlopen(req) as resp:
    data = resp.read()

out_p = "projects/east_india_company/scratch/rice_harvest_solvyns.gif"
with open(out_p, "wb") as f:
    f.write(data)

im = Image.open(out_p)
print(f"Rice harvest Solvyns: {im.size}, frames: {getattr(im, 'n_frames', 1)}")
# Convert to jpg for view_file
im.convert("RGB").save("projects/east_india_company/scratch/rice_harvest_solvyns.jpg")
