import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

queries = [
    ("r166_north", "Frederick North Nathaniel Dance OR Lord North portrait"),
    ("r167_burgoyne", "John Burgoyne Joshua Reynolds OR General Burgoyne"),
    ("r168_fordyce", "Alexander Fordyce OR Neale James Fordyce"),
    ("r169_ayr_bank", "Ayr Bank OR Douglas Heron OR Scottish banknote 1770"),
    ("r170_bank_england", "Bank of England Threadneedle Street print 1770 OR 1780"),
    ("r171_panic", "1772 crisis caricature OR Macaroni print 1772 OR stockjobbing 1770"),
    ("r172_court_room", "East India House Court Room Rowlandson OR East India House Directors"),
    ("r173_cutler_tea", "Cutler Street tea warehouse OR East India tea warehouse"),
    ("r174_tea_auction", "India House tea auction OR East India House sale room"),
    ("r175_regulating_act", "Regulating Act 1773 OR East India Company Act 1773"),
    ("r176_tea_act", "Tea Act 1773 text OR An Act to allow a drawback"),
    ("r177_hyder_ali", "Haidar Ali OR Hyder Ali portrait -filetype:pdf"),
    ("r178_mysore_war", "battle of Mysore 1768 OR First Anglo-Mysore War OR Hyder Ali battle"),
    ("r179_excise", "Bostonians Paying the Excise-Man OR Tarring and Feathering 1774"),
    ("r180_currier", "Destruction of Tea at Boston Harbor Currier"),
    ("r181_sartain", "Boston Tea Party Sartain OR Boston Tea Party engraving"),
    ("r183_boston_map", "Boston Harbor 1774 OR Boston Harbor 1775 map Pelham"),
    ("r185_tea_party", "Boston Tea Party painting OR Boston Tea Party ships"),
    ("r186_tea_chest", "Boston Tea Party tea chest OR EIC tea chest"),
    ("r187_broadside", "Boston tea broadside 1773 OR tea meeting Boston 1773")
]

for label, q in queries:
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(q)}&srnamespace=6&format=json&srlimit=4"
    req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2'})
    try:
        with urllib.request.urlopen(req) as resp:
            d = json.load(resp)
        print(f"=== {label} ===")
        for r in d['query']['search']:
            print(' ', r['title'])
    except Exception as e:
        print(f"=== {label} ERROR: {e}")
