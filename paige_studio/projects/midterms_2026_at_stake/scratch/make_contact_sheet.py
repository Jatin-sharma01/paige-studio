import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

PROJECT_DIR = Path("projects/midterms_2026_at_stake")
ASSETS_DIR = PROJECT_DIR / "assets"
INDEX_PATH = ASSETS_DIR / "index.json"

index_data = json.load(open(INDEX_PATH, encoding='utf-8'))
# Filter out placeholders from plan_scenes.py
downloaded_assets = [a for a in index_data['assets'] if not a['file'].startswith('assets/fit/') and not 'placeholder_' in a['file']]

print(f"Total downloaded assets to include in contact sheet: {len(downloaded_assets)}")

# 1. Generate HTML contact sheet
html_content = [
    "<!DOCTYPE html>",
    "<html><head><meta charset='utf-8'><title>Contact Sheet - Midterms 2026 At Stake</title>",
    "<style>",
    "body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #121212; color: #e0e0e0; margin: 20px; }",
    "h1 { color: #fff; border-bottom: 2px solid #333; padding-bottom: 10px; }",
    ".grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 20px; margin-top: 20px; }",
    ".card { background: #1e1e1e; border: 1px solid #333; border-radius: 8px; overflow: hidden; display: flex; flex-direction: column; }",
    ".img-container { height: 220px; background: #000; display: flex; align-items: center; justify-content: center; overflow: hidden; }",
    ".img-container img { max-width: 100%; max-height: 100%; object-fit: contain; }",
    ".meta { padding: 12px; font-size: 13px; flex: 1; display: flex; flex-direction: column; gap: 4px; }",
    ".filename { font-weight: bold; color: #64b5f6; font-size: 14px; word-break: break-all; }",
    ".badge { display: inline-block; padding: 2px 6px; border-radius: 4px; font-size: 11px; font-weight: bold; }",
    ".badge-pd { background: #2e7d32; color: #fff; }",
    ".badge-cc { background: #f57f17; color: #fff; }",
    ".shows { color: #ccc; margin-top: 4px; font-style: italic; }",
    "</style></head><body>",
    f"<h1>Contact Sheet: Midterms 2026 At Stake ({len(downloaded_assets)} files)</h1>",
    "<div class='grid'>"
]

for a in downloaded_assets:
    rel_file = a['file']
    lic = a.get('license', '')
    badge_cls = 'badge-pd' if lic in ('public-domain', 'us-government', 'cc0', 'no-known-restrictions') else 'badge-cc'
    shows = a.get('shows', '')
    title = a.get('title', '')
    credit = a.get('credit', '')
    
    # URL for img src relative to assets dir
    # rel_file is like assets/images/filename.jpg, and html is in assets/
    file_name = Path(rel_file).name
    subdir = Path(rel_file).parent.name
    img_src = f"{subdir}/{file_name}"
    
    html_content.append(f"""
    <div class='card'>
      <div class='img-container'>
        <img src='{img_src}' alt='{file_name}' loading='lazy' onerror="this.onerror=null; this.parentElement.innerHTML='<span style=\\'color:#888;\\'>[Document / Vector: {file_name}]</span>';">
      </div>
      <div class='meta'>
        <div class='filename'>{file_name}</div>
        <div><span class='badge {badge_cls}'>{lic}</span> <span style='color:#888;'>({a.get('kind', '')})</span></div>
        <div class='shows'>{shows}</div>
        {f"<div style='color:#aaa; font-size:11px;'>Credit: {credit}</div>" if credit else ""}
      </div>
    </div>
    """)

html_content.append("</div></body></html>")

html_path = ASSETS_DIR / "contact_sheet.html"
html_path.write_text("\n".join(html_content), encoding='utf-8')
print(f"Generated HTML contact sheet: {html_path}")

# 2. Generate a visual stitched contact sheet image using Pillow
CARD_W, CARD_H = 360, 280
COLS = 4
ROWS = (len(downloaded_assets) + COLS - 1) // COLS
SHEET_W = COLS * CARD_W
SHEET_H = ROWS * CARD_H

contact_img = Image.new("RGB", (SHEET_W, SHEET_H), color=(20, 20, 20))
draw = ImageDraw.Draw(contact_img)

for idx, a in enumerate(downloaded_assets):
    c = idx % COLS
    r = idx // COLS
    x0 = c * CARD_W
    y0 = r * CARD_H
    
    file_path = PROJECT_DIR / a['file']
    file_name = file_path.name
    
    # Load and draw thumbnail if supported image format
    thumb_box = (x0 + 10, y0 + 10, x0 + CARD_W - 10, y0 + CARD_H - 60)
    draw.rectangle([x0 + 5, y0 + 5, x0 + CARD_W - 5, y0 + CARD_H - 5], fill=(30, 30, 30), outline=(60, 60, 60))
    
    if file_path.suffix.lower() in ('.jpg', '.jpeg', '.png', '.webp'):
        try:
            with Image.open(file_path) as im:
                im.thumbnail((CARD_W - 20, CARD_H - 70))
                # Paste centered
                px = x0 + 10 + ((CARD_W - 20) - im.width) // 2
                py = y0 + 10 + ((CARD_H - 70) - im.height) // 2
                if im.mode in ('RGBA', 'LA'):
                    bg = Image.new("RGB", im.size, (30, 30, 30))
                    bg.paste(im, mask=im.split()[-1])
                    contact_img.paste(bg, (px, py))
                else:
                    contact_img.paste(im.convert("RGB"), (px, py))
        except Exception as e:
            draw.text((x0 + 20, y0 + 100), f"Error: {e}", fill=(200, 100, 100))
    else:
        # SVG or PDF
        draw.rectangle(thumb_box, fill=(40, 40, 45))
        draw.text((x0 + 40, y0 + 90), f"[{file_path.suffix.upper()}]\n{a.get('kind', '')}", fill=(180, 180, 220))
        
    # Draw label text
    draw.text((x0 + 10, y0 + CARD_H - 45), file_name[:40], fill=(240, 240, 240))
    draw.text((x0 + 10, y0 + CARD_H - 25), f"[{a.get('license', '')}] {a.get('shows', '')[:35]}...", fill=(160, 160, 160))

out_sheet_path = ASSETS_DIR / "contact_sheet.jpg"
contact_img.save(out_sheet_path, quality=88)
print(f"Generated stitched contact sheet image: {out_sheet_path} ({SHEET_W}x{SHEET_H})")
