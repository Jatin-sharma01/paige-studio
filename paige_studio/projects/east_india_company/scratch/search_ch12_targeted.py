import urllib.request
import urllib.parse
import json
import time
import sys

sys.stdout.reconfigure(encoding='utf-8')

queries = [
    ("factories", "Thirteen Factories Canton OR Foreign Factories Canton"),
    ("tea_china", "tea processing China gouache OR tea cultivation China export"),
    ("tea_packing", "tea packing China OR packing tea export painting"),
    ("patna_opium", "opium factory Patna Sherwill OR Patna opium factory"),
    ("ghazipur", "Ghazipur opium OR opium factory Ghazipur"),
    ("clipper", "opium clipper OR clipper Red Rover Huggins"),
    ("lintin", "Lintin Island opium OR Lintin anchorage"),
    ("lin_zexu", "Lin Zexu -filetype:pdf"),
    ("daoguang", "Daoguang Emperor court portrait OR Daoguang Emperor"),
    ("nemesis", "Nemesis destroying junks OR Nemesis war junks Duncan"),
    ("nanjing_doc", "Treaty of Nanking document OR Treaty of Nanjing"),
    ("hong_kong_1840s", "Hong Kong 1840s print OR Victoria Hong Kong 1845"),
    ("treaty_ports", "Treaty ports China 1842 map OR map five treaty ports China"),
    ("poppy_botanical", "Papaver somniferum botanical plate OR Papaver somniferum Curtis")
]

for label, q in queries:
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(q)}&srnamespace=6&format=json&srlimit=4"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) PaigeStudio/1.0'})
    try:
        with urllib.request.urlopen(req) as resp:
            d = json.load(resp)
        print(f"=== {label} ===")
        for r in d['query']['search']:
            print(' ', r['title'])
    except Exception as e:
        print(f"=== {label} ERROR: {e}")
    time.sleep(1.5)
