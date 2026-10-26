import urllib.request
import urllib.parse
import json
import time
import sys

sys.stdout.reconfigure(encoding='utf-8')

test_files = [
    # r230
    "East India College, Haileybury (BM 1880,1113.1554).jpg",
    "Haileybury College 1810.jpg",
    "Haileybury College.jpg",
    # r231
    "Government of India Act 1833.jpg",
    "Saint Helena Act 1833.jpg",
    # r232
    "James Broun-Ramsay, 1st Marquess of Dalhousie by Sir John Watson-Gordon.jpg",
    "James Andrew Broun Ramsay, 1st Marquess of Dalhousie.jpg",
    # r233
    "Doctrine of lapse map.svg",
    "India 1857 under the British.jpg",
    "British India 1857 map.jpg",
    # r234
    "Pattern 1853 Enfield rifle-musket.jpg",
    "Pattern 1853 Enfield rifle.jpg",
    "Enfield P1853 rifle.jpg",
    # r235
    "Mutiny at Meerut 1857.jpg",
    "Outbreak of the Indian Mutiny at Meerut.jpg",
    # r236
    "Bahadur Shah II (1858) by Robert Tytler and Charles Shepherd.jpg",
    "Bahadur Shah II 1858.jpg",
    "Bahadur Shah Zafar 1858.jpg",
    # r237
    "The storming of the Cashmere Gate, Delhi, 14 September 1857.jpg",
    "Cashmere Gate Delhi 1857.jpg",
    # r238
    "Felice Beato - The Residency, Lucknow, 1858.jpg",
    "Lucknow Residency in ruins 1858 Beato.jpg",
    "The Residency, Lucknow (Felice Beato, 1858).jpg",
    # r239
    "Sati Chaura Ghat, Cawnpore, 1858 (Beato).jpg",
    "Cawnpore 1857.jpg",
    "Massacre Ghat Cawnpore.jpg",
    # r240
    "Rani of Jhansi portrait.jpg",
    "Rani Lakshmibai.jpg",
    "Lakshmibai, Rani of Jhansi.jpg",
    # r241
    "Capture of the King of Delhi by Captain Hodson, 1857.jpg",
    "Hodson captures Bahadur Shah.jpg",
    # r242
    "Humayun's Tomb, Delhi (photo).jpg",
    "Humayun's Tomb Delhi Beato.jpg",
    "Humayun's Tomb, Delhi.jpg",
    # r243
    "Secundra Bagh, Lucknow, 1858 (Felice Beato).jpg",
    "Delhi ruins 1858 Beato.jpg",
    "Kashmere Gate, Delhi, 1858 (Beato).jpg",
    # r244
    "Gurkha and Sikh soldiers 1857.jpg",
    "Sikh and Gurkha soldiers 1857.jpg",
    # r245
    "Government of India Act 1858.jpg",
    # r246
    "Lord Canning reading the Queen's Proclamation at Allahabad, 1858.jpg",
    "Queen Victoria Proclamation 1858.jpg",
    # r247
    "The Imperial Assemblage at Delhi, 1877.jpg",
    "Delhi Durbar 1877.jpg",
    # r248
    "Demolition of East India House, Leadenhall Street, 1861.jpg",
    "East India House demolition.jpg",
    # r249
    "The Times June 1874 East India Company dissolution.jpg",
    # r250
    "Coat of Arms of the Honourable East India Company.svg",
    "Arms of the Honourable the East India Company.jpg",
    # r251
    "Imperial Gazetteer of India British India map.jpg",
    "1893 map of British India.jpg",
    "British Indian Empire 1909 Imperial Gazetteer.jpg"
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
