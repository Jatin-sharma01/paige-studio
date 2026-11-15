import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

PROJ_DIR = Path("paige_studio/projects/obama_bailout")
ASSETS_DIR = PROJ_DIR / "assets"
INDEX_PATH = ASSETS_DIR / "index.json"

with open(INDEX_PATH, "r", encoding="utf-8") as f:
    data = json.load(f)

items = data.get("assets", [])
print(f"Total downloaded assets in index: {len(items)}")

# Layout settings
COLS = 4
THUMB_W = 400
THUMB_H = 260
LABEL_H = 60
CELL_W = THUMB_W
CELL_H = THUMB_H + LABEL_H
PER_SHEET = 16  # 4 rows of 4

try:
    font = ImageFont.truetype("arial.ttf", 13)
    font_small = ImageFont.truetype("arial.ttf", 11)
except Exception:
    font = ImageFont.load_default()
    font_small = font

sheet_idx = 1
for i in range(0, len(items), PER_SHEET):
    batch = items[i:i + PER_SHEET]
    rows = (len(batch) + COLS - 1) // COLS
    sheet_w = COLS * CELL_W
    sheet_h = rows * CELL_H
    
    sheet = Image.new("RGB", (sheet_w, sheet_h), (245, 245, 245))
    draw = ImageDraw.Draw(sheet)
    
    for idx, item in enumerate(batch):
        col = idx % COLS
        row = idx // COLS
        x0 = col * CELL_W
        y0 = row * CELL_H
        
        rel_path = item.get("file")
        full_path = PROJ_DIR / rel_path
        
        try:
            with Image.open(full_path) as im:
                im = im.convert("RGB")
                im.thumbnail((THUMB_W - 10, THUMB_H - 10), Image.Resampling.LANCZOS)
                tw, th = im.size
                tx = x0 + (THUMB_W - tw) // 2
                ty = y0 + (THUMB_H - th) // 2
                sheet.paste(im, (tx, ty))
        except Exception as e:
            draw.text((x0 + 10, y0 + 10), f"Error loading:\n{e}", fill="red", font=font)
        
        draw.rectangle([x0, y0, x0 + CELL_W - 1, y0 + CELL_H - 1], outline=(200, 200, 200))
        
        name = item.get("name", "")
        req_id = item.get("request", "")
        lic = item.get("license", "")
        dims = f"{item.get('width', '?')}x{item.get('height', '?')}"
        
        lbl_y = y0 + THUMB_H + 4
        draw.text((x0 + 6, lbl_y), f"[{req_id}] {name[:32]}", fill=(10, 10, 10), font=font)
        draw.text((x0 + 6, lbl_y + 18), f"{dims} | {lic}", fill=(70, 70, 70), font=font_small)
        shows = item.get("shows", "")[:45] + ("..." if len(item.get("shows", "")) > 45 else "")
        draw.text((x0 + 6, lbl_y + 34), shows, fill=(100, 100, 100), font=font_small)

    out_file = ASSETS_DIR / f"contact_sheet_{sheet_idx}.jpg"
    sheet.save(out_file, quality=90)
    print(f"Saved {out_file} ({sheet_w}x{sheet_h})")
    sheet_idx += 1

print("Contact sheets built successfully!")
