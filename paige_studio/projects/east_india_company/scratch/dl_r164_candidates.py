import requests

UA = "Mozilla/5.0"
session = requests.Session()
session.headers.update({"User-Agent": UA})

for name, url in [
    ("r164_v0045314.jpg", "https://iiif.wellcomecollection.org/image/V0045314/full/1600,/0/default.jpg"),
    ("r164_v0045528.jpg", "https://upload.wikimedia.org/wikipedia/commons/e/ea/A_rice_seller_weighing_out_rice_in_an_outdoor_bazaar_Wellcome_V0045528.jpg")
]:
    try:
        r = session.get(url, timeout=20)
        path = f"projects/east_india_company/scratch/{name}"
        with open(path, "wb") as f:
            f.write(r.content)
        print(f"Saved {name}: {len(r.content)} bytes")
    except Exception as e:
        print(f"Error {name}: {e}")
