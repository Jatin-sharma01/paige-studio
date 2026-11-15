"""2.5D parallax clips from still pictures (no video footage needed).

    python agents/parallax/parallax.py <project>            renders every parallax clip the plan asked for (parallax/specs.json)
    python agents/parallax/parallax.py --test picture.jpg 5 out.mp4     one picture, 5 seconds

How: a depth guess for the picture = the subject mask from rembg (u2netp, small) blurred, plus a gentle "ground is
near, sky is far" ramp. Each frame the camera dollies sideways and pushes in a little, and every pixel is moved by
(depth - 0.4) * strength, so near things slide more than far things. torch grid_sample does the warp on the CPU
(about 0.05 s a frame at 1080p). Edges are filled by stretching the border, so the move is kept small (default 22 px).
Output is an H.264 clip the engine plays as an ordinary video layer. Specs are written by scenekit (kind 'parallax').
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / 'agents' / 'shared'))

W, H, FPS = 1920, 1080, 30


def depth_map(img: Image.Image) -> np.ndarray:
    """0 = far, 1 = near, size H x W."""
    small = img.copy()
    small.thumbnail((640, 640))
    subject = None
    try:
        from rembg import new_session, remove
        m = remove(small, session=new_session('u2netp'), only_mask=True)
        subject = np.asarray(m.resize((W, H), Image.BILINEAR).filter(ImageFilter.GaussianBlur(18)), dtype=np.float32) / 255.0
    except Exception as e:  # no model: the ramp alone still gives a floor-to-sky parallax
        print('  (no subject mask:', str(e)[:80], ')')
    ramp = np.linspace(0.0, 1.0, H, dtype=np.float32)[:, None] * np.ones((1, W), np.float32)
    d = ramp if subject is None else 0.65 * subject + 0.35 * ramp
    return np.clip(d, 0, 1)


def render(picture: Path, dur: float, out: Path, strength: float = 22.0, push: float = 0.07, seed: int = 0):
    import torch
    import torch.nn.functional as Fn
    img = Image.open(picture).convert('RGB')
    # cover the 16:9 frame
    s = max(W / img.width, H / img.height)
    img = img.resize((int(img.width * s + 0.5), int(img.height * s + 0.5)), Image.LANCZOS)
    l, t = (img.width - W) // 2, (img.height - H) // 2
    img = img.crop((l, t, l + W, t + H))
    depth = torch.from_numpy(depth_map(img))
    src = torch.from_numpy(np.asarray(img, dtype=np.float32) / 255.0).permute(2, 0, 1)[None]
    ys, xs = torch.meshgrid(torch.linspace(-1, 1, H), torch.linspace(-1, 1, W), indexing='ij')
    n = max(2, int(dur * FPS))
    sign = -1.0 if seed % 2 else 1.0
    enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(out)], stdin=subprocess.PIPE)
    for i in range(n):
        u = i / (n - 1)
        e = u * u * (3 - 2 * u)  # ease
        dx = sign * (e - 0.5) * 2  # -1..1 across the clip
        zoom = 1.0 + push * e
        shift = dx * strength * (depth - 0.4)  # pixels, near moves more
        gx = (xs / zoom) - (shift * 2.0 / W)
        gy = ys / zoom
        grid = torch.stack([gx, gy], dim=-1)[None]
        fr = Fn.grid_sample(src, grid, mode='bilinear', padding_mode='border', align_corners=True)
        arr = (fr[0].permute(1, 2, 0).clamp(0, 1) * 255).byte().numpy()
        enc.stdin.write(arr.tobytes())
    enc.stdin.close()
    enc.wait()


def main():
    if len(sys.argv) > 1 and sys.argv[1] == '--test':
        render(Path(sys.argv[2]), float(sys.argv[3]), Path(sys.argv[4]))
        return
    import assets_index
    project = sys.argv[1]
    proj = ROOT / 'projects' / project
    specs = json.loads((proj / 'parallax' / 'specs.json').read_text(encoding='utf-8'))
    index = json.loads((proj / 'assets' / 'index.json').read_text(encoding='utf-8'))['assets']
    by_file = {a['file']: a for a in index}
    todo = [s for s in specs if not (proj / s['out']).exists()]
    print(f'{len(todo)} parallax clip(s) to render of {len(specs)}', flush=True)
    for n, s in enumerate(todo, 1):
        out = proj / s['out']
        out.parent.mkdir(parents=True, exist_ok=True)
        render(proj / s['picture'], s['dur'], out, s.get('strength', 22.0), s.get('push', 0.07), s.get('seed', 0))
        src = by_file.get(s['picture'], {})
        assets_index.add(project, {'file': s['out'], 'kind': 'video', 'title': 'Parallax move of ' + Path(s['picture']).name,
                                   'shows': src.get('shows', ''), 'source': src.get('source', ''), 'url': src.get('url', ''),
                                   'license': src.get('license', 'own-work'), 'license_text': src.get('license_text', ''),
                                   'credit': src.get('credit', ''), 'date_of_work': src.get('date_of_work', ''), 'by': 'parallax.py (derived from the picture above)'})
        print(f'  [{n}/{len(todo)}] {out.name}', flush=True)


if __name__ == '__main__':
    main()
