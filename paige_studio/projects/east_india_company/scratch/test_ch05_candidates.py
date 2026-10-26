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
    'r084': (get_commons_url("Murshid Quli Jafar Khan.jpg", 1920), "Murshid Quli Khan"),
    'r085': (get_commons_url("Alivardi Khan in 1748.jpg", 1920), "Alivardi Khan 1748"),
    'r085_alt': (get_commons_url("Nawab Alivardi Khan with his grandson Siraj ud-Daulah.jpg", 1920), "Alivardi and Siraj"),
    'r086': (get_commons_url("Hazarduari Palace in Murshidabad.jpg", 1920), "Hazarduari Palace"),
    'r087': (get_commons_url("Jagat Seth House, Murshidabad.jpg", 1920), "Jagat Seth House"),
    'r088': (get_commons_url("Codice Casanatense Moneychanger of Gujarat.jpg", 1920), "Shroff Moneychanger"),
    'r089': (get_commons_url("Emperor Aurangzeb (reigned 1658-1707) LACMA M.72.88.1.jpg", 1920), "Aurangzeb LACMA"),
    'r090': (get_commons_url("Contemporary portrait of Nader Shah. Artist unknown, created in ca. 1740 in Iran.jpg", 1920), "Nadir Shah 1740"),
    'r091': (get_commons_url("Painting of a nimbate Nader Shah in the Red Fort as a Mughal emperor. Delhi, ca.1739.jpg", 1920), "Nadir Shah in Red Fort 1739"),
    'r092': (get_commons_url("Shah Jahan on The Peacock Throne.jpg", 1920), "Peacock Throne Govardhan"),
    'r093': (get_commons_url("Chandannagar, 1757 RCIN 732007.jpg", 1920), "Chandernagore 1757"),
    'r094': (get_commons_url("Hendrik van Schuylenburgh - De factorij van de VOC te Hougly in Bengalen, 1665.jpg", 1920), "Chinsurah VOC 1665"),
    'r095': (get_commons_url("Near Bandell on the River Hoogly - British Library X432 4(8).jpg", 1920), "Daniell Hooghly river"),
    'r096': (get_commons_url("Daniell Bengal village.JPG", 1920), "Daniell Bengal village"),
    'r097': (get_commons_url("Bastion of the Lal Bagh, Dacca (Charles D'Oyly).jpg", 1920), "Dacca D'Oyly"),
    'r098': (get_commons_url("Siraj ud-Daulah.jpg", 1920), "Siraj ud-Daulah"),
    'r099': (get_commons_url("Rear view of the East India Company's Factory at Cossimbazar.jpg", 1920), "Cossimbazar EIC factory"),
    'r100': (get_commons_url("Hooghly River 1749.jpg", 1920), "Hooghly River 1749 map")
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
