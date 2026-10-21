import json
import os

audio_dir = r"e:\ai channer\script\video files\01_ACTIVE_PRODUCTION\Movie 101\03 - The Blood-Stained Currency (The French Assignats 1789-1803)\audio"
main_json_path = os.path.join(audio_dir, "precise_word_transcriptions.json")
act2_json_path = os.path.join(audio_dir, "act2_transcription.json")

with open(main_json_path, "r", encoding="utf-8") as f:
    main_data = json.load(f)

with open(act2_json_path, "r", encoding="utf-8") as f:
    act2_data = json.load(f)

# Build ordered 6-track dictionary
ordered_tracks = [
    ("1.wav", "Cold Hook (0:00 - 1:30)", main_data["1.wav"]),
    ("2.wav", "Act 1: The Bankrupt Revolution & The Land Mirage (1789-1790)", main_data["2.wav"]),
    ("act 2.wav", "Act 2: The Printing Press (1790-1792)", act2_data),
    ("3.wav", "Act 3: The Guillotine Economy & The Law of the Maximum (1793-1794)", main_data["3.wav"]),
    ("4.wav", "Act 4: The Place Vendôme Bonfire & Napoleon's Gold (1794-1803)", main_data["4.wav"]),
    ("5.wav", "Closing & Resolution (20:00 - 22:00)", main_data["5.wav"]),
]

unified_data = {}
for fname, title, data in ordered_tracks:
    unified_data[fname] = {
        "title": title,
        "section": data.get("section", title),
        "duration": data["duration"],
        "word_count": data["word_count"],
        "segments": data["segments"]
    }

# Save unified json
with open(main_json_path, "w", encoding="utf-8") as f:
    json.dump(unified_data, f, indent=2, ensure_ascii=False)
print("Updated unified precise_word_transcriptions.json")

# Helpers for formatting
def fmt_time(seconds):
    m = int(seconds // 60)
    s = seconds % 60
    return f"{m:02d}:{s:06.3f}"

def fmt_time_short(seconds):
    m = int(seconds // 60)
    s = int(seconds % 60)
    return f"{m:02d}:{s:02d}"

total_dur = sum(d["duration"] for d in unified_data.values())
total_words = sum(d["word_count"] for d in unified_data.values())

doc_lines = []
doc_lines.append("# Episode 03: The Blood-Stained Currency")
doc_lines.append("## (The French Assignats & Napoleon, 1789 to 1803)")
doc_lines.append("### Complete Master Script with Audio Timestamps\n")

doc_lines.append(f"**Total Audio Duration:** {fmt_time_short(total_dur)} ({total_dur:.2f} seconds | ~19.5 minutes)")
doc_lines.append(f"**Total Spoken Words Transcribed:** {total_words} words")
doc_lines.append(f"**Number of Audio Tracks:** 6 tracks (All verified and transcribed)\n")

doc_lines.append("### Master Timeline Index:")
running_tl = 0
for fname, title, data in ordered_tracks:
    d = unified_data[fname]
    start_tl = running_tl
    end_tl = running_tl + d["duration"]
    doc_lines.append(f"- **`{fname}`** | **{title}**: `{fmt_time_short(start_tl)} - {fmt_time_short(end_tl)}` ({d['duration']:.2f}s, {d['word_count']} words)")
    running_tl = end_tl

doc_lines.append("\n---\n")

# Detailed per-segment transcriptions
running_tl = 0
for fname, title, data in ordered_tracks:
    d = unified_data[fname]
    start_tl = running_tl
    end_tl = running_tl + d["duration"]
    
    doc_lines.append(f"## {fname.upper()} — {title.upper()}")
    doc_lines.append(f"**Timeline Range:** `[{fmt_time_short(start_tl)} - {fmt_time_short(end_tl)}]` | **Duration:** {d['duration']:.2f}s | **Words:** {d['word_count']}\n")
    
    for seg in d["segments"]:
        seg_tl_start = running_tl + seg["start"]
        seg_tl_end = running_tl + seg["end"]
        
        doc_lines.append(f"**[{fmt_time(seg_tl_start)} -> {fmt_time(seg_tl_end)}]** *(Track: {fmt_time(seg['start'])} - {fmt_time(seg['end'])})*")
        doc_lines.append(f"> {seg['text']}\n")
    
    running_tl = end_tl
    doc_lines.append("\n---\n")

out_doc = r"e:\ai channer\script\video files\01_ACTIVE_PRODUCTION\Movie 101\03 - The Blood-Stained Currency (The French Assignats 1789-1803)\script with audio timestamps.md"
with open(out_doc, "w", encoding="utf-8") as f:
    f.write("\n".join(doc_lines))

print(f"Successfully generated full master document: {out_doc}")
