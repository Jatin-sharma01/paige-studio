import requests

url = "https://api.wellcomecollection.org/catalogue/v2/works"
params = {
    "query": "rice Bengal OR rice India",
    "workType": "k", # pictures / visual material
    "pageSize": 20
}
r = requests.get(url, params=params, timeout=10).json()
for res in r.get("results", []):
    title = res.get("title", "")
    wid = res.get("id", "")
    items = res.get("items", [])
    print(f"[{wid}] {title}")
