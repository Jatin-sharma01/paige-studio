import requests
import json

UA = "PaigeStudio/0.2 (faceless history channel research; educational/documentary)"
headers = {'User-Agent': UA}

for q in [
    "East India Company warehouse print OR engraving",
    "Cutler Street warehouse engraving OR print",
    "East India warehouses London engraving",
    "Leadenhall Street warehouse engraving OR print",
    "Bengal warehouse New Street London"
]:
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={requests.utils.quote(q)}&srnamespace=6&format=json&srlimit=8"
    r = requests.get(url, headers=headers, timeout=10).json()
    print(f"=== {q} ===")
    for item in r.get("query", {}).get("search", []):
        print(" ", item["title"])
