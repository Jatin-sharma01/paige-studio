"""
YouTube Shorts Generator
========================
Automatically generates YouTube Shorts from long-form videos.

Pipeline:
1. faster-whisper transcribes each video with timestamps
2. OpenRouter LLM identifies story segments and generates text hooks
3. FFmpeg cuts, reformats to 9:16 with white bars, and burns text hooks

Usage:
    python shorts_generator.py
"""

import sys
import json
import subprocess
import re
import requests
from pathlib import Path
from faster_whisper import WhisperModel


# ─── Configuration ───────────────────────────────────────────────────────────
INPUT_PATH = Path(r"e:\ai channer\script\video files\all videos\Noesis Bedroom")
OUTPUT_DIR = Path(r"e:\ai channer\script\video files\all videos\shorts")
ENV_FILE = Path(r"e:\ai channer\script\video files\.env")

OUTPUT_WIDTH = 1080
OUTPUT_HEIGHT = 1920
FONT_PATH = "C:/Windows/Fonts/arial.ttf"  # Helvetica equivalent on Windows
FONT_SIZE = 48
BAR_COLOR = "white"  # Can be overwritten by GUI
ADD_TEXT_HOOK = True # Can be overwritten by GUI
SRT_PATH = ""        # Optional SRT file
CONTENT_TYPE = "video" # "video" or "vod"

WHISPER_MODEL_SIZE = "base"
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"
LLM_MODEL = "google/gemini-2.5-flash"


# ─── Helpers ─────────────────────────────────────────────────────────────────

def load_api_key():
    """Load OpenRouter API key from .env file."""
    if not ENV_FILE.exists():
        sys.exit(f"ERROR: .env file not found at {ENV_FILE}")
    with open(ENV_FILE, "r") as f:
        for line in f:
            if line.strip().startswith("OPENROUTER_API_KEY="):
                return line.strip().split("=", 1)[1].strip()
    sys.exit("ERROR: OPENROUTER_API_KEY not found in .env file")


def get_video_dimensions(video_path):
    """Get source video dimensions using ffprobe."""
    cmd = [
        "ffprobe", "-v", "error", "-select_streams", "v:0",
        "-show_entries", "stream=width,height", "-of", "json", str(video_path)
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    info = json.loads(result.stdout)
    s = info["streams"][0]
    return s["width"], s["height"]


def parse_subtitle_time(time_str):
    """Convert SRT/VTT timestamp to seconds."""
    parts = time_str.replace(',', '.').split(':')
    if len(parts) == 3:
        return int(parts[0])*3600 + int(parts[1])*60 + float(parts[2])
    elif len(parts) == 2:
        return int(parts[0])*60 + float(parts[1])
    return 0.0

def parse_srt(srt_file):
    """Parse SRT/VTT file into segment format."""
    print(f"  [1/3] Parsing subtitles from {Path(srt_file).name}...")
    with open(srt_file, 'r', encoding='utf-8') as f:
        content = f.read()
    segments = []
    for block in re.split(r'\n\s*\n', content.strip()):
        lines = block.strip().split('\n')
        if len(lines) >= 3 or (len(lines) >= 2 and '-->' in lines[0]):
            time_line = lines[1] if '-->' in lines[1] else lines[0]
            text_start = 2 if '-->' in lines[1] else 1
            text = " ".join(lines[text_start:]).strip()
            text = re.sub(r'<[^>]+>', '', text)
            
            times = time_line.split('-->')
            if len(times) == 2:
                start = parse_subtitle_time(times[0].strip())
                end = parse_subtitle_time(times[1].strip())
                segments.append({"start": start, "end": end, "text": text})
    print(f"       Found {len(segments)} subtitle blocks.")
    return segments

def transcribe_video(video_path, whisper_model):
    """Transcribe video with faster-whisper, return segments with timestamps."""
    print(f"  [1/3] Transcribing with Whisper ({WHISPER_MODEL_SIZE})...")
    segments, info = whisper_model.transcribe(
        str(video_path), beam_size=5, language="en", vad_filter=True
    )
    result = []
    for seg in segments:
        result.append({
            "start": round(seg.start, 2),
            "end": round(seg.end, 2),
            "text": seg.text.strip()
        })
    print(f"       Found {len(result)} segments ({info.duration:.0f}s total)")
    return result, info.duration


def get_story_segments(transcript_segments, video_duration, api_key):
    """Send transcript to LLM in chunks, get back story segments with text hooks."""
    print(f"  [2/3] Analyzing transcript with LLM...")

    CHUNK_DURATION = 1200 # 20 minutes
    chunks = []
    current_chunk = []
    chunk_start = 0
    
    for seg in transcript_segments:
        current_chunk.append(seg)
        if seg["end"] - chunk_start >= CHUNK_DURATION:
            chunks.append(current_chunk)
            current_chunk = []
            chunk_start = seg["end"]
            
    if current_chunk:
        chunks.append(current_chunk)
        
    all_segments = []
    
    for i, chunk in enumerate(chunks):
        if len(chunks) > 1:
            print(f"       Analyzing chunk {i+1}/{len(chunks)}...")
            
        lines = [f"[{s['start']:.2f} - {s['end']:.2f}] {s['text']}" for s in chunk]
        transcript_text = "\n".join(lines)

        if CONTENT_TYPE == "vod":
            prompt_rules = (
                "- Find educational vocal technique breakdowns, funny interactions, or impressive moments.\n"
                "- Ensure there is NO dead air. Cut around pauses.\n"
                "- MUST tell a COMPLETE mini-story or idea.\n"
                "- MINIMUM duration: 30 seconds. Maximum: 90 seconds. Prefer 40-60s.\n"
                "- Cover the most interesting, hookable parts."
            )
        else:
            prompt_rules = (
                "- Each segment MUST tell a COMPLETE mini-story or idea. Never cut mid-thought.\n"
                "- MINIMUM duration: 30 seconds. Maximum: 90 seconds. Prefer 40-60s.\n"
                "- NEVER return a segment shorter than 30 seconds. Combine small ideas into one segment if needed.\n"
                "- SKIP intro greetings, subscribe CTAs, and sponsor segments.\n"
                "- Cover the most interesting, hookable parts. Quality over quantity."
            )

        prompt = f"""You are a YouTube Shorts editor. Below is a chunk of a transcript from a long-form video (Timestamps in seconds). Identify self-contained segments for YouTube Shorts.

RULES:
{prompt_rules}
- Segments must NOT overlap.
- For each segment, write a punchy TEXT HOOK (max 8 words) that creates curiosity/shock.
- The hook should ADD context, not repeat narration.
- Do NOT use apostrophes or colons in the text hook.

TRANSCRIPT CHUNK:
{transcript_text}

Return ONLY a JSON array, no markdown fences, no explanation:
[{{\"start_time\":12.5,\"end_time\":58.3,\"text_hook\":\"Hook text here\"}}]"""

        resp = requests.post(
            OPENROUTER_URL,
            headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
            json={"model": LLM_MODEL, "messages": [{"role": "user", "content": prompt}], "temperature": 0.3},
            timeout=120,
        )

        if resp.status_code != 200:
            print(f"       ERROR: API returned {resp.status_code}: {resp.text[:300]}")
            continue

        resp_json = resp.json()
        if "choices" not in resp_json or not resp_json["choices"]:
            print(f"       ERROR: Missing 'choices' in API response. Response: {resp.text[:300]}")
            continue

        content = resp_json["choices"][0]["message"]["content"].strip()
        # Safely extract the JSON array even if the LLM includes conversational text
        start_idx = content.find('[')
        end_idx = content.rfind(']')
        if start_idx != -1 and end_idx != -1:
            content = content[start_idx:end_idx+1]

        try:
            segments = json.loads(content)
            all_segments.extend(segments)
            if len(chunks) > 1:
                print(f"         Found {len(segments)} shorts in this chunk.")
        except json.JSONDecodeError as e:
            print(f"       ERROR: Bad JSON from LLM: {e}\n       {content[:300]}")
            continue

    print(f"       Total: Found {len(all_segments)} story segments:")
    for seg in all_segments:
        dur = seg["end_time"] - seg["start_time"]
        print(f"         [{seg['start_time']:.1f}s-{seg['end_time']:.1f}s] ({dur:.0f}s) \"{seg['text_hook']}\"")
    return all_segments


def generate_short(video_path, segment, output_path, top_bar_height):
    """FFmpeg: cut segment, reformat to 9:16 white bars, burn text hook."""
    start = segment["start_time"]
    duration = segment["end_time"] - segment["start_time"]

    # Handle text hook logic
    drawtext_str = ""
    if ADD_TEXT_HOOK:
        font_color = "black" if BAR_COLOR == "white" else "white"
        # Escape special chars for FFmpeg drawtext filter syntax
        hook = segment["text_hook"]
        hook = hook.replace("\\", "\\\\").replace("'", "\u2019").replace(":", "\\:").replace(";", "\\;")
        
        # Center text vertically in top white/black bar
        text_y = max(0, (top_bar_height - FONT_SIZE) // 2)
        font_escaped = FONT_PATH.replace(":", "\\:")
        
        drawtext_str = (
            f",drawtext=text='{hook}'"
            f":fontfile='{font_escaped}'"
            f":fontsize={FONT_SIZE}"
            f":fontcolor={font_color}"
            f":x=(w-text_w)/2"
            f":y={text_y}"
        )

    # Write filter to a temp script file to avoid all shell quoting issues
    filter_script = output_path.parent / f"_filter_{output_path.stem}.txt"
    filter_content = (
        f"crop=iw:ih-10:0:5,"
        f"scale={OUTPUT_WIDTH}:-2,"
        f"pad={OUTPUT_WIDTH}:{OUTPUT_HEIGHT}:0:({OUTPUT_HEIGHT}-ih)/2:{BAR_COLOR}"
        f"{drawtext_str}"
    )
    with open(filter_script, "w", encoding="utf-8") as f:
        f.write(filter_content)

    cmd = [
        "ffmpeg", "-y", "-ss", str(start), "-i", str(video_path),
        "-t", str(duration),
        "-filter_script:v", str(filter_script),
        "-c:v", "libx264", "-preset", "medium", "-crf", "23",
        "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart",
        str(output_path),
    ]

    result = subprocess.run(cmd, capture_output=True, text=True)

    # Clean up temp filter script
    if filter_script.exists():
        filter_script.unlink()

    if result.returncode != 0:
        print(f"       FFMPEG ERROR: {result.stderr[-400:]}")
        return False
    return True


# ─── Main Pipeline ───────────────────────────────────────────────────────────

def process_video(video_path, whisper_model, api_key):
    """Full pipeline for a single video."""
    name = video_path.stem
    out_dir = OUTPUT_DIR / name
    out_dir.mkdir(parents=True, exist_ok=True)

    print(f"\n{'='*60}")
    print(f"Processing: {name}")
    print(f"{'='*60}")

    # Check if already processed (segments.json exists and shorts exist)
    segments_file = out_dir / "segments.json"

    # Step 1: Transcribe (or load cached / srt)
    transcript_file = out_dir / "transcript.json"
    if transcript_file.exists():
        print(f"  [1/3] Transcript cached, loading...")
        with open(transcript_file, "r", encoding="utf-8") as f:
            transcript = json.load(f)
        video_duration = transcript[-1]["end"] if transcript else 0
    elif SRT_PATH and Path(SRT_PATH).exists():
        transcript = parse_srt(SRT_PATH)
        video_duration = transcript[-1]["end"] if transcript else 0
        with open(transcript_file, "w", encoding="utf-8") as f:
            json.dump(transcript, f, indent=2, ensure_ascii=False)
    else:
        transcript, video_duration = transcribe_video(video_path, whisper_model)
        if not transcript:
            print("  ERROR: Empty transcript. Skipping.")
            return
        with open(transcript_file, "w", encoding="utf-8") as f:
            json.dump(transcript, f, indent=2, ensure_ascii=False)

    # Step 2: LLM segmentation (or load cached)
    if segments_file.exists():
        print(f"  [2/3] Segments cached, loading...")
        with open(segments_file, "r", encoding="utf-8") as f:
            story_segments = json.load(f)
    else:
        story_segments = get_story_segments(transcript, video_duration, api_key)
        if not story_segments:
            print("  ERROR: No segments from LLM. Skipping.")
            return
        with open(segments_file, "w", encoding="utf-8") as f:
            json.dump(story_segments, f, indent=2, ensure_ascii=False)

    # Step 3: Generate shorts with FFmpeg
    print(f"  [3/3] Generating {len(story_segments)} shorts with FFmpeg...")

    # Calculate top bar height from source video dimensions
    src_w, src_h = get_video_dimensions(video_path)
    scaled_h = int(OUTPUT_WIDTH * src_h / src_w)
    if scaled_h % 2 != 0:
        scaled_h += 1
    top_bar_h = (OUTPUT_HEIGHT - scaled_h) // 2

    for i, seg in enumerate(story_segments, 1):
        # Create a clean title for the filename using the text hook
        clean_title = re.sub(r'[<>:"/\\|?*]', '', seg['text_hook']).strip()
        out_file = out_dir / f"{clean_title}.mp4"
        
        dur = seg["end_time"] - seg["start_time"]
        print(f"       [{i}/{len(story_segments)}] {out_file.name} ({dur:.0f}s)...", end=" ")

        if out_file.exists():
            print("CACHED")
            continue

        ok = generate_short(video_path, seg, out_file, top_bar_h)
        if ok:
            mb = out_file.stat().st_size / (1024 * 1024)
            print(f"OK ({mb:.1f}MB)")
        else:
            print("FAILED")

    print(f"  Done -> {out_dir}")


def main():
    print("=" * 60)
    print("  YouTube Shorts Generator")
    print("=" * 60)

    api_key = load_api_key()
    print(f"[OK] API key loaded")

    if INPUT_PATH.is_file():
        video_files = [INPUT_PATH]
    else:
        video_files = []
        video_files.extend(INPUT_PATH.glob("*.mkv"))
        video_files.extend(INPUT_PATH.glob("*.mp4"))
        video_files.sort()
        
    if not video_files:
        sys.exit(f"No .mkv or .mp4 files found at {INPUT_PATH}")
    print(f"[OK] Found {len(video_files)} videos")

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    print(f"[OK] Output: {OUTPUT_DIR}")

    print(f"  Loading Whisper model ({WHISPER_MODEL_SIZE})...")
    whisper_model = WhisperModel(WHISPER_MODEL_SIZE, device="cpu", compute_type="int8")
    print(f"[OK] Whisper ready")

    for video_path in video_files:
        process_video(video_path, whisper_model, api_key)

    print(f"\n{'='*60}")
    print(f"  ALL DONE! {len(video_files)} videos processed.")
    print(f"  Output: {OUTPUT_DIR}")
    print(f"{'='*60}")


if __name__ == "__main__":
    main()
