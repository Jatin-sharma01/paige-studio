import os
import urllib.request
import sys

sys.stdout.reconfigure(encoding='utf-8')

footage_dir = r"e:/ai channer/script/video files/01_ACTIVE_PRODUCTION/Movie 101/01 - The Kings Secret Loan (Bank of England 1694)/footage"
os.makedirs(footage_dir, exist_ok=True)

clips_to_download = [
    {
        "filename": "shot_033_cargo_ship_dock.mp4",
        "url": "https://clips.destockd.com/clips/The%20True%20Glory/shot_315.mp4",
        "description": "Shot 033: Cargo ship unloading dock workers barrels timber"
    },
    {
        "filename": "shot_038_parliament_politicians_debate.mp4",
        "url": "https://clips.destockd.com/clips/Universal%20Newsreel%20Volume%2036%2C%20Release%2032/shot_035.mp4",
        "description": "Shot 038: Politicians debate government parliament crowd"
    },
    {
        "filename": "shot_044_stormy_sea_waves.mp4",
        "url": "https://clips.destockd.com/clips/THE%20RIVER/shot_077.mp4",
        "description": "Shot 044: Warship sea storm clouds horizon"
    },
    {
        "filename": "shot_050_cobblestone_street_carriages.mp4",
        "url": "https://clips.destockd.com/clips/Famous%20Generals%20-%20Patton/shot_179.mp4",
        "description": "Shot 050: Crowd city street carriage old cobblestone"
    },
    {
        "filename": "shot_055_jungle_swamp_darien.mp4",
        "url": "https://clips.destockd.com/clips/KOREAN%20ARMY%20%28ROK%29%20TIGER%20DIVISION/shot_045.mp4",
        "description": "Shot 055: Jungle swamp tropical mist abandoned"
    },
    {
        "filename": "shot_058_soldiers_mud_trench.mp4",
        "url": "https://clips.destockd.com/clips/THE%20BATTLE%20OF%20ANCRE/shot_027.mp4",
        "description": "Shot 058: Soldiers in mud rain trench war misery"
    },
    {
        "filename": "shot_060_siege_cannon_bombardment.mp4",
        "url": "https://clips.destockd.com/clips/LIBRARY%20STOCK%20SHOT%20%231278/shot_019.mp4",
        "description": "Shot 060: Cannon fire continuous smoke hill fortification"
    },
    {
        "filename": "shot_062_artillery_explosion_blast.mp4",
        "url": "https://clips.destockd.com/clips/The%20True%20Glory/shot_1561.mp4",
        "description": "Shot 062: Artillery blast explosion dirt smoke flying"
    },
    {
        "filename": "shot_065_molten_metal_foundry.mp4",
        "url": "https://clips.destockd.com/clips/LIBRARY%20STOCK%20SHOT%20%23898/shot_010.mp4",
        "description": "Shot 065: Molten silver metal pouring crucible foundry"
    },
    {
        "filename": "shot_079_naval_fleet_warships.mp4",
        "url": "https://clips.destockd.com/clips/The%20True%20Glory/shot_438.mp4",
        "description": "Shot 079: Naval fleet ships waves war cannons"
    },
    {
        "filename": "shot_083_tall_ships_sailing_ocean.mp4",
        "url": "https://clips.destockd.com/clips/KNOW%20YOUR%20ENEMY%3B%20JAPAN/shot_011.mp4",
        "description": "Shot 083: Vintage ships sailing world globe ocean"
    },
    {
        "filename": "shot_087_city_skyline_timelapse.mp4",
        "url": "https://clips.destockd.com/clips/WHILE%20THE%20CITY%20SLEEPS/shot_041.mp4",
        "description": "Shot 087: London skyline timelapse modern financial district"
    },
    {
        "filename": "shot_089_stock_exchange_trading_floor.mp4",
        "url": "https://clips.destockd.com/clips/Universal%20Newsreel%20Volume%2021%2C%20Release%20160/shot_008.mp4",
        "description": "Shot 089: Stock trading floor monitors financial market"
    },
    {
        "filename": "shot_093_construction_crane_building.mp4",
        "url": "https://clips.destockd.com/clips/CASTRO%27S%20CUBA%20TODAY%3B%20ETC/shot_053.mp4",
        "description": "Shot 093: Construction crane skyscraper city growth"
    },
    {
        "filename": "shot_097_ships_sailing_sunset.mp4",
        "url": "https://clips.destockd.com/clips/OPERATION%20STEELPIKE%201%20%28MN-10042%29/shot_010.mp4",
        "description": "Shot 097: Tall ships sunset ocean sail cannon salute"
    }
]

headers = {'User-Agent': 'Mozilla/5.0'}

total_downloaded = 0
for idx, item in enumerate(clips_to_download, 1):
    dest = os.path.join(footage_dir, item["filename"])
    if os.path.exists(dest) and os.path.getsize(dest) > 1000:
        print(f"[{idx}/{len(clips_to_download)}] Skipping {item['filename']} (already downloaded, {os.path.getsize(dest)} bytes)")
        continue
    
    print(f"[{idx}/{len(clips_to_download)}] Downloading {item['filename']}...")
    print(f"  URL: {item['url']}")
    req = urllib.request.Request(item["url"], headers=headers)
    try:
        with urllib.request.urlopen(req) as resp, open(dest, 'wb') as out_f:
            data = resp.read()
            out_f.write(data)
        size_mb = os.path.getsize(dest) / (1024 * 1024)
        print(f"  [SUCCESS] Saved {item['filename']} ({size_mb:.2f} MB)")
        total_downloaded += 1
    except Exception as e:
        print(f"  [FAILED] {item['filename']}: {e}")

print(f"\nAll downloads completed! Downloaded {total_downloaded} new clips.")
