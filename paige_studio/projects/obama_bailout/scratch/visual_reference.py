"""Index a local 30 fps benchmark with lightweight frame differences and contact sheets."""
import argparse
import csv
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

WIDTH, HEIGHT = 320, 180
FPS = 30


def timestamp(frame):
    seconds = frame / FPS
    return f"{int(seconds // 60):02d}:{seconds % 60:06.3f}"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    frames = args.output / "frames"
    frames.mkdir(exist_ok=True)
    command = [
        "ffmpeg", "-v", "error", "-i", str(args.video), "-map", "0:v:0",
        "-vf", f"scale={WIDTH}:{HEIGHT}:flags=area", "-fps_mode", "passthrough",
        "-pix_fmt", "rgb24", "-c:v", "rawvideo", "-threads", "1", "-f", "rawvideo", "-",
    ]
    overview = []
    previous = retained = None
    last_cut = -FPS
    size = WIDTH * HEIGHT * 3
    with subprocess.Popen(command, stdout=subprocess.PIPE) as process, (
        args.output / "frame_index.csv"
    ).open("w", newline="") as index:
        writer = csv.writer(index)
        writer.writerow(["frame", "seconds", "difference", "cut_candidate", "sample"])
        frame = 0
        while data := process.stdout.read(size):
            if len(data) != size:
                raise RuntimeError("Incomplete raw frame")
            image = np.frombuffer(data, dtype=np.uint8).reshape(HEIGHT, WIDTH, 3)
            small = image[::3, ::3].astype(np.int16)
            difference = np.abs(small - previous).mean() if previous is not None else 0
            cut = difference >= 23 and frame - last_cut >= 8
            if cut:
                last_cut = frame
            grid = frame % (FPS * 10) == 0
            sample = grid or cut or frame == last_cut + 7
            if frame % 15 == 0:
                sample |= retained is None or np.abs(small - retained).mean() >= 2.25
            filename = ""
            if sample:
                filename = f"{frame:06d}.jpg"
                Image.fromarray(image).save(frames / filename, quality=84)
                retained = small
            if grid:
                overview.append((frame, filename))
            writer.writerow([frame, round(frame / FPS, 3), round(difference, 3), int(cut), filename])
            previous = small
            frame += 1
        if process.wait():
            raise RuntimeError("FFmpeg decode failed")

    for start in range(0, len(overview), 48):
        sheet = Image.new("RGB", (1120, 936), "#171a21")
        draw = ImageDraw.Draw(sheet)
        for i, (frame, filename) in enumerate(overview[start:start + 48]):
            x, y = (i % 7) * 160, (i // 7) * 132
            with Image.open(frames / filename) as tile:
                sheet.paste(tile.resize((160, 90), Image.Resampling.LANCZOS), (x, y))
            draw.text((x + 5, y + 94), timestamp(frame), fill="white")
        sheet.save(args.output / f"overview_{start // 48 + 1:02d}.jpg", quality=90)
    print(f"Indexed {frame} frames and wrote {len(overview)} overview tiles")


if __name__ == "__main__":
    main()

