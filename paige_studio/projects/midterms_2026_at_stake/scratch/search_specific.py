import json
import urllib.request
import urllib.parse

UA = 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-video-workflow)'

def search(q, limit=4):
    params = {
        'action': 'query', 'format': 'json', 'generator': 'search', 'gsrnamespace': 6,
        'gsrlimit': limit, 'gsrsearch': q, 'prop': 'imageinfo',
        'iiprop': 'url|size|extmetadata',
    }
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    d = json.loads(urllib.request.urlopen(req, timeout=30).read().decode('utf-8'))
    pages = d.get('query', {}).get('pages', {}).values()
    res = []
    for p in pages:
        ii = (p.get('imageinfo') or [{}])[0]
        meta = ii.get('extmetadata', {})
        res.append({
            'title': p['title'],
            'w': ii.get('width'),
            'h': ii.get('height'),
            'lic': meta.get('LicenseShortName', {}).get('value'),
            'page': ii.get('descriptionurl')
        })
    return res

queries = {
    'r001': ['United States Capitol west front Architect of the Capitol', 'United States Capitol east front Architect of the Capitol'],
    'r002': ['US Capitol at night dome lit', 'United States Capitol at night'],
    'r003': ['United States House of Representatives chamber in session', 'House of Representatives chamber official', '118th Congress House of Representatives chamber'],
    'r004': ['United States Senate chamber official', 'Senate Chamber United States Capitol official', 'Senate in session chamber'],
    'r005': ['Constitution of the United States page 1', 'US Constitution page 1 NARA'],
    'r006': ['17th Amendment to the United States Constitution', 'Seventeenth Amendment resolution National Archives'],
    'r007': ['Constitution of the United States page 1', 'Article I Section 4 Constitution'],
    'r009': ['Franklin D. Roosevelt official portrait 1933', 'Franklin Delano Roosevelt 1933 photo'],
    'r021': ['Joe Biden official portrait 2021', 'Official portrait of Joe Biden'],
    'r023': ['Dorothea Lange Migrant Mother', 'Depression breadline 1930s'],
    'r025': ['Bill Clinton December 1998 White House', 'Clinton impeachment House vote 1998', 'Bill Clinton 1998 official'],
    'r026': ['George W. Bush Ground Zero bullhorn', 'Eric Draper Ground Zero Bush'],
    'r028': ['Richard Nixon resignation helicopter August 9 1974', 'Nixon departure helicopter 1974'],
    'r029': ['Newt Gingrich Speaker portrait', 'Newt Gingrich official House portrait'],
    'r030': ['Nancy Pelosi Speaker gavel January 2019', 'Nancy Pelosi receives gavel 2019'],
    'r032': ['Trump Pelosi State of the Union 2019', '2019 State of the Union Trump Pelosi'],
    'r034': ['Supreme Court building front daytime clean', 'United States Supreme Court building exterior'],
    'r035': ['John Roberts official portrait Chief Justice', 'Chief Justice John Roberts portrait'],
    'r038': ['Elbridge Gerry Vanderlyn portrait', 'Elbridge Gerry portrait'],
    'r049': ['Texas State Capitol Austin exterior', 'Texas Capitol building Austin'],
    'r052': ['voting booths US election', 'polling place voting booths United States'],
    'r053': ['mail-in ballot envelope', 'absentee ballot envelope United States'],
    'r054': ['election workers counting ballots United States', 'ballot counting election workers'],
}

results = {}
for rid, qlist in queries.items():
    print(f"Searching for {rid}...")
    results[rid] = []
    for q in qlist:
        try:
            hits = search(q, limit=3)
            for h in hits:
                if h['title'] not in [x['title'] for x in results[rid]]:
                    results[rid].append(h)
        except Exception as e:
            print(f"  Error on {q}: {e}")

with open('projects/midterms_2026_at_stake/scratch/specific_search_results.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, indent=2)

print("Done. Saved to specific_search_results.json.")
