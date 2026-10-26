import urllib.request
import urllib.parse
import json
import time

USER_AGENT = 'EastIndiaCompanyDocProject/3.0 (academic_doc@historymedia.org)'

for part in [1, 2, 3, 4, 5, 6]:
    time.sleep(1.2)
    cat = f"Category:Oriental_Scenery_(part_{part})"
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=categorymembers&cmtitle={urllib.parse.quote(cat)}&cmnamespace=6&cmlimit=30&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            data = json.loads(r.read().decode('utf-8'))
            members = data.get('query', {}).get('categorymembers', [])
            print(f"--- Part {part} ({len(members)} files) ---")
            for m in members:
                title = m['title']
                if any(k in title.lower() for k in ['bengal', 'village', 'river', 'ganges', 'hoogly', 'rice', 'field', 'cultivation', 'patna', 'calcutta', 'cottage']):
                    print(" ", title)
    except Exception as e:
        print(f"Error {cat}: {e}")
