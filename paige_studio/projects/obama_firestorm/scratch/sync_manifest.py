# After `npm run beats -- obama_firestorm`: rewrite the shot list in scenes.json (the review page's manifest) from the compiled sheet.
import json
d = 'projects/obama_firestorm/'
props = json.load(open('out/obama_firestorm/history_props.json', encoding='utf-8'))
rows = json.load(open(d + 'beats.json', encoding='utf-8'))['shots']
m = json.load(open(d + 'scenes.json', encoding='utf-8'))
t = 0; scenes = []
for i, s in enumerate(props['shots']):
    scenes.append({'id': f'h{i + 1:03d}', 'start': round(t, 2), 'end': round(t + s['dur'], 2), 'layout': 'full', 'layers': [], 'transition': s.get('out', 'cut'),
                   'template': 'history-' + s['template'], 'note': rows[i].get('from', '')})
    t += s['dur']
m['scenes'] = scenes
json.dump(m, open(d + 'scenes.json', 'w', encoding='utf-8'), ensure_ascii=False)
print(len(scenes), 'scenes, ends', round(t, 2))
