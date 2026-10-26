import os
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

Image.MAX_IMAGE_PIXELS = None
sys.stdout.reconfigure(encoding='utf-8')

PROJ_DIR = Path("projects/east_india_company")
IMAGES_DIR = PROJ_DIR / "assets" / "images"
OUT_DIR = PROJ_DIR / "scratch" / "contact_sheets"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# Grid parameters
COLS = 4
ROWS = 6
PER_PAGE = COLS * ROWS
THUMB_W = 400
THUMB_H = 300
LABEL_H = 40
CELL_W = THUMB_W + 20
CELL_H = THUMB_H + LABEL_H + 20
BG_COLOR = (30, 30, 30)
TEXT_COLOR = (240, 240, 240)

files = sorted([f for f in os.listdir(IMAGES_DIR) if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp', '.gif'))])
total_files = len(files)
pages = (total_files + PER_PAGE - 1) // PER_PAGE

print(f"Generating {pages} contact sheets for {total_files} images...")

try:
    font = ImageFont.truetype("arial.ttf", 14)
except Exception:
    font = ImageFont.load_default()

for page_idx in range(pages):
    page_files = files[page_idx * PER_PAGE : (page_idx + 1) * PER_PAGE]
    sheet_w = COLS * CELL_W + 20
    sheet_h = ROWS * CELL_H + 20
    sheet = Image.new('RGB', (sheet_w, sheet_h), color=BG_COLOR)
    draw = ImageDraw.Draw(sheet)
    
    for idx, fname in enumerate(page_files):
        r = idx // COLS
        c = idx % COLS
        x0 = 20 + c * CELL_W
        y0 = 20 + r * CELL_H
        
        fpath = IMAGES_DIR / fname
        try:
            with Image.open(fpath) as img:
                img_rgb = img.convert('RGB')
                img_rgb.thumbnail((THUMB_W, THUMB_H), Image.Resampling.LANCZOS)
                
                # Center thumbnail in cell
                tw, th = img_rgb.size
                tx = x0 + (THUMB_W - tw) // 2
                ty = y0 + (THUMB_H - th) // 2
                sheet.paste(img_rgb, (tx, ty))
        except Exception as e:
            draw.rectangle([x0, y0, x0 + THUMB_W, y0 + THUMB_H], fill=(80, 20, 20))
            draw.text((x0 + 10, y0 + 10), f"Error:\n{e}", fill=(255, 100, 100), font=font)
        
        # Draw label
        lbl = fname
        if len(lbl) > 35:
            lbl = lbl[:32] + "..."
        draw.text((x0, y0 + THUMB_H + 5), lbl, fill=TEXT_COLOR, font=font)
        
    out_path = OUT_DIR / f"contact_sheet_{page_idx + 1:02d}.jpg"
    sheet.save(out_path, quality=85)
    print(f"Saved {out_path} ({len(page_files)} images)")

print("Contact sheets generated successfully.")
