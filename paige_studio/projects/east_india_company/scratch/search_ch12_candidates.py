import urllib.request
import urllib.parse
import json
import time
import sys

sys.stdout.reconfigure(encoding='utf-8')

test_files = [
    # r206
    "Canton factories 1805.jpg",
    "Thirteen Factories in Canton.jpg",
    "Thirteen Factories in Guangzhou.jpg",
    # r207
    "Whampoa Anchorage with foreign shipping, c. 1835.jpg",
    "A View of the Foreign Factories at Canton.jpg",
    # r208
    "Tea Production in China.jpg",
    "Cultivation and processing of tea in China (Wellcome).jpg",
    "Tea processing in China, gouache.jpg",
    # r209
    "Packing tea in China.jpg",
    "Packing Tea, China, c. 1820.jpg",
    # r210
    "Opium poppy field.jpg",
    "The Opium Fleet at Lintin.jpg",
    # r211
    "The Packing Room, Opium Factory at Patna, India, 1850s.jpg",
    "Opium factory at Patna.jpg",
    "Sherwill Patna opium.jpg",
    # r212
    "Ghazipur opium factory.jpg",
    "The Opium Factory at Ghazipur.jpg",
    # r213
    "The Stacking Room, Opium Factory at Patna, India, 1850s.jpg",
    "Stacking opium chests Patna.jpg",
    # r214
    "The Opium Clipper Red Rover.jpg",
    "Opium clipper Waterwitch.jpg",
    "William John Huggins - The Opium Clipper.jpg",
    # r215
    "The Opium Ships at Lintin, 1824.jpg",
    "Lintin Island, China.jpg",
    # r216
    "Lin Zexu.jpg",
    "Lin Zexu portrait.jpg",
    # r217
    "Destruction of Opium at Humen.jpg",
    "Lin Zexu destroying opium.jpg",
    # r218
    "Lin Zexu letter to Queen Victoria.jpg",
    # r219
    "The Daoguang Emperor in Court Dress.jpg",
    "Daoguang Emperor.jpg",
    # r220
    "Nemesis destroying Chinese war junks.jpg",
    "The Nemesis destroying Chinese war junks in Anson's Bay.jpg",
    # r221
    "Battle of Chuenpee.jpg",
    "The Battle of Chuenpi, 3 November 1839.jpg",
    # r222
    "The Signing of the Treaty of Nanking.jpg",
    "Signing of the Treaty of Nanking.jpg",
    # r223
    "Treaty of Nanking.jpg",
    "Treaty of Nanjing.jpg",
    # r224
    "Lord Palmerston by John Partridge.jpg",
    "Henry John Temple, 3rd Viscount Palmerston by John Partridge.jpg",
    # r225
    "Victoria, Hong Kong, 1840s.jpg",
    "View of Victoria, Hong Kong, from the harbour.jpg",
    # r226
    "Treaty ports of China 1842 map.jpg",
    "China treaty ports map.jpg",
    # r227
    "Opium den in China.jpg",
    "Chinese opium smokers.jpg",
    # r228
    "Calcutta opium sale notice.jpg",
    # r229
    "Papaver somniferum - Köhler–s Medizinal-Pflanzen-102.jpg",
    "Papaver somniferum botanical.jpg"
]

# Query commons API in chunks
for i in range(0, len(test_files), 25):
    chunk = test_files[i:i+25]
    titles = '|'.join(['File:' + f for f in chunk])
    url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={urllib.parse.quote(titles)}&prop=imageinfo&iiprop=size|url|extmetadata&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 PaigeStudio/1.0'})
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
    time.sleep(1.2)
