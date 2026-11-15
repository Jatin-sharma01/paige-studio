Put the narration here as voice.mp3 (or .wav), then run

    python agents/align/align.py <project>

It first shortens long pauses (over 0.9 s become 0.6 s, and the silence at the ends is trimmed)
into voice.tight.wav, leaving voice.mp3 as it was. Then it times that file: voice.tight.words.json
(every word with its time), voice.tight.levels.json (loudness, for the talking mouth) and
voice.tight.align_report.md (pace in words per minute, and words that don't match the script).
Then set "audio": "audio/voice.tight.wav" and "words": "audio/voice.tight.words.json" in scenes.json.
--no-tighten times voice.mp3 as it is (voice.words.json and so on).
Audio files are not stored in git.
