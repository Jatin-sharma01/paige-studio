import json
import os
import sys
import glob
from urllib.request import pathname2url

sys.stdout.reconfigure(encoding='utf-8')

if os.path.exists('timeline_shot_map.json'):
    ep_dir = os.path.abspath('.')
else:
    ep_dir = os.path.abspath('01_ACTIVE_PRODUCTION/Movie 101/02 - The Copycat Disaster (John Law and Mississippi Bubble 1720)')
shot_map_path = os.path.join(ep_dir, 'timeline_shot_map.json')
xml_output_path = os.path.join(ep_dir, 'timeline_fcpxml.xml')

with open(shot_map_path, 'r', encoding='utf-8') as f:
    timeline_data = json.load(f)

shots = timeline_data['shots']
total_frames = timeline_data['total_frames']
FPS = 24

def to_file_url(abs_path):
    clean = os.path.abspath(abs_path)
    drive, rest = os.path.splitdrive(clean)
    drive_letter = drive.replace(':', '')
    url_rest = pathname2url(rest).replace('///', '/').replace('//', '/')
    return f"file://localhost/{drive_letter}:{url_rest}"

# Footage map
footage_files = {os.path.basename(f): f for f in glob.glob(os.path.join(ep_dir, 'footage', 'shot_*.mp4'))}

# Build FCPXML / Final Cut XML (xmeml v5)
xml = []
xml.append("<?xml version='1.0' encoding='utf-8'?>")
xml.append("<xmeml version=\"5\">")
xml.append("  <sequence>")
xml.append("    <name>Episode 02 - The Copycat Disaster (John Law and the Mississippi Bubble 1720) - Master</name>")
xml.append(f"    <duration>{total_frames}</duration>")
xml.append("    <rate>")
xml.append("      <timebase>24</timebase>")
xml.append("      <ntsc>FALSE</ntsc>")
xml.append("    </rate>")
xml.append("    <media>")
xml.append("      <video>")
xml.append("        <format>")
xml.append("          <samplecharacteristics>")
xml.append("            <width>1920</width>")
xml.append("            <height>1080</height>")
xml.append("            <pixelaspectratio>square</pixelaspectratio>")
xml.append("            <rate>")
xml.append("              <timebase>24</timebase>")
xml.append("              <ntsc>FALSE</ntsc>")
xml.append("            </rate>")
xml.append("          </samplecharacteristics>")
xml.append("        </format>")

# Video Track 1: Base Visuals (Motion Graphics, MS Paint, Documents)
xml.append("        <track>")
for s in shots:
    sid = s['shot_id']
    start_f = s['start_frame']
    dur_f = s['duration_frames']
    end_f = s['end_frame']
    narr = s['narration'].replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    desc = s['description'].replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    
    mg_mp4 = os.path.join(ep_dir, 'motion_graphics', f"shot_{sid}", f"shot_{sid}.mp4")
    if os.path.exists(mg_mp4):
        abs_url = to_file_url(mg_mp4)
        filename = f"shot_{sid}.mp4"
        xml.append(f"          <clipitem id=\"clip_v1_{sid}\">")
        xml.append(f"            <name>{filename}</name>")
        xml.append(f"            <duration>{dur_f}</duration>")
        xml.append("            <rate><timebase>24</timebase><ntsc>FALSE</ntsc></rate>")
        xml.append(f"            <start>{start_f}</start>")
        xml.append(f"            <end>{end_f}</end>")
        xml.append(f"            <in>0</in>")
        xml.append(f"            <out>{dur_f}</out>")
        xml.append(f"            <file id=\"file_v1_{sid}\">")
        xml.append(f"              <name>{filename}</name>")
        xml.append(f"              <pathurl>{abs_url}</pathurl>")
        xml.append("              <rate><timebase>24</timebase><ntsc>FALSE</ntsc></rate>")
        xml.append(f"              <duration>{dur_f}</duration>")
        xml.append("            </file>")
        xml.append(f"            <comments>Shot {sid}: {narr}</comments>")
        xml.append("          </clipitem>")
xml.append("        </track>")

# Video Track 2: Archival Footage Layer (Destockd Clips)
xml.append("        <track>")
for s in shots:
    sid = s['shot_id']
    start_f = s['start_frame']
    dur_f = s['duration_frames']
    end_f = s['end_frame']
    narr = s['narration'].replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    
    foot_name = f"shot_{sid}.mp4"
    if foot_name in footage_files:
        abs_url = to_file_url(footage_files[foot_name])
        xml.append(f"          <clipitem id=\"clip_v2_{sid}\">")
        xml.append(f"            <name>{foot_name}</name>")
        xml.append(f"            <duration>{dur_f}</duration>")
        xml.append("            <rate><timebase>24</timebase><ntsc>FALSE</ntsc></rate>")
        xml.append(f"            <start>{start_f}</start>")
        xml.append(f"            <end>{end_f}</end>")
        xml.append(f"            <in>0</in>")
        xml.append(f"            <out>{dur_f}</out>")
        xml.append(f"            <file id=\"file_v2_{sid}\">")
        xml.append(f"              <name>{foot_name}</name>")
        xml.append(f"              <pathurl>{abs_url}</pathurl>")
        xml.append("              <rate><timebase>24</timebase><ntsc>FALSE</ntsc></rate>")
        xml.append(f"              <duration>{dur_f}</duration>")
        xml.append("            </file>")
        xml.append(f"            <comments>Archival Footage Shot {sid}: {narr}</comments>")
        xml.append("          </clipitem>")
xml.append("        </track>")

xml.append("      </video>")

# Audio Track 1: 5 Master continuous narration WAV files
xml.append("      <audio>")
xml.append("        <track>")
audio_sequence = [
    ('01_cold_hook.wav', 0, 1795),
    ('02_act1.wav', 1795, 7878),
    ('03_act2.wav', 7878, 13410),
    ('04_act3.wav', 13410, 17597),
    ('05_act4.wav', 17597, 24341)
]

for a_idx, (a_file, a_start, a_end) in enumerate(audio_sequence):
    a_abs = os.path.join(ep_dir, 'audio', a_file)
    a_dur = a_end - a_start
    if os.path.exists(a_abs):
        a_url = to_file_url(a_abs)
        xml.append(f"          <clipitem id=\"audio_act_{a_idx+1}\">")
        xml.append(f"            <name>{a_file}</name>")
        xml.append(f"            <duration>{a_dur}</duration>")
        xml.append("            <rate><timebase>24</timebase><ntsc>FALSE</ntsc></rate>")
        xml.append(f"            <start>{a_start}</start>")
        xml.append(f"            <end>{a_end}</end>")
        xml.append(f"            <in>0</in>")
        xml.append(f"            <out>{a_dur}</out>")
        xml.append(f"            <file id=\"audio_file_{a_idx+1}\">")
        xml.append(f"              <name>{a_file}</name>")
        xml.append(f"              <pathurl>{a_url}</pathurl>")
        xml.append("              <rate><timebase>24</timebase><ntsc>FALSE</ntsc></rate>")
        xml.append(f"              <duration>{a_dur}</duration>")
        xml.append("            </file>")
        xml.append("          </clipitem>")

xml.append("        </track>")
xml.append("      </audio>")
xml.append("    </media>")
xml.append("  </sequence>")
xml.append("</xmeml>")

with open(xml_output_path, 'w', encoding='utf-8') as f:
    f.write("\n".join(xml))

print(f"Master FCPXML updated with Video Track 1 (144 clips), Video Track 2 (51 clips), and Audio Track 1!")
