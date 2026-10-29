import json
import urllib.request
import urllib.parse
import re

UA = 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-video-workflow)'

def check_file(title):
    params = {
        'action': 'query', 'format': 'json', 'titles': title, 'prop': 'imageinfo',
        'iiprop': 'url|size|extmetadata',
    }
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    d = json.loads(urllib.request.urlopen(req, timeout=30).read().decode('utf-8'))
    page = next(iter(d['query']['pages'].values()))
    if 'imageinfo' not in page:
        return None
    ii = page['imageinfo'][0]
    meta = ii.get('extmetadata', {})
    lic_text = meta.get('LicenseShortName', {}).get('value', '')
    return {
        'title': page['title'],
        'page': ii.get('descriptionurl', f"https://commons.wikimedia.org/wiki/{urllib.parse.quote(page['title'])}"),
        'url': ii.get('url'),
        'w': ii.get('width', 0),
        'h': ii.get('height', 0),
        'lic_text': lic_text,
        'artist': meta.get('Artist', {}).get('value', ''),
        'date': meta.get('DateTimeOriginal', {}).get('value', ''),
        'desc': meta.get('ImageDescription', {}).get('value', ''),
    }

# Let's test a curated dictionary of filenames for all 57 requests
curated = {
    "r001": "File:United States Capitol - west front.jpg",
    "r002": "File:Capitol at Dusk 2.jpg",
    "r003": "File:House of Representatives Chamber in the United States Capitol building, 1868 (27603231870).jpg",
    "r004": "File:Senate Chamber LCCN2016847792.jpg",
    "r005": "File:Constitution of the United States - DPLA - 9ca804144bd5965e992ae3528bc3c6a3 (page 1).jpg",
    "r006": "File:Amendment to the Joint Resolution that became the Seventeenth Amendment to the Constitution providing for the direct... - NARA - 306272.tif",
    "r007": "File:Constitution of the United States, page 1.jpg",
    "r008": "File:January 2025 Official Vice Presidential Portrait of JD Vance.jpg",
    "r009": "File:Franklin Delano Roosevelt portrait painting LCCN2016894437.jpg",
    "r010": "File:HarryTruman.jpg",
    "r011": "File:Dwight D. Eisenhower, official photo portrait, May 29, 1959.jpg",
    "r012": "File:John F Kennedy.jpg",
    "r013": "File:Lyndon B. Johnson 1964 Official White House Portrait (black and white).jpg",
    "r014": "File:Nixon Official Presidential Portrait, 07-08-1971.jpg",
    "r015": "File:Official Portrait of President Gerald R. Ford (1974) (A0381-600).jpg",
    "r016": "File:Official Portrait of President Reagan 1981.jpg",
    "r017": "File:Bill Clinton official.jpg",
    "r018": "File:George W. Bush 2003 (4x5).png",
    "r019": "File:Barack H. Obama (4x5).png",
    "r020": "File:Donald Trump official portrait.jpg",
    "r021": "File:Joe Biden portrait 2021.jpg",
    "r022": "File:Official Presidential Portrait of President Donald J. Trump (2025) (3x4 close cropped).jpg",
    "r023": "File:Lange-MigrantMother02.jpg",
    "r024": "File:National-Art-Week-poster.jpg",
    "r025": "File:President Bill Clinton at the Rose Garden following the House of Representatives Vote on Impeachment.jpg",
    "r026": "File:President George W. Bush Visits New York.jpg",
    "r027": "File:Aerial view of the Pentagon during rescue operations post-September 11 attack.JPEG",
    "r028": "File:President Richard Nixon Departing the White House on the Presidential Helicopter for the Last Time as President - DPLA - 009818e28eefe72aceb8d8fedfb633bf.jpg",
    "r029": "File:Newt Gingrich official portrait.jpg",
    "r030": "File:Nancy Pelosi Official Painting.jpg",
    "r031": "File:2010 State of the Union.jpg",
    "r032": "File:Donald Trump's state of the union address - 2019.jpg",
    "r033": "File:Defense.gov News Photo 051115-A-4545F-008.jpg",
    "r034": "File:US Supreme Court - corrected.jpg",
    "r035": "File:Official roberts CJ.jpg",
    "r036": "File:Warren Court (1962 - 1965).jpg",
    "r037": "File:The Gerry-Mander Edit.png",
    "r038": "File:Elbridge Gerry - engraved by J.B. Longacre. LCCN94509765.jpg",
    "r039": "File:Blank US Map (states only).svg",
    "r040": "File:119th Congressional District National Wall Map.pdf",
    "r041": "File:Texas Congressional Districts, 120th Congress (PLANC2333).svg",
    "r042": "File:California Congressional Districts, 120th Congress (upon Approval of Prop 50 (2025)) (new version).svg",
    "r043": "File:Ohio Congressional Districts, 120th Congress.svg",
    "r044": "File:North Carolina Congressional Districts, 120th Congress.svg",
    "r045": "File:Florida Congressional Districts, 120th Congress (Plan EOGPCRP2026).svg",
    "r046": "File:Missouri Congressional Districts, 120th Congress.svg",
    "r047": "File:Virginia Congressional Districts, 118th Congress.svg",
    "r048": "File:Utah Congressional Districts, 120th Congress.svg",
    "r049": "File:The Texas Capitol, Austin, Texas LCCN2014632069.tif",
    "r050": "File:California State Capitol in Sacramento.jpg",
    "r051": "File:2026 United States Senate elections results map.svg",
    "r052": "File:Voting booths inside Combined Polling Place Zion Lutheran Church in Grand Rapids, Minnesota on Election Day (53317086671).jpg",
    "r053": "File:Ballot and blue envelope from NLRB voter kit, 2026.jpg",
    "r054": "File:US Navy 090821-M-0440G-043 Voting ballots organized and arranged for counting by Afghan presidential election workers at a local school in the Nawa District.jpg",
    "r055": "File:2020-10-20 14 34 02 Line for early voting along Center Street in Herndon, Fairfax County, Virginia.jpg",
    "r056": "File:Dewey Defeats Truman.jpg",
    "r057": "File:Pile of \"I Voted\" stickers.jpg",
}

print(f"Total curated: {len(curated)}")
for rid, title in curated.items():
    try:
        info = check_file(title)
        if not info:
            print(f"FAILED to find {rid}: {title}")
        else:
            w, h = info['w'], info['h']
            max_dim = max(w, h)
            print(f"{rid} OK: {max_dim}px [{info['lic_text']}] {title[:50]}")
    except Exception as e:
        print(f"{rid} ERROR: {e}")
