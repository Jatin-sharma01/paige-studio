import os
import urllib.request

footage_dir = r"e:/ai channer/script/video files/01_ACTIVE_PRODUCTION/Movie 101/01 - The Kings Secret Loan (Bank of England 1694)/footage"
os.makedirs(footage_dir, exist_ok=True)

clips_to_download = [
    {
        "filename": "shot_003_artillery_battlefield.mp4",
        "url": "https://clips.destockd.com/clips/LIBRARY%20STOCK%20SHOT%20%231278/shot_019.mp4",
        "description": "Shot 003: Battlefield artillery firing and smoke"
    },
    {
        "filename": "shot_008_ships_sailing_sea.mp4",
        "url": "https://clips.destockd.com/clips/Universal%20Newsreel%20Volume%2011%2C%20Release%20778/shot_035.mp4",
        "description": "Shot 008: Ships sailing in choppy grey sea"
    },
    {
        "filename": "shot_010_cannon_broadside.mp4",
        "url": "https://clips.destockd.com/clips/LIBRARY%20STOCK%20SHOT%20%231278/shot_018.mp4",
        "description": "Shot 010: Heavy cannon broadside blast and smoke"
    },
    {
        "filename": "shot_012_ship_fire_wreckage.mp4",
        "url": "https://clips.destockd.com/clips/THE%20BATTLE%20OF%20ANCRE/shot_007.mp4",
        "description": "Shot 012: Fire and black smoke over wreckage"
    },
    {
        "filename": "shot_014_village_fire_raid.mp4",
        "url": "https://clips.destockd.com/clips/FIRE--THE%20PRAIRIE%20DEMON/shot_020.mp4",
        "description": "Shot 014: Flames consuming wooden structures"
    },
    {
        "filename": "shot_016_shipyard_timber_construction.mp4",
        "url": "https://clips.destockd.com/clips/%28AMERICA%20GOES%20OVER.%29/shot_053.mp4",
        "description": "Shot 016: Shipyard timber beams and construction"
    },
    {
        "filename": "shot_022_counting_coins.mp4",
        "url": "https://clips.destockd.com/clips/Universal%20Newsreel%20Volume%2018%2C%20Release%20368/shot_096.mp4",
        "description": "Shot 022: Hands counting metal coins"
    }
]

headers = {'User-Agent': 'Mozilla/5.0'}

for item in clips_to_download:
    dest = os.path.join(footage_dir, item["filename"])
    if os.path.exists(dest) and os.path.getsize(dest) > 1000:
        print(f"Skipping {item['filename']} (already downloaded, {os.path.getsize(dest)} bytes)")
        continue
    
    print(f"Downloading {item['filename']} ({item['description']})...")
    req = urllib.request.Request(item["url"], headers=headers)
    try:
        with urllib.request.urlopen(req) as resp, open(dest, 'wb') as out_f:
            out_f.write(resp.read())
        print(f"  Successfully saved {item['filename']} ({os.path.getsize(dest)} bytes)")
    except Exception as e:
        print(f"  Failed to download {item['filename']}: {e}")

print("\nAll Act 1 footage downloads complete!")
