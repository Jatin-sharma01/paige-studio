import urllib.request
import urllib.parse
import json
import time
import sys

sys.stdout.reconfigure(encoding='utf-8')

queries = [
    ("r230_haileybury", "Haileybury College print OR East India College Haileybury"),
    ("r231_charter_1833", "Government of India Act 1833 OR Saint Helena Act 1833"),
    ("r232_dalhousie", "Lord Dalhousie Watson Gordon OR Marquess of Dalhousie portrait"),
    ("r233_annexations", "Doctrine of Lapse map OR India 1856 map OR Dalhousie map"),
    ("r234_enfield", "Enfield 1853 rifle OR Pattern 1853 Enfield musket"),
    ("r235_meerut", "Meerut mutiny 1857 OR Meerut 1857 print"),
    ("r236_zafar", "Bahadur Shah Zafar 1858 Tytler OR Bahadur Shah photograph 1858"),
    ("r237_kashmiri_gate", "Kashmiri Gate Delhi 1857 painting OR Cashmere Gate storming"),
    ("r238_lucknow_beato", "Felice Beato Lucknow Residency OR Residency Lucknow 1858"),
    ("r239_cawnpore", "Cawnpore 1857 Beato OR Sati Chaura Ghat Beato"),
    ("r240_jhansi", "Rani Lakshmibai Jhansi OR Rani of Jhansi painting"),
    ("r241_hodson", "Hodson Bahadur Shah OR Capture of the King of Delhi"),
    ("r243_delhi_beato", "Felice Beato Delhi 1858 OR Delhi ruins 1858 Beato"),
    ("r244_sikh_gurkha", "Sikh soldiers 1857 OR Gurkhas 1857 print"),
    ("r245_act_1858", "Government of India Act 1858 OR Act for the Better Government of India"),
    ("r246_proclamation", "Queen Victoria Proclamation 1858 Allahabad OR Canning Allahabad durbar"),
    ("r248_demolition", "East India House demolition 1861 OR demolition Leadenhall"),
    ("r249_dissolution", "East India Company dissolution 1874 OR East India Stock Dividend Redemption Act"),
    ("r251_raj_map", "Imperial Gazetteer of India map 1909 OR British India map 1890")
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
