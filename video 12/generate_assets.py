import os

with_scenes_path = r"e:\ai channer\script\video files\video 12\stagflation_with_scenes.md"
prompts_path = r"e:\ai channer\script\video files\video 12\image_prompts.txt"
chunks_path = r"e:\ai channer\script\video files\video 12\chunks for Onio Studio.txt"

noesis_desc = "A stickman figure with thin three hair from his head. A crude MS paint 2s Hand drawn Character, 6 year old has drawn it in MS paint, simple pixelated character. white face with 2 eyes and normal one line mouth"
master_template = "A crude, MS Paint style drawing. {scene_description}. Drawn by a child using a computer mouse on a solid, plain white canvas background, basic bright colors, sharp jagged pixelated edges, clean black digital ink outlines, no shading, flat minimalist 2D style. Dont USE TEXT in any images unless it is being told in a Scene."

with open(with_scenes_path, "r", encoding="utf-8") as f:
    lines = f.readlines()

prompts = []
narration_lines = []
for line in lines:
    line = line.strip()
    if line.startswith("🎨 **Scene:** "):
        scene = line[len("🎨 **Scene:** "):]
        scene = scene.replace("[noesis]", noesis_desc)
        prompt = master_template.replace("{scene_description}", scene)
        prompts.append(prompt)
    elif line.startswith("🗣️ **Narration:** "):
        narration = line[len("🗣️ **Narration:** "):]
        narration_lines.append(narration)

# Write prompts
with open(prompts_path, "w", encoding="utf-8") as f:
    f.write("\n\n".join(prompts))

# Write chunks
# We want around 5-6 chunks for a 12 min video. So ~30 lines per chunk.
chunks = []
current_chunk = []
for nl in narration_lines:
    if nl.strip():
        current_chunk.append(nl)
    if len(current_chunk) >= 30:
        chunks.append(" ".join(current_chunk))
        current_chunk = []
if current_chunk:
    chunks.append(" ".join(current_chunk))

with open(chunks_path, "w", encoding="utf-8") as f:
    for i, chunk in enumerate(chunks):
        f.write(f"========== CHUNK {i+1} ==========\n")
        f.write(chunk + "\n\n")

print(f"Generated {len(prompts)} prompts and {len(chunks)} chunks.")
