Put the narration here as voice.mp3 (or .wav), then run

    python agents/align/align.py <project>

which writes voice.words.json (every word with its time) and voice.levels.json
(loudness, for the talking mouth), and reports words that don't match the script.
Then set "audio": "audio/voice.mp3" and "words": "audio/voice.words.json" in scenes.json.
Audio files are not stored in git.
