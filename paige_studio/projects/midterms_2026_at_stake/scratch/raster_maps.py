"""Rasterise the SVG (and PDF) maps in assets/maps to PNG with headless Chrome; the original stays as _original_<name>."""
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
MAPS = HERE / 'assets' / 'maps'
CHROME = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
TMP = HERE / 'scratch' / 'raster'
TMP.mkdir(exist_ok=True)


def size_of(svg):
    head = svg.read_text(encoding='utf8', errors='ignore')[:4000]
    m = re.search(r'viewBox="([\d.\-eE+ ,]+)"', head)
    if m:
        v = [float(x) for x in re.split(r'[ ,]+', m.group(1).strip())]
        return v[2], v[3]
    w = re.search(r'\bwidth="([\d.]+)', head)
    h = re.search(r'\bheight="([\d.]+)', head)
    return (float(w.group(1)), float(h.group(1))) if w and h else (1000.0, 700.0)


for svg in sorted(MAPS.glob('*.svg')):
    w, h = size_of(svg)
    W = 2400
    H = max(600, min(3600, round(W * h / w)))
    html = TMP / (svg.stem + '.html')
    html.write_text(f'<html><body style="margin:0;background:#fff"><img src="{svg.as_uri()}" style="width:{W}px;height:{H}px;display:block"></body></html>', encoding='utf8')
    out = TMP / (svg.stem + '.png')
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--window-size={W},{H}', f'--screenshot={out}', '--allow-file-access-from-files', html.as_uri()],
                   check=False, capture_output=True, timeout=120)
    print(svg.name, 'ok' if out.exists() else 'FAILED', f'{W}x{H}')
