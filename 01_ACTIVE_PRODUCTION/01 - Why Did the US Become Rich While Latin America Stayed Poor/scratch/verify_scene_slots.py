import json

with open(r'c:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\paige_studio\projects\why_us_rich_latin_america_poor\scenes.json', encoding='utf-8') as f:
    data = json.load(f)

scenes_dict = {s['id']: s for s in data['scenes']}

to_check = [
    's002', 's034', 's040', 's047', 's050', 's057', 's058', 's063', 's089', 's090',
    's095', 's118', 's138', 's142', 's159', 's166', 's175', 's178', 's191', 's200',
    's207', 's215', 's216', 's229', 's230', 's234', 's250', 's266', 's274', 's287',
    's299', 's303', 's311', 's322', 's359', 's362'
]

for sid in to_check:
    s = scenes_dict.get(sid, {})
    print(f"{sid}: layout={s.get('layout')}, template={s.get('template')}, note={s.get('note', '')[:65]}")
