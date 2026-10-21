import os
import sys
import json
import re
import urllib.request
import urllib.parse
import subprocess
import time

sys.stdout.reconfigure(encoding='utf-8')

ep_dir = os.path.abspath('.')
footage_dir = os.path.join(ep_dir, 'footage')
os.makedirs(footage_dir, exist_ok=True)
scratch_dir = os.path.join(ep_dir, 'scratch', 'destockd_raw')
os.makedirs(scratch_dir, exist_ok=True)

with open('scratch/needed_footage_shots.json', 'r', encoding='utf-8') as f:
    needed_shots = json.load(f)

print(f"=== DESTOCKD ARCHIVAL FOOTAGE DOWNLOADER ===")
print(f"Total shots to process: {len(needed_shots)}")

def clean_query(q, narration, desc):
    # Remove search prefixes
    q = re.sub(r'^(Destockd search:|Destockd:|Asset Query:)', '', q, flags=re.IGNORECASE).strip()
    
    # Handle composite queries like "A" + "B"
    if '\" + \"' in q:
        parts = [p.strip(' \"') for p in q.split('+')]
        return parts[0] # Primary visual
        
    q = q.strip(' \"')
    
    # If the query is an archive search for a paper document/scan, adapt it to a visual film search
    if any(k in q.lower() for k in ['archives nationales', 'bibliothèque', 'scan', 'charter seal', 'decree', 'edict']):
        if 'debt' in q.lower() or 'billet' in q.lower():
            return '18th century paper banknotes counting'
        elif 'decree' in q.lower() or 'charter' in q.lower() or 'order' in q.lower():
            return 'quill pen writing document parchment wax seal'
        elif 'pamphlet' in q.lower():
            return 'historical printing press newspaper reading'
        else:
            return '18th century parchment quill document'
            
    # Keep query focused for Destockd CLIP search (first 5-7 key words)
    words = q.split()
    if len(words) > 8:
        q = " ".join(words[:8])
    return q

def get_clip_duration(filepath):
    try:
        cmd = ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filepath]
        out = subprocess.check_output(cmd).decode().strip()
        return float(out)
    except Exception as e:
        return 0.0

def search_destockd(query):
    url = f"https://destockd.com/api/search?q={urllib.parse.quote(query)}&page=1"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            return data.get('results', [])
    except Exception as e:
        print(f"    [WARN] Search failed for '{query}': {e}")
        return []

def download_file(url, out_path):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req, timeout=30) as r, open(out_path, 'wb') as f:
        f.write(r.read())

results_summary = []
t0_batch = time.time()

for idx, s in enumerate(needed_shots):
    sid = s['shot_id']
    dur_s = s['duration_seconds']
    dur_f = s['duration_frames']
    raw_q = s['query']
    narr = s['narration']
    desc = s['description']
    
    final_output = os.path.join(footage_dir, f"shot_{sid}.mp4")
    
    # Check if already processed
    if os.path.exists(final_output) and os.path.getsize(final_output) > 200000:
        actual_dur = get_clip_duration(final_output)
        if actual_dur >= dur_s * 0.95:
            print(f"[{idx+1}/{len(needed_shots)}] Shot {sid} already exists ({actual_dur:.2f}s >= {dur_s:.2f}s), skipping...")
            results_summary.append((sid, 'EXISTING', actual_dur, dur_s))
            continue

    q = clean_query(raw_q, narr, desc)
    print(f"\n[{idx+1}/{len(needed_shots)}] Shot {sid} ({dur_s:.2f}s / {dur_f}f) -> Query: '{q}'", flush=True)
    
    results = search_destockd(q)
    if not results and q != 'historical archival film':
        # Fallback to a broader query
        fallback_q = "18th century historical street crowd"
        results = search_destockd(fallback_q)
        
    if not results:
        print(f"  [ERROR] No Destockd results for Shot {sid}")
        continue
        
    downloaded_clips = []
    accumulated_dur = 0.0
    res_idx = 0
    
    while accumulated_dur < dur_s and res_idx < len(results) and res_idx < 3:
        r = results[res_idx]
        clip_url = r['clip']
        film_name = r['film']
        shot_name = r['shot']
        
        part_path = os.path.join(scratch_dir, f"shot_{sid}_part{res_idx}.mp4")
        print(f"  Downloading Clip {res_idx+1}: {film_name} ({shot_name})...", flush=True)
        try:
            download_file(clip_url, part_path)
            c_dur = get_clip_duration(part_path)
            accumulated_dur += c_dur
            downloaded_clips.append((part_path, c_dur))
            print(f"    -> Clip length: {c_dur:.2f}s (Total accumulated: {accumulated_dur:.2f}s / required: {dur_s:.2f}s)")
        except Exception as e:
            print(f"    [WARN] Failed to download {clip_url}: {e}")
            
        res_idx += 1
        
    if not downloaded_clips:
        print(f"  [ERROR] Could not download any clips for Shot {sid}")
        continue
        
    # Standardize to 1080p 24fps libx264
    if len(downloaded_clips) == 1:
        # Single clip
        src_part = downloaded_clips[0][0]
        cmd = [
            'ffmpeg', '-y',
            '-i', src_part,
            '-c:v', 'libx264',
            '-r', '24',
            '-preset', 'fast',
            '-crf', '14',
            '-pix_fmt', 'yuv420p',
            '-vf', 'scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=black',
            final_output
        ]
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else:
        # Multiple clips to concatenate so length >= dur_s
        inputs = []
        filter_parts = []
        for c_i, (c_path, _) in enumerate(downloaded_clips):
            inputs.extend(['-i', c_path])
            filter_parts.append(f"[{c_i}:v]scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1[v{c_i}];")
        
        concat_inputs = "".join(f"[v{c_i}]" for c_i in range(len(downloaded_clips)))
        filter_str = "".join(filter_parts) + f"{concat_inputs}concat=n={len(downloaded_clips)}:v=1:a=0[outv]"
        
        cmd = [
            'ffmpeg', '-y',
            *inputs,
            '-filter_complex', filter_str,
            '-map', '[outv]',
            '-c:v', 'libx264',
            '-r', '24',
            '-preset', 'fast',
            '-crf', '14',
            '-pix_fmt', 'yuv420p',
            final_output
        ]
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        
    final_dur = get_clip_duration(final_output)
    sz_mb = os.path.getsize(final_output) / (1024 * 1024)
    print(f"  [SUCCESS] shot_{sid}.mp4 ready: {final_dur:.2f}s (required: {dur_s:.2f}s), size: {sz_mb:.2f} MB", flush=True)
    results_summary.append((sid, 'DOWNLOADED', final_dur, dur_s))

t1_batch = time.time()
print(f"\n=======================================================")
print(f"ALL ARCHIVAL FOOTAGE DOWNLOADED & STANDARDIZED in {t1_batch - t0_batch:.2f}s!")
print(f"Total processed: {len(results_summary)} / {len(needed_shots)}")
print(f"=======================================================")
