import urllib.request
import urllib.parse
import json
import time

HEADERS = {"User-Agent": "AntigravityVideoBot/1.0 (contact: user@local.domain)"}

queries = {
    "r004": "Jeremiah Wright",
    "r005": "Barack Obama Philadelphia March 18 2008",
    "r008": "John McCain town hall 2008",
    "r014": "John Boehner 2009 House floor",
    "r016": "Rick Santelli",
    "r020": "David Plouffe",
    "r022": "Democratic presidential debate 2008",
    "r024": "Barack Obama March 2008",
    "r025": "Jeremiah Wright National Press Club",
    "r026": "Barack Obama press conference 2008",
    "r027": "Barack Obama San Francisco 2008",
    "r030": "Democratic debate April 2008 Philadelphia",
    "r033": "Steve Schmidt",
    "r038": "Sarah Palin 2008 interview",
    "r039": "Sarah Palin Joe Biden debate 2008",
    "r040": "Federal Reserve Bank of New York",
    "r041": "Alistair Darling",
    "r045": "Mike Pence 2008 Congress",
    "r051": "John McCain September 2008",
    "r052": "Katie Couric 2008",
    "r055": "Rahm Emanuel 2008",
    "r059": "Newt Gingrich 2009",
    "r061": "Paul Ryan 2009",
    "r062": "Rush Limbaugh",
    "r066": "John Boehner 2009",
    "r068": "Arlen Specter Susan Collins Olympia Snowe",
    "r069": "Arlen Specter 2009",
    "r074": "wildlife crossing Florida",
    "r076": "Chicago Mercantile Exchange floor",
    "r078": "Nancy Pelosi Henry Paulson",
    "r081": "telephone switchboard Capitol",
    "r086": "Jesse Jackson Grant Park 2008"
}

results = {}
for req_id, q in queries.items():
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(q)}&srnamespace=6&format=json&srlimit=5"
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.load(resp)
            hits = [h["title"] for h in data.get("query", {}).get("search", [])]
            results[req_id] = hits
            print(f"[{req_id}] {q}: {len(hits)} hits")
            for h in hits[:2]:
                print(f"    {h}")
    except Exception as e:
        results[req_id] = [f"ERR: {e}"]
        print(f"[{req_id}] {q}: ERR {e}")
    time.sleep(1.2)

with open("paige_studio/projects/obama_bailout/scratch/search_hits_32.json", "w", encoding="utf-8") as f:
    json.dump(results, f, indent=2)
print("Finished searching!")

