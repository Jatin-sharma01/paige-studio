import json

with open('scratch/final_media_placement_map.json', 'r', encoding='utf-8') as f:
    shots = json.load(f)

def frame_to_srt_time(f, fps=24.0):
    total_seconds = f / fps
    hours = int(total_seconds // 3600)
    minutes = int((total_seconds % 3600) // 60)
    seconds = int(total_seconds % 60)
    milliseconds = int((total_seconds - int(total_seconds)) * 1000)
    return f"{hours:02d}:{minutes:02d}:{seconds:02d},{milliseconds:03d}"

srt_lines = []
for i, s in enumerate(shots, 1):
    start_t = frame_to_srt_time(s['start_frame'])
    end_t = frame_to_srt_time(s['end_frame'])
    narr = s['narration'].strip()
    
    srt_lines.append(f"{i}")
    srt_lines.append(f"{start_t} --> {end_t}")
    srt_lines.append(narr)
    srt_lines.append("")

with open('Episode_02_Subtitles.srt', 'w', encoding='utf-8') as f:
    f.write("\n".join(srt_lines))

print(f"Updated 'Episode_02_Subtitles.srt' with {len(shots)} synchronized subtitle blocks!")
