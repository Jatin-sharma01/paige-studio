import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import search_helper

searches = {
    'r174': ['Friedrich Wilhelm III', 'Frederick William III of Prussia', 'Friedrich Wilhelm III von Preussen'],
    'r175': ['Bataille d Iena Horace Vernet', 'Bataille d Iena Vernet', 'Bataille d Iena 14 octobre 1806'],
    'r176': ['Bataille d Auerstaedt', 'Schlacht bei Auerstedt', 'Auerstaedt Davout'],
    'r179': ['Tombeau de Frederic le Grand Potsdam', 'Ponce-Camus Potsdam', 'Napoleon tombeau Frederic II'],
    'r181': ['Decret de Berlin 1806', 'Berlin Decree 1806', 'Blocus continental 1806'],
    'r182': ['Continental System map', 'Napoleonic Europe map 1810', 'Continental Blockade map'],
    'r183': ['Bataille d Eylau Gros', 'Napoleon champ de bataille Eylau', 'Eylau Gros'],
    'r184': ['Charge de cavalerie Eylau', 'Murat Eylau', 'Bataille d Eylau cavalerie'],
    'r186': ['Bataille de Friedland Horace Vernet', 'Friedland Horace Vernet', 'Horace Vernet Friedland'],
    'r187': ['Battle of Friedland map', 'Bataille de Friedland carte', 'Friedland 1807 map'],
    'r188': ['Entrevue de Tilsit', 'Radeau de Tilsit', 'Paix de Tilsit radeau', 'Tilsit Serangeli'],
    'r189': ['Traite de Tilsit', 'Treaty of Tilsit document', 'Paix de Tilsit 1807 document'],
    'r191': ['Duchy of Warsaw map', 'Grand-duche de Varsovie 1807', 'Kingdom of Westphalia map'],
    'r193': ['Grenadier de la Garde imperiale Detaille', 'Grenadier de la Garde imperiale', 'Detaille grenadier']
}

for tag, q_list in searches.items():
    print(f"\n=== {tag} ===")
    for q in q_list:
        res = search_helper.search(q, limit=5)
        print(f"Query: {q} ({len(res)} results)")
        for r in res[:2]:
            print(f"  {r['title']} ({r['width']}x{r['height']}) | {r['desc_url']}")
