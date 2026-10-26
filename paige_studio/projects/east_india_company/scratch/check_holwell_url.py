import urllib.request
from PIL import Image
import io

url = "https://archive.org/download/nby_452859/Holwell_GenuineNarrative.jpg"
req = urllib.request.Request(url, headers={'User-Agent': 'EastIndiaCompanyDocProject/1.0'})
try:
    with urllib.request.urlopen(req, timeout=15) as r:
        data = r.read()
        im = Image.open(io.BytesIO(data))
        print(f"Holwell title page: {im.width}x{im.height}, size {len(data)} bytes")
except Exception as e:
    print(f"Error fetching Holwell: {e}")
