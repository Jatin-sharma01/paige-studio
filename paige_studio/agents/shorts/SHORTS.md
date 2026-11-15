# Picking the Shorts in a long video

Job: read a finished long video and write `projects/<name>/shorts.json`, the list of Shorts to cut from it. Nothing is re-rendered: every Short is a vertical cut of the published MP4 with a hook title, word-by-word captions, a progress bar and an end card that sends people to the full video (`cli/shorts.ts`). The owner reviews them in the **Shorts** view of the review page, approves, and renders.

The goal is views and subscribers: a stranger scrolling past must stop in the first second, get **one whole concept, told to the end**, and leave satisfied enough to want more from the channel. The end card then points to the long video for the rest of the story. A Short is never a trailer.

## How many

Every strong, self-contained moment, and nothing weak: about **one Short per three to four minutes** of long video, so 10 to 18 for a 40 to 60 minute video. A moment that needs the previous minute to make sense is not a Short. Two Shorts must not tell the same fact.

## Steps

1. `npm run short <name> sentences` prints every spoken sentence with its start and end time (`sentences 10 20` for minutes 10 to 20). Read the whole video's script (`projects/<name>/script.md`) too, to know where the strong moments are.
2. For each moment, take **whole sentences**: `start` = the first sentence's start, `end` = the last sentence's end, both copied from the list. Never start or end inside a sentence.
3. Write the hook, the title, the look and `why` (one line for the owner: what makes this moment work).
4. Write `shorts.json` (below), with `status: "idea"` on every new Short. The owner sets `approved`; never set it yourself.
5. Add caption spellings to `fixes`: the captions show the spoken words, so a number or name the voice spells out ("eighteen-oh-three", "two hundred thousand") gets its written form ("1803", "200,000"). Whisper slips go there too: a split number (`"200": "200,000"`, `",000": ""`), and a stray word mapped to `""` is left out of the captions (`"me": ""`). Fixes apply to every Short in the video, so never map a real word to `""`. Decimals, thousands, a lone `%` and hyphenated words split by Whisper join by themselves (`joinFragments` in `cli/shortsCore.ts`).

## What makes a good Short

- **Length 40 to 75 seconds** of speech (the end card adds 2.4 s), never under 35. Take as many sentences as the concept needs to be complete; go up to 90 s when the idea really needs it. Shorter is not better if the idea is cut off.
- **The first spoken sentence must work cold.** No "And", "But", "So", "This", "He", "That" pointing at something earlier. If the best sentence starts that way, start one sentence later or pick another moment.
- **One whole concept: set-up, explanation, payoff.** A surprising number and what it meant; a scheme and how it worked; a decision and what it caused. Show the full idea, then end on the sentence that concludes it.
- **No cliffhangers.** Never end on a question, a "but then…", a lead-in to the next part or a fact left hanging. Viewers must not be kept waiting: if the answer comes later in the long video, take the Short up to the answer or pick another moment. The link back to the long video is the end card's job, not the script's.
- **Strong candidates:** a number that sounds impossible; "X was bigger/richer than Y"; a single person's decision with huge results; a trick or scheme explained in four sentences; a myth corrected by the record; a then-vs-now price or size.
- **Weak candidates:** chapter introductions, lists of dates, sources being described, anything that needs a map read slowly.

## The hook (on screen, top)

The words a scroller reads before the voice gets going. **Not** the first spoken line: it frames why the moment matters.

- 4 to 9 words, plain words, no clickbait the moment doesn't pay off. The Short itself must answer whatever the hook promises.
- A concrete claim or a sharp question: "This company had a bigger army than Britain", "One clerk took a kingdom with 3,000 men".
- Facts only from the video's script (CLAUDE.md section 2). No em dashes, no "the shocking truth", no emoji. Follow `rules/WRITING.md`.

## The title (YouTube)

Up to 60 characters, carrying the topic word people search ("East India Company", "Napoleon", "Federal Reserve"). Different from the hook. No "#shorts" (YouTube knows); hashtags go in `tags`.

## The look

| look | What the viewer sees | Use it for |
|---|---|---|
| `frame` (default) | The whole 16:9 picture across the middle, the hook in a band above, captions below | Host scenes (Paige beside a screen), maps, documents, anything with text in it |
| `zoom` | The picture larger, the sides cut; `focus` 0 (left) to 1 (right) picks what stays | Portraits, paintings and clips where the subject is in one place |
| `fill` | Full screen, sides cut more, the hook leaves after 4 s | Strong full-frame pictures and clips with nothing important at the sides |

When unsure, use `frame`: it never cuts anything off. Check the moment's scenes in `scenes.json` (by time) to see what is on screen.

## shorts.json

```json
{
  "video": "https://youtu.be/...",
  "tags": ["history", "eastindiacompany"],
  "fixes": {"eighteen-oh-three": "1803"},
  "shorts": [
    {
      "id": "s01",
      "start": 27.44,
      "end": 45.36,
      "hook": "This company had a bigger army than Britain",
      "title": "The East India Company had a bigger army than Britain",
      "description": "By 1803 the Company commanded about 200,000 soldiers.",
      "look": "frame",
      "why": "One number that sounds impossible, paid off in the next sentence.",
      "status": "idea"
    }
  ]
}
```

`video` is the long video's YouTube link (the owner adds it after upload; leave it out). `id`s run s01, s02, ... in the order of the video; keep the ids of Shorts that already exist. Fields set by the renderer (`file`, `renderedHash`, status `rendered`) are left alone.

## Subtitles

Each Short has a **Subtitles** box on the Shorts tab: On/Off for that Short (`captions: false`), and one editable row per line (`captionEdits`, the line's first word time -> what it shows; empty hides the line). An edited line keeps its time on screen. These two belong to the owner: leave them alone when you rewrite the plan. For a spelling that is wrong everywhere, use `fixes` instead.

## After the render

`npm run short <name> render` (or **Render** on the review page) writes the MP4s and `shorts_upload.md` into the episode's `final/shorts/`: the title and description of each Short, ready to paste. The owner uploads them over the following days and sets each one's **Related video** to the long video in YouTube Studio, which puts the link under the Short.
