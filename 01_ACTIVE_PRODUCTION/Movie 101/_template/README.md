# Episode NN — Title

Copy this folder to `NN - Short Title (Topic Year)/` and fill it in step by step (pipeline in `CLAUDE.md`, section 3).

| File / folder | Step | Contents |
|---|---|---|
| `script.md` | 1 | Full script with act headings. |
| `script_tts.txt` | 2 | Narration only, spelled out for TTS. |
| `voiceover_chunks/` | 2 | Optional: script split into `NN_section.txt` chunks for TTS. |
| `audio/` | 3 | Voice-over audio (not in git) and `precise_word_transcriptions.json`. |
| `storyboard.md` | 4 | Timecoded shot list with look bible and reusable asset list. |
| `storyboard.csv` | 4 | Same shots as data: `shot_id,section,start_tc,end_tc,start_s,end_s,duration_s,start_frame,end_frame,type,narration,visual_and_motion,overlay_sfx` |
| `noesis_prompts_<section>.txt` | 5 | MS Paint prompts for Google Flow, one per line, blank line between. |
| `motion_graphics/shot_NNN/index.html` | 6 | One deterministic canvas animation per shot. |
| `scratch/` | any | One-off helper scripts. |

Visual direction for this episode: _(ask the owner, then note it here)_
