import os
import sys
import json
import subprocess
import time
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')

ep_dir = os.path.abspath('.')
html_path = os.path.join(ep_dir, 'motion_graphics', 'claude_full_shots.html')
chrome_path = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
manifest_path = os.path.join(ep_dir, 'motion_graphics', 'claude_shots_manifest.json')

with open(manifest_path, 'r', encoding='utf-8') as f:
    manifest = json.load(f)

# Shots 64 to 194 (indices 14 to 68)
TARGET_SHOTS = [s for s in manifest if s['index'] >= 14]

total_frames = sum(s['n'] for s in TARGET_SHOTS)
print(f"=== BATCH RENDER: {len(TARGET_SHOTS)} SHOTS ({total_frames} TOTAL FRAMES) ===", flush=True)

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=chrome_path, headless=True)
    page = browser.new_page(viewport={"width": 1920, "height": 1080})
    file_url = 'file:///' + html_path.replace('\\', '/')
    page.goto(file_url)
    page.wait_for_timeout(1000)
    canvas = page.locator("#c")
    
    overall_t0 = time.time()
    rendered_count = 0
    
    for item in TARGET_SHOTS:
        idx = item['index']
        sid = f"{item['id']:03d}"
        n_frames = item['n']
        name = item['name']
        
        out_dir = os.path.join(ep_dir, 'motion_graphics', f"shot_{sid}")
        os.makedirs(out_dir, exist_ok=True)
        out_mp4 = os.path.join(out_dir, f"shot_{sid}.mp4")
        
        # Skip only if freshly rendered within the last 10 minutes (like our test shot 064)
        if os.path.exists(out_mp4) and (time.time() - os.path.getmtime(out_mp4) < 600) and os.path.getsize(out_mp4) > 1000000:
            print(f"[{rendered_count+1}/{len(TARGET_SHOTS)}] Shot {sid} ({name}) already freshly rendered ({os.path.getsize(out_mp4)/(1024*1024):.2f} MB), skipping...", flush=True)
            rendered_count += 1
            continue
            
        print(f"\n[{rendered_count+1}/{len(TARGET_SHOTS)}] Rendering Shot {sid} ({name}) - {n_frames} frames ({n_frames/24.0:.2f}s)...", flush=True)
        
        cmd = [
            "ffmpeg", "-y",
            "-f", "image2pipe",
            "-vcodec", "png",
            "-r", "24",
            "-i", "-",
            "-c:v", "libx264",
            "-preset", "fast",
            "-crf", "14",
            "-pix_fmt", "yuv420p",
            out_mp4
        ]
        
        proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        shot_t0 = time.time()
        
        for f in range(n_frames):
            page.evaluate(f"window.pick({idx}, {f})")
            png_bytes = canvas.screenshot(type="png")
            proc.stdin.write(png_bytes)
            
            if (f + 1) % 48 == 0 or f == n_frames - 1:
                pct = (f + 1) / n_frames * 100
                print(f"   frame {f+1}/{n_frames} ({pct:.0f}%)", flush=True)
                
        proc.stdin.close()
        proc.wait()
        shot_t1 = time.time()
        sz_mb = os.path.getsize(out_mp4) / (1024 * 1024)
        print(f"   Done in {shot_t1 - shot_t0:.2f}s ({sz_mb:.2f} MB)", flush=True)
        rendered_count += 1

    browser.close()
    overall_t1 = time.time()
    print(f"\n=======================================================", flush=True)
    print(f"BATCH COMPLETE! {rendered_count} shots rendered in {overall_t1 - overall_t0:.2f}s!", flush=True)
    print(f"=======================================================", flush=True)
