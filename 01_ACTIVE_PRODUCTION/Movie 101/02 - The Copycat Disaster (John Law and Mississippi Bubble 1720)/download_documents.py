import urllib.request
import urllib.parse
import json
import time
import os
import sys

sys.stdout.reconfigure(encoding='utf-8')

ep_dir = r"01_ACTIVE_PRODUCTION/Movie 101/02 - The Copycat Disaster (John Law and Mississippi Bubble 1720)"
docs_dir = os.path.join(ep_dir, "documents")
os.makedirs(docs_dir, exist_ok=True)

headers = {
    'User-Agent': 'Movie101HistoricalDocumentBot/1.0 (https://educational-documentary.org; contact@educational-documentary.org)'
}

items = [
    {
        "shot": "011",
        "filename": "shot_011_compagnie_des_indes_action_1720.jpg",
        "query": "Compagnie des Indes action 1720",
        "fallback_query": "Compagnie des Indes share",
        "desc": "1720 Mississippi Company share certificate scan"
    },
    {
        "shot": "012",
        "filename": "shot_012_john_law_portrait.jpg",
        "query": "John Law of Lauriston portrait",
        "fallback_query": "John Law economist",
        "desc": "John Law formal oil portrait"
    },
    {
        "shot": "015",
        "filename": "shot_015_louis_xiv_portrait_rigaud.jpg",
        "query": "Louis XIV Hyacinthe Rigaud",
        "fallback_query": "Louis XIV portrait Versailles",
        "desc": "Louis XIV state portrait by Hyacinthe Rigaud"
    },
    {
        "shot": "020",
        "filename": "shot_020_philippe_ii_duke_of_orleans.jpg",
        "query": "Philippe II Duke of Orléans portrait",
        "fallback_query": "Philippe d'Orléans régent",
        "desc": "Philippe II Duke of Orléans Regent of France"
    },
    {
        "shot": "028",
        "filename": "shot_028_billet_detat_1715.jpg",
        "query": "billet d'état 1715",
        "fallback_query": "billet de monnaie 1715",
        "desc": "1715 Billet d'état government debt note"
    },
    {
        "shot": "033",
        "filename": "shot_033_john_law_engraving.jpg",
        "query": "John Law engraving 18th century",
        "fallback_query": "John Law portrait",
        "desc": "John Law 18th-century engraving"
    },
    {
        "shot": "039",
        "filename": "shot_039_kings_bench_warrant_1694.jpg",
        "query": "Old Bailey court trial document 17th century",
        "fallback_query": "17th century warrant seal England",
        "desc": "1694 murder trial warrant / King's Bench document"
    },
    {
        "shot": "044",
        "filename": "shot_044_bank_of_amsterdam_wisselbank.jpg",
        "query": "Amsterdamsche Wisselbank engraving",
        "fallback_query": "Bank of Amsterdam engraving 17th century",
        "desc": "Bank of Amsterdam Wisselbank historical engraving"
    },
    {
        "shot": "054",
        "filename": "shot_054_banque_generale_edict_1716.jpg",
        "query": "Banque Générale 1716 édit",
        "fallback_query": "édit royal 1716 France",
        "desc": "May 1716 royal decree founding Banque Générale"
    },
    {
        "shot": "067",
        "filename": "shot_067_banque_royale_decree_1718.jpg",
        "query": "Banque Royale 1718 édit",
        "fallback_query": "banque royale decree France",
        "desc": "December 1718 Banque Royale nationalization decree"
    },
    {
        "shot": "076",
        "filename": "shot_076_french_louisiana_map_1720.jpg",
        "query": "Carte de la Louisiane et du cours du Mississipi Guillaume Delisle",
        "fallback_query": "French Louisiana map 18th century",
        "desc": "1718 Guillaume Delisle map of French Louisiana"
    },
    {
        "shot": "077",
        "filename": "shot_077_compagnie_occident_seal_1717.jpg",
        "query": "Compagnie d'Occident seal",
        "fallback_query": "Compagnie des Indes sceau",
        "desc": "Compagnie d'Occident 1717 charter seal"
    },
    {
        "shot": "079",
        "filename": "shot_079_antoine_crozat_portrait.jpg",
        "query": "Antoine Crozat portrait Alexis Simon Belle",
        "fallback_query": "Antoine Crozat portrait",
        "desc": "Antoine Crozat Marquis du Châtel portrait"
    },
    {
        "shot": "083",
        "filename": "shot_083_mississippi_company_brochure_1719.jpg",
        "query": "Mississippi Bubble pamphlet 1720",
        "fallback_query": "Compagnie des Indes gravure 1720",
        "desc": "1719-1720 Mississippi Company promotional engraving"
    },
    {
        "shot": "094",
        "filename": "shot_094_colonization_order_deportation.jpg",
        "query": "Mississippi deportation order 1719",
        "fallback_query": "ordonnance royale 1719 Louisiane",
        "desc": "Forced colonization and deportation decree 1719"
    },
    {
        "shot": "101",
        "filename": "shot_101_tax_farming_ferme_generale.jpg",
        "query": "Ferme Générale document",
        "fallback_query": "bail des fermes royales 18th century",
        "desc": "Ferme Générale tax farming contract parchment"
    },
    {
        "shot": "127",
        "filename": "shot_127_millionnaire_first_print_1719.jpg",
        "query": "quincampoix 1720 caricature gravure",
        "fallback_query": "Mississippi Bubble caricature 1720",
        "desc": "1720 Rue Quincampoix satirical print showing first millionnaires"
    },
    {
        "shot": "135",
        "filename": "shot_135_controller_general_appointment_1720.jpg",
        "query": "Contrôleur général des finances brevet 1720",
        "fallback_query": "John Law contrôleur général des finances",
        "desc": "January 1720 appointment of John Law as Controller-General"
    },
    {
        "shot": "136",
        "filename": "shot_136_controller_general_macro_title.jpg",
        "query": "Contrôleur général des finances titre",
        "fallback_query": "Contrôleur général des finances 18th century",
        "desc": "Macro scan of official Controller-General calligraphy"
    },
    {
        "shot": "155",
        "filename": "shot_155_merger_decree_february_1720.jpg",
        "query": "arrêt du conseil d'état 1720 John Law",
        "fallback_query": "édit royal février 1720 banque royale",
        "desc": "February 1720 bank-company merger edict fixing share price"
    },
    {
        "shot": "168",
        "filename": "shot_168_devaluation_edict_may_1720.jpg",
        "query": "arrêt du 21 mai 1720 Law",
        "fallback_query": "Mississippi bubble decree may 1720",
        "desc": "May 21, 1720 royal devaluation edict"
    },
    {
        "shot": "178",
        "filename": "shot_178_palais_royal_gates_18th_century.jpg",
        "query": "Palais-Royal engraving 18th century",
        "fallback_query": "Palais Royal Paris 18th century gates",
        "desc": "Palais-Royal 18th-century engraving of palace gates"
    },
    {
        "shot": "193",
        "filename": "shot_193_estates_general_may_1789.jpg",
        "query": "Ouverture des États généraux de 1789",
        "fallback_query": "Estates-General 1789 painting",
        "desc": "Opening of the Estates-General at Versailles May 1789"
    }
]

def search_wikimedia(query):
    url = f"https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch={urllib.parse.quote(query)}&gsrnamespace=6&gsrlimit=5&prop=imageinfo&iiprop=url|size|mime&format=json"
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=12) as response:
            data = json.loads(response.read().decode('utf-8'))
            pages = data.get('query', {}).get('pages', {})
            for page_id, page_info in pages.items():
                imageinfo = page_info.get('imageinfo', [])
                if imageinfo:
                    img_url = imageinfo[0].get('url')
                    mime = imageinfo[0].get('mime', '')
                    if img_url and ('image/jpeg' in mime or 'image/png' in mime or 'image/webp' in mime):
                        return img_url
    except Exception as e:
        print(f"  [API Error: {e}]")
    return None

def download_file(url, out_path):
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=20) as response, open(out_path, 'wb') as out_file:
            out_file.write(response.read())
        return True
    except Exception as e:
        print(f"  [Download Error: {e}]")
        return False

print(f"Starting authentic document scan download ({len(items)} items)...")
success_count = 0

for item in items:
    shot = item['shot']
    fname = item['filename']
    out_path = os.path.join(docs_dir, fname)
    
    if os.path.exists(out_path) and os.path.getsize(out_path) > 10000:
        print(f"[Shot {shot}] Already exists: {fname} ({os.path.getsize(out_path)/1024:.1f} KB)")
        success_count += 1
        continue
        
    print(f"\n[Shot {shot}] Searching: '{item['query']}'...")
    img_url = search_wikimedia(item['query'])
    
    if not img_url and 'fallback_query' in item:
        print(f"  Trying fallback query: '{item['fallback_query']}'...")
        img_url = search_wikimedia(item['fallback_query'])
        
    if img_url:
        print(f"  Downloading from: {img_url[:80]}...")
        if download_file(img_url, out_path):
            sz = os.path.getsize(out_path) / 1024
            print(f"  Success: {fname} ({sz:.1f} KB)")
            success_count += 1
        else:
            print(f"  Failed download: {fname}")
    else:
        print(f"  No suitable image found on Wikimedia for: {item['query']}")
        
    time.sleep(0.5)

print(f"\nCompleted: {success_count}/{len(items)} authentic documents downloaded into {docs_dir}")
