import urllib.request
import urllib.parse
import json

HEADERS = {"User-Agent": "AntigravityDownloaderBot/1.0 (educational research bot)"}

files = [
    "File:Palin family and McCain family at VP announcement.jpg",
    "File:Cindy and Meghan McCain at VP announcement.jpg",
    "File:Obama Chicago Office 2 (2923355118).jpg",
    "File:Obama Chicago Office 3 (2922503641).jpg",
    "File:National Constitution Center-exterior.jpg",
    "File:National Constitution Center Front.jpg",
    "File:Federal Reserve Bank of New York 006.jpg",
    "File:Rahm Emanuel, official photo portrait color.jpg",
    "File:John Boehner official portrait.jpg",
    "File:Arlen Specter, official Senate photo portrait.jpg",
    "File:Mike Pence, official portrait, 111th Congress.jpg",
    "File:Jeb Hensarling, official Congressional photo portrait.jpg",
    "File:Jeremiah Wright and Bill Clinton at 1998 White House Prayer Breakfast.jpg"
]

def check_file(title):
    url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={urllib.parse.quote(title)}&prop=imageinfo&iiprop=url|size|mime|extmetadata&format=json"
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            data = json.load(resp)
            for _, p in data.get("query", {}).get("pages", {}).items():
                ii = p.get("imageinfo", [{}])[0]
                meta = ii.get("extmetadata", {})
                print(f"TITLE: {title}")
                print(f"  URL: {ii.get('url')}")
                print(f"  SIZE: {ii.get('width')}x{ii.get('height')}")
                print(f"  LICENSE: {meta.get('LicenseShortName', {}).get('value')}")
                print(f"  ARTIST: {meta.get('Artist', {}).get('value')}")
                print(f"  DATE: {meta.get('DateTimeOriginal', {}).get('value')}")
                print(f"  DESC: {meta.get('ImageDescription', {}).get('value')[:120] if meta.get('ImageDescription') else 'None'}")
                print("-" * 50)
    except Exception as e:
        print(f"ERR {title}: {e}")

for f in files:
    check_file(f)

