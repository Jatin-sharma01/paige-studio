import urllib.request
import urllib.parse
import hashlib
from PIL import Image
import io

def get_commons_url(clean, size=1920):
    clean = clean.strip().replace(" ", "_")
    m = hashlib.md5(clean.encode('utf-8')).hexdigest()
    enc = urllib.parse.quote(clean)
    if size:
        return f"https://upload.wikimedia.org/wikipedia/commons/thumb/{m[0]}/{m[0:2]}/{enc}/{size}px-{enc}"
    else:
        return f"https://upload.wikimedia.org/wikipedia/commons/{m[0]}/{m[0:2]}/{enc}"

test_items = [
    ("r117", get_commons_url("Plassey, 1757.jpg", 1920)),
    ("r118", get_commons_url("Battle of Plassey, 1757.jpg", 1920)),
    ("r119", get_commons_url("Plassey Monument.jpg", 1920)),
    ("r120", get_commons_url("Clive in the Mango Tope on the eve of Plassey (29574992181).jpg", 1920)),
    ("r121", get_commons_url("Clive Examining the Enemy's Lines - Battle of Plassey.jpg", size=None)),
    ("r122", get_commons_url("Arrival of the Nawab before Clive's position at Plassey.png", 1920)),
    ("r123", get_commons_url("Lord Clive meeting with Mir Jafar after the Battle of Plassey.jpg", 1920)),
    ("r124", get_commons_url("The tomb of Seraj-ud-daullah.jpg", 1920)),
    ("r125", get_commons_url("WLA vanda Turban jewels.jpg", 1920)),
    ("r126", get_commons_url("Silver Rupee coins of the Bengal Presidency, struck in the name of Mughal emperor Shah Alam II, photographed by Yogabrata Chakraborty.jpg", 1920)),
    ("r127", get_commons_url("Coins issued by East India Company during reign of Shah Alam II, Indian Museum, Kolkata.jpg", 1920)),
    ("r128", get_commons_url("Thomas Daniell - Pinnace sailing down the Ganges past Monghyr Fort - Google Art Project.jpg", 1920)),
    ("r129", get_commons_url("Zoffany-Impey-family-Calcutta.jpg", 1920)),
    ("r130", get_commons_url("Nabobs.jpg", 1920)),
    ("r131", get_commons_url("Powis Castle 2016 012.jpg", 1920)),
    ("r132", "https://archive.org/download/lordclivesspeech00cliviala/page/n7_w1600.jpg"),
    ("r133", get_commons_url("Alamgir ii firman national museum delhi 1.jpg", size=None)),
    ("r134", get_commons_url("Portrait of East India Company official.jpg", 1920)),
    ("r135", get_commons_url("Indian weavers. Gouache drawing. Wellcome V0045306.jpg", 1920))
]

for req_id, u in test_items:
    req = urllib.request.Request(u, headers={'User-Agent': 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-Video-Workflow)'})
    try:
        with urllib.request.urlopen(req) as resp:
            data = resp.read()
            im = Image.open(io.BytesIO(data))
            print(f"[{req_id}] Success: {im.size}, bytes: {len(data)}")
    except Exception as e:
        print(f"[{req_id}] FAILED: {e}")
