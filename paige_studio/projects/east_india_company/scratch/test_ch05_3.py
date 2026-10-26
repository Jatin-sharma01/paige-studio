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

fns = [
    ('r086', 'Hazarduari Palace at Murshidabad 02.jpg'),
    ('r087', 'Office Premises of Jagat Seth at Mahimapur.jpg'),
    ('r094', 'De handelsloge van de VOC in Hougly in Bengalen Rijksmuseum SK-A-4282.jpeg')
]

for r, fn in fns:
    u = get_commons_url(fn, 1920)
    req = urllib.request.Request(u, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = resp.read()
            img = Image.open(io.BytesIO(data))
            print(f"[{r}] OK ({img.width}x{img.height}) | {fn}")
    except Exception as e:
        print(f"[{r}] ERR: {e} | {u}")
