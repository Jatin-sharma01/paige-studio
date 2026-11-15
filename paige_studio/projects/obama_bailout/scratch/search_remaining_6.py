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

def check_loc(q):
    url = f"https://www.loc.gov/search/?q={urllib.parse.quote(q)}&fo=json&c=5"
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            data = json.load(resp)
            return [f"{r.get('title')} ({r.get('id')})" for r in data.get("results", [])]
    except Exception as e:
        return [f"ERR: {e}"]

print("=== r012: NYSE floor ===")
for q in ["NYSE floor 2008", "New York Stock Exchange trading floor", "NYSE floor crash 2008"]:
    print(q, search_commons(q))
    time.sleep(1.0)

print("\n=== r025: Jeremiah Wright portrait ===")
for q in ["Jeremiah Wright", "Jeremiah Wright portrait", "Trinity United Church of Christ"]:
    print(q, search_commons(q))
    time.sleep(1.0)

print("\n=== r026: Obama 2008 press conference ===")
for q in ["Barack Obama press conference 2008", "Obama press conference 2008 podium", "Obama speaking podium 2008"]:
    print(q, search_commons(q))
    time.sleep(1.0)

print("\n=== r051: McCain campaign suspension / Sept 2008 ===")
for q in ["John McCain September 2008", "John McCain press conference 2008", "John McCain 2008 campaign trail"]:
    print(q, search_commons(q))
    time.sleep(1.0)

print("\n=== r074: Florida turtle tunnel / Lake Jackson ===")
for q in ["Lake Jackson ecopassage", "turtle tunnel Florida", "Lake Jackson wildlife"]:
    print(q, search_commons(q))
    time.sleep(1.0)

print("\n=== r086: Jesse Jackson / Oprah Grant Park ===")
for q in ["Jesse Jackson Grant Park 2008", "Jesse Jackson election night 2008", "Grant Park crowd election night 2008"]:
    print(q, search_commons(q))
    time.sleep(1.0)

