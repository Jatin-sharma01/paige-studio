import urllib.request
import urllib.parse
import json
import time

HEADERS = {"User-Agent": "AntigravityDownloaderBot/1.0 (historical documentary research)"}

def search_commons(query, limit=5):
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(query)}&srnamespace=6&format=json&srlimit={limit}"
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            data = json.load(resp)
            return [h["title"] for h in data.get("query", {}).get("search", [])]
    except Exception as e:
        return [f"ERR: {e}"]

def get_file_info(file_title):
    url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={urllib.parse.quote(file_title)}&prop=imageinfo&iiprop=url|size|mime|extmetadata&format=json"
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            data = json.load(resp)
            pages = data.get("query", {}).get("pages", {})
            for pid, pdata in pages.items():
                imageinfo = pdata.get("imageinfo", [{}])[0]
                meta = imageinfo.get("extmetadata", {})
                license_short = meta.get("LicenseShortName", {}).get("value", "")
                artist = meta.get("Artist", {}).get("value", "")
                date_time = meta.get("DateTimeOriginal", {}).get("value", "")
                desc = meta.get("ImageDescription", {}).get("value", "")
                return {
                    "url": imageinfo.get("url"),
                    "width": imageinfo.get("width"),
                    "height": imageinfo.get("height"),
                    "license": license_short,
                    "artist": artist,
                    "date": date_time,
                    "desc": desc[:120] if desc else ""
                }
    except Exception as e:
        return {"err": str(e)}
    return {}

queries = {
    "r005": ["National Constitution Center Philadelphia", "National Constitution Center building", "Obama Philadelphia March 2008"],
    "r012": ["New York Stock Exchange floor 2008", "NYSE trading floor financial crisis", "NYSE trading floor 2008"],
    "r020": ["Obama campaign field office 2008", "Obama for America office", "Obama campaign office 2008"],
    "r025": ["Jeremiah Wright portrait", "Jeremiah Wright Trinity United", "Jeremiah Wright 2008"],
    "r026": ["Barack Obama 2008 press conference", "Obama campaign press conference 2008", "Obama press conference April 2008"],
    "r035": ["McCain Palin Dayton Ohio 2008", "McCain Palin announcement August 2008", "McCain Palin rally August 2008"],
    "r040": ["Federal Reserve Bank of New York Liberty Street", "Federal Reserve Bank of New York exterior"],
    "r045": ["Mike Pence official portrait 110th Congress", "Mike Pence official portrait", "Jeb Hensarling official portrait"],
    "r051": ["John McCain September 24 2008", "John McCain press conference September 2008", "McCain campaign September 2008"],
    "r055": ["Rahm Emanuel official House portrait", "Rahm Emanuel 110th Congress official portrait", "Rahm Emanuel official portrait"],
    "r066": ["John Boehner official portrait 111th Congress", "John Boehner official House portrait", "John Boehner 111th Congress 2009"],
    "r069": ["Arlen Specter official Senate portrait", "Arlen Specter Senate portrait", "Arlen Specter 2009"],
    "r074": ["Lake Jackson Ecopassage", "Lake Jackson wildlife underpass", "turtle tunnel Florida"],
    "r086": ["Jesse Jackson Grant Park 2008", "Oprah Winfrey Grant Park 2008", "Jesse Jackson election night 2008 Grant Park"]
}

results = {}
for rid, q_list in queries.items():
    print(f"=== Searching {rid} ===")
    results[rid] = []
    seen = set()
    for q in q_list:
        hits = search_commons(q, limit=3)
        time.sleep(1.0)
        for h in hits:
            if h.startswith("File:") and h not in seen and not h.endswith(('.pdf', '.djvu', '.ogv', '.oga', '.tif')):
                seen.add(h)
                info = get_file_info(h)
                time.sleep(0.8)
                results[rid].append({"title": h, "info": info})
                print(f"  {h} -> {info.get('width')}x{info.get('height')} | {info.get('license')} | Date: {info.get('date')}")

with open("paige_studio/projects/obama_bailout/scratch/search_14_results.json", "w", encoding="utf-8") as f:
    json.dump(results, f, indent=2)

print("\nAll 14 searches completed!")

