import os
import sys

def generate_prompts(input_file, output_file):
    template = 'A crude, MS Paint style drawing. {}. Drawn by a child using a computer mouse on a solid, plain white canvas background, basic bright colors, sharp jagged pixelated edges, clean black digital ink outlines, no shading, flat minimalist 2D style. Dont USE TEXT in any images unless it is being told in a Scene.'
    
    with open(input_file, 'r', encoding='utf-8') as f:
        lines = f.readlines()
        
    noesis_desc = "The character possesses a completely round hollow head outlined with a thick unrefined black line. The face contains two solid black dots serving as eyes positioned above a simple curved upward black line representing a smile. Three distinct thin black lines curve outward from the top center of the head acting as sparse hair. A single straight vertical black line forms the central torso. Two straight black lines extend downward from the base of the torso at a wide outward angle to form the legs. The character's left arm is a single slightly curved black line hanging downward. The right arm extends outward and bends upward at a sharp angle. At the end of the right arm sits a small irregular black blob functioning as a hand. This hand is firmly gripping the D-shaped handle of a completely solid bright red coffee mug. The mug itself features a heavy black outline to separate it from the white background. The overall aesthetic strictly utilizes basic colors consisting solely of stark black linework, the pure bright red of the prop, and the plain white negative space."
    
    prompts = []
    for line in lines:
        if line.startswith('🎨 **Scene:**'):
            scene_desc = line.replace('🎨 **Scene:**', '').strip()
            scene_desc = scene_desc.replace('[noesis]', noesis_desc)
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
