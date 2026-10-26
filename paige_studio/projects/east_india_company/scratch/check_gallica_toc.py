import urllib.request
import json
import xml.etree.ElementTree as ET

url = "https://gallica.bnf.fr/services/Toc?ark=btv1b2300080m"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req, timeout=10) as r:
        content = r.read().decode('utf-8', errors='ignore')
        print(f"TOC length: {len(content)}")
        root = ET.fromstring(content)
        for elem in root.iter():
            text = elem.text or ''
            if any(k in text.lower() for k in ['riz', 'rice', 'charrue', 'labour', 'tiss', 'weav', 'gran', 'grenier']):
                print(f"{elem.tag} -> {text.strip()} (attrib: {elem.attrib})")
except Exception as e:
    print(f"Error: {e}")
