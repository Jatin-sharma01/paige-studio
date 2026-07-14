import yt_dlp
import json
import re

channel_url = "https://www.youtube.com/channel/UCpk33F_WoSAOCxfpev1ofAQ/videos"

ydl_opts = {
    'quiet': True,
    'extract_flat': True,
    'dump_single_json': True,
}

print("Extracting user's channel videos...")
long_form_videos = []

with yt_dlp.YoutubeDL(ydl_opts) as ydl:
    info = ydl.extract_info(channel_url, download=False)
    
if 'entries' in info:
    for entry in info['entries']:
        if not entry: continue
        # Filter for long-form videos (usually > 60 seconds)
        duration = entry.get('duration')
        if duration and duration > 60:
            long_form_videos.append({
                'title': entry.get('title'),
                'duration': duration,
                'view_count': entry.get('view_count'),
                'id': entry.get('id')
            })

with open('user_videos.json', 'w', encoding='utf-8') as f:
    json.dump(long_form_videos, f, indent=2)

print(f"Found {len(long_form_videos)} long-form videos.")
