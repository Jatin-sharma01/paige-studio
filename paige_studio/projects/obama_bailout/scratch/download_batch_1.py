import json
import urllib.request
import urllib.parse
from pathlib import Path
import time

PROJ_DIR = Path("paige_studio/projects/obama_bailout")
IMG_DIR = PROJ_DIR / "assets" / "images"

HEADERS = {"User-Agent": "AntigravityVideoBot/1.0 (contact: user@local.domain)"}

commons_map = {
    "r020": ("File:David Plouffe official portrait.jpg", "plouffe_obama_field_office_2008.jpg", "Official portrait of David Plouffe, Obama 2008 campaign manager", "public-domain", "Official US Government Photo"),
    "r022": ("File:Democratic presidential debate sponsored by CNN and the Congressional Black Caucus Institute on January 21, 2008.jpg", "edwards_clinton_obama_debate_2008.jpg", "John Edwards, Hillary Clinton, and Barack Obama on the 2008 Democratic primary debate stage", "cc-by-sa", "David Shankbone / Wikimedia Commons"),
    "r024": ("File:Barack Obama (2364693092).jpg", "obama_philadelphia_speech_draft_2008.jpg", "Barack Obama speaking in Pennsylvania in March 2008 during Philadelphia speech period", "cc-by", "Gage Skidmore / Wikimedia Commons"),
    "r027": ("File:Jurvetson - Obama in San Francisco (by).jpg", "obama_sf_fundraiser_bitter_clingers_2008.jpg", "Barack Obama speaking at the San Francisco private event in April 2008", "cc-by", "Steve Jurvetson / Flickr / Wikimedia Commons"),
    "r033": ("File:Steve Schmidt Headshot.jpg", "mccain_strategists_schmidt_davis_2008.jpg", "Portrait of Steve Schmidt, senior strategist for the 2008 McCain presidential campaign", "cc-by-sa", "David Shankbone / Wikimedia Commons"),
    "r040": ("File:Federal Reserve Bank of New York 006.jpg", "henry_paulson_wall_street_ceos_fed_ny_2008.jpg", "Federal Reserve Bank of New York at 33 Liberty Street where Lehman weekend meetings occurred", "cc-by-sa", "AgnosticPreachersKid / Wikimedia Commons"),
    "r041": ("File:Alistair Darling official portrait.jpg", "paulson_barclays_darling_phone_2008.jpg", "Official portrait of British Chancellor of the Exchequer Alistair Darling", "public-domain", "UK Parliament / Official Portrait"),
    "r045": ("File:Mike Pence, official portrait, 111th Congress.jpg", "pence_hensarling_house_rebellion_2008.jpg", "Official 111th Congress portrait of Representative Mike Pence, leader of House conservative rebellion", "public-domain", "U.S. House of Representatives"),
    "r052": ("File:Katie Couric 2008 DNC (2804598647).jpg", "mccain_couric_interview_2008.jpg", "Katie Couric reporting during the 2008 presidential campaign for CBS News", "cc-by", "Gage Skidmore / Wikimedia Commons"),
    "r055": ("File:Rahm Emanuel DNC 2008 (cropped).jpg", "rahm_emanuel_wsj_conference_2008.jpg", "Rahm Emanuel speaking during the 2008 presidential transition era", "cc-by", "Gage Skidmore / Wikimedia Commons"),
    "r062": ("File:Rush Limbaugh by Gage Skidmore.jpg", "rush_limbaugh_radio_studio_2009.jpg", "Rush Limbaugh speaking at microphone during the 2009 political broadcast era", "cc-by-sa", "Gage Skidmore / Wikimedia Commons"),
    "r066": ("File:John Boehner 111th Congress 2009.jpg", "boehner_announces_no_vote_2009.jpg", "Official 111th Congress portrait of House Republican Leader John Boehner in 2009", "public-domain", "U.S. House of Representatives"),
    "r069": ("File:Pennsylvania Leadership Forum Arlen Specter (3820151975).jpg", "specter_switches_parties_2009.jpg", "Senator Arlen Specter speaking at the podium in 2009", "cc-by-sa", "Pennsylvania Leadership Conference / Wikimedia Commons"),
    "r074": ("File:Florida Panther Wildlife Bridge Crossing (32868777057).jpg", "turtle_tunnel_florida_2009.jpg", "Florida highway wildlife crossing underpass project funded by federal stimulus", "public-domain", "U.S. Fish and Wildlife Service"),
    "r076": ("File:Chicago Mercantile Exchange (G. Bush).jpg", "cme_floor_traders_cheer_2009.jpg", "Traders packed on the active trading pit floor of the Chicago Mercantile Exchange", "public-domain", "White House Photo (Eric Draper)"),
    "r081": ("File:Women working at a switchboard at the U.S. Capitol, Washington, D.C. (LOC).jpg", "capitol_switchboard_jammed_2008.jpg", "Telephone switchboard operators working at the U.S. Capitol, Washington D.C.", "public-domain", "Library of Congress Prints and Photographs Division")
}

def download_item(req_id, file_title, target_name):
    out_path = IMG_DIR / target_name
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
                print(f"[{req_id}] Downloading {file_url} -> {out_path.name}")
                req_file = urllib.request.Request(file_url, headers=HEADERS)
                with urllib.request.urlopen(req_file, timeout=25) as f_in, open(out_path, "wb") as f_out:
                    f_out.write(f_in.read())
                return True
    except Exception as e:
        print(f"[{req_id}] Failed to download {file_title}: {e}")
    return False

success = 0
for req_id, (file_title, target_name, _, _, _) in commons_map.items():
    if download_item(req_id, file_title, target_name):
        success += 1
    time.sleep(1.0)

print(f"Downloaded {success} / {len(commons_map)} items.")

