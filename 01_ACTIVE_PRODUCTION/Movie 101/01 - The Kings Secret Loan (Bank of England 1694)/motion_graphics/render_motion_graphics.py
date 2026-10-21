import os
import sys
import time
import subprocess
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')

# === RESOLVE CONNECTION ===
sys.path.append(r'C:\ProgramData\Blackmagic Design\DaVinci Resolve\Support\Developer\Scripting\Modules')
os.environ['RESOLVE_SCRIPT_API'] = r'C:\ProgramData\Blackmagic Design\DaVinci Resolve\Support\Developer\Scripting'
os.environ['RESOLVE_SCRIPT_LIB'] = r'C:\Program Files\Blackmagic Design\DaVinci Resolve\fusionscript.dll'
import DaVinciResolveScript as dvr

def render_graphic(html_path, output_mp4, num_frames=121, fps=24):
    print(f"=== Rendering {output_mp4} ({num_frames} frames @ {fps}fps) ===")
    
    cmd = [
        "ffmpeg", "-y",
        "-f", "image2pipe",
        "-vcodec", "png",
        "-r", str(fps),
        "-i", "-",
        "-c:v", "libx264",
        "-preset", "slow",
        "-crf", "16",
        "-pix_fmt", "yuv420p",
        output_mp4
    ]
    
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chrome_path = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
    
    out_dir = os.path.dirname(output_mp4)
    t0 = time.time()
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=chrome_path, headless=True)
        page = browser.new_page(viewport={"width": 1920, "height": 1080})
        # Crucial: ?capture=1 stops any requestAnimationFrame loop to eliminate frame race conditions / jank
        target_url = f"file:///{os.path.abspath(html_path).replace(os.sep, '/')}?capture=1"
        page.goto(target_url)
        page.wait_for_function("window.__film && window.__film.ready")
        page.wait_for_function("document.fonts.status === 'loaded'")
        page.wait_for_timeout(400)
        
        canvas = page.locator("#c")
        # Diagnostic frames: 0.5s (f12), 2.0s (f48), 4.2s (f100)
        diag_frames = {12: "still_0.5s.png", 48: "still_2.0s.png", 100: "still_4.2s.png"}
        
        for i in range(num_frames):
            t = i / float(fps)
            page.evaluate(f"window.__film.seek({t})")
            png_bytes = canvas.screenshot(type="png")
            proc.stdin.write(png_bytes)
            
            if i in diag_frames:
                still_path = os.path.join(out_dir, diag_frames[i])
                with open(still_path, "wb") as sf:
                    sf.write(png_bytes)
                print(f"  [Saved Diagnostic Still] {diag_frames[i]} (t={t:.2f}s)")
                
            if (i + 1) % 24 == 0 or i == num_frames - 1:
                print(f"  Frame {i+1}/{num_frames} ({(i+1)/num_frames*100:.1f}%)")
                
        browser.close()
        
    proc.stdin.close()
    proc.wait()
    t1 = time.time()
    sz_mb = os.path.getsize(output_mp4) / (1024 * 1024)
    print(f"Render completed in {t1 - t0:.2f}s! File size: {sz_mb:.2f} MB")
    return output_mp4

def import_and_place_on_track2(output_mp4, record_frame, dur_frames):
    print(f"\nImporting into DaVinci Resolve on Video Track 2 at frame {record_frame}...")
    resolve = dvr.scriptapp('Resolve')
    pm = resolve.GetProjectManager()
    project = pm.GetCurrentProject()
    mp = project.GetMediaPool()
    root = mp.GetRootFolder()
    tl = project.GetTimelineByIndex(1)
    
    # Find or create MotionGraphics folder in Media Pool
    mg_folder = None
    for sub in root.GetSubFolderList():
        if sub.GetName().lower() == "motiongraphics" or sub.GetName().lower() == "motion graphics":
            mg_folder = sub
            break
            
    if not mg_folder:
        mg_folder = mp.AddSubFolder(root, "MotionGraphics")
        
    mp.SetCurrentFolder(mg_folder)
    
    imported = mp.ImportMedia([output_mp4])
    if not imported:
        # Check if already imported
        for c in mg_folder.GetClipList():
            if c.GetName() == os.path.basename(output_mp4):
                imported = [c]
                break
                
    if imported:
        item = imported[0]
        item.SetMarkInOut(0, dur_frames)
        # Append to Timeline on Track 2 (Motion Graphics)
        res = mp.AppendToTimeline([{
            "mediaPoolItem": item,
            "startFrame": 0.0,
            "endFrame": float(dur_frames),
            "recordFrame": float(record_frame),
            "trackIndex": 2, # Video Track 2
            "mediaType": 1
        }])
        print(f"SUCCESS: Shot appended to Video Track 2 at frame {record_frame} (dur: {dur_frames}f)!")
    else:
        print("ERROR: Could not import clip into Media Pool.")

if __name__ == "__main__":
    base_dir = r"e:\ai channer\script\video files\01_ACTIVE_PRODUCTION\Movie 101\01 - The Kings Secret Loan (Bank of England 1694)"
    shot_dir = os.path.join(base_dir, "motion_graphics", "shot_007")
    html_file = os.path.join(shot_dir, "index.html")
    mp4_file = os.path.join(shot_dir, "shot_007_map_timeline.mp4")
    
    # Shot 007 parameters:
    # Slot: 1186 -> 1307 (121 frames)
    render_graphic(html_file, mp4_file, num_frames=121, fps=24)
    import_and_place_on_track2(mp4_file, record_frame=1186, dur_frames=121)
