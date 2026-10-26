import urllib.request
import urllib.parse
import xml.etree.ElementTree as ET
import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

UA = 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-video-workflow)'

def search_gallica(query, max_records=5):
    cql = f'gallica adj "{query}" and dc.type all "image"'
    url = f"https://gallica.bnf.fr/SRU?operation=searchRetrieve&version=1.2&query={urllib.parse.quote(cql)}&maximumRecords={max_records}"
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    try:
        with urllib.request.urlopen(req, timeout=15) as r:
            xml_data = r.read()
        root = ET.fromstring(xml_data)
        ns = {'srw': 'http://www.loc.gov/zing/srw/', 'dc': 'http://purl.org/dc/elements/1.1/'}
        records = root.findall('.//srw:record', ns)
        print(f"Gallica results for '{query}': {len(records)}")
        for rec in records:
            title = rec.find('.//dc:title', ns)
            ident = rec.find('.//dc:identifier', ns)
            date = rec.find('.//dc:date', ns)
            t_text = title.text if title is not None else ''
            i_text = ident.text if ident is not None else ''
            d_text = date.text if date is not None else ''
            print(f"  {t_text} | {d_text} | {i_text}")
    except Exception as e:
        print(f"Error searching Gallica for '{query}': {e}")

search_gallica("Mack von Leiberich")
search_gallica("general Mack Ulm")
search_gallica("marechaux de l'empire")
search_gallica("Austerlitz lacs")
search_gallica("Austerlitz etang")
