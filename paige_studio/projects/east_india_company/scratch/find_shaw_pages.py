import urllib.request
import re

url = "https://archive.org/download/dli.ministry.01275/21331.G.P.%20954%20Ea77%20C_djvu.txt"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
resp = urllib.request.urlopen(req)

current_page = 1
lines_buf = []

target_terms = ['1698', 'Godolphin', 'Award', 'English Company', 'Tripartite']

found = []
for line_b in resp:
    line = line_b.decode('utf-8', errors='ignore')
    if '\x0c' in line:
        current_page += 1
    for t in target_terms:
        if t in line:
            if 'Charter' in line or 'Act' in line or 'Award' in line or 'Indenture' in line:
                found.append((current_page, t, line.strip()))
                if len(found) > 15:
                    break
    if len(found) > 15:
        break

for p, t, l in found:
    print(f"Page n{p} [{t}]: {l[:100]}")
