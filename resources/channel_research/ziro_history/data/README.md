# Ziro History: raw research data

Collected on 21 October 2026 for `../README.md`. Files are named `YYYY-MM-DD_topic` (upload date plus a short topic).

| Folder | What's in it |
|---|---|
| `metadata/` | `videos.csv`: one row per video (date, title, duration, views, likes, comments, chapter count, resolution, fps, url, id). `videos.json`: the same fields plus each video's chapters and full description. Trimmed from the yt-dlp dumps. |
| `captions/` | English YouTube auto-captions (`.en.srt`) for 5 videos: Russia, US vs Latin America, Japan, China, North Korea. |
| `thumbnails/` | The thumbnail of all 17 videos, plus `all_thumbnails_contact_sheet.jpg`. |
| `frames/` | 10 frames from each of the top 3 videos (Russia, US vs Latin America, Japan), 640×360, one per shot type. The filename gives the approximate timestamp and the shot type (mascot, map, painting on blur, infographic, kinetic text, room set). |
| `frames/contact_sheets/` | Grids of 6 frames, one every 2.5 minutes. The burned-in timecodes on these run about 70 seconds early; the frame filenames are closer to the real time. |

No video files are kept. Thumbnails, frames and captions are Ziro History's copyrighted material, kept here only as private reference. Do not reuse them in Noesis videos.
