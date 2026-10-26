import requests

UA = "Mozilla/5.0"
session = requests.Session()
session.headers.update({"User-Agent": UA})

# Let's get kn72xtbk info
r2 = session.get("https://api.wellcomecollection.org/catalogue/v2/works/kn72xtbk?include=images,items", timeout=10).json()
print("kn72xtbk items:", r2.get("items"))

# Download V0045359 (paddy fields gouache)
url1 = "https://iiif.wellcomecollection.org/image/V0045359/full/1600,/0/default.jpg"
r_img1 = session.get(url1, timeout=20)
with open("projects/east_india_company/scratch/wellcome_paddy.jpg", "wb") as f:
    f.write(r_img1.content)
print("Saved wellcome_paddy.jpg:", len(r_img1.content))
