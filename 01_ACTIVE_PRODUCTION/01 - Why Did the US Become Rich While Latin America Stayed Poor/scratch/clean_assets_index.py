import json
import os

INDEX_FILE = r"c:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\paige_studio\projects\why_us_rich_latin_america_poor\assets\index.json"
PROJECT_DIR = r"c:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\paige_studio\projects\why_us_rich_latin_america_poor"

with open(INDEX_FILE, 'r', encoding='utf-8') as f:
    data = json.load(f)

new_assets = []
for a in data['assets']:
    if a['file'].endswith('.pdf'):
        pdf_path = os.path.join(PROJECT_DIR, a['file'].replace('/', '\\'))
        if os.path.exists(pdf_path):
            os.remove(pdf_path)
            print(f"Removed unused PDF file: {pdf_path}")
    else:
        new_assets.append(a)

data['assets'] = new_assets

with open(INDEX_FILE, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2)

print(f"Cleaned assets/index.json: now contains {len(new_assets)} assets.")
