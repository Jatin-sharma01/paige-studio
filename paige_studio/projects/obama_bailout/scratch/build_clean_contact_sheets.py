import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

PROJ_DIR = Path("paige_studio/projects/obama_bailout")
ASSETS_DIR = PROJ_DIR / "assets"

with open(ASSETS_DIR / "requests.json", "r", encoding="utf-8") as f:
    reqs = json.load(f).get("requests", [])

downloaded = [r for r in reqs if r.get("status") == "downloaded"]
print(f"Generating contact sheets for {len(downloaded)} verified downloaded assets...")

with open(ASSETS_DIR / "index.json", "r", encoding="utf-8") as f:
    idx_map = {a.get("file"): a for a in json.load(f).get("assets", [])}

COLS = 4
THUMB_W = 480
THUMB_H = 320
LABEL_H = 75
CELL_W = THUMB_W
CELL_H = THUMB_H + LABEL_H
PER_SHEET = 16

try:
    font = ImageFont.truetype("arial.ttf", 14)
    font_bold = ImageFont.truetype("arialbd.ttf", 14)
    font_small = ImageFont.truetype("arial.ttf", 12)
except Exception:
    font = ImageFont.load_default()
    font_bold = font
    font_small = font

# Clean up all old requests_contact_sheet_*.jpg
for old in ASSETS_DIR.glob("requests_contact_sheet_*.jpg"):
    old.unlink()

sheet_idx = 1
for i in range(0, len(downloaded), PER_SHEET):
    batch = downloaded[i:i + PER_SHEET]
    rows = (len(batch) + COLS - 1) // COLS
    sheet_w = COLS * CELL_W
    sheet_h = rows * CELL_H
    
    sheet = Image.new("RGB", (sheet_w, sheet_h), (242, 244, 246))
    draw = ImageDraw.Draw(sheet)
    
    for idx_b, item in enumerate(batch):
        col = idx_b % COLS
        row = idx_b // COLS
        x0 = col * CELL_W
        y0 = row * CELL_H
        
        rel_path = item.get("file")
        full_path = PROJ_DIR / rel_path
        req_id = item.get("id")
        name = item.get("name")
        
        try:
            with Image.open(full_path) as img:
                orig_w, orig_h = img.size
                img_copy = img.convert("RGB")
                img_copy.thumbnail((THUMB_W - 12, THUMB_H - 12), Image.Resampling.LANCZOS)
                
                # Center thumbnail
                offset_x = x0 + (THUMB_W - img_copy.width) // 2
                offset_y = y0 + 6 + (THUMB_H - 12 - img_copy.height) // 2
                sheet.paste(img_copy, (offset_x, offset_y))
                
                # Border
                draw.rectangle([x0 + 2, y0 + 2, x0 + CELL_W - 2, y0 + CELL_H - 2], outline=(190, 195, 200), width=1)
                
                # Labels
                label1 = f"[{req_id}] {name}"
                label2 = f"{orig_w}x{orig_h} | {Path(rel_path).name}"
                idx_entry = idx_map.get(rel_path, {})
                licence = idx_entry.get("license") or idx_entry.get("licence") or "public-domain"
                credit = idx_entry.get("credit", "")
                if len(credit) > 42:
                    credit = credit[:39] + "..."
                label3 = f"License: {licence} | {credit}" if credit else f"License: {licence}"
                
                draw.text((x0 + 8, y0 + THUMB_H + 4), label1, fill=(20, 20, 20), font=font_bold)
                draw.text((x0 + 8, y0 + THUMB_H + 26), label2, fill=(60, 60, 60), font=font_small)
                draw.text((x0 + 8, y0 + THUMB_H + 46), label3, fill=(30, 80, 160), font=font_small)
        except Exception as e:
            draw.text((x0 + 10, y0 + 50), f"ERR: {full_path.name}\n{e}", fill=(200, 0, 0), font=font)
            
    out_file = ASSETS_DIR / f"requests_contact_sheet_{sheet_idx}.jpg"
    sheet.save(out_file, quality=92)
    print(f"Saved {out_file.name} ({sheet_w}x{sheet_h})")
    sheet_idx += 1

print("Contact sheets for verified downloaded assets built successfully!")

