import csv

csv_path = r"e:\ai channer\script\video files\01_ACTIVE_PRODUCTION\Movie 101\03 - The Blood-Stained Currency (The French Assignats 1789-1803)\ep03_storyboard.csv"

with open(csv_path, 'r', encoding='utf-8') as f:
    rows = list(csv.DictReader(f))

sections = []
for r in rows:
    if r['section'] not in sections:
        sections.append(r['section'])

print("=== CLAUDE STORYBOARD AUDIT SUMMARY ===")
print(f"Total Shots: {len(rows)}")

for s in sections:
    s_rows = [r for r in rows if r['section'] == s]
    st_tc = s_rows[0]['start_tc']
    end_tc = s_rows[-1]['end_tc']
    dur = sum(float(r['duration_s']) for r in s_rows)
    print(f"Section {s:7s} | {len(s_rows):2d} shots | {st_tc} -> {end_tc} | Duration: {dur:6.2f}s")

type_counts = {}
for r in rows:
    t = r['type']
    type_counts[t] = type_counts.get(t, 0) + 1

print("\n=== VISUAL LAYER DISTRIBUTION ===")
for k, v in sorted(type_counts.items()):
    print(f"  {k:4s}: {v:3d} shots ({v/len(rows)*100:5.1f}%)")
