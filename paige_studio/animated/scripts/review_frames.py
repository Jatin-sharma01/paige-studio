"""Review a Short's camera against its script: one frame for every phrase (and a second one inside long sentences), with the words being spoken printed under it.
The question for each frame is: is what the narrator is talking about at that moment in the middle of the picture, and in focus?

    python scripts/review_frames.py <CompositionId> <project> <out prefix> [scale]
    e.g. python scripts/review_frames.py EiffelShort eiffel_tower out/review/eiffel 0.3

Writes <out prefix>_1.jpg, _2.jpg ... (8 frames to a sheet) and prints the frame list. Run it after every Short, before sending a preview.
"""
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

comp, project, prefix = sys.argv[1], sys.argv[2], sys.argv[3]
scale = sys.argv[4] if len(sys.argv) > 4 else "0.3"
ROOT = Path(__file__).resolve().parents[2]
d = json.loads((ROOT / "projects" / project / "audio" / "voice.tight.words.json").read_text(encoding="utf8"))
words = d if isinstance(d, list) else d["words"]

# phrases: split at sentence ends and at commas that are followed by a pause of at least 0.2 s
phrases, cur = [], []
for i, w in enumerate(words):
    cur.append(w)
    end = w["word"].rstrip().endswith((".", "?", "!"))
    comma = w["word"].rstrip().endswith(",") and i + 1 < len(words) and words[i + 1]["start"] - w["end"] > 0.2
    if end or comma:
        phrases.append(cur); cur = []
if cur:
    phrases.append(cur)
frames = []
for ph in phrases:
    t0, t1 = ph[0]["start"], ph[-1]["end"]
    text = " ".join(x["word"] for x in ph)
    frames.append((round((t0 + 0.35) * 30), text))
    if t1 - t0 > 3.2:
        frames.append((round((t0 + 0.7 * (t1 - t0)) * 30), text + "  [later in the sentence]"))
nums = ",".join(str(f) for f, _ in frames)
out_dir = Path(prefix).parent
out_dir.mkdir(parents=True, exist_ok=True)
subprocess.run(["node", "scripts/stills.mjs", comp, prefix + "_f", nums, scale], check=True, cwd=ROOT / "animated", stdout=subprocess.DEVNULL)
try:
    font = ImageFont.truetype("arial.ttf", 13)
except Exception:
    font = ImageFont.load_default()
per = 8
for n in range(0, len(frames), per):
    part = frames[n:n + per]
    ims = [Image.open(ROOT / "animated" / f"{prefix}_f{f}.jpg") for f, _ in part]
    w, h = ims[0].size
    sheet = Image.new("RGB", (w * len(part), h + 62), "white")
    for i, ((f, text), im) in enumerate(zip(part, ims)):
        sheet.paste(im, (i * w, 0))
        dr = ImageDraw.Draw(sheet)
        dr.text((i * w + 3, h + 2), f"{f / 30:.1f}s", fill="black", font=font)
        words_ = text.split(); line, y = "", h + 16
        for wd in words_:
            if len(line) + len(wd) > max(8, w // 8):
                dr.text((i * w + 3, y), line, fill="black", font=font); y += 13; line = ""
                if y > h + 56: break
            line += wd + " "
        dr.text((i * w + 3, y), line, fill="black", font=font)
    sheet.save(ROOT / "animated" / f"{prefix}_{n // per + 1}.jpg", quality=86)
print(len(frames), "frames:", nums)
