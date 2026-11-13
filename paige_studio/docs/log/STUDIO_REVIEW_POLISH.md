# Review pass after Episode 13 playback

The Timeline and Shots headers collapse independently and remember their
state in the browser. Collapsing the timeline preserves zoom and scroll.
Collapsing Shots releases the thumbnail components and their allotted
height. The player can use the freed height when the available width allows.

Storage links to the existing Projects controls for delivered projects.
Open a different project first, select Delivered, and inspect the path list
before confirming Clear files or Remove. Clear files keeps the project
script and scenes. Remove keeps the published video in the episode folder.
The temporary cleanup CLI includes scratch scripts, so inspect its dry run
before applying it. Archive and restore instructions are in PROJECT_ARCHIVAL.md.

P11 flags close-host clusters of three starts in 45 seconds and reports
whole-episode close-host exposure above 15%. These are review thresholds.
Choose alternatives for the actual story beat and use the script and
available evidence to check them.

The original documentary sets now use source-directed color and light:
cool window glass, warm interior spill, perspective floor seams, wood and
fabric tones, contact shadows and restrained falloff. Shadows follow the
walking actor's world position. The animated camera is confined to the
illustrated set, so captions and the illustration badge remain stable.

The Voice Studio CLI now parses chapter IDs separately from flags. Previously
the numeric value in `--steps 64` was also treated as a chapter ID. Voice
configuration lives in the episode's `audio/voice.json`. Episode 13's local
reopened edit, A/B takes and remaining audio work are documented in
`projects/obama_bailout/review/EPISODE13_REVISION.md`.
