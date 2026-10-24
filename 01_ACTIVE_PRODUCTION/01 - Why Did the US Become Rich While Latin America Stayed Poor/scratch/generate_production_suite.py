# -*- coding: utf-8 -*-
"""
Production Suite Generator:
Builds storyboard.md, storyboard.csv, ASSETS_NEEDED.txt, and PROGRESS.md
Strictly adhering to Episode 03 standard:
- 4 to 7.5 seconds average per shot
- Exact audio timestamps (2,080.52s total)
- 4-layer taxonomy: [MOTION_GRAPHIC / VOX_PAPER_COLLAGE], [ARCHIVAL], [DOCUMENT], [PAIGE_HOST]
"""

import os
import re
import csv

BASE_DIR = r"c:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\01_ACTIVE_PRODUCTION\01 - Why Did the US Become Rich While Latin America Stayed Poor"
SCRIPT_FILE = os.path.join(BASE_DIR, "script.md")
STORYBOARD_MD = os.path.join(BASE_DIR, "storyboard.md")
STORYBOARD_CSV = os.path.join(BASE_DIR, "storyboard.csv")
ASSETS_TXT = os.path.join(BASE_DIR, "ASSETS_NEEDED.txt")
PROGRESS_MD = os.path.join(BASE_DIR, "PROGRESS.md")

AUDIO_DURATIONS = {
    1: 214.27,
    2: 209.53,
    3: 205.51,
    4: 198.18,
    5: 197.28,
    6: 205.28,
    7: 206.84,
    8: 217.61,
    9: 236.61,
    10: 189.41
}

CHAPTER_TITLES = {
    1: "The Nogales Paradox (Cold Hook)",
    2: "The Two Conquests (Jamestown vs. Potosí & Cortés)",
    3: "The Extractive Trap (Encomienda & Mita)",
    4: "Accidental Democracy (Headright & 1619)",
    5: "Independence & Chaos (Caudillos & War)",
    6: "The Industrial Divide (Banking & Patents)",
    7: "The Tragedy of Argentina (1910 Peak to Coup)",
    8: "The Banana Republics (United Fruit & El Pulpo)",
    9: "The Debt Trap & The Lost Decade (Volcker Shock)",
    10: "The Law of Prosperity (Conclusion & Takeaway)"
}

def fmt_tc(sec):
    m = int(sec // 60)
    s = sec % 60
    return f"{m:02d}:{s:05.2f}"

def fmt_tc_short(sec):
    m = int(sec // 60)
    s = int(sec % 60)
    return f"{m:02d}:{s:02d}"

print("Production suite base definitions loaded.")
