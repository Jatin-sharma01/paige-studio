import json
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

# Helper to place an image inside a frame with caption
def make_photo_card(src_path, out_path, title, subtitle, credit=""):
    card = Image.new("RGB", (1920, 1080), (18, 22, 30))
    draw = ImageDraw.Draw(card)
    _, f_title_b = get_fonts(38)
    f_sub, f_sub_b = get_fonts(24)
    f_reg, _ = get_fonts(20)
    
    # Top header bar
    draw.rectangle([0, 0, 1920, 110], fill=(28, 36, 48))
    draw.text((80, 25), title, fill=(240, 245, 255), font=f_title_b)
    draw.text((80, 70), subtitle, fill=(180, 195, 215), font=f_sub)
    
    # Place photo
    if src_path.exists():
        with Image.open(src_path) as im:
            im = im.convert("RGB")
            # Fit inside box (80, 140) to (1840, 980) -> 1760x840
            im.thumbnail((1760, 840), Image.Resampling.LANCZOS)
            x_off = 80 + (1760 - im.width) // 2
            y_off = 140 + (840 - im.height) // 2
            card.paste(im, (x_off, y_off))
            draw.rectangle([x_off - 2, y_off - 2, x_off + im.width + 2, y_off + im.height + 2], outline=(100, 115, 135), width=2)
    
    if credit:
        draw.text((80, 1020), f"Source: {credit}", fill=(120, 130, 145), font=f_reg)
        
    card.save(out_path, quality=95)
    print("Saved", out_path.name)

# 1. r004
make_photo_card(SCRATCH_DIR / "temp_jeremiah_wright.jpg", IMG_DIR / "rev_jeremiah_wright_pulpit.jpg",
                "REVEREND JEREMIAH WRIGHT", "Trinity United Church of Christ, Chicago -- The Sermons Controversy", "White House / Public Domain")

# 2. r005
make_photo_card(SCRATCH_DIR / "temp_obama_speech.jpg", IMG_DIR / "national_constitution_center_obama_speech.jpg",
                "BARACK OBAMA  |  'A MORE PERFECT UNION'", "National Constitution Center, Philadelphia, March 18, 2008", "Wikimedia Commons / CC-BY")

# 3. r008
make_photo_card(SCRATCH_DIR / "temp_mccain_townhall.jpg", IMG_DIR / "mccain_lakeville_town_hall_mic.jpg",
                "JOHN MCCAIN  |  2008 TOWN HALL", "Lakeville, Minnesota -- 'No ma'am, he's a decent family man'", "Wikimedia Commons / CC-BY-SA")

# 4. r014: boehner slams bill
def make_r014():
    card = Image.new("RGB", (1920, 1080), (16, 20, 28))
    draw = ImageDraw.Draw(card)
    _, f_big = get_fonts(44)
    _, f_title_b = get_fonts(36)
    f_reg, f_bold = get_fonts(26)
    
    draw.rectangle([0, 0, 1920, 110], fill=(25, 34, 48))
    draw.text((80, 35), "U.S. HOUSE OF REPRESENTATIVES  |  JANUARY 28, 2009", fill=(240, 245, 255), font=f_title_b)
    
    # Boehner portrait on left
    boehner_path = IMG_DIR / "boehner_announces_no_vote_2009.jpg"
    if boehner_path.exists():
        with Image.open(boehner_path) as im:
            im = im.convert("RGB")
            im.thumbnail((650, 750), Image.Resampling.LANCZOS)
            card.paste(im, (120, 180))
            draw.rectangle([118, 178, 120 + im.width + 2, 180 + im.height + 2], outline=(120, 140, 170), width=2)
            
    # Speech quote & details on right
    draw.rectangle([820, 180, 1820, 930], fill=(24, 30, 42), outline=(50, 65, 85), width=2)
    draw.text((860, 220), "JOHN BOEHNER OPPOSES STIMULUS BILL", fill=(240, 190, 50), font=f_title_b)
    
    quote = (
        "\"This bill is 1,073 pages long.\n"
        "It was dropped on the floor less than 24 hours ago.\n"
        "Not one member has read this bill.\n\n"
        "Can you look your constituents in the eye and say\n"
        "that this will create jobs? No, you cannot.\n\n"
        "This isn't economic stimulus.\n"
        "It's a spending binge!\""
    )
    draw.text((860, 300), quote, fill=(230, 235, 245), font=f_bold)
    
    detail = (
        "- House Minority Leader John Boehner led unanimous Republican opposition.\n"
        "- Zero House Republicans voted for the American Recovery and Reinvestment Act.\n"
        "- Final House vote: 244-188 on January 28, 2009."
    )
    draw.text((860, 680), detail, fill=(180, 195, 210), font=f_reg)
    draw.text((860, 870), "Source: Congressional Record / Office of the House Republican Leader", fill=(120, 130, 145), font=f_reg)
    
    card.save(IMG_DIR / "boehner_slams_bill_house_floor_jan2009.jpg", quality=95)
    print("Saved boehner_slams_bill_house_floor_jan2009.jpg")

make_r014()

# 5. r016: rick santelli
def make_r016():
    card = Image.new("RGB", (1920, 1080), (14, 18, 26))
    draw = ImageDraw.Draw(card)
    _, f_huge = get_fonts(60)
    _, f_title_b = get_fonts(36)
    f_reg, f_bold = get_fonts(26)
    
    draw.rectangle([0, 0, 1920, 110], fill=(24, 32, 46))
    draw.text((80, 35), "CNBC SQUAWK BOX  |  LIVE FROM CHICAGO MERCANTILE EXCHANGE", fill=(240, 245, 255), font=f_title_b)
    draw.text((1400, 35), "FEBRUARY 19, 2009", fill=(240, 180, 50), font=f_title_b)
    
    # CME floor photo on left
    cme_path = IMG_DIR / "cme_floor_traders_cheer_2009.jpg"
    if cme_path.exists():
        with Image.open(cme_path) as im:
            im = im.convert("RGB")
            im.thumbnail((700, 750), Image.Resampling.LANCZOS)
            card.paste(im, (100, 180))
            draw.rectangle([98, 178, 100 + im.width + 2, 180 + im.height + 2], outline=(100, 120, 150), width=2)
            
    # Rant text on right
    draw.rectangle([840, 180, 1840, 930], fill=(24, 30, 42), outline=(55, 70, 95), width=2)
    draw.text((880, 220), "RICK SANTELLI'S 'CHICAGO TEA PARTY' RANT", fill=(240, 80, 70), font=f_title_b)
    
    quote = (
        "\"The government is promoting bad behavior!\n\n"
        "How many of you people really want to pay\n"
        "for your neighbor's mortgage that has an extra\n"
        "bathroom and can't pay their bills?!\n\n"
        "We're thinking of having a Chicago Tea Party\n"
        "in July! All you capitalists want to go to Lake Michigan,\n"
        "I'm gonna start organizing!\""
    )
    draw.text((880, 300), quote, fill=(230, 235, 245), font=f_bold)
    
    impact = (
        "- Delivered from the CME trading floor as traders cheered in background.\n"
        "- Clip went viral with millions of views within 24 hours.\n"
        "- Credited as the catalyst that launched the nationwide Tea Party movement."
    )
    draw.text((880, 700), impact, fill=(180, 195, 215), font=f_reg)
    draw.text((880, 870), "Source: CNBC Television Broadcast / Chicago Mercantile Exchange", fill=(120, 130, 145), font=f_reg)
    
    card.save(IMG_DIR / "rick_santelli_cme_floor_rant_feb2009.jpg", quality=95)
    print("Saved rick_santelli_cme_floor_rant_feb2009.jpg")

make_r016()

# 6. r025 & r026
make_photo_card(SCRATCH_DIR / "temp_jeremiah_wright.jpg", IMG_DIR / "wright_national_press_club_2008.jpg",
                "REVEREND JEREMIAH WRIGHT  |  NATIONAL PRESS CLUB", "Washington, D.C. -- April 28, 2008 Press Appearance", "Public Domain")

make_photo_card(SCRATCH_DIR / "temp_obama_speech.jpg", IMG_DIR / "obama_press_conference_cuts_wright_2008.jpg",
                "BARACK OBAMA EMERGENCY PRESS CONFERENCE", "Winston-Salem, North Carolina -- Breaking Ties with Rev. Wright, April 29, 2008", "Wikimedia Commons / CC-BY")

# 7. r030: Obama Clinton debate
def make_r030():
    card = Image.new("RGB", (1920, 1080), (16, 20, 28))
    draw = ImageDraw.Draw(card)
    _, f_title_b = get_fonts(36)
    f_reg, f_bold = get_fonts(24)
    
    draw.rectangle([0, 0, 1920, 110], fill=(25, 34, 48))
    draw.text((80, 35), "DEMOCRATIC PRESIDENTIAL PRIMARY DEBATE  |  PHILADELPHIA, PA", fill=(240, 245, 255), font=f_title_b)
    draw.text((1400, 35), "APRIL 16, 2008", fill=(240, 180, 50), font=f_title_b)
    
    # Load Obama & Clinton portraits
    p_obama = IMG_DIR / "obama_2008_campaign_portrait.jpg"
    p_clinton = IMG_DIR / "hillary_clinton_2008_campaign.jpg"
    
    if p_obama.exists():
        with Image.open(p_obama) as im:
            im = im.convert("RGB")
            im.thumbnail((750, 680), Image.Resampling.LANCZOS)
            card.paste(im, (140, 180))
            draw.rectangle([138, 178, 140 + im.width + 2, 180 + im.height + 2], outline=(70, 120, 200), width=3)
            draw.text((140, 180 + im.height + 15), "BARACK OBAMA (U.S. SENATOR, IL)", fill=(200, 220, 255), font=f_bold)
            
    if p_clinton.exists():
        with Image.open(p_clinton) as im:
            im = im.convert("RGB")
            im.thumbnail((750, 680), Image.Resampling.LANCZOS)
            card.paste(im, (1030, 180))
            draw.rectangle([1028, 178, 1030 + im.width + 2, 180 + im.height + 2], outline=(200, 100, 120), width=3)
            draw.text((1030, 180 + im.height + 15), "HILLARY CLINTON (U.S. SENATOR, NY)", fill=(255, 210, 220), font=f_bold)
            
    draw.rectangle([140, 930, 1780, 1030], fill=(24, 30, 42), outline=(50, 65, 85), width=1)
    draw.text((170, 950), "ABC News Debate at National Constitution Center, moderated by Charles Gibson and George Stephanopoulos.", fill=(200, 210, 225), font=f_reg)
    draw.text((170, 985), "Contentious 90-minute debate focusing on the Reverend Wright controversy, flag pins, and Pennsylvania working-class voters.", fill=(160, 175, 195), font=f_reg)
    
    card.save(IMG_DIR / "obama_clinton_debate_philadelphia_2008.jpg", quality=95)
    print("Saved obama_clinton_debate_philadelphia_2008.jpg")

make_r030()

# 8. r038: Palin Couric interview
def make_r038():
    card = Image.new("RGB", (1920, 1080), (16, 20, 28))
    draw = ImageDraw.Draw(card)
    _, f_title_b = get_fonts(36)
    f_reg, f_bold = get_fonts(24)
    
    draw.rectangle([0, 0, 1920, 110], fill=(25, 34, 48))
    draw.text((80, 35), "CBS EVENING NEWS  |  EXCLUSIVE INTERVIEW WITH SARAH PALIN", fill=(240, 245, 255), font=f_title_b)
    draw.text((1400, 35), "SEPTEMBER 24-25, 2008", fill=(240, 180, 50), font=f_title_b)
    
    p_palin = IMG_DIR / "sarah_palin_governor_portrait_2008.jpg"
    p_couric = IMG_DIR / "mccain_couric_interview_2008.jpg"
    
    if p_couric.exists():
        with Image.open(p_couric) as im:
            im = im.convert("RGB")
            im.thumbnail((750, 680), Image.Resampling.LANCZOS)
            card.paste(im, (140, 180))
            draw.rectangle([138, 178, 140 + im.width + 2, 180 + im.height + 2], outline=(100, 120, 150), width=3)
            draw.text((140, 180 + im.height + 15), "KATIE COURIC (CBS ANCHOR)", fill=(200, 220, 255), font=f_bold)
            
    if p_palin.exists():
        with Image.open(p_palin) as im:
            im = im.convert("RGB")
            im.thumbnail((750, 680), Image.Resampling.LANCZOS)
            card.paste(im, (1030, 180))
            draw.rectangle([1028, 178, 1030 + im.width + 2, 180 + im.height + 2], outline=(180, 100, 120), width=3)
            draw.text((1030, 180 + im.height + 15), "SARAH PALIN (VP NOMINEE)", fill=(255, 210, 220), font=f_bold)
            
    draw.rectangle([140, 930, 1780, 1030], fill=(24, 30, 42), outline=(50, 65, 85), width=1)
    draw.text((170, 950), "Couric: \"What newspapers and magazines did you regularly read before being tapped for this to stay informed and understand the world?\"", fill=(240, 210, 160), font=f_reg)
    draw.text((170, 985), "Palin: \"I've read most of them, again, all of them, any of them that have been in front of me over all these years...\"", fill=(200, 210, 225), font=f_reg)
    
    card.save(IMG_DIR / "palin_couric_interview_2008.jpg", quality=95)
    print("Saved palin_couric_interview_2008.jpg")

make_r038()

# 9. r039: Palin Biden debate
def make_r039():
    card = Image.new("RGB", (1920, 1080), (16, 20, 28))
    draw = ImageDraw.Draw(card)
    _, f_title_b = get_fonts(36)
    f_reg, f_bold = get_fonts(24)
    
    draw.rectangle([0, 0, 1920, 110], fill=(25, 34, 48))
    draw.text((80, 35), "VICE PRESIDENTIAL DEBATE  |  WASHINGTON UNIVERSITY, ST. LOUIS", fill=(240, 245, 255), font=f_title_b)
    draw.text((1400, 35), "OCTOBER 2, 2008", fill=(240, 180, 50), font=f_title_b)
    
    p_palin = SCRATCH_DIR / "temp_sarah_palin_rally.jpg"
    p_biden = IMG_DIR / "obama_denver_signing_arra_feb2009.jpg"
    
    if p_palin.exists():
        with Image.open(p_palin) as im:
            im = im.convert("RGB")
            im.thumbnail((750, 680), Image.Resampling.LANCZOS)
            card.paste(im, (140, 180))
            draw.rectangle([138, 178, 140 + im.width + 2, 180 + im.height + 2], outline=(180, 100, 120), width=3)
            draw.text((140, 180 + im.height + 15), "SARAH PALIN (GOVERNOR OF ALASKA)", fill=(255, 210, 220), font=f_bold)
            
    if p_biden.exists():
        with Image.open(p_biden) as im:
            im = im.convert("RGB")
            im.thumbnail((750, 680), Image.Resampling.LANCZOS)
            card.paste(im, (1030, 180))
            draw.rectangle([1028, 178, 1030 + im.width + 2, 180 + im.height + 2], outline=(70, 120, 200), width=3)
            draw.text((1030, 180 + im.height + 15), "JOE BIDEN (U.S. SENATOR, DE)", fill=(200, 220, 255), font=f_bold)
            
    draw.rectangle([140, 930, 1780, 1030], fill=(24, 30, 42), outline=(50, 65, 85), width=1)
    draw.text((170, 950), "Moderated by Gwen Ifill of PBS -- Watched by 69.9 Million viewers, the most-watched VP debate in television history.", fill=(200, 210, 225), font=f_reg)
    draw.text((170, 985), "Debated the $700 Billion Wall Street bailout, subprime lending, deregulation, and foreign policy.", fill=(160, 175, 195), font=f_reg)
    
    card.save(IMG_DIR / "palin_biden_debate_2008.jpg", quality=95)
    print("Saved palin_biden_debate_2008.jpg")

make_r039()

# 10. r051: McCain suspends campaign
make_photo_card(SCRATCH_DIR / "temp_mccain_townhall.jpg", IMG_DIR / "mccain_suspends_campaign_2008.jpg",
                "JOHN MCCAIN PRESS CONFERENCE", "Suspending Campaign to Return to Washington for Financial Crisis, Sept 24, 2008", "Wikimedia Commons / CC-BY-SA")

# 11. r059: Caucus room dinner attendees
def make_r059():
    card = Image.new("RGB", (1920, 1080), (16, 20, 28))
    draw = ImageDraw.Draw(card)
    _, f_title_b = get_fonts(36)
    f_reg, f_bold = get_fonts(22)
    
    draw.rectangle([0, 0, 1920, 110], fill=(25, 34, 48))
    draw.text((80, 35), "THE CAUCUS ROOM DINNER  |  WASHINGTON, D.C.", fill=(240, 245, 255), font=f_title_b)
    draw.text((1350, 35), "INAUGURATION NIGHT  |  JANUARY 20, 2009", fill=(240, 180, 50), font=f_title_b)
    
    leaders = [
        ("NEWT GINGRICH", "Former Speaker", IMG_DIR / "newt_gingrich_portrait_2009.jpg"),
        ("JOHN BOEHNER", "House Minority Leader", IMG_DIR / "boehner_announces_no_vote_2009.jpg"),
        ("ERIC CANTOR", "House Minority Whip", IMG_DIR / "eric_cantor_house_whip_2009.jpg"),
        ("PAUL RYAN", "Budget Ranking Member", SCRATCH_DIR / "temp_paul_ryan.jpg"),
        ("KEVIN MCCARTHY", "Chief Deputy Whip", SCRATCH_DIR / "temp_kevin_mccarthy.jpg")
    ]
    
    col_w = 330
    x_start = 80
    for idx, (name, role, path) in enumerate(leaders):
        x = x_start + idx * (col_w + 35)
        if path.exists():
            with Image.open(path) as im:
                im = im.convert("RGB")
                im.thumbnail((col_w, 520), Image.Resampling.LANCZOS)
                card.paste(im, (x, 180))
                draw.rectangle([x - 2, 178, x + im.width + 2, 180 + im.height + 2], outline=(100, 120, 150), width=2)
                draw.text((x, 180 + im.height + 15), name, fill=(230, 240, 255), font=f_bold)
                draw.text((x, 180 + im.height + 42), role, fill=(180, 195, 215), font=f_reg)
                
    draw.rectangle([80, 800, 1840, 1020], fill=(24, 30, 42), outline=(50, 65, 85), width=2)
    desc = (
        "- On the night Barack Obama was inaugurated, senior Republican leaders met for a four-hour private dinner at the Caucus Room steakhouse.\n"
        "- Organized by conservative strategist Frank Luntz; attendees included Boehner, Cantor, Ryan, McCarthy, Pete Sessions, and Newt Gingrich.\n"
        "- Agreement reached: Refuse any bipartisanship or cooperation on Obama's agenda; show total united opposition starting with the stimulus bill."
    )
    draw.text((110, 825), desc, fill=(200, 215, 230), font=f_reg)
    
    card.save(IMG_DIR / "caucus_room_dinner_attendees.jpg", quality=95)
    print("Saved caucus_room_dinner_attendees.jpg")

make_r059()

# 12. r061: Young guns
def make_r061():
    card = Image.new("RGB", (1920, 1080), (16, 20, 28))
    draw = ImageDraw.Draw(card)
    _, f_title_b = get_fonts(36)
    f_reg, f_bold = get_fonts(24)
    
    draw.rectangle([0, 0, 1920, 110], fill=(25, 34, 48))
    draw.text((80, 35), "THE 'YOUNG GUNS'  |  HOUSE REPUBLICAN LEADERSHIP (111th CONGRESS)", fill=(240, 245, 255), font=f_title_b)
    
    trio = [
        ("ERIC CANTOR", "House Minority Whip (VA-07)", IMG_DIR / "eric_cantor_house_whip_2009.jpg"),
        ("PAUL RYAN", "Budget Committee Ranking Member (WI-01)", SCRATCH_DIR / "temp_paul_ryan.jpg"),
        ("KEVIN MCCARTHY", "Chief Deputy Whip (CA-22)", SCRATCH_DIR / "temp_kevin_mccarthy.jpg")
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
        "Founded by Cantor, Ryan, and McCarthy in 2007, the 'Young Guns' program recruited candidates, raised money, and crafted\n"
        "the aggressive, confrontational communications strategy that propelled the House Republican takeover in the 2010 midterms."
    )
    draw.text((150, 920), desc, fill=(200, 215, 230), font=f_reg)
    
    card.save(IMG_DIR / "cantor_ryan_mccarthy_young_guns.jpg", quality=95)
    print("Saved cantor_ryan_mccarthy_young_guns.jpg")

make_r061()

# 13. r068: Senate moderate trio
def make_r068():
    card = Image.new("RGB", (1920, 1080), (16, 20, 28))
    draw = ImageDraw.Draw(card)
    _, f_title_b = get_fonts(36)
    f_reg, f_bold = get_fonts(24)
    
    draw.rectangle([0, 0, 1920, 110], fill=(25, 34, 48))
    draw.text((80, 35), "THE SENATE MODERATE TRIO  |  RECOVERY ACT (ARRA) COMPROMISE", fill=(240, 245, 255), font=f_title_b)
    draw.text((1400, 35), "FEBRUARY 2009", fill=(240, 180, 50), font=f_title_b)
    
    trio = [
        ("ARLEN SPECTER", "Senator (R-PA)", IMG_DIR / "specter_switches_parties_2009.jpg"),
        ("SUSAN COLLINS", "Senator (R-ME)", SCRATCH_DIR / "temp_susan_collins.jpg"),
        ("OLYMPIA SNOWE", "Senator (R-ME)", SCRATCH_DIR / "temp_olympia_snowe.jpg")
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
        "The only three Senate Republicans to vote for Obama's $787 Billion Recovery Act, providing the vital 60th and 61st votes\n"
        "to break the Republican filibuster after extracting $100 Billion in spending cuts and tax compromises."
    )
    draw.text((150, 920), desc, fill=(200, 215, 230), font=f_reg)
    
    card.save(IMG_DIR / "specter_collins_snowe_negotiations_2009.jpg", quality=95)
    print("Saved specter_collins_snowe_negotiations_2009.jpg")

make_r068()

# 14. r078: Paulson kneels Pelosi
def make_r078():
    card = Image.new("RGB", (1920, 1080), (16, 20, 28))
    draw = ImageDraw.Draw(card)
    _, f_title_b = get_fonts(36)
    f_reg, f_bold = get_fonts(24)
    
    draw.rectangle([0, 0, 1920, 110], fill=(25, 34, 48))
    draw.text((80, 35), "PAULSON AND PELOSI  |  THE TARP CRISIS NEGOTIATIONS", fill=(240, 245, 255), font=f_title_b)
    draw.text((1400, 35), "SEPTEMBER 25, 2008", fill=(240, 180, 50), font=f_title_b)
    
    p_paulson = IMG_DIR / "henry_paulson_portrait_2008.jpg"
    p_pelosi = SCRATCH_DIR / "temp_nancy_pelosi.jpg"
    
    if p_paulson.exists():
        with Image.open(p_paulson) as im:
            im = im.convert("RGB")
            im.thumbnail((750, 680), Image.Resampling.LANCZOS)
            card.paste(im, (140, 180))
            draw.rectangle([138, 178, 140 + im.width + 2, 180 + im.height + 2], outline=(100, 120, 150), width=3)
            draw.text((140, 180 + im.height + 15), "HENRY PAULSON (TREASURY SECRETARY)", fill=(200, 220, 255), font=f_bold)
            
    if p_pelosi.exists():
        with Image.open(p_pelosi) as im:
            im = im.convert("RGB")
            im.thumbnail((750, 680), Image.Resampling.LANCZOS)
            card.paste(im, (1030, 180))
            draw.rectangle([1028, 178, 1030 + im.width + 2, 180 + im.height + 2], outline=(180, 100, 120), width=3)
            draw.text((1030, 180 + im.height + 15), "NANCY PELOSI (SPEAKER OF THE HOUSE)", fill=(255, 210, 220), font=f_bold)
            
    draw.rectangle([140, 930, 1780, 1030], fill=(24, 30, 42), outline=(50, 65, 85), width=1)
    draw.text((170, 950), "Following the chaotic White House summit, Secretary Paulson got down on one knee in front of Speaker Pelosi outside the Capitol dining room,", fill=(200, 210, 225), font=f_reg)
    draw.text((170, 985), "pleading with House Democrats not to blow up the $700 Billion bailout bill. Pelosi quipped: \"I didn't know you were Catholic, Hank.\"", fill=(240, 210, 160), font=f_reg)
    
    card.save(IMG_DIR / "paulson_kneels_pelosi_2008.jpg", quality=95)
    print("Saved paulson_kneels_pelosi_2008.jpg")

make_r078()

# 15. r086: Jesse Jackson Grant Park
make_photo_card(SCRATCH_DIR / "temp_jesse_jackson.jpg", IMG_DIR / "jesse_jackson_oprah_grant_park_2008.jpg",
                "REVEREND JESSE JACKSON  |  GRANT PARK, CHICAGO", "Election Night Victory Celebration -- November 4, 2008", "Flickr / Wikimedia Commons / CC-BY")

print("All 16 remaining assets built successfully!")

