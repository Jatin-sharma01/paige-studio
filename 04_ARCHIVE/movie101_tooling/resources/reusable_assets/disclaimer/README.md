# Universal Archival & Representational Disclaimer Card

> **Ep 01 to 03 only.** From Movie 101 Ep 04 on there is no disclaimer card; the disclaimer text goes in the YouTube description (`noesis_studio/rules/LONGFORM.md`).

A broadcast-grade 3.0-second (72 frames @ 24fps, 1080p) opening disclaimer card designed for historical documentaries and video essays.

## Quick Usage in Any Video Editor (DaVinci Resolve / Premiere Pro / FCP)
1. Drag and drop `disclaimer_card.mp4` directly into the very beginning (00:00:00:00) of your master video timeline on Video Track 1.
2. The card features an automatic 0.45s smooth fade-in from pure black and a 0.45s smooth fade-out to pure black at the end (3.0s mark), providing a seamless transition into the opening narration.

## File Contents
- `disclaimer_card.mp4` — Master rendered video clip (1920x1080 @ 24fps, H.264 High Profile, CRF 16, 72 frames / 3.00s).
- `disclaimer_preview.png` — Reference screenshot showing typography, framing, and colors.
- `index.html` — Source HTML5 canvas template with dynamic typography and film capture contract.
- `render_disclaimer.py` — Automated 1-click Python script to re-render `disclaimer_card.mp4` and `disclaimer_preview.png` via headless Chromium and FFmpeg in ~7 seconds.

## Text & Legal Clauses Included
- **Header:** `DISCLAIMER` (Large bold Cinzel, crimson accent `#f43f5e`)
- **Subtitle:** `ARCHIVAL & REPRESENTATIONAL NOTICE`
- **Fair Use Clause:** *"This video incorporates historical archives, museum scans, and stock footage for educational commentary and historical analysis under Fair Use."*
- **Representational Notice:** *"Select visual clips, reenactments, and illustrations are included for representational purposes only and may not depict literal historical subjects."*
- **Factual Guarantee:** *"All underlying historical events, figures, and data are factually verified."*
- **Statutory Reference:** `SECTION 107 COPYRIGHT ACT · EDUCATIONAL HISTORICAL COMMENTARY`
