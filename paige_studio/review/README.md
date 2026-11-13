# review/

The review page: where the owner watches a video live, points at what's wrong, uploads what's missing, talks to Claude, and signs off.

Double-click `start.bat` in `paige_studio/` (Windows), or:

```
npm run review            # the projects page
npm run review <project>  # straight into one video
```

then open http://localhost:4331 (`--open` opens it for you; `start.bat` passes it). When that port is taken by this same folder's server, a second start just opens it; when another copy of Paige Studio or another program has it, the server moves to the next free port and says so. The projects page and the window both show which `projects/` folder is being served. Options: `--port 5000`, `--no-claude` (no chat panel), `--allow-engine` (let the chat edit `engine/` and `rules/check/` too), `--model <id>` (which Claude model the chat uses; default is your Claude Code default).

## The projects page

Every folder in `projects/` with a `scenes.json`, the most recently worked on first and the demos last: title, folder, scenes and length, theme, whether the voice is in, the three sign-offs, an MP4 if one was exported, open comments and assets still needed. **New video** makes a project from the template (title and folder name), puts it on the default channel (Paige, the channel look) and opens it. **Open** switches the page to that video; every open tab follows. A switch waits while Claude is answering or an MP4 is exporting. **← Projects** on the review page comes back here.

## What's on the page

The page has a **sidebar** on the left: **Projects**, the two views (**Video** and **Shorts**), the four panels (click one to open it beside the video, click it again to hide it), **Claude** (shows or hides the chat; also Ctrl+J) and **Collapse** (icons only). What you open or hide is remembered in this browser. The top bar has the title and the three sign-off steps.

- **Claude (docked right, hideable).** A Claude Code chat that edits the project while you watch. Every message tells Claude where you are: the scene, the time, the selection you drew, the comments you picked. With a selection (or the "picture" chip), Claude also gets a picture of that exact frame with your selection drawn on in magenta, plus its position in frame pixels, so it can find that thing in `scenes.json`. The preview reloads by itself within a second of each edit. After every edit to `scenes.json` the checker runs and Claude sees the result, so it fixes what it broke before answering. **Stop** cancels; **New chat** starts over (the old conversation is kept in Claude Code's history).
- **Video view: the preview.** The real engine running in the browser, not a render: play, scrub, full screen. Above it, the selection tools: **Pen (P)** to draw round something freehand, **Square (S)** and **Circle (O)** to drag one corner to corner (hold Shift for a perfect square or circle). The selection goes straight into the chat with the cursor ready, so you type what should change and press Enter. A new selection replaces the last; × on its chip, or Clear, removes it. **Comment here (C)** saves a comment on the current moment instead, with the selection if you made one there. When the chat is off, a selection opens a comment. Below it, a card for every scene with a picture, its time, layout, template, note, and its problems and open comments. Click a card to jump there.
- **Panels (beside the video):**
  - *Comments*: every comment with its scene, time and box. Click the time to jump there. "Ask Claude to fix" puts the comment in the chat; "Looks right" closes a fixed one; "Reopen" sends it back.
  - *Assets*: what the agents asked for (with search words and where to look), each with an Upload button and "remove background" for cutouts; a drop zone for anything else; every file with its licence, and a box for the credit line.
  - *Checks*: the rules checker's findings by scene. Click a scene to jump there.
  - *Sign-off*: the three checkpoints. **1. Scene plan** (the scenes in words, the theme, `plan.md`), **2. Live preview**, **3. Final MP4** (Export runs the render on this PC, then plays the MP4 for a last look). Approving the preview records which version of `scenes.json` you approved; any later change needs a new approval before export.

- **Shorts view.** The Shorts planned for this video (`shorts.json`): the list with their status (idea, approved, rendered, posted; *changed* when a rendered one was edited since), a live 9:16 preview built from the long MP4 with the same hook, captions, progress bar and end card the render burns in, and the edit form: hook, YouTube title, description, look (frame, zoom, fill, with which part to keep), the cut moved a whole sentence at a time, the words it covers. **Find Shorts with Claude** puts the request in the chat; **Approve**, then **Render** (ffmpeg, a few seconds each) writes the MP4 to the episode's `final/shorts/`; **Rendered** plays it. The link icon sets the long video's link, the hashtags and caption spellings for every Short. Shown only once the long video has been exported.

Keys: **Ctrl+J** chat, **Space** play/pause, **P** pen, **S** square, **O** circle, **C** comment, **Esc** cancel.

## Where things are saved

Everything is a plain file in the project folder, so Gemini in Antigravity or Claude in a terminal can read and answer it without the page:

| File | What |
|---|---|
| `review/comments.json` | comments: `open` → `fixed` (an agent's `reply` says what changed) → `done` (you). A selection is saved as `box` (its bounding box, 1920×1080 pixels) and `shape` (`rect`, `ellipse` or `pen`, with the pen's `points`). |
| `review/status.json` | the three sign-offs |
| `review/chat.json` | the chat history and Claude's session id (not in git) |
| `assets/uploads/` + `assets/index.json` | your uploads, logged with licence `owner-provided`; add the page each came from |
| `assets/requests.json` | what the agents need; an upload marks the request `uploaded` |

## The Claude chat

It runs Claude Code through the Claude Agent SDK, with your Claude Code login (run `claude` once in a terminal and log in), or `ANTHROPIC_API_KEY` if you use an API key. Usage counts against that account, like any Claude Code session.

**Tokens and limits.** Watching, scrubbing, the scene sheet and exporting use no tokens; only chat messages do. Under each answer the page shows the tokens it used: *new* (what was sent for the first time, plus Claude's answer) and *re-read* (Claude Code's instructions and the conversation so far, read back from the cache, which counts for much less). The first message of a chat is the expensive one, about 40,000 new tokens for Claude Code's own instructions; later messages mostly re-read them. The bottom line adds up the whole chat; **New chat** starts that count over.

Under the chat header are your plan limits, the same numbers as `/usage` in Claude Code: **Session (5 hours)** and **Week**, each with how much is used and when it resets. They update with every answer, and ↻ checks again (Claude Code is started without a message for that, so it costs nothing). They need a claude.ai login (Pro or Max); with an API key, or if Claude Code doesn't report them, the bar links to [claude.ai usage](https://claude.ai/settings/usage) instead. Claude Code marks the way the page asks for them as experimental, so an update could stop them showing; nothing else breaks if it does. The last numbers are kept in `out/limits.json`.

What it may do (`server/guard.ts`):

- read anything in the repository;
- edit only `projects/<this project>/`, `library/` and `rules/MISTAKES.md` (plus `engine/` and `rules/check/` with `--allow-engine`);
- run only `npm run check / still / sheet / catalog`, the scripts in `cli/`, `rules/check/` and `library/`, the Python tools in `agents/`, `git status / diff / log` and `ls`, one command at a time;
- search and read the web (for checking facts).

Anything else is refused, and Claude is told why.

## Code

| Path | What |
|---|---|
| `server/index.ts` | The local server: the page (through Vite, so engine edits show live too), the projects list, the open project's files, the API, the websocket that pushes every change. |
| `server/session.ts` | The open project: its files, chat, export and file watcher. Opening another project closes it. |
| `server/claude.ts` | The chat: one Claude Code turn per message, streamed to the page, with the guard and the checker hooks. |
| `server/limits.ts` | The plan's session and weekly limits, from each answer and from Claude Code's /usage data. |
| `server/guard.ts` | What the chat may touch. |
| `server/store.ts` | Reading and writing the review files. |
| `server/render.ts` | The Export button: runs `npm run render`. |
| `shared/types.ts` | What the server and the page send each other, and the formats of the review files. |
| `app/` | The page (React): `App.tsx` lays it out; `Projects.tsx` (the projects page); `Preview.tsx` (player and the selection tools), `SceneStrip.tsx` (scene cards), `Chat.tsx`, `panels/` (Comments, Assets, Checks, SignOff), `markdown.tsx`, `style.css`. |

Pictures for Claude come from `cli/stills.ts`, which renders frames exactly as the MP4 will (the first one takes a few seconds while it bundles).

## Original animation workspace

Animations in the left rail opens a live shared original-scene preview with recipe, cast, clothes, framing, speed and delay. Save/load per-shot drafts in review/animation_drafts.json; these remain separate from the episode edit. Version/revision and scene-fingerprint conflicts require reloading/review; delivered projects are read-only. Browser visual QA remains pending in this environment; API/store tests are in npm run animationreviewtest. docs/SCENE_RECIPES.md documents rendering saved drafts, verified package dry runs, deliberate CLI installation and retained-setting regeneration. Render saved draft preview, progress/stop, completed MP4 playback and deliberate asset installation are now implemented. Installing alone preserves the scene. Assign to shot persists a verified replacement in review/animation_choices.json and the builder reapplies it; undo restores its base scene without deleting media.

Preview job source: server/animationJobs.ts + animationRender.ts; API /api/animation-preview (GET state, POST start), /stop, /install, /assign, /file and /package. Known job IDs and project identity are required. Tests include fast lifecycle/guard coverage and an opt-in real short renderer proof (animationrendertest). Job state is session-memory only; authored drafts stay on disk. Browser visual verification remains open.

## Music, storage and original stages

Music view/API supports chapter moods, level, generation/status, enable/disable and audio preview. Storage view/API is read-only age/size/protection reporting. Existing stage shots with originalStage use our own clothed actors; picture Options identifies them and points to the recipe authoring workspace. No automatic photo substitution. See docs/log/STUDIO_CHECKPOINT_2026_11_11.md for current verification and browser QA limitations.

## Studio-first packages (11 November2026)

Timeline now has anchored zoom, ruler, pan/fit/follow and keyboard seeking; chapters collapse independently and support search. ReviewNotice stays outside the isolated player; thumbnail-strip navigation no longer scrolls the enclosing editor. Native thumbnail creation/editing: docs/THUMBNAIL_BUILDER.md. Scene templates exposes114 actual templates with purpose/avoid/inputs and usage. Titles & description: docs/METADATA_WORKSPACE.md. Browser visual QA remains unavailable; current implementation/check/revert history is in docs/log/STUDIO_UPGRADE_LOG.md and docs/log/STUDIO_ROADMAP.md.
