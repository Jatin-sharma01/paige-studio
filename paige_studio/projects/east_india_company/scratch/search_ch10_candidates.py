import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

test_files = [
    # r166
    "Frederick North, 2nd Earl of Guilford by Nathaniel Dance.jpg",
    "Frederick, Lord North (1732–1792) by Nathaniel Dance.jpg",
    "Frederick North, 2nd Earl of Guilford (Lord North) by Nathaniel Dance-Holland.jpg",
    # r167
    "General John Burgoyne by Sir Joshua Reynolds.jpg",
    "John Burgoyne by Sir Joshua Reynolds.jpg",
    "General John Burgoyne (1722–1792) by Sir Joshua Reynolds.jpg",
    # r168
    "Alexander Fordyce.jpg",
    "Fordyce banker.jpg",
    # r169
    "Ayr Bank note.jpg",
    "Douglas, Heron and Company banknote.jpg",
    # r170
    "The Bank of England, Threadneedle Street, London. Coloured Wellcome V0013589.jpg",
    "Bank of England 1770.jpg",
    "Threadneedle Street Bank of England.jpg",
    # r171
    "A Macaroni and his Mistress at Christie's.jpg",
    "The Scotch Colossus, that Stole the Wooden Bull.jpg",
    "The City in an Uproar, or The Panic of 1772.jpg",
    # r172
    "East India House sale room.jpg",
    "The Sale Room, East India House by Thomas Rowlandson and Augustus Pugin.jpg",
    "Court Room, East India House by Thomas Rowlandson and Augustus Pugin.jpg",
    # r173
    "East India Company warehouses, Cutler Street.jpg",
    "Tea warehouse Cutler Street.jpg",
    # r174
    "The Tea Sale at the India House.jpg",
    # r175
    "An Act for establishing certain Regulations for the better Management of the Affairs of the East India Company.jpg",
    # r176
    "Tea Act 1773.jpg",
    # r177
    "Hyder Ali, Khan Bahadur, Nawab of Mysore.jpg",
    "Hyder Ali.jpg",
    "Haidar Ali portrait.jpg",
    # r178
    "Hyder Ali battle.jpg",
    "First Anglo-Mysore War.jpg",
    # r179
    "The Bostonian's Paying the Excise-man, or Tarring and Feathering.jpg",
    "The Bostonians paying the excise man.jpg",
    "Bostonians Paying the Excise-Man.jpg",
    # r180
    "The Destruction of Tea at Boston Harbor.jpg",
    "The Destruction of Tea at Boston Harbor - Currier & Ives.jpg",
    "Boston Tea Party Currier.jpg",
    # r181
    "Boston Tea Party Sartain.jpg",
    "The Boston Tea Party 1846.jpg",
    # r182
    "Old South Meeting House, Boston.jpg",
    "Old South Meeting House.jpg",
    # r183
    "Plan of Boston Harbor 1775.jpg",
    "A chart of Boston Harbor 1775.jpg",
    # r184
    "Samuel Adams by John Singleton Copley.jpg",
    "Samuel Adams.jpg",
    # r185
    "The Boston Tea Party, December 16, 1773.jpg",
    "Boston Tea Party by Robert Reid.jpg",
    # r186
    "Boston Tea Party tea chest.jpg",
    "Robinson Half Chest.jpg",
    # r187
    "Boston Tea Party broadside.jpg",
    "Boston 1773 broadside tea.jpg"
]

# Query commons API
for i in range(0, len(test_files), 20):
    chunk = test_files[i:i+20]
    titles = '|'.join(['File:' + f for f in chunk])
    url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={urllib.parse.quote(titles)}&prop=imageinfo&iiprop=size|url|extmetadata&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2'})
    try:
        with urllib.request.urlopen(req) as resp:
            d = json.load(resp)
        for p in d['query']['pages'].values():
            if 'imageinfo' in p:
                ii = p['imageinfo'][0]
                meta = ii.get('extmetadata', {})
                lic = meta.get('LicenseShortName', {}).get('value', 'Unknown')
                print(f"FOUND: {p['title']} -> {ii['width']}x{ii['height']} ({lic})")
            else:
                pass
    except Exception as e:
        print("ERROR:", e)
