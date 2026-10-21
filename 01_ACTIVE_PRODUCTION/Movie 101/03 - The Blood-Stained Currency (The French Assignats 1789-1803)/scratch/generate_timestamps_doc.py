import json
import os

json_path = r"e:\ai channer\script\video files\01_ACTIVE_PRODUCTION\Movie 101\03 - The Blood-Stained Currency (The French Assignats 1789-1803)\audio\precise_word_transcriptions.json"
with open(json_path, "r", encoding="utf-8") as f:
    data = json.load(f)

def fmt_time(seconds):
    m = int(seconds // 60)
    s = seconds % 60
    return f"{m:02d}:{s:06.3f}"

def fmt_time_short(seconds):
    m = int(seconds // 60)
    s = int(seconds % 60)
    return f"{m:02d}:{s:02d}"

out_lines = []
out_lines.append("# Episode 03: The Blood-Stained Currency")
out_lines.append("## Script with Audio Timestamps\n")

total_time = sum(v["duration"] for v in data.values())
total_words = sum(v["word_count"] for v in data.values())

out_lines.append(f"**Total Audio Duration (Current 5 Files):** {fmt_time_short(total_time)} ({total_time:.2f} seconds)")
out_lines.append(f"**Total Spoken Words Transcribed:** {total_words} words\n")

out_lines.append("> [!WARNING]")
out_lines.append("> **ACT 2 AUDIO NOTICE:**")
out_lines.append("> In the generated audio files, `3.wav` begins directly with Act 3 (*'On January 21st, 1793, King Louis XVI climbed the steps of the scaffold...'*).")
out_lines.append("> **Act 2: The Printing Press (1790–1792)** (*'The slide began in April 1790. The Assembly lowered the interest...'* ~650 words) was skipped in TTS generation.")
out_lines.append("> Below are the exact millisecond-accurate timestamps for the 5 existing audio tracks.\n")

out_lines.append("### Timeline Index:")
running_tl = 0
for k in ["1.wav", "2.wav", "3.wav", "4.wav", "5.wav"]:
    v = data[k]
    start_tl = running_tl
    end_tl = running_tl + v["duration"]
    out_lines.append(f"- **{k}** ({v['section']}): `{fmt_time_short(start_tl)} - {fmt_time_short(end_tl)}` (Duration: {v['duration']:.2f}s, {v['word_count']} words)")
    running_tl = end_tl

out_lines.append("\n---\n")

running_tl = 0
for k in ["1.wav", "2.wav", "3.wav", "4.wav", "5.wav"]:
    v = data[k]
    section_name = v["section"]
    start_tl = running_tl
    end_tl = running_tl + v["duration"]
    
    out_lines.append(f"## {k}: {section_name.upper()} [{fmt_time_short(start_tl)} - {fmt_time_short(end_tl)}]")
    out_lines.append(f"*File Duration: {v['duration']:.2f}s | Word Count: {v['word_count']}*\n")
    
    for seg in v["segments"]:
        seg_tl_start = running_tl + seg["start"]
        seg_tl_end = running_tl + seg["end"]
        
        out_lines.append(f"**[{fmt_time(seg_tl_start)} -> {fmt_time(seg_tl_end)}]** *(Track: {fmt_time(seg['start'])} - {fmt_time(seg['end'])})*")
        out_lines.append(f"> {seg['text']}\n")
    
    running_tl = end_tl
    out_lines.append("\n---\n")

out_doc = r"e:\ai channer\script\video files\01_ACTIVE_PRODUCTION\Movie 101\03 - The Blood-Stained Currency (The French Assignats 1789-1803)\script with audio timestamps.md"
with open(out_doc, "w", encoding="utf-8") as f:
    f.write("\n".join(out_lines))

print("Successfully written to:", out_doc)
