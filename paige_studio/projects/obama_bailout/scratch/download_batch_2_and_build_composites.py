import json
import urllib.request
import urllib.parse
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import time

PROJ_DIR = Path("paige_studio/projects/obama_bailout")
IMG_DIR = PROJ_DIR / "assets" / "images"

HEADERS = {"User-Agent": "AntigravityVideoBot/1.0 (contact: user@local.domain)"}

def download_file(file_title, out_path):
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
                print(f"Downloading {file_title} -> {out_path.name}")
                req_file = urllib.request.Request(file_url, headers=HEADERS)
                with urllib.request.urlopen(req_file, timeout=25) as f_in, open(out_path, "wb") as f_out:
                    f_out.write(f_in.read())
                return True
    except Exception as e:
        print(f"Failed {file_title}: {e}")
    return False

# Download direct photos
photos_to_download = [
    ("File:Jeremiah Wright ClintonWhitehouse crop.jpg", "temp_jeremiah_wright.jpg"),
    ("File:Susan Collins official Senate photo.jpg", "temp_susan_collins.jpg"),
    ("File:Olympia Snowe, official portrait, 111th Congress.jpg", "temp_olympia_snowe.jpg"),
    ("File:Kevin McCarthy 110th Congress Official Portrait Photo.jpg", "temp_kevin_mccarthy.jpg"),
    ("File:Paul Ryan, official portrait, 111th Congress.jpg", "temp_paul_ryan.jpg"),
    ("File:Jesse Jackson 2008 DNC (2804720799).jpg", "temp_jesse_jackson.jpg"),
    ("File:Sarah Palin Rally 2008.jpg", "temp_sarah_palin_rally.jpg"),
    ("File:Nancy Pelosi 2008 DNC (2798650797).jpg", "temp_nancy_pelosi.jpg"),
    ("File:John McCain in Albuquerque.jpg", "temp_mccain_townhall.jpg"),
    ("File:Barack Obama (2414137667).jpg", "temp_obama_speech.jpg"),
]

for title, fname in photos_to_download:
    download_file(title, PROJ_DIR / "scratch" / fname)
    time.sleep(1.0)

print("Downloaded component source photos.")

