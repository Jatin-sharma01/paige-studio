# -*- coding: utf-8 -*-
"""
Build plan.md for Noesis Studio project why_us_rich_latin_america_poor
Reads storyboard.csv and writes a rich, compliant plan.md
"""

import os
import csv

BASE_DIR = r"c:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\01_ACTIVE_PRODUCTION\01 - Why Did the US Become Rich While Latin America Stayed Poor"
CSV_FILE = os.path.join(BASE_DIR, "storyboard.csv")
PLAN_MD = r"c:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\paige_studio\projects\why_us_rich_latin_america_poor\plan.md"

def build_plan():
    shots = []
    with open(CSV_FILE, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for r in reader:
            shots.append(r)

    with open(PLAN_MD, 'w', encoding='utf-8') as f:
        f.write("# Plan: Why Did the U.S. Become Rich While Latin America Stayed Poor?\n\n")
        f.write("> **Sign-off 1:** Scene Plan & Production Blueprint (Noesis Studio Engine)\n")
        f.write("> **Master Audio Runtime:** ~34:40 (2,080.52s across 10 Chapters | 378 Shots)\n")
        f.write("> **Host Character:** Paige (`look: paige`)\n\n")
        f.write("---\n\n")
        f.write("## 1. Look & Aesthetics\n\n")
        f.write("- **Theme:** `parchment` (Warm historical cream #f8f5eb, deep navy #0f141f, and rich crimson #b22222 accents).\n")
        f.write("- **Why it fits:** The 400-year story of the Americas spans the Age of Discovery, Spanish colonial charters, the silver galleons of Potosí, and the rise of constitutional laws. Parchment gives tactile historical authenticity to maps, colonial ledgers, and institutional contrasts.\n")
        f.write("- **Real Backgrounds:** Host and stage scenes feature softly blurred period paintings and vintage cadastral maps (blur: 8px, dim: 0.25) so Paige and the screen content remain the sharp focal point.\n")
        f.write("- **Explainer moments on white:** Selected institutional diagrams in Chapter 6 (banking comparison) and Chapter 10 (Extractive vs. Inclusive vicious/virtuous circles) transition cleanly onto a crisp `whiteboard` theme.\n\n")
        f.write("---\n\n")
        f.write("## 2. Cast\n\n")
        f.write("| Look | Who it is | Role in Story |\n")
        f.write("| :--- | :--- | :--- |\n")
        f.write("| `paige` | Channel Host (Paige) | Main presenter throughout all 10 chapters (tailored purple blazer, gold scarf, round spectacles) |\n")
        f.write("| `king` | King Charles V & Philip II | Spanish monarchs granting encomiendas and taxing the Fifth (Quinto Real) |\n")
        f.write("| `soldier` | Conquistadors & Colonists | Cortés, Pizarro, and early Jamestown settlers |\n")
        f.write("| `banker` | Wall Street & Citicorp Financiers | 19th c. bankers, Porfirian oligarchs, and Walter Wriston |\n")
        f.write("| `president` | Modern Leaders | Porfirio Díaz, Jacobo Árbenz, Paul Volcker, and modern officials |\n")
        f.write("| `peasant` | Indigenous & Yeoman Laborers | Silver miners at Potosí, tenant peons, and Virginia settlers |\n\n")
        f.write("---\n\n")
        f.write("## 3. Scenes Breakdown (378 Shots)\n\n")
        f.write("| Id | Time | Narration (first words) | Layout / Template | What we see | Key Asset / SFX |\n")
        f.write("|---|---|---|---|---|---|\n")

        for s in shots:
            t = s["type"]
            layout_tmpl = "host / host-document" if t == "DOC" else ("full / full-broll-image" if t == "ARC" else ("host / host-close-talk" if t == "HOST" else "full / host-map-move"))
            f.write(f"| s{s['shot_id']} | {s['start_tc']} | {s['narration'][:35]}... | {layout_tmpl} | {s['visual_and_motion'][:50]}... | {s['overlay_sfx']} |\n")

        f.write("\n---\n\n")
        f.write("## 4. Questions for the Owner\n\n")
        f.write("1. **Theme Confirmation:** Does the `parchment` palette feel right for the overall 400-year institutional narrative?\n")
        f.write("2. **Host Pacing:** Paige is set as the primary host (~13% screen presence across all chapters, mixed with ~55% Vox paper motion graphics and ~32% archival footage/documents).\n")
        f.write("3. **Whisper Word Alignment:** Currently running on `audio/voice.wav` to produce exact millisecond word timestamps and loudness levels for Paige's mouth sync.\n")

    print(f"Wrote {PLAN_MD}")

if __name__ == "__main__":
    build_plan()
