import urllib.request
import urllib.parse
import json
import time
import sys

sys.stdout.reconfigure(encoding='utf-8')

queries = [
    ("factories", "Canton factories oil painting OR Thirteen Factories"),
    ("whampoa", "Whampoa anchorage painting OR Whampoa Canton"),
    ("humen", "Humen opium OR Lin Zexu opium destruction"),
    ("chuenpi", "Chuenpi 1839 OR Battle of Chuenpee OR Chusan 1840"),
    ("ports_map", "Treaty ports China map OR China 1842 map")
]

for label, q in queries:
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(q)}&srnamespace=6&format=json&srlimit=4"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 PaigeStudio/1.0'})
    try:
        with urllib.request.urlopen(req) as resp:
            d = json.load(resp)
        print(f"=== {label} ===")
        for r in d['query']['search']:
            print(' ', r['title'])
    except Exception as e:
        print(f"=== {label} ERROR: {e}")
    time.sleep(1.2)
