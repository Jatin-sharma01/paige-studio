import sys
import urllib.request
import urllib.parse
import json
import time

sys.stdout.reconfigure(encoding='utf-8')

candidates = [
    ("r325", "File:DelarocheNapoleon.jpg"),
    ("r325", "File:Napoleon at Fontainebleau, 31 March 1814 (by Hippolyte Paul Delaroche).jpg"),
    ("r326", "File:Gros - First Consul Bonaparte.png"),
    ("r326", "File:Gros - First Consul Bonaparte (cropped).png"),
    ("r327", "File:1801 Antoine-Jean Gros - Bonaparte on the Bridge at Arcole.jpg"),
    ("r327", "File:Antoine-Jean Gros - Bonaparte au pont d'Arcole.jpg"),
    ("r328", "File:1807, Friedland MET DT2144.jpg"),
    ("r328", "File:Jean-Louis-Ernest Meissionier - 1814 - Walters 3752.jpg"),
    ("r329", "File:Paris - Musée de l'Armée - Chapeau ayant appartenu à Napoléon Bonaparte.jpg"),
    ("r329", "File:Hoedenmakerij Poupard - 'Bicorne' van Napoleon in 1815 5-07-2021 10-31-36.jpg"),
    ("r330", "File:French Imperial Eagle, Louvre des Antiquaires.jpg"),
    ("r330", "File:Battle damaged French Imperial Eagle MDLA.JPG"),
    ("r331", "File:Detaille - Artillerie à cheval de la Garde Imperiale.jpg"),
    ("r332", "File:Elizabeth Thompson - The 28th Regiment at Quatre Bras - Google Art Project.jpg"),
    ("r333", "File:Edouard Detaille - Vive L'Empereur - Google Art Project.jpg"),
    ("r335", "File:Bivouac on the Eve of the Battle of Austerlitz, 1st December 1805.PNG"),
    ("r335", "File:Austerlitz-lejeune.jpg"),
    ("r336", "File:Jacques-Louis David - The Emperor Napoleon in His Study at the Tuileries - Google Art Project.jpg"),
    ("r337", "File:Qui vive -Estafette du Gouvernement. pl.8, G.9465.jpg"),
    ("r338", "File:Europe 1812 map en.png"),
    ("r339", "File:Map of battles of Napoleonic wars.png"),
    ("r340", "File:Napoleonic Wars (revision).jpg")
]

for tag, f in candidates:
    url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={urllib.parse.quote(f)}&prop=imageinfo&iiprop=url|size&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudioBot/1.0 (contact@example.com)'})
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.load(resp)
            pages = data['query']['pages']
            p = list(pages.values())[0]
            if 'imageinfo' in p:
                ii = p['imageinfo'][0]
                print(f"{tag}: {f} -> {ii['width']}x{ii['height']} ({ii['url']})")
            else:
                print(f"{tag}: {f} -> NOT FOUND")
    except Exception as e:
        print(f"{tag}: {f} -> ERROR: {e}")
    time.sleep(0.8)
