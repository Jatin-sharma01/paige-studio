import requests

UA = "EastIndiaCompanyDocProject/4.0 (academic_doc@historymedia.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

# Search Wellcome Collection
url = "https://api.wellcomecollection.org/catalogue/v2/works?query=weaver+India&pageSize=10"
r = session.get(url, timeout=15)
data = r.json()
print("=== WELLCOME WEAVER RESULTS ===")
for item in data.get("results", []):
    title = item.get("title")
    thumbnail = item.get("thumbnail", {}).get("url")
    print(f"Title: {title}")
    print(f"Thumb: {thumbnail}")
    for im in item.get("images", []):
        print(f"  Image: {im.get('id')}")

# Search YCBA via API / web
url_ycba = "https://interactive.britishart.yale.edu/catalog/api/v1/search?q=weaver+India"
try:
    r_ycba = session.get(url_ycba, timeout=10)
    print("YCBA status:", r_ycba.status_code)
except Exception as e:
    print("YCBA err:", e)
