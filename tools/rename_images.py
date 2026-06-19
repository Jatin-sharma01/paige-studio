import os
import re
import glob

prompts_file = r"e:\ai channer\script\video files\video 3\image_prompts.txt"
images_dir = r"e:\ai channer\script\video files\video 3\flow-images"

with open(prompts_file, "r", encoding="utf-8") as f:
    lines = [line.strip() for line in f if line.strip()]

# Extract the scene descriptions
prompts = []
for line in lines:
    start_marker = "A crude, MS Paint style drawing. "
    end_marker = ". Drawn by a child"
    
    if start_marker in line and end_marker in line:
        start_idx = line.find(start_marker) + len(start_marker)
        end_idx = line.find(end_marker)
        scene = line[start_idx:end_idx]
        prompts.append(scene)
    else:
        # Fallback
        prompts.append(line[:100])

image_files = glob.glob(os.path.join(images_dir, "*.jpg"))

def get_number(filename):
    basename = os.path.basename(filename)
    m = re.match(r'^(\d+)', basename)
    if m:
        return int(m.group(1))
    return -1

# Group files by number
files_by_num = {}
for f in image_files:
    num = get_number(f)
    if num != -1:
        if num not in files_by_num:
            files_by_num[num] = []
        files_by_num[num].append(f)

count = 0
for i, scene in enumerate(prompts):
    num = i + 1
    if num in files_by_num:
        # Prefer the one with " (1)" or " (2)" if duplicates exist
        files = sorted(files_by_num[num], key=lambda x: len(x), reverse=True)
        file_to_rename = files[0] 
        
        # Sanitize for Windows filename
        safe_scene = re.sub(r'[\\/*?:"<>|]', '', scene)
        safe_scene = safe_scene[:120].strip() # Limit length
        
        new_name = f"{num:03d} - {safe_scene}.jpg"
        new_path = os.path.join(images_dir, new_name)
        
        # Don't rename if already renamed
        if os.path.basename(file_to_rename) == new_name:
            continue
            
        try:
            os.rename(file_to_rename, new_path)
            count += 1
        except Exception as e:
            print(f"Error renaming {os.path.basename(file_to_rename)}: {e}")

print(f"Successfully renamed {count} images based on scene descriptions.")
