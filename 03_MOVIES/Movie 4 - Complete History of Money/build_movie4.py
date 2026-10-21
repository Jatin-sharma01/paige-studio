"""
Build Movie 4 - Complete History of Money
==========================================
Assembles 19 episodes + 20 text transition cards into one final movie.

Steps:
  1. Re-encode the 4 AV1 episodes (04, 07, 18, 19) to H.264 (copy audio).
  2. Generate 20 text card clips (3 sec, white text on black, silent Opus audio).
  3. Build concat.txt in order: Intro -> Ep01 -> T1 -> Ep02 -> ... -> Ep19 -> Outro.
  4. FFmpeg concat demuxer with stream copy -> Movie_4_Final.mp4.
"""

import subprocess
import os
import sys
import textwrap
import io

# Force UTF-8 output on Windows console
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8", errors="replace")

# ─── CONFIG ───────────────────────────────────────────────────────────────────

MOVIE_DIR = os.path.dirname(os.path.abspath(__file__))
WORK_DIR = os.path.join(MOVIE_DIR, "_build")
TEXT_CARDS_DIR = os.path.join(WORK_DIR, "text_cards")
CONVERTED_DIR = os.path.join(WORK_DIR, "converted")

WIDTH = 1920
HEIGHT = 1080
FPS = 24
DURATION = 3  # seconds for each text card

# Episodes that need AV1 -> H.264 re-encoding
AV1_EPISODES = [4, 7, 18, 19]

# ─── TEXT CARDS ───────────────────────────────────────────────────────────────
# Each tuple: (filename_prefix, text_line_1, text_line_2_or_None)
# Two lines are used when the text is long enough to warrant a split.

TEXT_CARDS = [
    ("00_intro",
     "The Complete History of Money.",
     "From Ancient Shells to AI."),

    ("01_t01",
     "But how far can trust stretch?",
     "Next: The 4-Ton Coin."),

    ("02_t02",
     "For over 1,000 years,",
     "a tiny shell ruled the world."),

    ("03_t03",
     "How a split piece of wood",
     "invented the stock market."),

    ("04_t04",
     "Then, the Romans began secretly",
     "stealing from their own citizens."),

    ("05_t05",
     "1,000 years later,",
     "King Henry VIII pulled the exact same trick."),

    ("06_t06",
     "Can free money destroy an empire?",
     "Meet Mansa Musa."),

    ("07_t07",
     "When the money runs out,",
     "the ancient trap of debt begins."),

    ("08_t08",
     "Even the richest king on Earth",
     "couldn't escape debt."),

    ("09_t09",
     "The royal betrayal that forced",
     "the invention of central banking."),

    ("10_t10",
     "No crown needed.",
     "The rise of the first global mega-corporation."),

    ("11_t11",
     "The first speculative bubble in history.",
     "All over a flower."),

    ("12_t12",
     "300 years later,",
     "the panic crosses the Atlantic to America."),

    ("13_t13",
     "When one man became more powerful",
     "than the US President."),

    ("14_t14",
     "1971: The day America admitted",
     "its money was fake."),

    ("15_t15",
     "Without the gold standard,",
     "the modern 9-to-5 trap was born."),

    ("16_t16",
     "Inflation spirals.",
     "The Federal Reserve unleashes a brutal shock therapy."),

    ("17_t17",
     "Today's threat:",
     "The $500 Billion AI Debt Bomb."),

    ("18_t18",
     "The target isn't Wall Street.",
     "It's your retirement."),

    ("19_outro",
     "The technology changed.",
     "The scam never did."),
]

# ─── EPISODE FILE MAP ─────────────────────────────────────────────────────────
# Maps episode number to its original filename.

EPISODES = {
    1:  "01 - Act1 - The REAL Invention of Money Is Stranger Than You Think [sbgdaG4bkMw].mp4",
    2:  "02 - Act1 - The 4-Ton Coin at the Bottom of the Ocean [BP0pI2x8M3E].mp4",
    3:  "03 - Act1 - When Sea Shells Ruled the World [IYiyhxMDjVo].mp4",
    4:  "04 - Act1 - How a Piece of Wood Invented the Stock Market [Dxzudr19qTI].mp4",
    5:  "05 - Act2 - How the Roman Government Robbed Its Own Citizens [oSw-mv5d2RI].mp4",
    6:  "06 - Act2 - The ＂Fake＂ Silver Coin That Changed History - Until Now [iKllzvmC_EM].mp4",
    7:  "07 - Act2 - Generous King That Accidentally Destroyed a Country. [y7Zi-0aCzFc].mp4",
    8:  "08 - Act2 - Ancient Human Debt Explained With Simple Math [hSFkIgqp8NE].mp4",
    9:  "09 - Act3 - The Debt Crisis That Burned An Empire [ZPOoLUOLUnA].mp4",
    10: "10 - Act3 - King Charles II $200 Million Scam is Worse than You Know [eSlTuaNxtKE].mp4",
    11: "11 - Act3 - The Most Evil Corporations You've Never Heard Of (the Dutch East India Company) [9sgzikkk2EU].mp4",
    12: "12 - Act3 - The 400-Year-Old Scam We Keep Repeating. [P4tucrgAvp8].mp4",
    13: "13 - Act3 - The First Stock Market Crash Never Made Sense - Until Now [yJ1Zt4QTagg].mp4",
    14: "14 - Act3 - The REAL Billionaire Who Saved America [kCrLyGF3IoU].mp4",
    15: "15 - Act4 - The Day America Admitted Its Money Was Fake [AKxwAdTBKpg].mp4",
    16: "16 - Act4 - The 9-to-5 Trap Is Worse Than You Think [2so6UzroWw0].mp4",
    17: "17 - Act4 - How 20% Interest Rates Saved The US Dollar [ySDlQRLQqs8].mp4",
    18: "18 - Act4 - The $500 Billion AI Debt Bomb Hiding In Plain Sight [0nVWeymM638].mp4",
    19: "19 - Act4 - Why The AI Bubble Will Destroy Your 401k [H-U8ktjd02M].mp4",
}


def run(cmd, desc=""):
    """Run a command, printing what it does."""
    print(f"\n{'─'*60}")
    print(f"  {desc}")
    print(f"{'─'*60}")
    print(f"  CMD: {' '.join(cmd[:6])}...")
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        print(f"  ❌ FAILED!")
        print(result.stderr)
        sys.exit(1)
    print(f"  ✅ Done")
    return result


def step1_convert_av1():
    """Re-encode AV1 episodes to H.264 (video only, copy audio)."""
    print("\n" + "="*60)
    print("  STEP 1: Converting AV1 episodes to H.264")
    print("="*60)

    for ep_num in AV1_EPISODES:
        src = os.path.join(MOVIE_DIR, EPISODES[ep_num])
        dst = os.path.join(CONVERTED_DIR, EPISODES[ep_num])

        if os.path.exists(dst):
            print(f"  ⏭️  Episode {ep_num:02d} already converted, skipping.")
            continue

        run([
            "ffmpeg", "-y",
            "-i", src,
            "-c:v", "libx264",
            "-preset", "medium",
            "-crf", "18",
            "-pix_fmt", "yuv420p",
            "-r", str(FPS),
            "-c:a", "copy",
            dst,
        ], desc=f"Converting Episode {ep_num:02d} (AV1 → H.264)")


def step2_generate_text_cards():
    """Generate 3-second text card video clips."""
    print("\n" + "="*60)
    print("  STEP 2: Generating text transition cards")
    print("="*60)

    for prefix, line1, line2 in TEXT_CARDS:
        out_path = os.path.join(TEXT_CARDS_DIR, f"{prefix}.mp4")

        if os.path.exists(out_path):
            print(f"  ⏭️  {prefix}.mp4 already exists, skipping.")
            continue

        # Build the drawtext filter using textfile= to avoid escaping issues.
        # Write text to temp files, then reference them in the filter.
        font_size_1 = 52
        font_size_2 = 44 if line2 else 0
        font_path = "C:/Windows/Fonts/arial.ttf"

        # Write text to temp files
        txt1_path = os.path.join(TEXT_CARDS_DIR, f"{prefix}_line1.txt")
        with open(txt1_path, "w", encoding="utf-8") as f:
            f.write(line1)

        # Escape paths for FFmpeg drawtext filter (colons and backslashes)
        def escape_path(p):
            return p.replace("\\", "/").replace(":", "\\:")

        font_escaped = escape_path(font_path)
        txt1_escaped = escape_path(txt1_path)

        if line2:
            txt2_path = os.path.join(TEXT_CARDS_DIR, f"{prefix}_line2.txt")
            with open(txt2_path, "w", encoding="utf-8") as f:
                f.write(line2)
            txt2_escaped = escape_path(txt2_path)

            # Two lines: line1 slightly above center, line2 slightly below
            drawtext = (
                f"drawtext=textfile='{txt1_escaped}'"
                f":fontsize={font_size_1}"
                f":fontcolor=white"
                f":x=(w-text_w)/2"
                f":y=(h/2)-{font_size_1}-10"
                f":fontfile='{font_escaped}'"
                f",drawtext=textfile='{txt2_escaped}'"
                f":fontsize={font_size_2}"
                f":fontcolor=white"
                f":x=(w-text_w)/2"
                f":y=(h/2)+10"
                f":fontfile='{font_escaped}'"
            )
        else:
            drawtext = (
                f"drawtext=textfile='{txt1_escaped}'"
                f":fontsize={font_size_1}"
                f":fontcolor=white"
                f":x=(w-text_w)/2"
                f":y=(h-text_h)/2"
                f":fontfile='{font_escaped}'"
            )

        # Generate black video + silent audio, apply text overlay
        run([
            "ffmpeg", "-y",
            # Black video source
            "-f", "lavfi",
            "-i", f"color=c=black:s={WIDTH}x{HEIGHT}:r={FPS}:d={DURATION}",
            # Silent audio source (Opus needs at least 48kHz stereo to match episodes)
            "-f", "lavfi",
            "-i", f"anullsrc=r=48000:cl=stereo",
            # Apply text
            "-vf", drawtext,
            # Video encoding
            "-c:v", "libx264",
            "-preset", "medium",
            "-crf", "18",
            "-pix_fmt", "yuv420p",
            # Audio encoding — Opus to match episodes
            "-c:a", "libopus",
            "-b:a", "128k",
            # Duration
            "-t", str(DURATION),
            # Force same timebase
            "-video_track_timescale", "12288",
            out_path,
        ], desc=f"Generating text card: {prefix}")


def step3_build_concat_list():
    """Build the concat.txt file for FFmpeg concat demuxer."""
    print("\n" + "="*60)
    print("  STEP 3: Building concat.txt")
    print("="*60)

    concat_path = os.path.join(WORK_DIR, "concat.txt")
    lines = []

    def add_file(path):
        # FFmpeg concat demuxer: forward slashes, escape single quotes
        safe_path = path.replace("\\", "/").replace("'", "'\\''")
        lines.append(f"file '{safe_path}'")

    # Intro text card
    add_file(os.path.join(TEXT_CARDS_DIR, "00_intro.mp4"))

    for ep_num in range(1, 20):
        # Episode (use converted version if it was AV1)
        if ep_num in AV1_EPISODES:
            ep_path = os.path.join(CONVERTED_DIR, EPISODES[ep_num])
        else:
            ep_path = os.path.join(MOVIE_DIR, EPISODES[ep_num])
        add_file(ep_path)

        # Transition text card (01_t01 through 18_t18) or outro (19_outro)
        if ep_num < 19:
            card_name = f"{ep_num:02d}_t{ep_num:02d}.mp4"
        else:
            card_name = "19_outro.mp4"
        add_file(os.path.join(TEXT_CARDS_DIR, card_name))

    with open(concat_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")

    print(f"  ✅ Written {len(lines)} entries to concat.txt")
    return concat_path


def step4_concat_final(concat_path):
    """Concatenate all clips into the final movie using stream copy."""
    print("\n" + "="*60)
    print("  STEP 4: Assembling final movie (stream copy)")
    print("="*60)

    output = os.path.join(MOVIE_DIR, "Movie_4_Final.mp4")

    run([
        "ffmpeg", "-y",
        "-f", "concat",
        "-safe", "0",
        "-i", concat_path,
        "-c", "copy",
        output,
    ], desc="Concatenating all 39 clips into Movie_4_Final.mp4")

    # Print final file size
    size_mb = os.path.getsize(output) / (1024 * 1024)
    print(f"\n  🎬 DONE! Movie_4_Final.mp4 ({size_mb:.1f} MB)")
    print(f"     {output}")


def main():
    print("🎬 Movie 4 — Complete History of Money — Build Script")
    print("="*60)

    # Create work directories
    os.makedirs(TEXT_CARDS_DIR, exist_ok=True)
    os.makedirs(CONVERTED_DIR, exist_ok=True)

    # Verify all episode files exist
    missing = []
    for ep_num, filename in EPISODES.items():
        if not os.path.exists(os.path.join(MOVIE_DIR, filename)):
            missing.append(f"  Episode {ep_num:02d}: {filename}")
    if missing:
        print("❌ Missing episode files:")
        print("\n".join(missing))
        sys.exit(1)
    print(f"  ✅ All 19 episode files found.")

    step1_convert_av1()
    step2_generate_text_cards()
    concat_path = step3_build_concat_list()
    step4_concat_final(concat_path)


if __name__ == "__main__":
    main()
