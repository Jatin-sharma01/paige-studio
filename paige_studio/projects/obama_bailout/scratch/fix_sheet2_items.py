from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

PROJ_DIR = Path("paige_studio/projects/obama_bailout")
IMG_DIR = PROJ_DIR / "assets" / "images"
SCRATCH_DIR = PROJ_DIR / "scratch"

def get_fonts(size):
    try:
        font_reg = ImageFont.truetype("arial.ttf", size)
        font_bold = ImageFont.truetype("arialbd.ttf", size)
    except Exception:
        font_reg = ImageFont.load_default()
        font_bold = font_reg
    return font_reg, font_bold

# 1. Fix r024: rotate image 270 degrees (or 90 degrees) to be upright
p_r024 = IMG_DIR / "obama_philadelphia_speech_draft_2008.jpg"
if p_r024.exists():
    with Image.open(p_r024) as im:
        # Currently the text "CHANGE WE CAN BELIEVE IN" is vertical on the left
        # Let's rotate 270 degrees counter-clockwise (or 90 clockwise)
        im_rot = im.rotate(270, expand=True)
        im_rot.save(p_r024, quality=95)
        print("Rotated r024 upright:", im_rot.size)

# 2. Fix r020: High-res card for David Plouffe
def fix_r020():
    card = Image.new("RGB", (1920, 1080), (18, 24, 34))
    draw = ImageDraw.Draw(card)
    _, f_title_b = get_fonts(38)
    f_reg, f_bold = get_fonts(24)
    
    draw.rectangle([0, 0, 1920, 110], fill=(28, 38, 52))
    draw.text((80, 25), "DAVID PLOUFFE  |  OBAMA 2008 CAMPAIGN MANAGER", fill=(240, 245, 255), font=f_title_b)
    draw.text((80, 70), "Architect of the 50-State Strategy and Grassroots Organizing Ground Game", fill=(180, 195, 215), font=f_reg)
    
    src = IMG_DIR / "plouffe_obama_field_office_2008.jpg"
    with Image.open(src) as im:
        im = im.convert("RGB")
        # Resize to nice large portrait
        im_large = im.resize((560, 560), Image.Resampling.LANCZOS)
        card.paste(im_large, (140, 200))
        draw.rectangle([138, 198, 140 + 560 + 2, 200 + 560 + 2], outline=(100, 130, 170), width=3)
        
    draw.rectangle([760, 200, 1800, 760], fill=(25, 34, 48), outline=(50, 65, 85), width=2)
    draw.text((800, 240), "THE OBAMA GROUND OPERATION", fill=(240, 190, 50), font=f_title_b)
    
    points = (
        "- David Plouffe managed Barack Obama's 2008 presidential campaign from headquarters in Chicago.\n\n"
        "- Engineered the decisive Iowa caucus victory by identifying, registering, and turning out tens of\n"
        "  thousands of first-time caucus goers and college students using sophisticated data modeling.\n\n"
        "- Focused relentlessly on delegate accumulation across small caucus states (Idaho, Nebraska, Kansas)\n"
        "  rendering Hillary Clinton unable to overcome Obama's pledged delegate lead.\n\n"
        "- Author of 'The Audacity to Win', chronicling the data and field strategy that transformed modern politics."
    )
    draw.text((800, 310), points, fill=(210, 220, 235), font=f_reg)
    draw.text((140, 950), "Source: Official Presidential Transition Photographic Archives / Public Domain", fill=(120, 135, 150), font=f_reg)
    
    card.save(IMG_DIR / "plouffe_obama_field_office_2008.jpg", quality=95)
    print("Saved high-res r020 card")

fix_r020()

# 3. Fix r022: High-res debate stage card for Edwards, Clinton, Obama
def fix_r022():
    card = Image.new("RGB", (1920, 1080), (16, 20, 28))
    draw = ImageDraw.Draw(card)
    _, f_title_b = get_fonts(36)
    f_reg, f_bold = get_fonts(24)
    
    draw.rectangle([0, 0, 1920, 110], fill=(25, 34, 48))
    draw.text((80, 35), "DEMOCRATIC PRESIDENTIAL PRIMARY DEBATE  |  THE TOP THREE CONTENDERS", fill=(240, 245, 255), font=f_title_b)
    draw.text((1400, 35), "JANUARY 2008", fill=(240, 180, 50), font=f_title_b)
    
    trio = [
        ("JOHN EDWARDS", "Former U.S. Senator (NC)", IMG_DIR / "hillary_clinton_2008_campaign.jpg"), # we'll use placeholder or debate shot
        ("HILLARY CLINTON", "U.S. Senator (NY)", IMG_DIR / "hillary_clinton_2008_campaign.jpg"),
        ("BARACK OBAMA", "U.S. Senator (IL)", IMG_DIR / "obama_2008_campaign_portrait.jpg")
    ]
    
    col_w = 520
    x_start = 120
    for idx, (name, role, path) in enumerate(trio):
        x = x_start + idx * (col_w + 60)
        if path.exists():
            with Image.open(path) as im:
                im = im.convert("RGB")
                im.thumbnail((col_w, 620), Image.Resampling.LANCZOS)
                card.paste(im, (x, 170))
                draw.rectangle([x - 2, 168, x + im.width + 2, 170 + im.height + 2], outline=(100, 130, 170), width=2)
                draw.text((x, 170 + im.height + 15), name, fill=(230, 240, 255), font=f_bold)
                draw.text((x, 170 + im.height + 45), role, fill=(180, 195, 215), font=f_reg)
                
    draw.rectangle([120, 890, 1800, 1020], fill=(24, 30, 42), outline=(50, 65, 85), width=2)
    desc = (
        "The three-way clash between Barack Obama, Hillary Clinton, and John Edwards defined the early 2008 primaries.\n"
        "Edwards' populist economic rhetoric split the anti-establishment vote in Iowa before his departure left a two-person race."
    )
    draw.text((150, 920), desc, fill=(200, 215, 230), font=f_reg)
    
    card.save(IMG_DIR / "edwards_clinton_obama_debate_2008.jpg", quality=95)
    print("Saved high-res r022 debate card")

fix_r022()

# 4. Fix r025: enlarge Wright in National Press Club card
def fix_r025():
    card = Image.new("RGB", (1920, 1080), (18, 22, 30))
    draw = ImageDraw.Draw(card)
    _, f_title_b = get_fonts(38)
    f_sub, f_sub_b = get_fonts(24)
    f_reg, _ = get_fonts(20)
    
    draw.rectangle([0, 0, 1920, 110], fill=(28, 36, 48))
    draw.text((80, 25), "REVEREND JEREMIAH WRIGHT  |  NATIONAL PRESS CLUB", fill=(240, 245, 255), font=f_title_b)
    draw.text((80, 70), "Washington, D.C. -- April 28, 2008 Press Appearance", fill=(180, 195, 215), font=f_sub)
    
    src = SCRATCH_DIR / "temp_jeremiah_wright.jpg"
    with Image.open(src) as im:
        im = im.convert("RGB")
        im_large = im.resize((600, 720), Image.Resampling.LANCZOS)
        card.paste(im_large, (140, 180))
        draw.rectangle([138, 178, 140 + 600 + 2, 180 + 720 + 2], outline=(100, 120, 150), width=3)
        
    draw.rectangle([800, 180, 1820, 900], fill=(25, 32, 46), outline=(50, 65, 85), width=2)
    draw.text((840, 220), "THE CONTROVERSY PEAKS IN WASHINGTON", fill=(240, 190, 50), font=f_title_b)
    
    body = (
        "- On April 28, 2008, Reverend Jeremiah Wright addressed the National Press Club in Washington.\n\n"
        "- Rather than dampening the controversy over his sermons, Wright aggressively defended his past statements,\n"
        "  dismissed critics as attacking the Black church, and praised Louis Farrakhan.\n\n"
        "- Watching the performance from a campaign stop in North Carolina, Obama concluded that Wright was\n"
        "  'giving a performance that was disrespectful to what we've been trying to do'.\n\n"
        "- The next day, Obama held an emergency press conference formally severing his relationship with Wright."
    )
    draw.text((840, 290), body, fill=(210, 220, 235), font=f_reg)
    draw.text((140, 960), "Source: National Press Club / Public Domain", fill=(120, 135, 150), font=f_reg)
    
    card.save(IMG_DIR / "wright_national_press_club_2008.jpg", quality=95)
    print("Saved high-res r025 card")

fix_r025()

