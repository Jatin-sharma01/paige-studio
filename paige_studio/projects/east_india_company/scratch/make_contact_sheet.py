import os, json, sys
from PIL import Image, ImageDraw, ImageFont

sys.stdout.reconfigure(encoding='utf-8')

cwd = r'c:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\paige_studio'
project_dir = os.path.join(cwd, 'projects', 'east_india_company')
assets_dir = os.path.join(project_dir, 'assets')
index_path = os.path.join(assets_dir, 'index.json')

with open(index_path, 'r', encoding='utf-8') as f:
    index_data = json.load(f)

# The 36 downloaded requests from Round 2
downloaded_reqs = [
    ('r015', 'company_rupee_coin_arcot'),
    ('r021', 'red_fort_delhi_early_1800s'),
    ('r050', 'roe_jahangir_audience'),
    ('r051', 'king_james_i_portrait'),
    ('r056', 'fort_st_george_madras_1700s'),
    ('r091', 'nadir_shah_sack_of_delhi_1739'),
    ('r096', 'bengal_rice_fields_company_school'),
    ('r098', 'siraj_ud_daulah_portrait'),
    ('r107', 'holwell_narrative_title_page'),
    ('r127', 'gold_mohur_shah_alam'),
    ('r132', 'clive_before_commons_inquiry_1773'),
    ('r135', 'bengal_weavers_flogged_company_gomasta'),
    ('r139', 'patna_massacre_1763_print'),
    ('r146', 'diwani_farman_1765'),
    ('r152', 'bengal_peasants_plough_company_school'),
    ('r153', 'bengal_village_granary_painting'),
    ('r157', 'hastings_letter_to_directors_1772'),
    ('r158', 'hunter_annals_rural_bengal_title'),
    ('r161', 'bengal_rice_harvest_ripe_paddy'),
    ('r163', 'calcutta_council_chamber_1770s'),
    ('r164', 'bengal_grain_merchants_baniya_painting'),
    ('r173', 'leadenhall_street_warehouses_tea'),
    ('r174', 'tea_chests_company_london_auction'),
    ('r175', 'regulating_act_1773_text'),
    ('r176', 'tea_act_1773_text'),
    ('r193', 'begums_of_awadh_faizabad_print'),
    ('r195', 'pitt_the_younger_hoppner'),
    ('r196', 'pitts_india_act_1784_text'),
    ('r204', 'burke_charges_hastings_printed_1786'),
    ('r209', 'tea_chests_loading_canton'),
    ('r212', 'ghazipur_opium_factory_print'),
    ('r233', 'map_doctrine_of_lapse_annexations'),
    ('r244', 'sikh_gurkha_regiments_1857'),
    ('r245', 'government_of_india_act_1858_text'),
    ('r246', 'queen_victoria_proclamation_1858'),
    ('r249', 'east_india_company_dissolution_1874_times'),
]

# Find file path for each
images_to_draw = []
for rid, name in downloaded_reqs:
    found_path = None
    for a in index_data.get('assets', []):
        fpath = a.get('file', '')
        if fpath.endswith(f"/{name}.jpg") or fpath.endswith(f"/{name}.png"):
            found_path = os.path.join(project_dir, fpath)
            break
    if not found_path:
        for sub in ['images', 'documents', 'maps']:
            for ext in ['.jpg', '.png']:
                cand = os.path.join(assets_dir, sub, name + ext)
                if os.path.exists(cand):
                    found_path = cand
                    break
            if found_path:
                break
    images_to_draw.append((rid, name, found_path))

print(f"Total items for contact sheet: {len(images_to_draw)}")

# Grid layout: 6 columns x 6 rows
cols = 6
rows = 6
cell_w = 400
cell_h = 360
thumb_max_w = 380
thumb_max_h = 280
label_h = 60

sheet_w = cols * cell_w
sheet_h = rows * cell_h

sheet = Image.new('RGB', (sheet_w, sheet_h), color=(26, 26, 30))
draw = ImageDraw.Draw(sheet)

# Load default font
try:
    font = ImageFont.truetype("arial.ttf", 16)
    font_bold = ImageFont.truetype("arialbd.ttf", 18)
except:
    font = ImageFont.load_default()
    font_bold = font

for idx, (rid, name, fpath) in enumerate(images_to_draw):
    col = idx % cols
    row = idx // cols
    x0 = col * cell_w
    y0 = row * cell_h

    # Card background
    draw.rectangle([x0 + 6, y0 + 6, x0 + cell_w - 6, y0 + cell_h - 6], fill=(38, 38, 44), outline=(55, 55, 65))

    if fpath and os.path.exists(fpath):
        try:
            with Image.open(fpath) as img:
                img.thumbnail((thumb_max_w, thumb_max_h), Image.Resampling.LANCZOS)
                tw, th = img.size
                tx = x0 + (cell_w - tw) // 2
                ty = y0 + 12 + (thumb_max_h - th) // 2
                if img.mode != 'RGB':
                    img = img.convert('RGB')
                sheet.paste(img, (tx, ty))
        except Exception as e:
            draw.text((x0 + 20, y0 + 100), f"Error loading image: {e}", fill=(255, 100, 100), font=font)
    else:
        draw.text((x0 + 20, y0 + 100), "FILE NOT FOUND", fill=(255, 50, 50), font=font_bold)

    # Label
    label_y = y0 + thumb_max_h + 16
    draw.text((x0 + 15, label_y), f"{rid}", fill=(255, 204, 0), font=font_bold)
    # Truncate name if too long
    disp_name = name if len(name) <= 30 else name[:28] + "..."
    draw.text((x0 + 15, label_y + 22), disp_name, fill=(220, 220, 225), font=font)

out_path = os.path.join(project_dir, 'scratch', 'contact_sheet_round2_replacements.jpg')
sheet.save(out_path, quality=90)
print(f"Contact sheet saved to: {out_path} ({sheet_w}x{sheet_h})")
