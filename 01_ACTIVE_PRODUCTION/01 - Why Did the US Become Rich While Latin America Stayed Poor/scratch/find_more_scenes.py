import json

with open(r'c:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\paige_studio\projects\why_us_rich_latin_america_poor\scenes.json', encoding='utf-8') as f:
    data = json.load(f)

targets = [
    ('pizarro', ['pizarro']),
    ('cajamarca', ['cajamarca', 'atahualpa', 'ransom', 'room']),
    ('las_casas', ['encomienda', 'slaves', 'brutality', 'priest', 'indians']),
    ('sandys', ['sandys', 'headright', '1618', 'charter']),
    ('bolivar', ['bolívar', 'bolivar', 'gran colombia', 'republics', 'independence']),
    ('edison', ['edison', 'patent', 'inventor']),
    ('porfirio', ['porfirio', 'banamex', 'banks', 'monopoly', 'mexico']),
    ('uriburu', ['coup', 'military', '1930', 'yrigoyen', 'tanks']),
    ('zemurray', ['zemurray', 'united fruit', 'banana', 'pulpo', 'cuyamel']),
    ('wriston', ['wriston', 'citicorp', 'bankrupt', 'petrodollars', 'borrowed'])
]

for name, words in targets:
    print(f"\n=== {name.upper()} ===")
    for s in data['scenes']:
        note = s.get('note', '').lower()
        if any(w in note for w in words):
            print(f"  {s['id']} [{s['layout']} / {s['template']}]: {s['note'][:75]}")
