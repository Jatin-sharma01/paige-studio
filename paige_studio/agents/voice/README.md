# Voice agent

Voices a video's chapters in Voice Studio (the desktop app, running on http://127.0.0.1:3900) and joins them, so nothing
is pasted by hand. `python agents/voice/voice.py <project> status | gen [chapters] | join`; see the top of `voice.py`.

Voice Studio is also registered as an MCP server for Claude Code (`claude mcp add --transport http --scope local
voicestudio http://127.0.0.1:3900/mcp`, local scope so it is not committed and does not touch the Noesis owner's setup).
The MCP tools appear in a new Claude Code session; `voice.py` works without them.

Per project, `audio/voice.json` names the chapter text folder, where the chapter WAVs go, the Voice Studio profile
(`a7fd0a04` is "hope") and the speed (null = Voice Studio's default). Measure the pace on chapter 1 first, then voice the rest.
Names the voice may get wrong can be added as pronunciation entries in Voice Studio (`/pronunciation`).
