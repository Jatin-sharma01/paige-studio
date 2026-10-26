import urllib.request
import urllib.parse
import xml.etree.ElementTree as ET
import sys
import io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
UA = 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-video-workflow)'

def search_gallica(query, max_records=5, doc_type=None):
    cql = f'gallica adj "{query}"'
    if doc_type:
        cql += f' and dc.type all "{doc_type}"'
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
            print(f"  {title.text if title is not None else ''} | {date.text if date is not None else ''} | {ident.text if ident is not None else ''}")
    except Exception as e:
        print(f"Error searching Gallica: {e}")

search_gallica("Mémorial de Sainte-Hélène", 5)
search_gallica("Napoléon dictant ses mémoires", 5, "image")
search_gallica("Napoléon Sainte-Hélène Longwood", 5, "image")
