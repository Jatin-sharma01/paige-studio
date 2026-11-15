with open('paige_studio/projects/obama_bailout/scratch/missing_asset_treatments.md', 'r', encoding='utf-8') as f:
    lines = f.readlines()

photo_rows = []
for line in lines:
    if '**PHOTO**' in line:
        photo_rows.append(line.strip())

print(f"Total PHOTO rows in missing_asset_treatments.md: {len(photo_rows)}")
for r in photo_rows:
    print(r)

