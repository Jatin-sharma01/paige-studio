import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import search_helper

searches = {
    'r245': ['Allied sovereigns 1813', 'Alexander Francis Frederick William 1813', 'Sovereigns of the Sixth Coalition', 'Congres de Vienne souverains'],
    'r247': ['Marie-Louises 1813', 'Conscrits 1813', 'Jeunes conscrits 1813', 'Campagne de 1813 conscrits'],
    'r249': ['Bataille de Dresde 1813', 'Schlacht bei Dresden 1813', 'Battle of Dresden 1813', 'Napoleon Dresden 1813'],
    'r252': ['Saxons defect Leipzig', 'Verrat der Sachsen Leipzig', 'Bataille de Leipzig Saxons', 'Defection of the Saxons Leipzig'],
    'r253': ['Elsterbruecke Leipzig', 'Pont de l Elster Leipzig', 'Blowing up of the Elster bridge', 'Sprengung der Elsterbruecke'],
    'r255': ['Mort de Poniatowski Vernet', 'Death of Prince Poniatowski Suchodolski', 'Smierc Poniatowskiego Suchodolski', 'Poniatowski Elster Vernet'],
    'r256': ['Bluecher Rheinubergang Kaub', 'Bluecher Kaub 1814', 'Rheinubergang bei Kaub', 'Camphausen Bluecher Kaub'],
    'r259': ['Six Days Campaign map 1814', 'Campagne des Six Jours 1814 carte', 'Campagne de France 1814 carte'],
    'r261': ['Acte de decheance 1814', 'Decheance de Napoleon Senat', 'Senat conservateur decheance 1814'],
    'r262': ['Chateau de Fontainebleau escalier en fer a cheval', 'Escalier du fer a cheval Fontainebleau', 'Cour du Cheval Blanc Fontainebleau'],
    'r265': ['Abdication de Napoleon 1814 Fontainebleau', 'Acte d abdication de Napoleon', 'Napoleon abdication document 1814'],
    'r266': ['Traite de Fontainebleau 1814', 'Treaty of Fontainebleau 1814', 'Convention de Fontainebleau 1814'],
    'r269': ['Josephine Prud hon', 'Imperatrice Josephine Prud hon', 'Josephine a la Malmaison Prud hon']
}

for tag, q_list in searches.items():
    print(f"\n=== {tag} ===")
    for q in q_list:
        res = search_helper.search(q, limit=5)
        print(f"Query: {q} ({len(res)} results)")
        for r in res[:2]:
            print(f"  {r['title']} ({r['width']}x{r['height']}) | {r['desc_url']}")
