import urllib.request
import urllib.parse
import json
import time

HEADERS = {"User-Agent": "AntigravityDownloaderBot/1.0 (educational research bot)"}

def search_commons(query, limit=5):
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(query)}&srnamespace=6&format=json&srlimit={limit}"
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            data = json.load(resp)
            return [h["title"] for h in data.get("query", {}).get("search", [])]
    except Exception as e:
        return [f"ERR: {e}"]

# Check r012
print("r012:", search_commons("New York Stock Exchange floor"))
time.sleep(1.2)

# Check r026
print("r026:", search_commons("Barack Obama press conference"))
time.sleep(1.2)

# Check r074
print("r074:", search_commons("Lake Jackson Florida"))
time.sleep(1.2)

# Check r086
print("r086:", search_commons("Grant Park crowd November 4 2008"))

