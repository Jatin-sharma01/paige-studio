import json

with open('scratch/final_media_placement_map.json', 'r', encoding='utf-8') as f:
    placement = json.load(f)

# Build updated shot map
shot_map = {
    "title": "Movie 101 - Episode 02: The Copycat Disaster (John Law and Mississippi Bubble 1720)",
    "fps": 24,
    "total_frames": 24351,
    "total_seconds": round(24351 / 24.0, 3),
    "total_duration_formatted": "16:54.62",
    "total_shots": len(placement),
    "shots": placement
}

with open('timeline_shot_map.json', 'w', encoding='utf-8') as f:
    json.dump(shot_map, f, indent=2)

print(f"Updated 'timeline_shot_map.json' with {len(placement)} frame-accurate synchronized shots!")
