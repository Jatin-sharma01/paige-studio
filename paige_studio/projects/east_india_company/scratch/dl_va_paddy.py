import requests

UA = "Mozilla/5.0"
session = requests.Session()
session.headers.update({"User-Agent": UA})

for name, url in [
    ("va_threshing_paddy.jpg", "https://framemark.vam.ac.uk/collections/2011EW6824/full/!1600,1600/0/default.jpg"),
    ("va_treader_grain.jpg", "https://framemark.vam.ac.uk/collections/2006AH4076/full/!1600,1600/0/default.jpg")
]:
    r = session.get(url, timeout=20)
    path = f"projects/east_india_company/scratch/{name}"
    with open(path, "wb") as f:
        f.write(r.content)
    print(f"Saved {name}: {len(r.content)} bytes")
