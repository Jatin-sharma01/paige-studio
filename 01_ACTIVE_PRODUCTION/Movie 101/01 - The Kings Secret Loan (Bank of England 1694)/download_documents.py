import urllib.request
import urllib.parse
import json
import time
import os
import sys

sys.stdout.reconfigure(encoding='utf-8')

docs_dir = r"e:/ai channer/script/video files/01_ACTIVE_PRODUCTION/Movie 101/01 - The Kings Secret Loan (Bank of England 1694)/documents"
os.makedirs(docs_dir, exist_ok=True)

headers = {
    'User-Agent': 'Movie101HistoricalDocumentBot/1.0 (https://educational-documentary.org; contact@educational-documentary.org)'
}

# We can specify exact file names on Wikimedia or search queries
items = [
    {
        "shot": "001",
        "filename": "shot_001_great_seal_of_england_1694.jpg",
        "query": "Great Seal William and Mary",
        "fallback_query": "Great Seal of the Realm",
        "desc": "Great Seal of England (molten wax impression / seal)"
    },
    {
        "shot": "002",
        "filename": "shot_002_queen_mary_ii_portrait.jpg",
        "query": "Mary II by Peter Lely",
        "fallback_query": "Queen Mary II portrait",
        "desc": "Queen Mary II official portrait"
    },
    {
        "shot": "004",
        "filename": "shot_004_bank_of_england_charter_1694.jpg",
        "query": "Bank of England Charter 1694",
        "fallback_query": "Charter of the Bank of England",
        "desc": "Bank of England Royal Charter 1694 vellum scan"
    },
    {
        "shot": "009",
        "filename": "shot_009_battle_of_beachy_head_1690.jpg",
        "query": "Battle of Béveziers 10 July 1690",
        "fallback_query": "Battle of Beachy Head",
        "desc": "Battle of Beachy Head 1690 naval tactical engraving"
    },
    {
        "shot": "013",
        "filename": "shot_013_tower_of_london_17th_century.jpg",
        "query": "Tower of London Wenceslaus Hollar",
        "fallback_query": "Tower of London 17th century",
        "desc": "17th-century engraving of the Tower of London"
    },
    {
        "shot": "019",
        "filename": "shot_019_lombard_street_london.jpg",
        "query": "Lombard Street London engraving",
        "fallback_query": "Lombard Street London historic",
        "desc": "Historical engraving of Lombard Street merchants"
    },
    {
        "shot": "021",
        "filename": "shot_021_king_charles_ii_portrait.jpg",
        "query": "King Charles II by John Michael Wright",
        "fallback_query": "Charles II of England portrait",
        "desc": "King Charles II official portrait in royal robes"
    },
    {
        "shot": "024",
        "filename": "shot_024_1690s_million_adventure_lottery.jpg",
        "query": "Million Adventure lottery 1694",
        "fallback_query": "English lottery ticket 17th century",
        "desc": "1694 Million Adventure lottery / Tontine ledger"
    },
    {
        "shot": "026",
        "filename": "shot_026_william_paterson_portrait.jpg",
        "query": "William Paterson Bank of England",
        "fallback_query": "William Paterson founder",
        "desc": "William Paterson founder of Bank of England portrait"
    },
    {
        "shot": "029",
        "filename": "shot_029_charles_montagu_portrait.jpg",
        "query": "Charles Montagu 1st Earl of Halifax Godfrey Kneller",
        "fallback_query": "1stEarlOfHalifax",
        "desc": "Charles Montagu, 1st Earl of Halifax oil portrait"
    },
    {
        "shot": "032",
        "filename": "shot_032_bank_of_england_running_cash_note.jpg",
        "query": "Bank of England running cash note",
        "fallback_query": "Bank of England banknote 17th century",
        "desc": "1694 earliest Bank of England running cash note"
    },
    {
        "shot": "034",
        "filename": "shot_034_london_panorama_17th_century.jpg",
        "query": "Hollar Long View of London from Bankside",
        "fallback_query": "London panorama 17th century",
        "desc": "17th-century panorama of London and the Thames"
    },
    {
        "shot": "035",
        "filename": "shot_035_westminster_hall_interior.jpg",
        "query": "Westminster Hall interior Hollar",
        "fallback_query": "Westminster Hall engraving",
        "desc": "Westminster Hall and corridors of the Treasury"
    },
    {
        "shot": "040",
        "filename": "shot_040_charles_montagu_halifax.jpg",
        "query": "Charles Montagu Halifax portrait",
        "fallback_query": "Charles Montagu",
        "desc": "Charles Montagu, Chancellor of the Exchequer"
    },
    {
        "shot": "042",
        "filename": "shot_042_tonnage_act_1694_title_page.jpg",
        "query": "Tunnage Act 1694 Bank of England",
        "fallback_query": "Act of Parliament 1694",
        "desc": "Tonnage Act 1694 title page and parliament record"
    },
    {
        "shot": "047",
        "filename": "shot_047_royal_assent_parchment.jpg",
        "query": "Royal Assent parchment Parliament",
        "fallback_query": "Vellum charter seal Parliament",
        "desc": "Official vellum parchment of Royal Assent"
    },
    {
        "shot": "049",
        "filename": "shot_049_mercers_chapel_cheapside.jpg",
        "query": "Mercers Hall Cheapside London engraving",
        "fallback_query": "Mercers Chapel London",
        "desc": "17th-century engraving of Cheapside and Mercers' Chapel"
    },
    {
        "shot": "051",
        "filename": "shot_051_boe_subscription_book_houblon.jpg",
        "query": "Sir John Houblon Bank of England",
        "fallback_query": "John Houblon portrait",
        "desc": "Bank of England Subscription Book / Sir John Houblon"
    },
    {
        "shot": "056",
        "filename": "shot_056_michael_godfrey_portrait.jpg",
        "query": "Michael Godfrey Deputy Governor Bank of England",
        "fallback_query": "Michael Godfrey portrait",
        "desc": "Michael Godfrey Deputy Governor portrait"
    },
    {
        "shot": "057",
        "filename": "shot_057_siege_of_namur_1695_plan.jpg",
        "query": "Siege of Namur 1695 plan",
        "fallback_query": "Siege of Namur 1695 engraving",
        "desc": "1695 engraved tactical plan of the Siege of Namur"
    },
    {
        "shot": "059",
        "filename": "shot_059_antwerp_port_17th_century.jpg",
        "query": "Antwerp port 17th century engraving",
        "fallback_query": "Antwerp harbor historic",
        "desc": "17th-century engraving of the port of Antwerp"
    },
    {
        "shot": "064",
        "filename": "shot_064_clipped_silver_shillings_1690s.jpg",
        "query": "clipped silver coin hammered shilling",
        "fallback_query": "Great Recoinage 1696 coin",
        "desc": "Clipped hammered silver shillings of the 1690s"
    },
    {
        "shot": "067",
        "filename": "shot_067_grocers_hall_london.jpg",
        "query": "Grocers Hall London engraving",
        "fallback_query": "Grocers Hall historic",
        "desc": "Grocers' Hall London (early Bank of England headquarters)"
    },
    {
        "shot": "071",
        "filename": "shot_071_louis_xiv_portrait_rigaud.jpg",
        "query": "Portrait of Louis XIV Hyacinthe Rigaud",
        "fallback_query": "Louis XIV Rigaud",
        "desc": "Louis XIV of France royal oil portrait by Rigaud"
    },
    {
        "shot": "073",
        "filename": "shot_073_bank_of_england_threadneedle.jpg",
        "query": "Bank of England Threadneedle Street engraving",
        "fallback_query": "Bank of England 18th century",
        "desc": "Bank of England Threadneedle Street historic engraving"
    },
    {
        "shot": "078",
        "filename": "shot_078_consol_annuity_bond.jpg",
        "query": "Consol bond certificate Bank of England",
        "fallback_query": "Consol bond 18th century",
        "desc": "1751 Three Percent Consol annuity stock certificate"
    },
    {
        "shot": "080",
        "filename": "shot_080_bank_of_england_rotunda.jpg",
        "query": "Bank of England Rotunda Rowlandson",
        "fallback_query": "Bank of England interior historic",
        "desc": "Bank of England interior rotunda historic engraving"
    },
    {
        "shot": "082",
        "filename": "shot_082_estates_general_versailles_1789.jpg",
        "query": "Opening of the Estates-General May 1789 Couder",
        "fallback_query": "Estates General 1789 painting",
        "desc": "Opening of the Estates-General May 1789 painting by Couder"
    },
    {
        "shot": "096",
        "filename": "shot_096_great_seal_wax_macro.jpg",
        "query": "Great Seal of the Realm wax",
        "fallback_query": "Great Seal of England red wax",
        "desc": "Great Seal of England red wax impression"
    }
]

def search_image(query):
    params = {
        "action": "query",
        "generator": "search",
        "gsrsearch": query,
        "gsrnamespace": "6",
        "gsrlimit": 5,
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "format": "json"
    }
    url = f"https://en.wikipedia.org/w/api.php?{urllib.parse.urlencode(params)}"
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            pages = data.get('query', {}).get('pages', {})
            results = []
            for pid, page in pages.items():
                title = page.get('title', '')
                ii = page.get('imageinfo', [{}])[0]
                img_url = ii.get('url', '')
                mime = ii.get('mime', '')
                w = ii.get('width', 0)
                h = ii.get('height', 0)
                if img_url and ('image' in mime or mime.endswith('jpeg') or mime.endswith('png')):
                    results.append({
                        "title": title,
                        "url": img_url,
                        "width": w,
                        "height": h
                    })
            return sorted(results, key=lambda x: x['width'] * x['height'], reverse=True)
    except Exception as e:
        print(f"    Search error: {e}")
        return []

def download_file(url, dest_path):
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=25) as resp, open(dest_path, 'wb') as f:
        f.write(resp.read())

print(f"Beginning search and download of {len(items)} historical document/portrait assets...\n")

downloaded_count = 0
for i, item in enumerate(items, 1):
    dest = os.path.join(docs_dir, item["filename"])
    if os.path.exists(dest) and os.path.getsize(dest) > 10000:
        print(f"[{i}/{len(items)}] Skipping {item['filename']} (already downloaded, {os.path.getsize(dest)} bytes)")
        continue
    
    print(f"[{i}/{len(items)}] Searching for Shot {item['shot']}: {item['desc']}...")
    time.sleep(0.8) # Polite delay
    results = search_image(item["query"])
    if not results and "fallback_query" in item:
        print(f"  Retrying with fallback: '{item['fallback_query']}'...")
        time.sleep(0.8)
        results = search_image(item["fallback_query"])
        
    if results:
        best = results[0]
        print(f"  [FOUND] {best['title']} ({best['width']}x{best['height']})")
        print(f"  Downloading from: {best['url'][:90]}...")
        try:
            download_file(best['url'], dest)
            size_mb = os.path.getsize(dest) / (1024 * 1024)
            print(f"  [SUCCESS] Saved {item['filename']} ({size_mb:.2f} MB)\n")
            downloaded_count += 1
        except Exception as e:
            print(f"  [DOWNLOAD ERROR] {e}\n")
    else:
        print(f"  [NOT FOUND] No image matches found for Shot {item['shot']}.\n")

print("="*60)
print(f"Finished! Successfully downloaded {downloaded_count} new documents/portraits.")
