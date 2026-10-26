import urllib.request
import json
import re

# 1. Search Archive.org for Clive's speech 1773
url_clive = "https://archive.org/advancedsearch.php?q=title%3A(Lord+Clive+Speech)+AND+year%3A%5B1772+TO+1775%5D&fl[]=identifier,title,date&output=json"
req = urllib.request.Request(url_clive, headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req, timeout=10) as r:
        d = json.loads(r.read().decode('utf-8'))
        print("Clive Speech results:", len(d.get('response', {}).get('docs', [])))
        for doc in d.get('response', {}).get('docs', []):
            print(" ", doc.get('identifier'), "|", doc.get('title'))
except Exception as e:
    print(f"Error Clive: {e}")

# 2. Let's find Plate VI in b30450548
# Let's inspect pages around n40 in b30450548
url_b304 = "https://archive.org/download/b30450548/b30450548_scandata.xml"
# Let's check djvu.xml or scan pages around n35-n45
