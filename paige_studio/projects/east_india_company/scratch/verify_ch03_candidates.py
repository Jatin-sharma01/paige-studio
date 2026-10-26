import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

candidates = {
    'r047': "File:12 Abu'l Hasan Jahangir Welcoming Shah 'Abbas, ca. 1618, Freer Gallery of Art, Washington DC.jpg",
    'r048': "File:Bichitr - Jahangir Preferring a Sufi Shaikh to Kings, from the St. Petersburg album - Google Art Project.jpg",
    'r049': "File:Sir Thomas Roe by Michiel Jansz. van Miereveldt.jpg",
    'r050': "File:Jahangir investing a courtier with a robe of honour watched by Sir Thomas Roe, English ambassador to the court of Jahangir at Agra from 1615-18, and others.jpg",
    'r051': "File:King James I of England and VI of Scotland by Arnold van Brounckhorst.jpg",
    'r052': "File:A Fight for three Days between two English East-India-Ships, & four Portugueze-Gallions & 24 Frigats.jpg",
    'r053': "File:The capture of the Portuguese carrack of St. Thomé.jpg",
    'r054': "File:AMH-6840-KB View of Suratte.jpg",
    'r055': "File:Old English Factory, Surat.jpg",
    'r056': "File:Le fort St George sur la côte de Coromandel appartenant à la compagnie anglaise des Indes orientales - gravé par Jan van Ryne - btv1b532526042 (2 of 2).jpg",
    'r057': "File:Plan of Fort St George and the City of Madras 1726.jpg",
    'r058': "File:Portrait of Catherine of Braganza. Wellcome M0010292.jpg",
    'r059': "File:King Charles II by John Michael Wright or studio.jpg",
    'r060': "File:Map of Mumbai, 1672.jpg",
    'r061': "File:Bombay Green, 1767.jpg",
    'r062': 'File:"A Perspective View of Fort William" by Jan Van Ryne, 1754.jpg',
    'r063': "File:The Mausoleum of Job Charnak within the compound of St. John's Church.jpg",
    'r064': "File:Palampore LACMA M.2012.73.jpg",
    'r065': "File:Renaldis muslin woman.jpg",
    'r066': "File:Dress (robé à l'anglaise) and skirts in chintz, ca. 1770-1790, shawl (fichu) in embroidered batiste, 1770-1800.jpg",
    'r067': "File:An Indian weaver and his wife.jpg"
}

USER_AGENT = "AntigravityEICBot/1.0 (educational research; contact@example.com)"

for req_id, title in candidates.items():
    encoded = urllib.parse.quote(title)
    url = f"https://en.wikipedia.org/w/api.php?action=query&titles={encoded}&prop=imageinfo&iiprop=url|size|extmetadata&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=15) as r:
            data = json.loads(r.read().decode('utf-8'))
        pages = data.get('query', {}).get('pages', {})
        for _, page in pages.items():
            iis = page.get('imageinfo', [])
            if not iis:
                print(f"[{req_id}] NOT FOUND: {title}")
                continue
            ii = iis[0]
            w = ii.get('width', 0)
            h = ii.get('height', 0)
            u = ii.get('url', '')
            lic = ii.get('extmetadata', {}).get('LicenseShortName', {}).get('value', 'unknown')
            print(f"[{req_id}] {w}x{h} ({lic}) | {title}")
            print(f"  URL: {u}")
    except Exception as e:
        print(f"[{req_id}] ERR: {e}")
