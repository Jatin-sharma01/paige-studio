import os
import sys
import time
import subprocess
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')

html_file = r'e:\ai channer\script\video files\01_ACTIVE_PRODUCTION\Movie 101\01 - The Kings Secret Loan (Bank of England 1694)\motion_graphics\disclaimer\index.html'
out_mp4 = r'e:\ai channer\script\video files\01_ACTIVE_PRODUCTION\Movie 101\01 - The Kings Secret Loan (Bank of England 1694)\motion_graphics\disclaimer\disclaimer_card.mp4'
out_still = r'e:\ai channer\script\video files\01_ACTIVE_PRODUCTION\Movie 101\01 - The Kings Secret Loan (Bank of England 1694)\motion_graphics\disclaimer\disclaimer_preview.png'
num_frames = 72
fps = 24

print(f'=== Rendering Disclaimer Card ({num_frames} frames @ 24fps) ===')
cmd = [
    'ffmpeg', '-y',
    '-f', 'image2pipe',
    '-vcodec', 'png',
    '-r', str(fps),
    '-i', '-',
    '-c:v', 'libx264',
    '-preset', 'slow',
    '-crf', '16',
    '-pix_fmt', 'yuv420p',
    out_mp4
]

proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
chrome_path = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
out_dir = os.path.dirname(out_mp4)

t0 = time.time()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=chrome_path, headless=True)
    page = browser.new_page(viewport={'width': 1920, 'height': 1080})
    page.goto('file:///' + html_file.replace(os.sep, '/') + '?capture=1')
    page.wait_for_function('window.__film && window.__film.ready')
    page.wait_for_function("document.fonts.status === 'loaded'")
    page.wait_for_timeout(400)
    
    canvas = page.locator('#c')
    
    for i in range(num_frames):
        t = i / float(fps)
        page.evaluate(f'window.__film.seek({t})')
        png_bytes = canvas.screenshot(type='png')
        proc.stdin.write(png_bytes)
        
        # Save preview still at t = 1.5s (frame 36)
        if i == 36:
            with open(out_still, 'wb') as sf:
                sf.write(png_bytes)
            print(f'  [Saved Preview Still] disclaimer_preview.png (t=1.50s)')
            
        if (i + 1) % 24 == 0 or i == num_frames - 1:
            print(f'  Frame {i+1}/{num_frames} ({(i+1)/num_frames*100:.1f}%)')
            
    browser.close()

proc.stdin.close()
proc.wait()
t1 = time.time()
print(f'Render completed in {t1 - t0:.2f}s! Video: {out_mp4} ({os.path.getsize(out_mp4)/(1024*1024):.2f} MB)')
