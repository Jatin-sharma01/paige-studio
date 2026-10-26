import urllib.request
import urllib.parse
import hashlib
from PIL import Image
import io

USER_AGENT = "PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-Video-Workflow)"

def get_commons_url(clean, size=1920):
    clean = clean.strip().replace(" ", "_")
    m = hashlib.md5(clean.encode('utf-8')).hexdigest()
    enc = urllib.parse.quote(clean)
    if size:
        return f"https://upload.wikimedia.org/wikipedia/commons/thumb/{m[0]}/{m[0:2]}/{enc}/{size}px-{enc}"
    else:
        return f"https://upload.wikimedia.org/wikipedia/commons/{m[0]}/{m[0:2]}/{enc}"

test_items = {
    'r068': (get_commons_url("KnellerPortraitofPitt (cropped).jpg", 1920), "KnellerPortraitofPitt (cropped).jpg"),
    'r069': (get_commons_url("Diamant le Régent (Louvre).jpg", 1920), "Diamant le Régent (Louvre).jpg"),
    'r070': (get_commons_url("Aerial photograph of Old Sarum site, on departure from Old Sarum airfield.jpg", 1920), "Old Sarum aerial"),
    'r071': (get_commons_url("Sir Josiah Child, Bt by John Riley.jpg", 1920), "Sir Josiah Child"),
    'r072': (get_commons_url("King James II by Sir Godfrey Kneller, Bt.jpg", 1920), "James II Kneller"),
    'r073': (get_commons_url("King William III of England (1650-1702) by Kneller.jpg", 1920), "William III Kneller"),
    'r074': (get_commons_url("Jan Wyck (1645-1700) - William III Landing at Brixham, Torbay, 5 November 1688 - BHC3095 - Royal Museums Greenwich.jpg", 1920), "William landing Torbay"),
    'r075': (get_commons_url("Edward Matthew Ward (1816-1879) - The South Sea Bubble, a Scene in 'Change Alley in 1720 - N00432 - National Gallery.jpg", 1920), "Change Alley 1720"),
    'r076': (get_commons_url("The Royal Exchange, London, 1751.jpg", 1920), "Royal Exchange London"),
    'r077': (get_commons_url("Thomas Osborne, 1st Duke of Leeds by Sir Peter Lely.jpg", 1920), "Thomas Osborne Duke of Leeds"),
    'r078': (get_commons_url("Sidney Godolphin, 1st Earl of Godolphin by Sir Godfrey Kneller, Bt.jpg", 1920), "Sidney Godolphin Kneller"),
    'r079': ("https://archive.org/download/dli.ministry.01275/page/n145_w1600.jpg", "1698 Charter English Company"),
    'r080': (get_commons_url("The Old East India House in Leadenhall Street 1648 to 1726.jpg", 1920), "Old East India House"),
    'r081': (get_commons_url("Willem van de Velde the Younger (1633-1707) - An English Indiaman in an Action with Three Barbary Corsairs - BHC0857 - Royal Museums Greenwich.jpg", 1920), "Indiaman in action corsairs"),
    'r082': (get_commons_url("Paul Fourdrinier - The Elevation of the Design for the Bank of England by Theodore Jacobsen Esqr - B1977.14.19894 - Yale Center for British Art.jpg", 1920), "Bank of England elevation"),
    'r083': ("https://archive.org/download/dli.ministry.01275/page/n239_w1600.jpg", "Godolphin 1708 Award")
}

for k, (u, label) in test_items.items():
    req = urllib.request.Request(u, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = resp.read()
            img = Image.open(io.BytesIO(data))
            print(f"[{k}] OK ({img.width}x{img.height}) | {label}")
    except Exception as e:
        print(f"[{k}] FAILED: {e} | {u}")
