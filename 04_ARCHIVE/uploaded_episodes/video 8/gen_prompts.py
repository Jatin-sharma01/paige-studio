import re
import os

with_scenes_path = r"e:\ai channer\script\video files\video 8\paper_money_with_scenes.md"
output_path = r"e:\ai channer\script\video files\video 8\image_prompts.txt"

noesis_desc = "A stickman figure with thin three hair from his head. A crude MS paint 2s Hand drawn Character, 6 year old has drawn it in MS paint, simple pixelated character. white face with 2 eyes and normal one line mouth"
master_template = "A crude, MS Paint style drawing. {}. Drawn by a child using a computer mouse on a solid, plain white canvas background, basic bright colors, sharp jagged pixelated edges, clean black digital ink outlines, no shading, flat minimalist 2D style. Dont USE TEXT in any images unless it is being told in a Scene."

prompts = []

try:
    with open(with_scenes_path, "r", encoding="utf-8") as f:
        lines = f.readlines()
        
    for line in lines:
        if line.startswith("🎨 **Scene:**"):
            scene_desc = line.replace("🎨 **Scene:**", "").strip()
            
            # Replace [noesis] tag
            scene_desc = scene_desc.replace("[noesis]", noesis_desc)
            
            # Apply template
            final_prompt = master_template.format(scene_desc)
            prompts.append(final_prompt)

    with open(output_path, "w", encoding="utf-8") as f:
        for p in prompts:
            f.write(p + "\n\n")
            
    print(f"Successfully generated {len(prompts)} prompts to {output_path}")

except Exception as e:
    print(f"Error: {e}")
