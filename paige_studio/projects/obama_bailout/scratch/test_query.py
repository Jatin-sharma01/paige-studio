import urllib.request
import urllib.parse
import json

HEADERS = {"User-Agent": "AntigravityDownloaderBot/1.0 (educational research bot)"}

def test_query(q):
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(q)}&srnamespace=6&format=json&srlimit=5"
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.load(resp)
            print("Status: OK")
            hits = [h["title"] for h in data.get("query", {}).get("search", [])]
            print(f"Hits for '{q}':", hits)
    except Exception as e:
        print(f"ERR for '{q}': {e}")

test_query("Federal Reserve Bank of New York")
test_query("Rahm Emanuel official portrait")
test_query("John Boehner official portrait")
test_query("Arlen Specter official portrait")

