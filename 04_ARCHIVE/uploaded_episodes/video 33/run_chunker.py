"""
Standalone Stage 2 chunker — uses the same NLP logic from AI workflow tool app.py
Breaks script.md into 8-12 word lines on natural pauses, outputs line_by_line.md
"""
import os

SCRIPT_PATH = os.path.join(os.path.dirname(__file__), "script.md")
OUTPUT_PATH = os.path.join(os.path.dirname(__file__), "video 33 line by line.md")

with open(SCRIPT_PATH, "r", encoding="utf-8") as f:
    text = f.read()

# Replace newlines with spaces (same as app.py line 148)
text = text.replace("\n", " ")
words = text.split()

chunks = []
current_chunk = []

for word in words:
    current_chunk.append(word)
    # If we hit 8 words, check if it's a good place to break (comma, period)
    if len(current_chunk) >= 8 and len(current_chunk) <= 12:
        if word.endswith(",") or word.endswith(".") or word.endswith("?") or word.endswith("!") or len(current_chunk) == 12:
            chunks.append(" ".join(current_chunk))
            current_chunk = []
    elif len(current_chunk) > 12:
        # Force break
        chunks.append(" ".join(current_chunk))
        current_chunk = []

if current_chunk:
    chunks.append(" ".join(current_chunk))

final_pacing = "\n".join(chunks)

with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
    f.write(final_pacing)

print(f"Done! {len(chunks)} lines written to: {OUTPUT_PATH}")
print(f"Average words per line: {len(words) / len(chunks):.1f}")
