import json
import re

with open('paige_studio/projects/why_us_rich_latin_america_poor/scenes.json', 'r', encoding='utf-8') as f:
    scenes = json.load(f)['scenes']

with open('paige_studio/projects/why_us_rich_latin_america_poor/assets/index.json', 'r', encoding='utf-8') as f:
    assets = json.load(f)['assets']

image_assets = [a for a in assets if a['file'].startswith('assets/images/')]
print(f"Total image assets to place: {len(image_assets)}")

# Find best scene for each asset
assignments = {}
for a in image_assets:
    f_name = a['file'].split('/')[-1]
    stem = f_name.replace('.jpg', '').replace('.png', '')
    shows = a.get('shows', '').lower()
    title = a.get('title', '').lower()
    
    best_s = None
    best_score = -1
    for s in scenes:
        note = s.get('note', '').lower()
        score = 0
        # Check stem words in note
        words = [w for w in re.split(r'[_ -]', stem) if len(w) > 3 and w not in ('historical', 'colonial', 'american', 'portrait')]
        for w in words:
            if w in note:
                score += 3
        for w in shows.split():
            if len(w) > 4 and w in note:
                score += 1
        if score > best_score:
            best_score = score
            best_s = s['id']
            
    assignments[f_name] = (best_s, best_score)

print("\nSample assignments:")
for k, v in list(assignments.items())[:20]:
    print(f"{k} -> {v[0]} (score {v[1]})")
