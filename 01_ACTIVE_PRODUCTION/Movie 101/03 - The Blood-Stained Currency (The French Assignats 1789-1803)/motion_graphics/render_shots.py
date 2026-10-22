"""Render Ep 03 paper-cut shots from player.html to constant 24 fps MP4s, frame by frame.

  python render_shots.py                 render every built shot that has no MP4 yet
  python render_shots.py 3 5 12-14       render these shots (re-renders even if the MP4 exists)
  python render_shots.py --stills 3-24   only save stills at 10%, 50% and 95% into renders/stills/
  python render_shots.py --jobs 4        split the shots across 4 browsers running side by side
  python render_shots.py --gpu           draw on the graphics card (Chrome GPU flags) and encode with NVENC

Needs: pip install playwright, and ffmpeg on PATH. Uses Google Chrome if it is installed,
otherwise Playwright's Chromium. Output: renders/shot_NNN.mp4 (exact storyboard frame count).
"""
import base64, json, os, pathlib, re, shutil, subprocess, sys
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'renders')
FPS = 24
CHROME = [r'C:\Program Files\Google\Chrome\Application\chrome.exe', '/opt/pw-browsers/chromium']


def shot_table():
    src = open(os.path.join(HERE, 'shot_table.js'), encoding='utf-8').read()
    return json.loads(src[src.index('['):src.index('];') + 1])


def parse_ids(args):
    ids = []
    for a in args:
        m = re.fullmatch(r'(\d+)-(\d+)', a)
        ids += list(range(int(m.group(1)), int(m.group(2)) + 1)) if m else [int(a)]
    return ids


def grab(page, fmt='png'):
    data = page.evaluate(f"() => document.getElementById('c').toDataURL('image/{fmt}', 0.95)")
    return base64.b64decode(data.split(',', 1)[1])


def run_jobs(n):
    # Hand each worker every n-th shot that still needs an MP4, so long and short shots spread evenly.
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    table = {s['id']: s for s in shot_table()}
    ids = parse_ids(args) if args else [i for i in sorted(table) if not os.path.exists(os.path.join(OUT, f'shot_{i:03d}.mp4'))]
    extra = ['--gpu'] if '--gpu' in sys.argv else []
    procs = [subprocess.Popen([sys.executable, __file__] + extra + [str(i) for i in ids[k::n]]) for k in range(n) if ids[k::n]]
    sys.exit(max([p.wait() for p in procs] + [0]))


def main():
    if '--jobs' in sys.argv:
        k = sys.argv.index('--jobs')
        n = int(sys.argv[k + 1])
        del sys.argv[k:k + 2]
        run_jobs(n)
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    stills = '--stills' in sys.argv
    gpu = '--gpu' in sys.argv
    enc = ['-c:v', 'h264_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', '18', '-b:v', '0'] if gpu else ['-c:v', 'libx264', '-preset', 'slow', '-crf', '16']
    table = {s['id']: s for s in shot_table()}
    ids = parse_ids(args) if args else sorted(table)
    os.makedirs(os.path.join(OUT, 'stills'), exist_ok=True)
    url = pathlib.Path(HERE, 'player.html').as_uri()
    exe = next((p for p in CHROME if os.path.exists(p)), None)
    with sync_playwright() as p:
        flags = ['--allow-file-access-from-files']
        if gpu:
            flags += ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--use-angle=d3d11']
        browser = p.chromium.launch(executable_path=exe, headless=True, args=flags)
        page = browser.new_page(viewport={'width': 1920, 'height': 1080})
        for sid in ids:
            if sid not in table:
                continue
            s, name = table[sid], f'shot_{sid:03d}'
            mp4 = os.path.join(OUT, name + '.mp4')
            if not args and not stills and os.path.exists(mp4):
                continue
            page.goto(f'{url}?capture=1&shot={sid}')
            page.wait_for_function('window.__film && window.__film.ready')
            if not page.evaluate('window.__film.built'):
                if args:
                    print(f'{name}: not built yet, skipped')
                continue
            n = s['n']
            if stills:
                for pct in (10, 50, 95):
                    page.evaluate(f'window.__film.frame({min(n - 1, n * pct // 100)})')
                    open(os.path.join(OUT, 'stills', f'{name}_{pct:02d}.png'), 'wb').write(grab(page))
                print(f'{name}: stills saved')
                continue
            ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-r', str(FPS), '-i', '-',
                                   *enc, '-pix_fmt', 'yuv420p', '-r', str(FPS), mp4],
                                  stdin=subprocess.PIPE)
            for i in range(n):
                page.evaluate(f'window.__film.frame({i})')
                ff.stdin.write(grab(page, 'jpeg'))
            ff.stdin.close()
            ff.wait()
            print(f'{name}: {n} frames -> {os.path.relpath(mp4, HERE)}')
        browser.close()


if __name__ == '__main__':
    if not shutil.which('ffmpeg') and '--stills' not in sys.argv:
        sys.exit('ffmpeg is not on PATH')
    main()
