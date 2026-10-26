import requests

url = "https://api.vam.ac.uk/v2/objects/search"
params = {
    "q": "rice harvest OR paddy Bengal OR paddy India",
    "page_size": 15
}
r = requests.get(url, params=params, timeout=10).json()
for rec in r.get("records", []):
    print("=" * 40)
    print("Title:", rec.get("_primaryTitle"))
    print("Desc:", rec.get("_primaryMaker", {}).get("name"), "|", rec.get("_primaryDate"))
    print("SystemNumber:", rec.get("systemNumber"))
    print("Images:", rec.get("_images", {}).get("_primary_thumbnail"))
