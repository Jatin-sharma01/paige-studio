import json
import os

audio_dir = r"e:\ai channer\script\video files\01_ACTIVE_PRODUCTION\Movie 101\03 - The Blood-Stained Currency (The French Assignats 1789-1803)\audio"
json_path = os.path.join(audio_dir, "precise_word_transcriptions.json")

with open(json_path, "r", encoding="utf-8") as f:
    data = json.load(f)

# Merge micro-segments (<2.4s) into cohesive shots
tracks = [
    ("1.wav", "Cold Hook", "COLD HOOK (0:00 - 1:30)"),
    ("2.wav", "Act 1", "ACT 1: THE BANKRUPT REVOLUTION & THE LAND MIRAGE (1789 - 1790)"),
    ("act 2.wav", "Act 2", "ACT 2: THE PRINTING PRESS (1790 - 1792)"),
    ("3.wav", "Act 3", "ACT 3: THE GUILLOTINE ECONOMY & THE LAW OF THE MAXIMUM (1793 - 1794)"),
    ("4.wav", "Act 4", "ACT 4: THE PLACE VENDÔME BONFIRE & NAPOLEON'S GOLD (1794 - 1803)"),
    ("5.wav", "Closing", "CLOSING & RESOLUTION (20:00 - 22:00)")
]

raw_shots = []
running_offset = 0

for track_file, section_key, section_title in tracks:
    tdata = data[track_file]
    segs = tdata["segments"]
    
    # Process segments and merge tiny ones
    i = 0
    track_shots = []
    while i < len(segs):
        cur = segs[i]
        start = cur["start"]
        end = cur["end"]
        text = cur["text"]
        words = list(cur["words"])
        
        # If current is very short (< 2.2s) and there is a next segment, merge
        if (end - start) < 2.2 and (i + 1) < len(segs):
            nxt = segs[i+1]
            end = nxt["end"]
            text = text + " " + nxt["text"]
            words.extend(nxt["words"])
            i += 1
            
        track_shots.append({
            "track": track_file,
            "section": section_key,
            "section_title": section_title,
            "local_start": start,
            "local_end": end,
            "tl_start": running_offset + start,
            "tl_end": running_offset + end,
            "duration": end - start,
            "text": text.strip()
        })
        i += 1
        
    raw_shots.extend(track_shots)
    running_offset += tdata["duration"]

print(f"Total raw shots generated: {len(raw_shots)}")

def fmt_time(s):
    m = int(s // 60)
    sec = s % 60
    return f"{m:02d}:{sec:06.3f}"

def fmt_short(s):
    m = int(s // 60)
    sec = int(s % 60)
    return f"{m:02d}:{sec:02d}"

print(f"Total timeline span: {fmt_short(running_offset)} ({running_offset:.2f}s)")
