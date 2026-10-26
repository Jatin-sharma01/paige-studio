import urllib.request
import hashlib
from PIL import Image
import io

USER_AGENT = "PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-Video-Workflow)"

def test_url(url):
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            head = resp.read()
            img = Image.open(io.BytesIO(head))
            print(f"SUCCESS: {img.size} ({img.format}) from {url[:80]}...")
            return True
    except Exception as e:
        print(f"FAILED: {e} for {url[:80]}...")
        return False

# Test r060 options
print("--- r060 (Bombay map) ---")
test_url("https://upload.wikimedia.org/wikipedia/commons/0/04/Map_of_Mumbai%2C_1672.jpg")
test_url("https://upload.wikimedia.org/wikipedia/commons/b/bb/A_new_mapp_of_the_Island_of_BOMBAY_and_SALLSET_NYPL1640648.tiff")

# Test r061 options
print("--- r061 (Bombay harbour / castle 1700s) ---")
test_url("https://upload.wikimedia.org/wikipedia/commons/b/b3/Ships_in_Bombay_Harbour%2C_1731.jpg")
test_url("https://upload.wikimedia.org/wikipedia/commons/1/11/Bombay_Green%2C_1767.jpg")
test_url("https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Bombay_Green%2C_1767.jpg/960px-Bombay_Green%2C_1767.jpg")

# Test r066 options
print("--- r066 (Calico dress / craze) ---")
test_url("https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Child%27s_Dress_%28England%29%2C_early_18th_century_%28CH_18562161%29.jpg/1920px-Child%27s_Dress_%28England%29%2C_early_18th_century_%28CH_18562161%29.jpg")
test_url("https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Morning_gown_for_a_man%2C_mid_1750s%2C_calico_print_from_abroad%2C_view_1_-_Nordiska_museet_-_Stockholm%2C_Sweden_-_DSC09705.JPG/1920px-Morning_gown_for_a_man%2C_mid_1750s%2C_calico_print_from_abroad%2C_view_1_-_Nordiska_museet_-_Stockholm%2C_Sweden_-_DSC09705.JPG")
