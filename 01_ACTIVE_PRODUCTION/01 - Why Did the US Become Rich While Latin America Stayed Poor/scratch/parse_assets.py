import re

with open(r'c:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\01_ACTIVE_PRODUCTION\01 - Why Did the US Become Rich While Latin America Stayed Poor\ASSETS_NEEDED.txt', encoding='utf-8') as f:
    text = f.read()

entries = re.findall(r'--- Shot (\d+)\s+\[(\w+)\]\s+([\d:]+) - ([\d:]+)\s+\(([\d.]+)s\)\s+->\s+(.*?)\nNarration:\s+(.*?)\nQuery:\s+(.*?)\n', text)

print(f"Parsed {len(entries)} entries.")
for e in entries[:10]:
    print(e[0], e[1], e[4], e[6][:40], "-->", e[7])
