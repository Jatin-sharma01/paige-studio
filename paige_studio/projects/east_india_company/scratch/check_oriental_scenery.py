import urllib.request
import urllib.parse
import json
import time

time.sleep(1)
USER_AGENT = 'EastIndiaCompanyDocProject/3.0 (academic_doc@historymedia.org)'

url = "https://commons.wikimedia.org/w/api.php?action=query&list=categorymembers&cmtitle=Category:Oriental_Scenery&cmnamespace=6&cmlimit=50&format=json"
req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
try:
    with urllib.request.urlopen(req, timeout=10) as r:
        data = json.loads(r.read().decode('utf-8'))
        members = data.get('query', {}).get('categorymembers', [])
        print(f"Found {len(members)} files in Category:Oriental Scenery")
        for m in members[:30]:
            print(" ", m['title'])
except Exception as e:
    print(f"Error: {e}")
