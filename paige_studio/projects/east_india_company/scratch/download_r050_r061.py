import sys
from pathlib import Path
import urllib.parse
import hashlib

fetch_dir = Path(r"C:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\paige_studio\agents\downloader")
sys.path.insert(0, str(fetch_dir))
import fetch

class Args:
    def __init__(self, **kwargs):
        self.project = 'east_india_company'
        self.kind = 'image'
        self.by = 'Antigravity'
        for k, v in kwargs.items():
            setattr(self, k, v)

def get_commons_url(clean):
    m = hashlib.md5(clean.encode('utf-8')).hexdigest()
    enc = urllib.parse.quote(clean)
    return f"https://upload.wikimedia.org/wikipedia/commons/{m[0]}/{m[0:2]}/{enc}"

fn50 = "Jahangir_investing_a_courtier_with_a_robe_of_honour_watched_by_Sir_Thomas_Roe,_English_ambassador_to_the_court_of_Jahangir_at_Agra_from_1615-18,_and_others.jpg"
fn61 = "Ships_in_Bombay_Harbour,_1731.jpg"

u50 = get_commons_url(fn50)
u61 = get_commons_url(fn61)

print("Downloading r050 from:", u50)
args50 = Args(
    request='r050',
    name='roe_jahangir_audience',
    url=u50,
    source=f"https://commons.wikimedia.org/wiki/File:{urllib.parse.quote(fn50)}",
    title='Jahangir and Sir Thomas Roe at Agra',
    shows='Sir Thomas Roe, English ambassador from King James I, standing in audience before Mughal Emperor Jahangir at Agra, contemporary Mughal miniature painting, 1615-1618',
    license='public-domain',
    credit=''
)
fetch.cmd_get(args50)

print("\nDownloading r061 from:", u61)
args61 = Args(
    request='r061',
    name='bombay_castle_1700s_view',
    url=u61,
    source=f"https://commons.wikimedia.org/wiki/File:{urllib.parse.quote(fn61)}",
    title='Ships in Bombay Harbour 1731',
    shows='Ships and East Indiamen anchored in Bombay Harbour with Bombay Castle in the background, 1731',
    license='public-domain',
    credit=''
)
fetch.cmd_get(args61)
print("\nDone with r050 and r061.")
