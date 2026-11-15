# Production Status: Episode 14 — Obama to Trump Part 2 (The Firestorm)

**Research and writing update, 11 November 2026.** A new editorial draft is in `research_revision_2026-11-11/script.md`, with `sources.md`, `research.md` and `outline_and_audit.md` alongside it. It has 7,194 narration words. Its estimated duration is 40:39 at 177 wpm. The draft corrects factual and sourcing problems identified in the earlier manuscript and awaits owner script review. The checklist below records the earlier production state. Its scripting sign-off applies to the earlier version, not to this new revision.

**Last Updated:** 8 November 2026  
**Target Runtime:** 42:00 – 46:00  
**Current Script Word Count:** 7,052 words (~44.6 mins @ 158 wpm)  
**Studio Project ID:** `obama_firestorm` (`paige_studio/projects/obama_firestorm/`)

---

## Pipeline Checklist

| Step | Phase | Status | Output Files / Artifacts | Notes |
| :---: | :--- | :---: | :--- | :--- |
| **1** | **Master Scripting** | ✅ **COMPLETE** | `script.md`, `sources.md` | 7,052 words, 17 primary sources verified, bar test passed, zero banned AI words, zero em-dashes in prose, exactly 1 framing question. |
| **2** | **TTS Preparation** | ✅ **COMPLETE** | `voiceover_chunks/` (8 files), `script_tts.txt` | Formatted and split into `chapter_01.txt` through `chapter_08.txt` with citations and headers stripped (6,947 spoken words). |
| **3** | **Project Setup** | ✅ **COMPLETE** | `paige_studio/projects/obama_firestorm/` | `release.json` linked to folder 14, `audio/voice.json` configured for Voice Studio, `plan.md` initialized. |
| **4** | **Asset Manifest** | ✅ **COMPLETE** | `requests.json` (19 core archival requests) | Key portraits, documents, locations, and historical video moments pre-staged across all 8 narrative beats. |
| **5** | **Voice Generation** | ⏳ **IN PROGRESS** | `audio/` (`chapter1.wav`–`chapter8.wav`, `voice.wav`) | Voice Studio pipeline configured (`python agents/voice/voice.py obama_firestorm gen && join`). |
| **6** | **Audio Alignment** | ⏳ **PENDING** | `audio/voice.tight.wav`, `levels.json`, `aligned.json` | Run `python agents/align/align.py obama_firestorm` once audio is delivered. |
| **7** | **Scene Planning** | ⏳ **PENDING** | `plan_outline.py`, `plan.md`, `scenes.json` | Beat-by-beat scene layout, director pass, and MS Paint visual cues. |
| **8** | **Review & Sign-Off** | ⏳ **PENDING** | Review page (http://localhost:4331) | 3 checkpoints: Plan, Preview, Final Edit. |
| **9** | **Final Video Render** | ⏳ **PENDING** | `final/` (MP4) | Full 1080p long-form render. |
| **10** | **Shorts & Packaging** | ⏳ **PENDING** | `final/shorts/`, `youtube_upload.md` | 10 to 18 vertical Shorts (40–75s) cut from finished MP4 + thumbnail templates. |

---

## Checkpoint History
- **08 Nov 2026 (17:25):** Complete overhaul of `script.md`. Sized to 7,052 words (~44.6 mins @ 158 wpm) following the 5-part blueprint skeleton without sentence-spinning. Bar test verified, 17 primary sources documented, 0 banned AI words, 0 em-dashes in prose, exactly 1 framing question in narration. Stage 1 master scripting signed off.
- **08 Nov 2026 (17:35):** Prepared `voiceover_chunks/` (8 chapters, 6,947 TTS words), consolidated `script_tts.txt`, initialized Studio project `paige_studio/projects/obama_firestorm/`, configured `release.json` and `audio/voice.json`, generated and staged 19 core archival requests in `requests.json`. Pre-production pipeline complete and primed for voice generation.
