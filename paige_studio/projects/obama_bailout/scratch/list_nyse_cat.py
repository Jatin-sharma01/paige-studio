import urllib.request
import urllib.parse
import json

HEADERS = {"User-Agent": "AntigravityDownloaderBot/1.0 (educational research bot)"}

url = "https://commons.wikimedia.org/w/api.php?action=query&list=categorymembers&cmtitle=Category:Trading_floor_of_the_New_York_Stock_Exchange&cmtype=file&cmlimit=50&format=json"
req = urllib.request.Request(url, headers=HEADERS)
try:
    with urllib.request.urlopen(req, timeout=12) as resp:
        data = json.load(resp)
        members = data.get("query", {}).get("categorymembers", [])
        print(f"Total files in category: {len(members)}")
        for m in members:
            print(m["title"])
except Exception as e:
    print("ERR:", e)

