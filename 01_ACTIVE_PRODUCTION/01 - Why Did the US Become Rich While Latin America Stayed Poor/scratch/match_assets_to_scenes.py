import json

with open(r'c:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\paige_studio\projects\why_us_rich_latin_america_poor\scenes.json', 'r', encoding='utf-8') as f:
    sc = json.load(f)['scenes']

print(f"Total scenes: {len(sc)}")
for s in sc:
    s_id = s['id']
    layout = s['layout']
    note = s.get('note', '')
    start = s['start']
    # print relevant scenes for chapters
    if any(k in note.lower() for k in [
        'nogales', 'soil', 'cousins', 'potosí', 'potosi', 'cortés', 'cortes', 'tenochtitlan',
        'pizarro', 'atahualpa', 'jamestown', 'powhatan', 'encomienda', 'mita', 'toledo',
        'contratación', 'contratacion', 'sandys', 'burgesses', 'headright', 'bolívar', 'bolivar',
        'ayacucho', 'santa anna', 'rosas', 'patent', 'edison', 'homestead', 'argentina', 'uriburu',
        'teatro', 'buenos aires', 'zemurray', 'united fruit', 'arbenz', 'guatemala', 'pbsuccess',
        'volcker', 'opec', 'petrodollar', 'wriston', 'imf', 'mexico defaulted', 'acemoglu', 'robinson',
        'magna carta', 'supreme court', 'capitol'
    ]):
        print(f"{s_id} [{layout}] ({start}s): {note[:60]}")
