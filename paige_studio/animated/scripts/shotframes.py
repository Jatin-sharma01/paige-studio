"""python scripts/shotframes.py <name> [fractions=0.15,0.55,0.9] : print frame numbers inside every shot of a Short (reads src/videos/<name>/story.ts cuts via a node script)"""
import json, re, subprocess, sys
name = sys.argv[1]
fr = [float(x) for x in (sys.argv[2] if len(sys.argv) > 2 else "0.15,0.55,0.9").split(",")]
src = open(f"src/videos/{name}/story.ts", encoding="utf8").read()
w = json.loads(re.search(r'WORDS[^=]*= (\[\[.*?\]\]);', open(f"src/videos/{name}/words.ts", encoding="utf8").read()).group(1))
cutsrc = src[src.index("const cuts"):src.index("export const SHOTS")]
starts = []
for m in re.finditer(r'\[(0|(?:at|prev)\("([^"]+)"(?:,\s*(\d+))?\)),', cutsrc):
    if m.group(1) == "0": starts.append(0); continue
    word, nth = m.group(2), int(m.group(3) or 1)
    kind = m.group(1).split("(")[0]
    n = 0
    for i, (x, s, e) in enumerate(w):
        if x == word:
            n += 1
            if n == nth:
                starts.append(round((w[i - 1][1] if kind == "prev" else s) * 30)); break
total = round((w[-1][2] + 0.3) * 30)
ends = starts[1:] + [total]
out = []
for a, b in zip(starts, ends):
    for f in fr: out.append(str(int(a + (b - a) * f)))
print(",".join(out))
