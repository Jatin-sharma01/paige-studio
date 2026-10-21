# Master Documentary Production Rulebook
## The Mixed-Media Archival Standard (AI Channer Default Workflow)

> **Document Status:** Active Channel Production Standard (Replaces Legacy Single-Track MS Paint Workflow)  
> **Target Format:** High-Retention Video Essays & Economic History Documentaries (1080p @ 24fps / 4K)  
> **Master Reference Implementation:** *Episode 01 — The King's Secret Loan (Bank of England 1694)*

---

## 1. Core Philosophy: Old Approach vs. New Approach

### The Old Approach (Deprecated)
- **Single Visual Medium:** 100% flat MS Paint stickman illustrations on a single video track.
- **Pacing Limitations:** Every scene relied on a static image holding for 3–5 seconds, causing visual fatigue on long documentary runtimes (10–20+ minutes).
- **Abstract Explanations:** Economic data, charts, and institutional mechanics were reduced to crude hand-drawn stickman metaphors or generic text scribbles.
- **Generic Documents:** Historical treaties, bank charters, and ledgers were often represented by placeholder stock images or random web downloads without primary source validation.

### The New Approach (The Broadcast Mixed-Media Standard)
Our new production standard combines **four distinct visual layers** into a cohesive, high-retention documentary experience inspired by elite educational creators (LEMMiNO, Johnny Harris, Vox, Magnates Media):

1. **Authentic Primary Source Documents:** High-resolution scans from the British Museum, Bank of England Archives, UK National Archives, and Yale Center for British Art. Every historical charter, treaty, and coin ledger is verified for historical authenticity.
2. **Cinematic Archival Motion Footage:** High-definition historical combat, minting furnaces, quill signatures, and vault operations that inject cinematic gravity and momentum.
3. **Bespoke Programmatic Motion Graphics (HTML5 / Opus-JS):** Custom-coded, 60fps/24fps physics-based animations for all balance sheets, deficit meters, rate drops, flowcharts, and financial mechanics, styled with an antique archival ledger aesthetic.
4. **Stylized MS Paint Illustrations:** Retained specifically for satirical character gags, merchant interactions, and comedic relief to preserve the channel's beloved brand identity.
5. **Subtle Camera Life (Automated Ken Burns):** Zero static images. Every still photograph or painting receives automated slow push-ins/push-outs with smooth ease-in/out curves.
6. **Broadcast-Standard Subtitles:** Clean, Netflix/YouTube-grade typography (Inter/Roboto Bold, pure white with black stroke and drop shadow), broken strictly on grammatical pauses.
7. **Archival & Representational Disclaimer:** A 3.0-second broadcast-style opening notice protecting legal Fair Use and clearly distinguishing authentic primary documents from illustrative reenactments.

---

## 2. Multi-Track Timeline Architecture (DaVinci Resolve)

Every project must maintain the following multi-track hierarchy:

```
┌────────────────────────────────────────────────────────────────────────┐
│ Track ST1: Subtitle Track 1 (Netflix/YouTube 48pt Bold, Black Stroke)   │
├────────────────────────────────────────────────────────────────────────┤
│ Track V2:  Motion Graphics (Bespoke HTML5/Opus-JS Canvas Animations)    │
├────────────────────────────────────────────────────────────────────────┤
│ Track V1:  Base Visual Media (Archival Video + Stills with Dynamic Zoom)│
├────────────────────────────────────────────────────────────────────────┤
│ Track A1:  Master Audio Narration (Whisper Speech-Aligned, Normalized) │
└────────────────────────────────────────────────────────────────────────┘
```

- **Frame Rate Standard:** Exactly **24.000 fps** throughout the entire pipeline (Narration, Motion Graphics, Resolve Timeline, and Export).
- **Zero Gaps Policy:** There must be exactly zero unmapped frames between clips. Every frame from `0` to end must be covered.
- **Speech Sync Standard:** Visual transitions must snap to the exact millisecond of the narrator's vocal cadence, determined via Whisper word-level timestamps.

---

## 3. End-to-End 9-Phase Production Workflow

```mermaid
flowchart TD
    A[Phase 1: Scripting & Anti-Hallucination Audit] --> B[Phase 2: Audio Narration & Whisper Alignment]
    B --> C[Phase 3: Visual Storyboarding & Mixed-Media Triage]
    C --> D[Phase 4: Document Verification & Asset Sourcing]
    C --> E[Phase 5: Programmatic Motion Graphics Development]
    D --> F[Phase 6: DaVinci Resolve Timeline Assembly]
    E --> F
    F --> G[Phase 7: Automated Camera Motion & Dynamic Zoom]
    F --> H[Phase 8: Subtitle Styling & SRT Generation]
    F --> I[Phase 9: Header Integrity & Media Offline Audit]
    G --> J[Phase 10: Disclaimer Placement, QC & Master Export]
    H --> J
    I --> J
```

---

### Phase 1: Scripting & Strict Fact-Checking (Rule 24)
1. **Length:** 1,500 to 2,000 words (10–13 mins standard) or 2,800 to 3,500 words (20+ min feature).
2. **Immediate Cold Hook (Zero Throat-Clearing):** Plunge into the action at `0.00s`. No "Welcome back" or introductory fluff.
3. **Story Beats (3-Act Structure):**
   - *Act 1:* Hook, stakes, and the catalytic crisis.
   - *Act 2:* Historical deep dive, escalating tension, and the darkest moment of failure.
   - *Act 3:* Modern institutional parallel, economic lesson, conversational CTA, and loop-closing resolution.
   - *Act 4:* more info if needed.
4. **Anti-Hallucination Fact-Checking:**
   - Every date, legal act, pound sterling figure, interest rate, and historical name must be corroborated against at least two primary historical sources.
   - Banned: Rounding numbers for dramatic effect, inventing quotes, and using AI giveaway vocabulary (*delve, tapestry, beacon, crucible, stark reminder*).

---

### Phase 2: Audio Narration & Word-Level Whisper Alignment
1. Generate or record high-fidelity voiceover audio.
2. Run OpenAI Whisper (or equivalent ASR) with word-level timestamping (`word_timestamps=True`).
3. Output a structured transcription JSON containing exact `start` and `end` times for every sentence and phrase.
4. Normalize audio to `-16.0 LUFS` integrated loudness with a `-1.0 dB` true peak ceiling.

---

### Phase 3: Visual Storyboarding & Mixed-Media Triage
Break the script into speech chunks (3.0 to 4.5 seconds each) and categorize every shot into one of four visual types:

| Visual Type | When to Use | Typical Asset Source |
| :--- | :--- | :--- |
| **Type A: Authentic Document Scan** | Treaties, charters, ledgers, royal proclamations, bank notes | British Museum, UK National Archives, Yale British Art |
| **Type B: Archival Motion Footage** | Battles, naval combat, mint furnaces, counting tables, quill writing | Verified historical b-roll, high-res archival motion |
| **Type C: Programmatic Motion Graphics** | Flowcharts, debt meters, interest rate comparisons, T-accounts | Custom HTML5 Canvas / Opus-JS render pipeline |
| **Type D: Stylized Character Illustration** | Merchant greed, comical king reactions, stickman dialogue | Master MS Paint prompt generator |

---

### Phase 4: Primary Document Verification & Resolution Audit
1. **No Generic Placeholders:** Never use random stock images of generic parchment for specific historical documents.
2. **Exact Matching:** If the narration mentions the *1694 Bank of England Charter*, the visual must show the actual 1694 parchment signed under the Great Seal of King William III and Queen Mary II.
3. **Multi-Document Stacking:** For long dialogue scenes discussing complex clauses, use multiple complementary authentic scans (e.g. the Charter preamble, followed by the Parliamentary Tonnage roll, followed by the original subscription list) to maintain visual rhythm.

---

### Phase 5: Programmatic Motion Graphics Engine (HTML5 / Opus-JS)

For complex financial and systemic concepts, write dedicated HTML5 Canvas animations rendered via headless Chromium and FFmpeg.

#### 1. The Antique Archival Ledger Design System:
- **Canvas Backdrop:** Radial gradient from warm antique cream (`#fefdfa`) at the center to rich parchment tan (`#e5dacf`) at the edges.
- **Ledger Ruling:** Crisp horizontal ruled lines spaced 40–48px apart in subtle translucent sepia (`rgba(168, 140, 100, 0.12)`).
- **Ink Palette:**
  - *Primary Ink / Text:* Sumi deep black (`#1c1917` / `#292524`).
  - *Archival Crimson:* Bold callouts, debt meters, warnings (`#b91c1c` / `#dc2626`).
  - *Royal British Navy:* Royal treasury, sovereign debt, parliamentary acts (`#1e3a8a` / `#2563eb`).
  - *Antique Bronze / Gold:* Coinage, gold reserves, bullion (`#b45309` / `#d97706`).
  - *Verdigris Teal:* Surplus, successful subscription, interest margins (`#0f766e` / `#059669`).
- **Typography:**
  - *Display / Headings:* Playfair Display, Cinzel, or EB Garamond (high-contrast historical serif).
  - *Data / Numbers / Badges:* Inter (tabular numbers, bold, high-legibility geometric sans).
- **Motion Physics:** Never use linear animation. Use cubic bezier easing (`easeOutExpo`, `easeInOutCubic`) and elastic spring damping on numerical counters.

#### 2. The Deterministic Render Contract:
Every animation script must expose:
```javascript
window.__film = {
  ready: false,
  seek(t) {
    // Deterministic canvas render at time t (in seconds)
    render(t);
  }
};
```
Render out frame-by-frame via Playwright headless Chromium piped into FFmpeg at 24.0fps H.264 High Profile (`-crf 16`, `-pix_fmt yuv420p`).

---

### Phase 6: Automated Camera Motion (Ken Burns on Stills)
Static stills kill video retention. To guarantee cinematic breathing room:
1. Run `python tools/production_suite/apply_motion_to_stills.py`.
2. The automation scans Video Track 1 (`V1`), detects all still images (JPEG, PNG, TIFF), and enables DaVinci Resolve's native **Dynamic Zoom**:
   - `DynamicZoomEnabled: True`
   - `DynamicZoomEase: 3` (Smooth Ease In & Out)
3. Archival motion video clips (`.mp4`, `.mov`) are automatically identified and excluded to prevent disorienting double-camera pans.

---

### Phase 7: Broadcast-Grade Subtitle Track
1. Extract speech-aligned subtitle cues directly from Whisper timestamps.
2. **Formatting Rules:**
   - Maximum 2 lines per subtitle card.
   - Maximum 37 characters per line.
   - Break strictly at natural grammatical pauses, commas, or clause boundaries. Never break mid-phrase.
3. **DaVinci Resolve Track Style Preset:**
   - **Font:** Inter Bold or Roboto Bold.
   - **Size:** 48 pt.
   - **Color:** Pure White (`#FFFFFF`).
   - **Stroke:** 2.5 pt Solid Black (`#000000`).
   - **Drop Shadow:** Opacity 0.45, Blur 4.0, Offset X: 0, Offset Y: -3.0.
   - **Alignment:** Bottom center (Y: 0.12).
4. Run `python tools/production_suite/export_clean_srt.py` to preserve a standalone `.srt` file alongside the timeline.

---

### Phase 8: Strict File Health & "Media Offline" Prevention
- **The DaVinci Resolve Decoder Trap:** Resolve determines image decoding pipelines strictly by file extension, not MIME sniffing. If a PNG or multi-picture MPO file downloaded from the web is saved with a `.jpg` extension, Resolve's `libjpeg` decoder crashes, displaying red **Media Offline** screens.
- **The Protocol:**
  1. Run `python tools/production_suite/fix_and_relink_offline_media.py`.
  2. The script checks binary magic bytes (`\xFF\xD8\xFF` for JPEG vs `\x89PNG` for PNG).
  3. Any mismatched file is losslessly re-encoded into true baseline sRGB JPEG format via Pillow.
  4. The script calls Resolve's `clip.ReplaceClip()` API, instantly relinking the media inside the Media Pool without requiring an application restart.

---

### Phase 9: Universal Archival & Representational Disclaimer Card
Every video must open with the standardized 3.0-second disclaimer card located in [`resources/reusable_assets/disclaimer/`](file:///e:/ai%20channer/script/video%20files/resources/reusable_assets/disclaimer/):
1. **Asset:** [`disclaimer_card.mp4`](file:///e:/ai%20channer/script/video%20files/resources/reusable_assets/disclaimer/disclaimer_card.mp4) (1920x1080 @ 24fps, 72 frames, 0.45s smooth fade-in / 0.45s fade-out).
2. **Placement:** Video Track 1 (`V1`), frames `[0 .. 72]`. Narration and main video begin precisely at frame `72` (3.00s).
3. **Mandatory Clauses Displayed:**
   - **Fair Use:** Archival documents and stock footage used for educational commentary under Section 107 Copyright Act.
   - **Representational Use:** Explicit notice that select visual clips, illustrations, and dramatizations are for representational/thematic purposes only.
   - **Factual Integrity:** Explicit guarantee that all historical accounts, statistics, dates, and figures are factually verified.

---

### Phase 10: Master Timeline QC & Zero-Gap Verification
Before exporting the final master video, run the complete verification suite:
1. `python tools/production_suite/check_full_timeline_coverage.py`
   - Confirms 100% video frame coverage with **0 gaps** across the entire duration.
   - Confirms 100% audio frame coverage on A1.
2. `python tools/production_suite/verify_all_online.py`
   - Verifies 0 offline clips across the entire project Media Pool.
3. `python tools/production_suite/verify_track2_motion_graphics.py`
   - Confirms all programmatic motion graphic shots align down to the exact frame with their respective speech sections.

---

## 4. Production Suite Reference Guide

The automated production tools live permanently in [`tools/production_suite/`](file:///e:/ai%20channer/script/video%20files/tools/production_suite/):

| Script | Command | Purpose |
| :--- | :--- | :--- |
| **Apply Motion** | `python tools/production_suite/apply_motion_to_stills.py` | Batch-enables Dynamic Zoom (Ease In/Out) on all still images |
| **Repair Media** | `python tools/production_suite/fix_and_relink_offline_media.py` | Fixes corrupt/PNG header mismatches and relinks in Resolve |
| **Verify Timeline** | `python tools/production_suite/check_full_timeline_coverage.py` | Verifies 100% frame coverage with zero black gaps |
| **Audit Motion Track**| `python tools/production_suite/verify_track2_motion_graphics.py`| Audits Track 2 motion graphics frame accuracy |
| **Export SRT** | `python tools/production_suite/export_clean_srt.py` | Exports clean, standard SRT file from subtitle track |
| **Media Health QC** | `python tools/production_suite/verify_all_online.py` | Guarantees all Media Pool clips report `IsOffline == False` |

---

## 5. Summary of Achievements on *Episode 01*

To document what was accomplished on our benchmark pilot episode (*The King's Secret Loan: Bank of England 1694*):

1. **Timeline Master Length:** 27,798 frames (19 minutes 18.25 seconds @ 24.000 fps).
2. **Frame Coverage:** Exactly **100.0% coverage with 0 gaps** across all video and audio tracks.
3. **Programmatic Motion Graphics (Track 2):** 13 bespoke HTML5/Canvas animated sequences (4,788 frames / ~3m 19s total) built and frame-accurately integrated.
4. **Cinematic Still Animation (Track 1):** 70 static paintings, engravings, and document scans automated with smooth DaVinci Resolve Dynamic Zoom (Ease In/Out).
5. **Archival Motion Footage:** 60 historical motion clips integrated and synchronized to speech.
6. **Subtitles:** 559 speech-aligned cues formatted to Netflix/YouTube documentary standards and exported to `.srt`.
7. **Offline Media Resolution:** 100% of media items (143 out of 143 clips) verified online after diagnosing and repairing PNG header mismatches.
8. **Universal Disclaimer:** 3.0-second broadcast-grade disclaimer card rendered, verified, and packaged into global reusable assets.
