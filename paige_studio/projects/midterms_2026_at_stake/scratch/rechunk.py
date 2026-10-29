import re, os, sys
d = "01_ACTIVE_PRODUCTION/04 - What Is Actually at Stake on November 3 (2026 Midterms)"
t = open(d + "/script.md", encoding="utf-8").read()
parts = re.split(r'^## Chapter \d+:.*$', t, flags=re.M)[1:]
allt, changed, total = [], [], 0
for i, p in enumerate(parts, 1):
    p = re.sub(r'\[RECHECK[^\]]*\]', '', p).replace('---', '')
    p = re.sub(r'[ ]+\n', '\n', p); p = re.sub(r'\n{3,}', '\n\n', p).replace(' .', '.').strip() + "\n"
    f = f"{d}/voiceover_chunks/chapter_{i:02d}.txt"
    old = open(f, encoding="utf-8").read() if os.path.exists(f) else None
    if old != p:
        changed.append(i); open(f, "w", encoding="utf-8").write(p)
    allt.append(p); total += len(p.split())
open(d + "/script_tts.txt", "w", encoding="utf-8").write("\n".join(allt))
print("changed", changed, "words", total, "est minutes at 154 wpm", round(total / 154, 1))
