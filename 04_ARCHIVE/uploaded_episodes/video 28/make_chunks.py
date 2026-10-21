import re

with open('video 28_line_by_line.md', 'r', encoding='utf-8') as f:
    lines = f.read().splitlines()

# join all lines with a space
text = ' '.join(lines)

# Split into sentences roughly
sentences = re.split(r'(?<=[.?!]) +', text)

chunks = []
current_chunk = []
for s in sentences:
    current_chunk.append(s)
    if len(current_chunk) >= 5:
        chunks.append(' '.join(current_chunk))
        current_chunk = []

if current_chunk:
    chunks.append(' '.join(current_chunk))

with open('chunks for Omni Studio.txt', 'w', encoding='utf-8') as f:
    for i, chunk in enumerate(chunks):
        f.write(f'========== CHUNK {i+1} ==========\n')
        f.write(chunk + '\n\n')
