import requests

url = "https://api.vam.ac.uk/v2/objects/search"
params = {
    "q": "paddy",
    "page_size": 10
}
r = requests.get(url, params=params, timeout=10).json()
print("Total found:", r.get("info", {}).get("record_count"))
for rec in r.get("records", []):
    print("Title:", rec.get("_primaryTitle"), "|", rec.get("_primaryDate"))

params = {
    "q": "harvest India",
    "page_size": 10
}
r = requests.get(url, params=params, timeout=10).json()
print("Total harvest India:", r.get("info", {}).get("record_count"))
for rec in r.get("records", []):
    print("Title:", rec.get("_primaryTitle"), "|", rec.get("_primaryMaker", {}).get("name"), "|", rec.get("_primaryDate"))
