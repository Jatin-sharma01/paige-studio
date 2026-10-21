import os
import sys
import time
import subprocess
import json
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')

# === DAVINCI RESOLVE CONNECTION SETUP ===
sys.path.append(r'C:\ProgramData\Blackmagic Design\DaVinci Resolve\Support\Developer\Scripting\Modules')
os.environ['RESOLVE_SCRIPT_API'] = r'C:\ProgramData\Blackmagic Design\DaVinci Resolve\Support\Developer\Scripting'
os.environ['RESOLVE_SCRIPT_LIB'] = r'C:\Program Files\Blackmagic Design\DaVinci Resolve\fusionscript.dll'

def get_resolve():
    try:
        import DaVinciResolveScript as dvr
        resolve = dvr.scriptapp('Resolve')
        return resolve
    except Exception as e:
        print(f"[Notice] DaVinci Resolve not currently active: {e}")
        return None

def render_graphic(html_path, output_mp4, duration_seconds=5.0, fps=24):
    num_frames = int(round(duration_seconds * fps))
    print(f"\n=======================================================")
    print(f"Rendering: {os.path.basename(output_mp4)}")
    print(f"Target: {num_frames} frames ({duration_seconds:.2f}s @ {fps}fps)")
    print(f"HTML: {html_path}")
    print(f"=======================================================")
    
    os.makedirs(os.path.dirname(output_mp4), exist_ok=True)
    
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
        
        target_url = f"file:///{os.path.abspath(html_path).replace(os.sep, '/')}?capture=1"
        page.goto(target_url)
        
        # Wait for fonts and canvas ready
        page.wait_for_function("window.__film && window.__film.ready")
        page.wait_for_function("document.fonts.status === 'loaded'")
        page.wait_for_timeout(300)
        
        canvas = page.locator("#c")
        
        # Diagnostic still frames (at 25%, 50%, and 85% of duration)
        diag_indices = {
            int(num_frames * 0.25): "still_25pct.png",
            int(num_frames * 0.50): "still_50pct.png",
            int(num_frames * 0.85): "still_85pct.png"
        }
        
        for i in range(num_frames):
            t = i / float(fps)
            page.evaluate(f"window.__film.seek({t})")
            png_bytes = canvas.screenshot(type="png")
            proc.stdin.write(png_bytes)
            
            if i in diag_indices:
                still_path = os.path.join(out_dir, diag_indices[i])
                with open(still_path, "wb") as sf:
                    sf.write(png_bytes)
                print(f"  [Diagnostic Still] {diag_indices[i]} (t={t:.2f}s)")
                
            if (i + 1) % 24 == 0 or i == num_frames - 1:
                print(f"  Frame {i+1}/{num_frames} ({(i+1)/num_frames*100:.1f}%)")
                
        browser.close()
        
    proc.stdin.close()
    proc.wait()
    t1 = time.time()
    sz_mb = os.path.getsize(output_mp4) / (1024 * 1024)
    print(f"Render completed in {t1 - t0:.2f}s! File size: {sz_mb:.2f} MB")
    return output_mp4

if __name__ == '__main__':
    print("Vox Paper-Cut Motion Graphics Renderer Initialized.")
    print("Call render_graphic(html_path, output_mp4, duration_seconds) to compile any animation.")
