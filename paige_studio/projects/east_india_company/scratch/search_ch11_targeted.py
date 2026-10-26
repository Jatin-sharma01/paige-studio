import urllib.request
import urllib.parse
import json
import time
import sys

sys.stdout.reconfigure(encoding='utf-8')

queries = [
    ("r188_hastings", "Warren Hastings Reynolds NPG OR Warren Hastings 1766"),
    ("r190_francis", "Sir Philip Francis NPG OR Philip Francis portrait"),
    ("r192_benares", "Daniell Benares Ganges OR Benares ghats Daniell"),
    ("r193_faizabad", "Faizabad Daniell OR Begums of Awadh OR Gulab Bari"),
    ("r194_asaf", "Asaf-ud-Daula Tilly Kettle OR Asaf-ud-Daula Zoffany"),
    ("r195_pitt", "William Pitt the Younger Hoppner NPG"),
    ("r198_burke", "Edmund Burke Reynolds NPG OR Edmund Burke studio"),
    ("r199_trial", "Trial of Warren Hastings Edward Dayes OR Trial of Warren Hastings Westminster"),
    ("r200_westminster", "Westminster Hall Rowlandson Pugin OR Westminster Hall 1790"),
    ("r201_sheridan", "Richard Brinsley Sheridan Reynolds NPG"),
    ("r204_burke_charges", "Articles of Charge Warren Hastings 1786"),
    ("r205_daylesford", "Daylesford House OR Daylesford Hastings")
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
