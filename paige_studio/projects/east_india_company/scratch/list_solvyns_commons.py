import urllib.request
import urllib.parse
import json

USER_AGENT = 'EastIndiaCompanyDocProject/3.0 (academic_doc@historymedia.org)'

all_files = []
gapfrom = ""
for _ in range(10):
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=allimages&aifrom=Illustrations_de_Les_Hindous&aiprop=dimensions&ailimit=50&format=json"
    if gapfrom:
        url += f"&aicontinue={urllib.parse.quote(gapfrom)}"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    with urllib.request.urlopen(req) as r:
        data = json.loads(r.read().decode('utf-8'))
        images = data.get('query', {}).get('allimages', [])
        for im in images:
            t = im['title']
            if 'btv1b2300080m' in t:
                all_files.append((t, im.get('width'), im.get('height')))
        cont = data.get('continue', {}).get('aicontinue')
        if not cont or not any('Illustrations_de_Les_Hindous' in im['title'] for im in images):
            break
        gapfrom = cont

print(f"Found {len(all_files)} btv1b2300080m files on Commons!")
for f in sorted(all_files)[:30]:
    print(f[0], f[1], f[2])
