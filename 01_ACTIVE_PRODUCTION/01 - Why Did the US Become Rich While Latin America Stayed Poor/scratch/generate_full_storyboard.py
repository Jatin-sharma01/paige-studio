# -*- coding: utf-8 -*-
"""
Full Documentary Storyboard Generator
Adheres strictly to the Episode 03 production standard:
- Every shot 4.0s - 7.5s max (average ~5.5s)
- Total runtime matched to real audio files (2,080.52s / 34:40)
- 4-layer taxonomy: [MOTION_GRAPHIC / VOX_PAPER_COLLAGE], [ARCHIVAL], [DOCUMENT], [PAIGE_HOST]
- Seamless continuity across all 10 chapters
"""

import os
import sys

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

def fmt_tc(sec):
    m = int(sec // 60)
    s = int(sec % 60)
    return f"{m:02d}:{s:02d}"

print("Audio durations loaded.")
