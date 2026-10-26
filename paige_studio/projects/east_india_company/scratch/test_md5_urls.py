import hashlib
import urllib.parse
import urllib.request

def get_commons_url(title):
    # remove "File:" prefix if present
    if title.startswith("File:"):
        title = title[5:]
    # clean spaces to underscores
    filename = title.strip().replace(" ", "_")
    # calculate md5 hash of filename in utf-8
    m = hashlib.md5(filename.encode('utf-8')).hexdigest()
    # url encode filename
    url_filename = urllib.parse.quote(filename)
    return f"https://upload.wikimedia.org/wikipedia/commons/{m[0]}/{m[0:2]}/{url_filename}"

test_titles = [
    "12 Abu'l Hasan Jahangir Welcoming Shah 'Abbas, ca. 1618, Freer Gallery of Art, Washington DC.jpg",
    "Bichitr - Jahangir Preferring a Sufi Shaikh to Kings, from the St. Petersburg album - Google Art Project.jpg",
    "Sir Thomas Roe by Michiel Jansz. van Miereveldt.jpg",
    "A Fight for three Days between two English East-India-Ships, & four Portugueze-Gallions & 24 Frigats.jpg",
    "AMH-6840-KB View of Suratte.jpg",
    "Old English Factory, Surat.jpg",
    "Le fort St George sur la côte de Coromandel appartenant à la compagnie anglaise des Indes orientales - gravé par Jan van Ryne - btv1b532526042 (2 of 2).jpg",
    "Plan of Fort St George and the City of Madras 1726.jpg",
    "Portrait of Catherine of Braganza. Wellcome M0010292.jpg",
    "King Charles II by John Michael Wright or studio.jpg",
    "An Indian weaver and his wife.jpg",
    "Renaldis muslin woman.jpg"
]

for t in test_titles:
    u = get_commons_url(t)
    req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}, method='HEAD')
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            print(f"[OK {resp.status}] Length: {resp.headers.get('Content-Length')} | {t}")
    except Exception as e:
        print(f"[ERR] {e} | {u}")
