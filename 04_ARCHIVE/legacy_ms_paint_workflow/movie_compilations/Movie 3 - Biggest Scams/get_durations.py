import os, subprocess
for f in sorted(os.listdir('.')):
    if f.endswith('.mp4'):
        out = subprocess.check_output(f'ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "{f}"', shell=True)
        print(f'{f}: {out.decode().strip()}')
