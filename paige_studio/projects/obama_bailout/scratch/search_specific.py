import urllib.request
import urllib.parse
import json

HEADERS = {"User-Agent": "AntigravityVideoBot/1.0 (contact: user@local.domain)"}

targets = [
    "Jeremiah Wright",
    "Barack Obama Philadelphia 2008",
    "John McCain town hall",
    "John Boehner House",
    "Sarah Palin 2008",
    "Joe Biden 2008",
    "Nancy Pelosi 2008",
    "Susan Collins official portrait",
    "Olympia Snowe official portrait",
    "Kevin McCarthy official portrait",
    "Paul Ryan official portrait",
    "Jesse Jackson 2008",
    "Barack Obama press conference April 2008",
    "John McCain September 24 2008"
]

for t in targets:
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(t)}&srnamespace=6&format=json&srlimit=3"
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.load(resp)
            hits = [h["title"] for h in data.get("query", {}).get("search", [])]
            print(f"{t}: {hits}")
    except Exception as e:
        print(f"{t}: ERR {e}")

