# T16. Sound system for the history format

Read `paige_studio/codex/STANDARDS.md` first. Files: the sfx/cue code that writes `history_cues.json` and `audio/history_sfx.wav` (find via `CODEMAP.md` and `cli/historyBeats.ts`); bible section 11; memory rules: **no bump (thud/stamp), no game blips, no sound on slam text**. The owner judges sound by ear; you cannot. Build the system and the sheets; do not claim it sounds good.

## Build
1. **Cue map**: every action, prop, vehicle, transition and exhibit names a cue key (`pop`, `whoosh`, `page`, `pen`, `gavel`, `footsteps`, `crowd_cheer`, `crowd_boo`, `phone_ring`, `keyboard`, `camera_flash`, `coins`, `cash_register`, `engine`, `horn`, `siren`, `rotor`, `hooves`, `rain`, `wind`, `fire`, `clock_tick`, `typing`, `paper_shuffle`, `door`, `applause`, `murmur`...). Table in `engine/src/history/sound.ts`; unknown key warns; the removed ones stay removed.
2. **Synth first**: generate every cue procedurally (Python or TS, already used for 30 Oct kit) at 48 kHz; write `library/sfx/history/*.wav` (small, committed ok if under 200 KB each; list sizes). No downloaded or copyrighted audio.
3. **Ambience beds** per set kind (office hum, courtroom murmur, crowd, street, wind, factory, night crickets, rain, tv static), loop-safe, low level, auto-ducked under voice by 12 dB.
4. **Music bed**: three synthesised beds (`tension`, `neutral`, `reveal`) 90 s loops, -26 LUFS under voice; chapter-level choice in the beat sheet (`"music": "tension"`); crossfade 1.5 s; none during cold open unless asked.
5. **Mix**: voice at -16 LUFS integrated, sfx -10 dB under voice peaks, music -26, ambience -30; `npm run beats` prints the planned mix table and writes `audio/history_mix.wav` as today.
6. **Report page**: writes `out/<name>/sound_report.md`: cue count per minute, longest gap without any sound event, cues that cluster within 0.15 s, levels.

## Acceptance
- Cue list with duration and peak for each (table in the report), plus a 60 s demo WAV of mixed cues over silence in `out/history_format/T16/`.
- Test: unknown key warns; removed sounds are absent; mix levels stay within targets on a synthetic voice.
- Tell the owner in the report exactly which files to listen to first (3 files max).
