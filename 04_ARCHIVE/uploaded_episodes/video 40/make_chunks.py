import os

input_file = r"e:\ai channer\script\video files\projects\video 40\script.md"
output_file = r"e:\ai channer\script\video files\projects\video 40\chunks for Omni Studio.txt"

with open(input_file, 'r', encoding='utf-8') as f:
    text = f.read()

paragraphs = [p.strip() for p in text.split('\n\n') if p.strip()]

with open(output_file, 'w', encoding='utf-8') as f:
    for i, p in enumerate(paragraphs, 1):
        f.write(f"========== CHUNK {i} ==========\n")
        f.write(f"{p}\n\n")

print(f"Successfully generated {len(paragraphs)} chunks.")
