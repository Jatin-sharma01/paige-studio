import os
import sys

def generate_prompts(input_file, output_file):
    template = 'A crude, MS Paint style drawing. {}. Drawn by a child using a computer mouse on a solid, plain white canvas background, basic bright colors, sharp jagged pixelated edges, clean black digital ink outlines, no shading, flat minimalist 2D style. Dont USE TEXT in any images unless it is being told in a Scene.'
    
    with open(input_file, 'r', encoding='utf-8') as f:
        lines = f.readlines()
        
    prompts = []
    for line in lines:
        if line.startswith('🎨 **Scene:**'):
            scene_desc = line.replace('🎨 **Scene:**', '').strip()
            prompt = template.format(scene_desc)
            prompts.append(prompt)
            
    with open(output_file, 'w', encoding='utf-8') as f:
        # Separate each prompt with a double line break (an empty line between them)
        f.write('\n\n'.join(prompts))
        
    print(f"Generated {len(prompts)} prompts in {output_file}")

if __name__ == '__main__':
    if len(sys.argv) < 3:
        print("Usage: python generate_prompts.py <input_with_scenes.md> <output_image_prompts.txt>")
    else:
        generate_prompts(sys.argv[1], sys.argv[2])
