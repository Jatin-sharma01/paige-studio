import json
import urllib.request
import urllib.parse
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import time

PROJ_DIR = Path("paige_studio/projects/obama_bailout")
ASSETS_DIR = PROJ_DIR / "assets"
IMG_DIR = ASSETS_DIR / "images"
DOCS_DIR = ASSETS_DIR / "documents"

HEADERS = {"User-Agent": "AntigravityVideoBot/1.0 (contact: user@local.domain)"}

def download_commons_file(file_title, out_path):
    encoded = urllib.parse.quote(file_title)
    api_url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={encoded}&prop=imageinfo&iiprop=url|size|mime&format=json"
    req = urllib.request.Request(api_url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.load(resp)
        pages = data.get("query", {}).get("pages", {})
        for _, page in pages.items():
            imageinfo = page.get("imageinfo", [])
            if imageinfo:
                file_url = imageinfo[0]["url"]
                print(f"Downloading {file_title} from {file_url} -> {out_path.name}")
                req_file = urllib.request.Request(file_url, headers=HEADERS)
                with urllib.request.urlopen(req_file, timeout=25) as f_in, open(out_path, "wb") as f_out:
                    f_out.write(f_in.read())
                return True
    except Exception as e:
        print(f"Failed to download {file_title}: {e}")
    return False

print("Script template ready.")

