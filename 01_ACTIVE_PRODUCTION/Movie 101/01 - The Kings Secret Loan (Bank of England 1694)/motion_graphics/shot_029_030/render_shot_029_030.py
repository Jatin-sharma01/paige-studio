import os
import sys
import time
import subprocess
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')

sys.path.append(r'C:\ProgramData\Blackmagic Design\DaVinci Resolve\Support\Developer\Scripting\Modules')
os.environ['RESOLVE_SCRIPT_API'] = r'C:\ProgramData\Blackmagic Design\DaVinci Resolve\Support\Developer\Scripting'
os.environ['RESOLVE_SCRIPT_LIB'] = r'C:\Program Files\Blackmagic Design\DaVinci Resolve\fusionscript.dll'
import DaVinciResolveScript as dvr

html_file = r'e:\ai channer\script\video files\01_ACTIVE_PRODUCTION\Movie 101\01 - The Kings Secret Loan (Bank of England 1694)\motion_graphics\shot_029_030\index.html'
out_mp4 = r'e:\ai channer\script\video files\01_ACTIVE_PRODUCTION\Movie 101\01 - The Kings Secret Loan (Bank of England 1694)\motion_graphics\shot_029_030\shot_029_030_syndicate_pipeline.mp4'
num_frames = 719
fps = 24

print('=== Rendering Shot 029 & 030 (719 frames @ 24fps) ===')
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
    # Diagnostic frames: t=5.0s (f120), t=10.0s (f240), t=20.0s (f480), t=28.0s (f672)
    diag = {120: 'still_5.0s.png', 240: 'still_10.0s.png', 480: 'still_20.0s.png', 672: 'still_28.0s.png'}
    
    for i in range(num_frames):
        t = i / float(fps)
        page.evaluate(f'window.__film.seek({t})')
        png_bytes = canvas.screenshot(type='png')
        proc.stdin.write(png_bytes)
        
        if i in diag:
            with open(os.path.join(out_dir, diag[i]), 'wb') as sf:
                sf.write(png_bytes)
            print(f'  [Saved Still] {diag[i]} (t={t:.2f}s)')
            
        if (i + 1) % 50 == 0 or i == num_frames - 1:
            print(f'  Frame {i+1}/{num_frames} ({(i+1)/num_frames*100:.1f}%)')
            
    browser.close()

proc.stdin.close()
proc.wait()
t1 = time.time()
print(f'Render completed in {t1 - t0:.2f}s! Size: {os.path.getsize(out_mp4)/(1024*1024):.2f} MB')

# Import to Resolve Video Track 2
print('Placing into Resolve Video Track 2 at frame 6549...')
resolve = dvr.scriptapp('Resolve')
proj = resolve.GetProjectManager().GetCurrentProject()
mp = proj.GetMediaPool()
root = mp.GetRootFolder()
mg_folder = None
for sub in root.GetSubFolderList():
    if 'motion' in sub.GetName().lower():
        mg_folder = sub
        break
if not mg_folder:
    mg_folder = mp.AddSubFolder(root, 'MotionGraphics')
mp.SetCurrentFolder(mg_folder)

imported = mp.ImportMedia([out_mp4])
if not imported:
    for c in mg_folder.GetClipList():
        if c.GetName() == os.path.basename(out_mp4):
            imported = [c]
            break

if imported:
    item = imported[0]
    item.SetMarkInOut(0, num_frames)
    res = mp.AppendToTimeline([{
        'mediaPoolItem': item,
        'startFrame': 0.0,
        'endFrame': float(num_frames),
        'recordFrame': 6549.0,
        'trackIndex': 2,
        'mediaType': 1
    }])
    print('SUCCESS: Shot 029 & 030 placed on Video Track 2 at frame 6549!')
else:
    print('ERROR: Could not import Shot 029 & 030.')
