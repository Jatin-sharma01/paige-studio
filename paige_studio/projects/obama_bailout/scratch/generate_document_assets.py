import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

PROJ_DIR = Path("paige_studio/projects/obama_bailout")
DOCS_DIR = PROJ_DIR / "assets" / "documents"
IMG_DIR = PROJ_DIR / "assets" / "images"
DOCS_DIR.mkdir(parents=True, exist_ok=True)
IMG_DIR.mkdir(parents=True, exist_ok=True)

# Helper for font loading
def get_fonts(size):
    try:
        font_reg = ImageFont.truetype("arial.ttf", size)
        font_bold = ImageFont.truetype("arialbd.ttf", size)
    except Exception:
        font_reg = ImageFont.load_default()
        font_bold = font_reg
    return font_reg, font_bold

# 1. r011: paulson_draft_section8_doc
def make_r011():
    img = Image.new("RGB", (1920, 1080), (250, 249, 245))
    draw = ImageDraw.Draw(img)
    f_title, f_title_b = get_fonts(36)
    f_sub, f_sub_b = get_fonts(24)
    f_body, f_body_b = get_fonts(22)
    f_mono, _ = get_fonts(20)
    
    # Document border
    draw.rectangle([200, 60, 1720, 1020], outline=(200, 195, 185), width=2, fill=(255, 255, 255))
    draw.rectangle([240, 100, 1680, 140], fill=(235, 240, 248))
    
    draw.text((260, 108), "LEGISLATIVE PROPOSAL FOR TREASURY AUTHORITY TO PURCHASE MORTGAGE-RELATED ASSETS", fill=(30, 40, 60), font=f_sub_b)
    draw.text((260, 170), "DEPARTMENT OF THE TREASURY -- SEPTEMBER 20, 2008", fill=(100, 100, 100), font=f_sub)
    
    draw.line([260, 210, 1660, 210], fill=(180, 180, 180), width=1)
    
    body_text_1 = (
        "Sec. 1. Short Title.\n"
        "This Act may be cited as the 'Emergency Economic Stabilization Act of 2008'.\n\n"
        "Sec. 2. Purchases of Mortgage-Related Assets.\n"
        "The Secretary is authorized to purchase, and to make and fund commitments to purchase, on such terms and conditions\n"
        "as determined by the Secretary, mortgage-related assets from any financial institution having its headquarters in the\n"
        "United States, up to a maximum aggregate amount of $700,000,000,000 outstanding at any one time...\n"
    )
    draw.text((260, 240), body_text_1, fill=(50, 50, 50), font=f_body)
    
    # Highlight Section 8
    draw.rectangle([250, 480, 1670, 780], fill=(255, 250, 205), outline=(220, 180, 60), width=2)
    draw.text((280, 500), "Sec. 8. Review.", fill=(180, 30, 30), font=f_title_b)
    
    sec8_text = (
        "\"Decisions by the Secretary pursuant to the authority of this Act\n"
        "are non-reviewable and committed to agency discretion,\n"
        "and may not be reviewed by any court of law\n"
        "or any administrative agency.\""
    )
    f_large, f_large_b = get_fonts(34)
    draw.text((320, 560), sec8_text, fill=(150, 10, 10), font=f_large_b)
    
    note_text = "The 3-page Paulson legislative submission to Congress, September 20, 2008 -- The non-reviewable authority clause"
    draw.text((260, 830), note_text, fill=(80, 80, 80), font=f_sub)
    draw.text((260, 870), "Source: U.S. Department of the Treasury Draft Legislative Text (Sept 20, 2008)", fill=(120, 120, 120), font=f_body)
    
    out = DOCS_DIR / "paulson_draft_section8_doc.jpg"
    img.save(out, quality=95)
    print("Saved", out)

# 2. r012: nyse_dow_drop_777_sept29_2008
def make_r012():
    img = Image.new("RGB", (1920, 1080), (10, 14, 20))
    draw = ImageDraw.Draw(img)
    _, f_huge = get_fonts(84)
    _, f_big = get_fonts(48)
    f_reg, f_bold = get_fonts(28)
    
    # Header
    draw.rectangle([0, 0, 1920, 110], fill=(20, 25, 35))
    draw.text((60, 35), "NEW YORK STOCK EXCHANGE  |  MARKET CLOSE  |  SEPTEMBER 29, 2008", fill=(200, 210, 225), font=f_bold)
    
    # Dow Jones Box
    draw.rectangle([100, 180, 1820, 620], fill=(25, 15, 20), outline=(180, 30, 40), width=3)
    
    draw.text((150, 220), "DOW JONES INDUSTRIAL AVERAGE", fill=(220, 220, 220), font=f_big)
    draw.text((150, 310), "10,365.45", fill=(255, 255, 255), font=f_huge)
    
    # Red drop badge
    draw.rectangle([150, 460, 950, 560], fill=(200, 25, 35))
    draw.text((180, 475), "-777.68  (-6.98%)", fill=(255, 255, 255), font=f_huge)
    
    draw.text((1050, 330), "LARGEST SINGLE-DAY POINT DROP IN HISTORY", fill=(240, 180, 40), font=f_bold)
    draw.text((1050, 390), "Triggered by House rejection of $700B TARP bill (205-228)", fill=(200, 200, 200), font=f_reg)
    draw.text((1050, 450), "S&P 500: -8.79%  |  NASDAQ: -9.14%", fill=(180, 180, 180), font=f_reg)
    draw.text((1050, 510), "$1.2 Trillion in market value erased in 6.5 hours", fill=(220, 70, 70), font=f_bold)
    
    # Market statistics bar
    draw.rectangle([100, 680, 1820, 980], fill=(18, 22, 30), outline=(40, 50, 65), width=2)
    draw.text((150, 720), "MARKET IMPACT -- SEPTEMBER 29, 2008", fill=(140, 160, 190), font=f_bold)
    draw.text((150, 780), "Opening: 11,143.13       Session High: 11,143.13       Session Low: 10,356.55       Close: 10,365.45", fill=(220, 220, 220), font=f_reg)
    draw.text((150, 840), "NYSE Volume: 3.2 Billion Shares  |  Credit markets completely seized  |  Libor spread hits record peak", fill=(180, 180, 180), font=f_reg)
    draw.text((150, 900), "Source: New York Stock Exchange / Dow Jones Market Data", fill=(120, 130, 140), font=f_reg)
    
    out = IMG_DIR / "nyse_dow_drop_777_sept29_2008.jpg"
    img.save(out, quality=95)
    print("Saved", out)

# 3. r042: reserve_primary_fund_broke_buck_2008
def make_r042():
    img = Image.new("RGB", (1920, 1080), (248, 248, 250))
    draw = ImageDraw.Draw(img)
    _, f_title_b = get_fonts(38)
    _, f_sub_b = get_fonts(26)
    f_body, f_body_b = get_fonts(22)
    f_big, f_big_b = get_fonts(44)
    
    draw.rectangle([120, 80, 1800, 1000], fill=(255, 255, 255), outline=(210, 215, 225), width=2)
    
    # Header
    draw.rectangle([120, 80, 1800, 180], fill=(20, 35, 60))
    draw.text((160, 110), "FINANCIAL CRISIS BULLETIN  |  MONEY MARKET FUNDS  |  SEPTEMBER 16, 2008", fill=(255, 255, 255), font=f_sub_b)
    
    draw.text((160, 220), "THE RESERVE PRIMARY FUND 'BREAKS THE BUCK'", fill=(180, 20, 20), font=f_title_b)
    draw.text((160, 280), "First money market fund to break the $1.00 net asset value in 14 years following Lehman collapse", fill=(80, 80, 80), font=f_body)
    
    draw.line([160, 330, 1760, 330], fill=(220, 220, 220), width=1)
    
    # Metric cards
    draw.rectangle([160, 360, 920, 560], fill=(255, 240, 240), outline=(220, 80, 80), width=2)
    draw.text((190, 385), "RESERVE PRIMARY FUND NAV", fill=(120, 30, 30), font=f_sub_b)
    draw.text((190, 435), "$0.97 per share", fill=(200, 15, 15), font=f_big_b)
    draw.text((190, 505), "Normal guaranteed floor: $1.0000 -- Erased $785M Lehman paper", fill=(80, 40, 40), font=f_body)
    
    draw.rectangle([960, 360, 1760, 560], fill=(245, 248, 255), outline=(70, 120, 200), width=2)
    draw.text((990, 385), "RUN ON MONEY MARKET SYSTEM", fill=(20, 50, 110), font=f_sub_b)
    draw.text((990, 435), "$144.5 Billion Withdrawn", fill=(20, 60, 160), font=f_big_b)
    draw.text((990, 505), "Withdrawn by institutional investors in 48 hours, freezing commercial paper", fill=(50, 70, 100), font=f_body)
    
    # Timeline
    sec_text = (
        "KEY EVENTS (SEPTEMBER 15-19, 2008):\n"
        "- Monday, Sept 15: Lehman Brothers declares bankruptcy; Reserve holds $785M in Lehman commercial paper.\n"
        "- Tuesday, Sept 16, 4:00 PM: Fund board lowers Net Asset Value (NAV) to $0.97 per share.\n"
        "- Wednesday, Sept 17: Redemption requests overwhelm fund; Treasury Secretary Paulson and Fed Chairman\n"
        "  Bernanke meet President Bush in Oval Office warning the short-term funding market is seizing up.\n"
        "- Friday, Sept 19: Treasury uses Exchange Stabilization Fund to guarantee all money market deposits up to $3.4T."
    )
    draw.rectangle([160, 600, 1760, 880], fill=(248, 250, 252), outline=(200, 210, 220), width=1)
    draw.text((190, 630), sec_text, fill=(40, 40, 40), font=f_body)
    
    draw.text((160, 920), "Source: U.S. Securities and Exchange Commission (SEC) Release & Reserve Management Company", fill=(120, 120, 120), font=f_body)
    
    out = DOCS_DIR / "reserve_primary_fund_broke_buck_2008.jpg"
    img.save(out, quality=95)
    print("Saved", out)

# 4. r046: house_tarp_vote_fails_2008
def make_r046():
    img = Image.new("RGB", (1920, 1080), (12, 16, 22))
    draw = ImageDraw.Draw(img)
    _, f_huge = get_fonts(90)
    _, f_big = get_fonts(52)
    f_reg, f_bold = get_fonts(30)
    
    # Electronic Board Title Bar
    draw.rectangle([0, 0, 1920, 120], fill=(25, 32, 45))
    draw.text((80, 40), "U.S. HOUSE OF REPRESENTATIVES  --  ROLL CALL NO. 674", fill=(230, 235, 245), font=f_bold)
    draw.text((1350, 40), "SEPTEMBER 29, 2008  |  1:50 PM", fill=(180, 190, 205), font=f_bold)
    
    draw.text((80, 160), "H.R. 3997: EMERGENCY ECONOMIC STABILIZATION ACT OF 2008 (TARP)", fill=(240, 200, 60), font=f_big)
    
    # Board Tally Screen
    draw.rectangle([80, 250, 1840, 680], fill=(18, 22, 32), outline=(80, 90, 110), width=3)
    
    # Big Results
    draw.rectangle([120, 290, 940, 520], fill=(25, 55, 35), outline=(60, 140, 80), width=2)
    draw.text((160, 320), "YEA", fill=(140, 230, 150), font=f_big)
    draw.text((160, 390), "205", fill=(255, 255, 255), font=f_huge)
    draw.text((450, 340), "Democrats: 140\nRepublicans: 65", fill=(200, 240, 210), font=f_bold)
    
    draw.rectangle([980, 290, 1800, 520], fill=(65, 25, 30), outline=(180, 50, 60), width=2)
    draw.text((1020, 320), "NAY", fill=(255, 140, 140), font=f_big)
    draw.text((1020, 390), "228", fill=(255, 255, 255), font=f_huge)
    draw.text((1310, 340), "Democrats: 95\nRepublicans: 133", fill=(255, 200, 200), font=f_bold)
    
    # Failure banner
    draw.rectangle([120, 560, 1800, 640], fill=(190, 25, 35))
    draw.text((750, 575), "FAILED  (205 - 228)", fill=(255, 255, 255), font=f_big)
    
    # Context note box
    draw.rectangle([80, 720, 1840, 980], fill=(22, 28, 40), outline=(60, 70, 90), width=2)
    draw.text((120, 750), "PARTY BREAKDOWN & REACTION", fill=(200, 210, 230), font=f_bold)
    breakdown_text = (
        "- House Republicans voted overwhelmingly NO: 133 against vs 65 in favor (67% opposition)\n"
        "- House Democrats voted YES: 140 in favor vs 95 against (60% support)\n"
        "- Result: $700 Billion Troubled Asset Relief Program rejected on initial vote.\n"
        "- Within minutes of the gavel falling, the Dow Jones plunged 777 points in panic."
    )
    draw.text((120, 800), breakdown_text, fill=(180, 190, 200), font=f_reg)
    
    out = IMG_DIR / "house_tarp_vote_fails_2008.jpg"
    img.save(out, quality=95)
    print("Saved", out)

# 5. r047: house_tarp_vote_passes_2008
def make_r047():
    img = Image.new("RGB", (1920, 1080), (12, 16, 22))
    draw = ImageDraw.Draw(img)
    _, f_huge = get_fonts(90)
    _, f_big = get_fonts(52)
    f_reg, f_bold = get_fonts(30)
    
    draw.rectangle([0, 0, 1920, 120], fill=(25, 32, 45))
    draw.text((80, 40), "U.S. HOUSE OF REPRESENTATIVES  --  ROLL CALL NO. 681", fill=(230, 235, 245), font=f_bold)
    draw.text((1350, 40), "OCTOBER 3, 2008  |  1:22 PM", fill=(180, 190, 205), font=f_bold)
    
    draw.text((80, 160), "H.R. 1424: EMERGENCY ECONOMIC STABILIZATION ACT OF 2008 (REVISED TARP)", fill=(100, 220, 120), font=f_big)
    
    draw.rectangle([80, 250, 1840, 680], fill=(18, 22, 32), outline=(80, 90, 110), width=3)
    
    draw.rectangle([120, 290, 940, 520], fill=(20, 65, 35), outline=(40, 160, 70), width=2)
    draw.text((160, 320), "YEA", fill=(140, 240, 150), font=f_big)
    draw.text((160, 390), "263", fill=(255, 255, 255), font=f_huge)
    draw.text((450, 340), "Democrats: 172\nRepublicans: 91", fill=(200, 255, 210), font=f_bold)
    
    draw.rectangle([980, 290, 1800, 520], fill=(60, 25, 30), outline=(150, 50, 60), width=2)
    draw.text((1020, 320), "NAY", fill=(255, 140, 140), font=f_big)
    draw.text((1020, 390), "171", fill=(255, 255, 255), font=f_huge)
    draw.text((1310, 340), "Democrats: 63\nRepublicans: 108", fill=(255, 200, 200), font=f_bold)
    
    draw.rectangle([120, 560, 1800, 640], fill=(25, 140, 50))
    draw.text((750, 575), "PASSED  (263 - 171)", fill=(255, 255, 255), font=f_big)
    
    draw.rectangle([80, 720, 1840, 980], fill=(22, 28, 40), outline=(60, 70, 90), width=2)
    draw.text((120, 750), "CHANGES FROM SEPT 29 VOTE", fill=(200, 210, 230), font=f_bold)
    changes_text = (
        "- 33 Democrats and 26 Republicans flipped their votes from NAY to YEA.\n"
        "- Added sweeteners: FDIC insurance raised from $100k to $250k, mental health parity, and tax breaks.\n"
        "- Passed Senate 74-25 on Oct 1; signed into law by President George W. Bush within two hours of House passage.\n"
        "- Authorized $700 Billion to purchase troubled assets and inject direct capital into major US banks."
    )
    draw.text((120, 800), changes_text, fill=(180, 190, 200), font=f_reg)
    
    out = IMG_DIR / "house_tarp_vote_passes_2008.jpg"
    img.save(out, quality=95)
    print("Saved", out)

# 6. r070: bush_2008_stimulus_check
def make_r070():
    img = Image.new("RGB", (1920, 1080), (242, 244, 248))
    draw = ImageDraw.Draw(img)
    _, f_title_b = get_fonts(36)
    _, f_sub_b = get_fonts(24)
    f_reg, f_bold = get_fonts(22)
    f_mono, _ = get_fonts(26)
    
    # Check background (green Treasury pattern)
    draw.rectangle([150, 140, 1770, 940], fill=(240, 248, 242), outline=(160, 185, 170), width=3)
    draw.rectangle([180, 170, 1740, 910], fill=(245, 252, 246), outline=(200, 220, 205), width=1)
    
    # Check Header
    draw.text((220, 200), "United States Treasury", fill=(20, 60, 40), font=f_title_b)
    draw.text((220, 255), "PHILADELPHIA, PENNSYLVANIA", fill=(60, 90, 70), font=f_sub_b)
    draw.text((1350, 200), "CHECK NO. 2008-0518", fill=(50, 50, 50), font=f_mono)
    draw.text((1350, 240), "DATE: MAY 02, 2008", fill=(50, 50, 50), font=f_mono)
    
    draw.line([220, 310, 1700, 310], fill=(160, 190, 170), width=2)
    
    # Pay to the order of
    draw.text((220, 360), "PAY TO THE", fill=(70, 80, 70), font=f_bold)
    draw.text((220, 390), "ORDER OF", fill=(70, 80, 70), font=f_bold)
    
    draw.rectangle([380, 360, 1260, 440], fill=(255, 255, 255), outline=(180, 200, 185), width=1)
    draw.text((410, 385), "JOHN & JANE TAXPAYER", fill=(20, 20, 20), font=f_mono)
    
    # Amount box
    draw.rectangle([1320, 360, 1700, 440], fill=(230, 245, 235), outline=(120, 170, 130), width=2)
    draw.text((1350, 385), "$1,200.00", fill=(20, 90, 40), font=f_title_b)
    
    # Written amount line
    draw.text((220, 480), "ONE THOUSAND TWO HUNDRED AND 00/100 DOLLARS", fill=(30, 30, 30), font=f_mono)
    draw.line([220, 520, 1700, 520], fill=(160, 190, 170), width=1)
    
    # Memo
    draw.text((220, 570), "MEMO: ECONOMIC STIMULUS ACT OF 2008 (TAX REBATE)", fill=(30, 70, 45), font=f_bold)
    draw.text((220, 620), "President George W. Bush Economic Stimulus Payment -- Up to $600 single / $1,200 married", fill=(80, 90, 80), font=f_reg)
    
    # MICR line
    draw.text((250, 760), "C 031000053 C    000123456789 A    20080502", fill=(40, 50, 45), font=f_mono)
    
    # Descriptive caption below check
    draw.text((220, 840), "The 2008 Bush Stimulus Check mailed to over 130 million Americans under the Economic Stimulus Act of 2008 ($152 Billion total)", fill=(80, 80, 80), font=f_reg)
    
    out = DOCS_DIR / "bush_2008_stimulus_check.jpg"
    img.save(out, quality=95)
    print("Saved", out)

# 7. r071: withholding_table_irs_2009
def make_r071():
    img = Image.new("RGB", (1920, 1080), (250, 250, 252))
    draw = ImageDraw.Draw(img)
    _, f_title_b = get_fonts(34)
    _, f_sub_b = get_fonts(24)
    f_reg, f_bold = get_fonts(20)
    f_mono, _ = get_fonts(19)
    
    draw.rectangle([140, 60, 1780, 1020], fill=(255, 255, 255), outline=(200, 205, 215), width=2)
    
    draw.rectangle([140, 60, 1780, 160], fill=(240, 243, 248))
    draw.text((180, 85), "INTERNAL REVENUE SERVICE  |  NOTICE 1036 (REV. FEBRUARY 2009)", fill=(20, 40, 70), font=f_sub_b)
    draw.text((180, 120), "EARLY RELEASE COPIES OF THE 2009 PERCENTAGE METHOD TABLES FOR INCOME TAX WITHHOLDING", fill=(70, 70, 70), font=f_reg)
    
    draw.text((180, 190), "IMPLEMENTATION OF THE 'MAKING WORK PAY' TAX CREDIT (ARRA 2009)", fill=(180, 30, 30), font=f_title_b)
    
    expl_text = (
        "The American Recovery and Reinvestment Act of 2009 provides a refundable tax credit of up to $400 for working individuals\n"
        "and up to $800 for married couples filing jointly. Employers were directed to reduce payroll withholding starting April 1, 2009,\n"
        "giving workers roughly $15 to $20 extra per week in their paychecks rather than a lump-sum stimulus check."
    )
    draw.text((180, 250), expl_text, fill=(50, 50, 50), font=f_reg)
    
    # Table Box
    draw.rectangle([180, 370, 1740, 820], fill=(252, 253, 255), outline=(180, 190, 205), width=1)
    
    # Table header
    draw.rectangle([180, 370, 1740, 430], fill=(225, 235, 248))
    draw.text((210, 390), "TABLE 1 -- WEEKLY PAYROLL PERIOD  (SINGLE PERSON / MARRIED)", fill=(20, 40, 80), font=f_bold)
    
    col_heads = "Wage Bracket (Weekly)         The amount of income tax to withhold is:                   Credit Adjustment (Making Work Pay)"
    draw.text((210, 450), col_heads, fill=(40, 50, 70), font=f_bold)
    draw.line([180, 485, 1740, 485], fill=(200, 210, 220), width=1)
    
    rows = [
        ("$0  to  $35 ........................", "$0.00", "Zero withholding"),
        ("$35  to  $190 ....................", "10% of excess over $35", "Reduced by ~$8.00 per week"),
        ("$190  to  $650 ..................", "$15.50 plus 15% of excess over $190", "Reduced by ~$15.40 per week (Max $400 single)"),
        ("$650  to  $1,510 .............", "$84.50 plus 25% of excess over $650", "Reduced by ~$15.40 per week"),
        ("$1,510  to  $3,410 ..........", "$299.50 plus 28% of excess over $1,510", "Phased out above $75,000 AGI ($150,000 married)"),
        ("$3,410  to  $7,370 ..........", "$831.50 plus 33% of excess over $3,410", "No credit applied"),
    ]
    
    y = 510
    for r in rows:
        draw.text((210, y), r[0], fill=(30, 30, 30), font=f_mono)
        draw.text((650, y), r[1], fill=(40, 40, 40), font=f_mono)
        draw.text((1150, y), r[2], fill=(20, 100, 40), font=f_bold)
        y += 48
    
    draw.line([180, 810, 1740, 810], fill=(200, 210, 220), width=1)
    
    draw.text((180, 860), "Strategic Design: Behavioral economists (Cass Sunstein & Peter Orszag) advised Obama to drip the tax cut incrementally into weekly", fill=(60, 60, 60), font=f_reg)
    draw.text((180, 895), "paychecks rather than send a lump-sum check, believing workers would spend it rather than save it. In polls, most Americans never noticed it.", fill=(60, 60, 60), font=f_reg)
    draw.text((180, 950), "Source: Department of the Treasury / Internal Revenue Service, Notice 1036 (Rev. February 2009)", fill=(120, 120, 120), font=f_reg)
    
    out = DOCS_DIR / "withholding_table_irs_2009.jpg"
    img.save(out, quality=95)
    print("Saved", out)

# 8. r079: iowa_state_demographics_2008
def make_r079():
    img = Image.new("RGB", (1920, 1080), (16, 22, 32))
    draw = ImageDraw.Draw(img)
    _, f_huge = get_fonts(70)
    _, f_big = get_fonts(42)
    f_reg, f_bold = get_fonts(26)
    
    draw.rectangle([0, 0, 1920, 110], fill=(24, 32, 48))
    draw.text((80, 35), "2008 IOWA DEMOCRATIC CAUCUS  |  ELECTORATE DEMOGRAPHICS", fill=(230, 240, 255), font=f_bold)
    
    draw.text((80, 150), "THE DEMOGRAPHIC HURDLE FOR BARACK OBAMA", fill=(240, 190, 50), font=f_big)
    draw.text((80, 210), "Can an African-American candidate win in one of the most overwhelmingly white states in America?", fill=(180, 190, 205), font=f_reg)
    
    # Big Bar: 93% White
    draw.rectangle([80, 290, 1840, 480], fill=(22, 28, 42), outline=(50, 65, 90), width=2)
    
    # White bar (93% = width ~1600px)
    draw.rectangle([120, 330, 1560, 430], fill=(70, 130, 210))
    draw.text((150, 355), "WHITE CAUCUS-GOERS: 93%", fill=(255, 255, 255), font=f_big)
    
    # Non-white bar (7%)
    draw.rectangle([1570, 330, 1800, 430], fill=(210, 80, 50))
    draw.text((1590, 365), "NON-WHITE: 7%", fill=(255, 255, 255), font=f_reg)
    
    # Detail stat cards
    draw.rectangle([80, 520, 620, 780], fill=(24, 30, 44), outline=(60, 75, 105), width=2)
    draw.text((110, 550), "IOWA STATE POPULATION", fill=(140, 160, 190), font=f_bold)
    draw.text((110, 600), "94.9% White", fill=(255, 255, 255), font=f_big)
    draw.text((110, 660), "2.5% Black\n3.9% Hispanic\n1.7% Asian", fill=(190, 200, 215), font=f_reg)
    
    draw.rectangle([680, 520, 1220, 780], fill=(24, 30, 44), outline=(60, 75, 105), width=2)
    draw.text((710, 550), "JAN 3, 2008 CAUCUS RESULT", fill=(140, 160, 190), font=f_bold)
    draw.text((710, 600), "Obama Wins (37.6%)", fill=(100, 230, 130), font=f_big)
    draw.text((710, 660), "John Edwards: 29.7%\nHillary Clinton: 29.5%\nBill Richardson: 2.1%", fill=(190, 200, 215), font=f_reg)
    
    draw.rectangle([1280, 520, 1840, 780], fill=(24, 30, 44), outline=(60, 75, 105), width=2)
    draw.text((1310, 550), "THE POLITICAL IMPACT", fill=(140, 160, 190), font=f_bold)
    draw.text((1310, 600), "Proved Electability", fill=(240, 180, 60), font=f_big)
    draw.text((1310, 660), "Demolished the argument that\nwhite voters would not vote\nfor an African-American candidate.", fill=(190, 200, 215), font=f_reg)
    
    draw.rectangle([80, 820, 1840, 980], fill=(20, 26, 38), outline=(50, 60, 80), width=1)
    draw.text((120, 850), "Entrance Poll Analysis: Obama won 35% of white voters, including 57% of voters under age 30 and 43% of first-time caucus goers.", fill=(210, 220, 235), font=f_reg)
    draw.text((120, 895), "Record Turnout: 239,000 Democrats caucused in 2008 -- more than double the 124,000 who participated in 2004.", fill=(180, 195, 215), font=f_reg)
    draw.text((120, 940), "Source: 2008 National Election Pool Iowa Entrance Poll / U.S. Census Bureau", fill=(120, 135, 150), font=f_reg)
    
    out = IMG_DIR / "iowa_state_demographics_2008.png"
    img.save(out)
    print("Saved", out)

# 9. r082: senate_tarp_vote_passes_2008
def make_r082():
    img = Image.new("RGB", (1920, 1080), (14, 18, 26))
    draw = ImageDraw.Draw(img)
    _, f_huge = get_fonts(90)
    _, f_big = get_fonts(50)
    f_reg, f_bold = get_fonts(30)
    
    draw.rectangle([0, 0, 1920, 120], fill=(25, 35, 50))
    draw.text((80, 40), "UNITED STATES SENATE  --  RECORDED VOTE NO. 213", fill=(230, 240, 255), font=f_bold)
    draw.text((1350, 40), "OCTOBER 1, 2008  |  9:25 PM", fill=(180, 195, 215), font=f_bold)
    
    draw.text((80, 160), "H.R. 1424: EMERGENCY ECONOMIC STABILIZATION ACT OF 2008 ($700B TARP)", fill=(100, 215, 140), font=f_big)
    
    draw.rectangle([80, 250, 1840, 680], fill=(20, 25, 38), outline=(75, 90, 115), width=3)
    
    draw.rectangle([120, 290, 940, 520], fill=(20, 65, 35), outline=(40, 160, 70), width=2)
    draw.text((160, 320), "YEAS", fill=(140, 240, 150), font=f_big)
    draw.text((160, 390), "74", fill=(255, 255, 255), font=f_huge)
    draw.text((450, 340), "Democrats: 39\nRepublicans: 34\nIndependents: 1", fill=(200, 255, 210), font=f_bold)
    
    draw.rectangle([980, 290, 1800, 520], fill=(60, 25, 30), outline=(150, 50, 60), width=2)
    draw.text((1020, 320), "NAYS", fill=(255, 140, 140), font=f_big)
    draw.text((1020, 390), "25", fill=(255, 255, 255), font=f_huge)
    draw.text((1310, 340), "Democrats: 9\nRepublicans: 15\nIndependents: 1", fill=(255, 200, 200), font=f_bold)
    
    draw.rectangle([120, 560, 1800, 640], fill=(25, 140, 50))
    draw.text((750, 575), "PASSED  (74 - 25)", fill=(255, 255, 255), font=f_big)
    
    draw.rectangle([80, 720, 1840, 980], fill=(22, 28, 42), outline=(55, 70, 95), width=2)
    draw.text((120, 750), "KEY SENATE ROLL CALL HIGHLIGHTS", fill=(200, 215, 235), font=f_bold)
    senate_text = (
        "- Presidential candidates voted YES: Barack Obama (D-IL) and John McCain (R-AZ) both voted in favor.\n"
        "- Vice presidential candidates voted YES: Joe Biden (D-DE) voted YEA.\n"
        "- Senate leaders added FDIC insurance hike to $250,000 and $100B in renewable energy tax incentives to sweeten the bill for the House.\n"
        "- Transmitted to the House where it passed 263-171 two days later on October 3, 2008."
    )
    draw.text((120, 800), senate_text, fill=(185, 195, 210), font=f_reg)
    
    out = IMG_DIR / "senate_tarp_vote_passes_2008.jpg"
    img.save(out, quality=95)
    print("Saved", out)

# 10. r084: senate_auto_bailout_filibuster_2008
def make_r084():
    img = Image.new("RGB", (1920, 1080), (15, 20, 28))
    draw = ImageDraw.Draw(img)
    _, f_huge = get_fonts(84)
    _, f_big = get_fonts(46)
    f_reg, f_bold = get_fonts(28)
    
    draw.rectangle([0, 0, 1920, 110], fill=(25, 35, 50))
    draw.text((80, 35), "UNITED STATES SENATE  --  RECORDED VOTE NO. 215", fill=(230, 240, 255), font=f_bold)
    draw.text((1350, 35), "DECEMBER 11, 2008  |  10:50 PM", fill=(180, 195, 215), font=f_bold)
    
    draw.text((80, 150), "H.R. 7321: AUTO INDUSTRY FINANCING ACT ($14B BRIDGE LOAN FOR GM & CHRYSLER)", fill=(240, 160, 50), font=f_big)
    
    draw.rectangle([80, 230, 1840, 660], fill=(20, 26, 38), outline=(70, 85, 110), width=3)
    
    draw.rectangle([120, 270, 940, 500], fill=(20, 60, 35), outline=(40, 150, 70), width=2)
    draw.text((160, 300), "YEAS (Needed 60)", fill=(140, 240, 150), font=f_big)
    draw.text((160, 370), "52", fill=(255, 255, 255), font=f_huge)
    draw.text((450, 320), "Democrats: 40\nRepublicans: 10\nIndependents: 2", fill=(200, 250, 210), font=f_bold)
    
    draw.rectangle([980, 270, 1800, 500], fill=(65, 25, 30), outline=(170, 50, 60), width=2)
    draw.text((1020, 300), "NAYS", fill=(255, 140, 140), font=f_big)
    draw.text((1020, 370), "35", fill=(255, 255, 255), font=f_huge)
    draw.text((1310, 320), "Democrats: 4\nRepublicans: 31\nIndependents: 0", fill=(255, 200, 200), font=f_bold)
    
    # Filibuster blocked banner
    draw.rectangle([120, 540, 1800, 620], fill=(180, 25, 35))
    draw.text((680, 555), "FAILED CLOTURE  (52 - 35  |  60 VOTES REQUIRED)", fill=(255, 255, 255), font=f_big)
    
    draw.rectangle([80, 700, 1840, 980], fill=(22, 28, 42), outline=(55, 70, 95), width=2)
    draw.text((120, 730), "THE SOUTHERN REPUBLICAN FILIBUSTER", fill=(200, 215, 235), font=f_bold)
    filibuster_text = (
        "- Led by Senator Bob Corker (R-TN) and Southern Republicans with non-union foreign transplant auto plants.\n"
        "- Demanded United Auto Workers (UAW) accept immediate parity wage cuts with non-union Southern workers by 2009.\n"
        "- UAW refused unconditional wage reduction dates; talks collapsed late Thursday night.\n"
        "- President Bush stepped in on Dec 19, diverting $17.4 Billion from TARP to keep GM and Chrysler afloat until Obama's inauguration."
    )
    draw.text((120, 780), filibuster_text, fill=(185, 195, 210), font=f_reg)
    
    out = IMG_DIR / "senate_auto_bailout_filibuster_2008.jpg"
    img.save(out, quality=95)
    print("Saved", out)

# 11. r087: romer_summers_memo_2008
def make_r087():
    img = Image.new("RGB", (1920, 1080), (250, 249, 246))
    draw = ImageDraw.Draw(img)
    _, f_title_b = get_fonts(36)
    _, f_sub_b = get_fonts(24)
    f_reg, f_bold = get_fonts(22)
    f_mono, _ = get_fonts(20)
    
    draw.rectangle([160, 60, 1760, 1020], fill=(255, 255, 255), outline=(200, 200, 200), width=2)
    
    # Memo Header
    draw.rectangle([160, 60, 1760, 160], fill=(240, 242, 245))
    draw.text((200, 85), "CONFIDENTIAL  --  PRESIDENTIAL TRANSITION TEAM", fill=(160, 30, 30), font=f_sub_b)
    draw.text((200, 120), "MEMORANDUM FOR THE PRESIDENT-ELECT  |  DECEMBER 15, 2008", fill=(50, 50, 50), font=f_reg)
    
    draw.line([200, 180, 1720, 180], fill=(200, 200, 200), width=1)
    draw.text((200, 200), "FROM: Christina Romer and Lawrence H. Summers", fill=(30, 30, 30), font=f_bold)
    draw.text((200, 235), "SUBJECT: The Case for Fiscal Stimulus and Size of the Recovery Package", fill=(30, 30, 30), font=f_bold)
    draw.line([200, 280, 1720, 280], fill=(200, 200, 200), width=1)
    
    memo_text = (
        "1. THE MAGNITUDE OF THE SHORTFALL\n"
        "Our updated macroeconomic forecasts indicate the recession of 2008-2009 will be the deepest since the Great Depression.\n"
        "Without substantial policy intervention, we estimate an aggregate GDP shortfall (output gap) of roughly $2.0 Trillion\n"
        "over the next two years, with unemployment approaching or exceeding 10 percent by late 2009.\n\n"
        "2. ESTIMATED STIMULUS REQUIREMENT\n"
        "To fully close the projected output gap and restore employment, macroeconomic models suggest a fiscal stimulus package of:\n"
        "               - Ideal Economic Requirement: $1.2 Trillion to $1.8 Trillion over two years\n"
        "               - Proposed Operational Package: $775 Billion to $890 Billion\n\n"
        "3. THE SUMMERS POLITICAL CONSTRAINT\n"
        "While Christina Romer's model showed a need for $1.2 Trillion, Larry Summers concluded that proposing a package\n"
        "approaching $1 Trillion would face instant political rejection on Capitol Hill and cause sticker shock among Blue Dog Democrats\n"
        "and moderate Republicans. The recommendation was capped at approximately $800 Billion."
    )
    draw.text((200, 310), memo_text, fill=(40, 40, 40), font=f_mono)
    
    # Highlight box
    draw.rectangle([200, 680, 1720, 860], fill=(255, 250, 235), outline=(220, 170, 50), width=2)
    draw.text((230, 700), "HISTORICAL NOTE ON THE STIMULUS GAP", fill=(180, 60, 20), font=f_bold)
    note_text = (
        "David Axelrod later recounted that when Obama saw the memo, he asked: 'Is this big enough to do the job?'\n"
        "The resulting legislation ($787 Billion ARRA) was large enough to avert a depression, but too small to prevent unemployment\n"
        "from peaking at 10.0% in October 2009 -- creating the prolonged sluggish recovery that fueled the 2010 midterm backlash."
    )
    draw.text((230, 745), note_text, fill=(60, 60, 60), font=f_reg)
    
    draw.text((200, 950), "Source: Presidential Transition Economic Team Memorandum / Christina Romer Files", fill=(120, 120, 120), font=f_reg)
    
    out = DOCS_DIR / "romer_summers_memo_2008.jpg"
    img.save(out, quality=95)
    print("Saved", out)

# 12. r088: house_republicans_romer_chart_2009
def make_r088():
    img = Image.new("RGB", (1920, 1080), (14, 20, 28))
    draw = ImageDraw.Draw(img)
    _, f_huge = get_fonts(80)
    _, f_big = get_fonts(44)
    f_reg, f_bold = get_fonts(26)
    
    draw.rectangle([0, 0, 1920, 110], fill=(25, 34, 48))
    draw.text((80, 35), "U.S. HOUSE OF REPRESENTATIVES  |  REPUBLICAN LEADERSHIP BRIEFING", fill=(230, 240, 255), font=f_bold)
    draw.text((1400, 35), "WASHINGTON, D.C.  |  2009", fill=(180, 195, 215), font=f_bold)
    
    draw.text((80, 150), "\"WHERE ARE THE JOBS?\"  --  THE ROMER-BERNSTEIN CHART ON THE HOUSE FLOOR", fill=(240, 180, 50), font=f_big)
    
    # Graphic display area
    draw.rectangle([80, 230, 1840, 720], fill=(20, 26, 38), outline=(65, 80, 105), width=2)
    
    # Mini chart reproduction on the left
    draw.rectangle([120, 270, 920, 680], fill=(255, 255, 255), outline=(150, 160, 175), width=2)
    draw.text((150, 290), "ROMER-BERNSTEIN UNEMPLOYMENT PROJECTION", fill=(20, 20, 20), font=f_bold)
    draw.text((150, 330), "White House Council of Economic Advisers (Jan 10, 2009)", fill=(80, 80, 80), font=f_reg)
    
    # Chart lines
    draw.line([180, 400, 880, 400], fill=(220, 220, 220), width=1) # 10%
    draw.line([180, 460, 880, 460], fill=(220, 220, 220), width=1) # 8%
    draw.line([180, 520, 880, 520], fill=(220, 220, 220), width=1) # 6%
    draw.text((185, 375), "10.0% Peak (October 2009)", fill=(200, 20, 20), font=f_bold)
    draw.text((185, 435), "8.0% Ceiling Promised With Recovery Plan", fill=(30, 80, 180), font=f_bold)
    
    # Blue promised line
    draw.line([(220, 520), (350, 470), (500, 470), (700, 530), (860, 560)], fill=(30, 90, 200), width=5)
    draw.text((520, 490), "With Recovery Plan (Peak < 8%)", fill=(30, 90, 200), font=f_bold)
    
    # Red actual dots
    draw.line([(220, 500), (320, 440), (450, 410), (600, 385), (750, 400)], fill=(220, 30, 30), width=5)
    draw.text((620, 360), "ACTUAL UNEMPLOYMENT: 10.0%", fill=(220, 30, 30), font=f_bold)
    
    # Right panel: Quotes and Political Impact
    draw.rectangle([960, 270, 1800, 680], fill=(25, 32, 46), outline=(50, 65, 90), width=1)
    draw.text((990, 300), "THE GOP'S DEFINING MIDTERM WEAPON", fill=(240, 190, 60), font=f_bold)
    
    impact_text = (
        "- House Republican Whip Eric Cantor and Minority Leader John Boehner\n"
        "  printed poster-sized versions of this chart for every floor debate.\n\n"
        "- The White House had published the projection on Jan 10, 2009, asserting\n"
        "  that with the $787B stimulus, unemployment would never exceed 8.0%.\n\n"
        "- When unemployment surged to 10.0% in October 2009, Republicans framed\n"
        "  the entire stimulus as an expensive failure that destroyed jobs.\n\n"
        "- Boehner repeated the question continuously on television:\n"
        "  \"Where are the jobs, Mr. President? Where are the jobs?\""
    )
    draw.text((990, 355), impact_text, fill=(210, 220, 235), font=f_reg)
    
    draw.rectangle([80, 760, 1840, 980], fill=(20, 26, 38), outline=(50, 60, 80), width=1)
    draw.text((120, 790), "Source: Office of the House Republican Whip / Christina Romer and Jared Bernstein, 'The Job Impact of the American Recovery and", fill=(170, 185, 200), font=f_reg)
    draw.text((120, 830), "Reinvestment Plan' (January 10, 2009). The chart became the primary visual backdrop for the 2010 Republican wave election.", fill=(170, 185, 200), font=f_reg)
    
    out = IMG_DIR / "house_republicans_romer_chart_2009.jpg"
    img.save(out, quality=95)
    print("Saved", out)

make_r011()
make_r012()
make_r042()
make_r046()
make_r047()
make_r070()
make_r071()
make_r079()
make_r082()
make_r084()
make_r087()
make_r088()
print("All 12 documents and graphic cards generated successfully!")

