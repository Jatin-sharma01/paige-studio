import requests

UA = "PaigeStudio/0.2 (faceless history channel research; educational/documentary)"
headers = {'User-Agent': UA}

urls = [
    ("r152", "https://upload.wikimedia.org/wikipedia/commons/2/21/Indian_-_Leaf_from_Bound_Collection_of_20_Miniatures_Depicting_Village_Life_-_Walters_35176A.jpg"),
    ("r153", "https://upload.wikimedia.org/wikipedia/commons/e/ec/Golghar_at_Bankipur%2C_near_Patna%2C_1814-15.jpg"),
    ("r157", "https://archive.org/download/bim_eighteenth-century_extract-of-a-letter-from_bengal-governor-and-cou_1772/page/n2_w1600.jpg"),
    ("r158", "https://archive.org/download/annalsofruralben01hunt/page/n8_w1600.jpg"),
    ("r161", "https://framemark.vam.ac.uk/collections/2011EW6824/full/1875,/0/default.jpg"),
    ("r163", "https://upload.wikimedia.org/wikipedia/commons/7/73/The_Writers%27_Buildings%2C_Calcutta_LACMA_M.2010.158a-b_%282_of_3%29.jpg"),
    ("r164", "https://iiif.wellcomecollection.org/image/V0045314/full/1600,/0/default.jpg")
]

for rid, u in urls:
    try:
        r = requests.head(u, headers=headers, timeout=10, allow_redirects=True)
        print(f"{rid}: {r.status_code} ({r.headers.get('content-type')}, {r.headers.get('content-length')} bytes)")
    except Exception as e:
        print(f"{rid} ERROR: {e}")
