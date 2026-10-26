import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import search_helper

searches = {
    'r271': ['Napoleon arrive a l ile d Elbe', 'Napoleon landing Elba 1814', 'Arrivee de Napoleon a l ile d Elbe', 'Napoleon Portoferraio 1814'],
    'r275': ['Napoleon quitte l ile d Elbe', 'Depart de l ile d Elbe 1815', 'Napoleon leaving Elba 1815', 'Inconstant Elba 1815'],
    'r278': ['Rencontre de Laffrey', 'Napoleon Laffrey', 'Laffrey 1815', 'Laffrey 5e de ligne'],
    'r280': ['Ney Napoleon Auxerre 1815', 'Ney ralliement Napoleon Auxerre', 'Auxerre mars 1815'],
    'r281': ['Napoleon aux Tuileries 20 mars 1815', 'Retour de l ile d Elbe aux Tuileries', 'Arrivee de Napoleon aux Tuileries 20 mars 1815'],
    'r282': ['Depart de Louis XVIII 1815', 'Fuite de Louis XVIII 1815', 'Louis XVIII quittant les Tuileries 1815'],
    'r283': ['Vol de l aigle 1815', 'Le vol de l aigle', 'Retour de l aigle 1815'],
    'r284': ['Declaration du 13 mars 1815', 'Congres de Vienne 13 mars 1815', 'Declaration 13 mars 1815 ban'],
    'r287': ['Bataille de Ligny 1815', 'Schlacht bei Ligny', 'Battle of Ligny 1815'],
    'r296': ['Blucher Waterloo arrive', 'Prussians arrive Waterloo', 'Arrivee des Prussiens Waterloo', 'Plancenoit Waterloo'],
    'r297': ['Attaque de la Garde imperiale Waterloo', 'Last attack Imperial Guard Waterloo', 'Charge de la Garde imperiale Waterloo'],
    'r298': ['La Garde meurt et ne se rend pas', 'Cambronne Waterloo', 'Garde imperiale Cambronne Waterloo'],
    'r300': ['Seconde abdication de Napoleon', 'Abdication 22 juin 1815', 'Napoleon abdication 22 juin 1815']
}

for tag, q_list in searches.items():
    print(f"\n=== {tag} ===")
    for q in q_list:
        res = search_helper.search(q, limit=5)
        print(f"Query: {q} ({len(res)} results)")
        for r in res[:2]:
            print(f"  {r['title']} ({r['width']}x{r['height']}) | {r['desc_url']}")
