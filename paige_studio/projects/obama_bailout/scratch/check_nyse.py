import urllib.request
import urllib.parse
import json

HEADERS = {"User-Agent": "AntigravityDownloaderBot/1.0 (educational research bot)"}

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
                print(f"  DESC: {meta.get('ImageDescription', {}).get('value')[:200] if meta.get('ImageDescription') else 'None'}")
                print("-" * 50)
    except Exception as e:
        print(f"ERR {title}: {e}")

check_file("File:No Known Restrictions Trading Floor, New York Stock Exchange (Highsmith LOC) (6718386525).jpg")

