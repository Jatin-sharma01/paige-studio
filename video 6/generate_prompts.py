import os
import re

scenes_file = r"e:\ai channer\script\video files\video 6\mansa_musa_with_scenes.md"
prompts_file = r"e:\ai channer\script\video files\video 6\image_prompts.txt"
noesis_tag = "A stickman figure with thin three hair from his head. A crude MS paint 2s Hand drawn Character, 6 year old has drawn it in MS paint, simple pixelated character. white face with 2 eyes and normal one line mouth"

with open(scenes_file, "r", encoding="utf-8") as f:
    lines = f.readlines()

prompts = []
for line in lines:
    if line.startswith("🎨 **Scene:** "):
        scene_desc = line.replace("🎨 **Scene:** ", "").strip()
        scene_desc = scene_desc.replace("[noesis]", noesis_tag)
        prompt = f"A crude, MS Paint style drawing. {scene_desc}. Drawn by a child using a computer mouse on a solid, plain white canvas background, basic bright colors, sharp jagged pixelated edges, clean black digital ink outlines, no shading, flat minimalist 2D style. Dont USE TEXT in any images unless it is being told in a Scene."
        prompts.append(prompt)

with open(prompts_file, "w", encoding="utf-8") as f:
    for prompt in prompts:
        f.write(prompt + "\n\n")

print(f"Generated {len(prompts)} prompts in image_prompts.txt")
