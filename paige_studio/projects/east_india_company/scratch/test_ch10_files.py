import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

test_files = [
    # r166
    'Portrait of Frederick, Lord North, 2nd Earl of Guilford, K.G. (1732-1793) (after Nathaniel Dance).jpg',
    'Nathaniel Dance Lord North cropped cropped.jpg',
    # r167
    'General John Burgoyne - Reynolds c. 1766.jpg',
    # r168
    'Alexander Fordyce (BM 1868,0808.4518).jpg',
    'The Scotch Colossus, that Stole the Wooden Bull (BM 1868,0808.4526).jpg',
    # r170
    'Bank of England, Threadneedle Street, London Wellcome V0013589.jpg',
    'The Bank of England, Threadneedle Street, London. Coloured Wellcome V0013589.jpg',
    'North-west corner of the Bank of England, Lothbury (BM 1880,1113.2389).jpg',
    # r171
    'The Macaroni Print Shop MET DP808262.jpg',
    # r172
    'Court Room, East India House by Thomas Rowlandson and Augustus Pugin.jpg',
    'Microcosm of London Plate 044 - East India House, the Court Room.jpg',
    # r174
    'Microcosm of London Plate 045 - India House, the Sale Room - East India House Hall.jpg',
    # r177
    'Hyder Ali (BM 1990,0707,0.15).jpg',
    # r179
    'The Bostonians Paying the Excise-man, or Tarring and Feathering (BM 1868,0808.4542).jpg',
    'The Bostonian\'s paying the excise-man, or tarring & feathering (2674844331).jpg',
    'The Bostonians Paying the Excise-Man, or Tarring and Feathering.jpg',
    # r180
    'The destruction of tea at Boston Harbor LCCN2003664100.jpg',
    # r181
    'Boston Tea Party Currier colored.jpg',
    # r182
    'Old South Meeting House.jpg',
    # r183
    'A plan of the town and chart of the harbour of Boston exhibiting a view of the islands... (2674839009).jpg',
    # r184
    'Samuel Adams.jpg',
    # r187
    'Broadside of Revolutionary War period- Tea Destroyed by Indians LCCN2005696229.jpg'
]

titles = '|'.join(['File:' + f for f in test_files])
url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={urllib.parse.quote(titles)}&prop=imageinfo&iiprop=size|url|extmetadata&format=json"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) PaigeStudio/1.0'})
try:
    with urllib.request.urlopen(req) as resp:
        d = json.load(resp)
    for p in d['query']['pages'].values():
        if 'imageinfo' in p:
            ii = p['imageinfo'][0]
            meta = ii.get('extmetadata', {})
            lic = meta.get('LicenseShortName', {}).get('value', 'Unknown')
            print(f"FOUND: {p['title']} -> {ii['width']}x{ii['height']} ({lic})")
            print(f"       url: {ii['url']}")
        else:
            print(f"NOT FOUND: {p['title']}")
except Exception as e:
    print("ERROR:", e)
