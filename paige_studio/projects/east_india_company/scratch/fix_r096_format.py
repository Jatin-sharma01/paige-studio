import json
from pathlib import Path
from PIL import Image

p = Path("projects/east_india_company/assets/images/bengal_rice_fields_company_school.gif")
target_jpg = Path("projects/east_india_company/assets/images/bengal_rice_fields_company_school.jpg")

if p.exists():
    with Image.open(p) as im:
        rgb = im.convert("RGB")
        rgb.save(target_jpg, quality=95)
    p.unlink()
    print("Converted gif to jpg and deleted gif")

idx_p = Path("projects/east_india_company/assets/index.json")
data = json.loads(idx_p.read_text(encoding='utf-8'))
for a in data['assets']:
    if a.get('request') == 'r096' or 'bengal_rice_fields_company_school' in a.get('file', ''):
        a['file'] = 'assets/images/bengal_rice_fields_company_school.jpg'
        print("Updated index.json entry for r096 to .jpg")
idx_p.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding='utf-8')
