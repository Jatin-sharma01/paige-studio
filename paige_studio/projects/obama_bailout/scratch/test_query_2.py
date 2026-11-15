import urllib.request
import urllib.parse
import json
import time

HEADERS = {"User-Agent": "AntigravityDownloaderBot/1.0 (educational research bot)"}

def test_query(q):
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(q)}&srnamespace=6&format=json&srlimit=5"
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.load(resp)
            hits = [h["title"] for h in data.get("query", {}).get("search", [])]
            print(f"Hits for '{q}':", hits)
    except Exception as e:
        print(f"ERR for '{q}': {e}")
    time.sleep(1.2)

test_query("Mike Pence official portrait")
test_query("Jeb Hensarling official portrait")
test_query("New York Stock Exchange floor 2008")
test_query("NYSE trading floor")
test_query("Obama campaign office 2008")
test_query("Obama field office 2008")
test_query("McCain Palin Dayton")
test_query("Lake Jackson Ecopassage")
test_query("Jesse Jackson Grant Park 2008")
test_query("Oprah Winfrey Grant Park 2008")

