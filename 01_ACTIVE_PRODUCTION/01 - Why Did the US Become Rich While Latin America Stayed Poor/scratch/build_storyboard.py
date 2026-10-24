import os
import re

# Precise audio durations from WAV files:
# Ch 1: 214.27s (00:00 - 03:34)
# Ch 2: 209.53s (03:34 - 07:04)
# Ch 3: 205.51s (07:04 - 10:29)
# Ch 4: 198.18s (10:29 - 13:47)
# Ch 5: 197.28s (13:47 - 17:05)
# Ch 6: 205.28s (17:05 - 20:30)
# Ch 7: 206.84s (20:30 - 23:57)
# Ch 8: 217.61s (23:57 - 27:35)
# Ch 9: 236.61s (27:35 - 31:31)
# Ch 10: 189.41s (31:31 - 34:40)

def fmt_tc(sec):
    m = int(sec // 60)
    s = int(sec % 60)
    return f"{m:02d}:{s:02d}"

print("Script framework ready.")
