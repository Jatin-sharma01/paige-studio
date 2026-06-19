import os
import re

scenes_file = r"e:\ai channer\script\video files\video 4\cowrie_shell_with_scenes.md"
prompts_file = r"e:\ai channer\script\video files\video 4\image_prompts.txt"

with open(scenes_file, "r", encoding="utf-8") as f:
    lines = f.readlines()

prompts = []
for line in lines:
    if line.startswith("🎨 **Scene:** "):
        scene_desc = line.replace("🎨 **Scene:** ", "").strip()
        prompt = f"A crude, MS Paint style drawing. {scene_desc}. Drawn by a child using a computer mouse on a solid, plain white canvas background, basic bright colors, sharp jagged pixelated edges, clean black digital ink outlines, no shading, flat minimalist 2D style. Dont USE TEXT in any images unless it is being told in a Scene."
        prompts.append(prompt)

with open(prompts_file, "w", encoding="utf-8") as f:
    for prompt in prompts:
        f.write(prompt + "\n\n")

print(f"Generated {len(prompts)} prompts in image_prompts.txt")
