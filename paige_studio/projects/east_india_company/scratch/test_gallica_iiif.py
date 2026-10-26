import urllib.request
from PIL import Image
import io

# Let's test f1 or f50
url = "https://gallica.bnf.fr/iiif/ark:/12148/btv1b2300080m/f50/full/1000,/0/native.jpg"
headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}
req = urllib.request.Request(url, headers=headers)
try:
    with urllib.request.urlopen(req, timeout=10) as resp:
        data = resp.read()
        im = Image.open(io.BytesIO(data))
        print(f"Gallica IIIF works! {im.size}")
except Exception as e:
    print(f"Error Gallica IIIF: {e}")
