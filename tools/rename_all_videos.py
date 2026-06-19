import os
import re
import glob

videos_to_process = [5]

def sanitize_filename(filename):
    # Remove boilerplate descriptions to keep the filename meaningful
    clean = re.sub(r'(?i)(The same )?A stickman figure with thin three hair.*?normal one line mouth ', '', filename)
    clean = re.sub(r'(?i)(The same )?Mamdani stickman wearing a bright blue suit jacket and tiny round glasses ', '', clean)
    clean = re.sub(r'(?i)A crude, MS Paint style drawing\. ', '', clean)
    
    # Remove invalid characters for windows paths
    safe_name = re.sub(r'[\\/*?:"<>|]', '', clean)
    safe_name = safe_name.replace('\n', ' ').replace('\r', '')
    
    # Limit length to 100 characters to prevent path too long errors, leaving room for path and number
    return safe_name[:100].strip()

total_renamed = 0

for i in videos_to_process:
    base_dir = f"e:\\ai channer\\script\\video files\\video {i}"
    prompts_file = os.path.join(base_dir, "image_prompts.txt")
    
    images_dir1 = os.path.join(base_dir, "flow-images")
    images_dir2 = os.path.join(base_dir, f"video-{i}")
    
    images_dir = images_dir1 if os.path.exists(images_dir1) else (images_dir2 if os.path.exists(images_dir2) else None)
    
    if not images_dir or not os.path.exists(prompts_file):
        print(f"Skipping video {i} (missing dir or prompts file)")
        continue
        
    with open(prompts_file, "r", encoding="utf-8") as f:
        lines = [line.strip() for line in f if line.strip()]
        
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
            # Fallback if markers are missing
            prompts.append(line)
            
    # Load images
    image_files = glob.glob(os.path.join(images_dir, "*.jpg")) + glob.glob(os.path.join(images_dir, "*.png"))
    
    files_by_num = {}
    for f in image_files:
        basename = os.path.basename(f)
        m = re.match(r'^(\d+)', basename)
        if m:
            num = int(m.group(1))
            if num not in files_by_num:
                files_by_num[num] = []
            files_by_num[num].append(f)
            
    count = 0
    for j, scene in enumerate(prompts):
        num = j + 1
        if num in files_by_num:
            files = sorted(files_by_num[num], key=lambda x: len(x), reverse=True)
            file_to_rename = files[0] # Prefer the longest filename if duplicates
            
            safe_scene = sanitize_filename(scene)
            
            ext = os.path.splitext(file_to_rename)[1]
            new_name = f"{num:03d} - {safe_scene}{ext}"
            new_path = os.path.join(images_dir, new_name)
            
            if os.path.basename(file_to_rename) == new_name:
                continue
                
            try:
                os.rename(file_to_rename, new_path)
                count += 1
            except Exception as e:
                print(f"Error renaming {os.path.basename(file_to_rename)} in video {i}: {e}")
                
    print(f"Video {i}: Renamed {count} images.")
    total_renamed += count

print(f"Total images renamed across all selected videos: {total_renamed}")
