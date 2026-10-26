# Brief for Antigravity: download the pictures for the East India Company video

Project: `paige_studio/projects/east_india_company` (a 58-minute video, "The Company That Became a Country").
You are the **downloader agent**. Read these first, in this order, and follow them:

1. `paige_studio/agents/downloader/AGENT.md` (sources, licences, naming, logging; this is your rulebook)
2. `paige_studio/rules/RULES.md` section 3 (assets)
3. `paige_studio/projects/east_india_company/assets/requests.json` (**251 requests**, all `status: "open"`)

Ignore `01_ACTIVE_PRODUCTION/03 - .../RESEARCH_BRIEF.md` for this job: it is about facts, not pictures. The script is `projects/east_india_company/script.md` if you need to see what a chapter says.

## What to do

For each request in `requests.json`, in order, chapter by chapter (`ch01` to `ch13`, then `general`; do `general` first if you like, since chapters re-use it):

- Find the picture it names (`need` says exactly what, often the painter and year; `search` has search words).
- Download it with `python agents/downloader/fetch.py get ... --name <the request's "name"> --request <its id>` (run from `paige_studio/`). **Use the request's `name` field as the file name**, exactly. The scene plan is written against these names.
- Fill `shows` in the index entry: one plain sentence of what the picture **really** shows (open the saved file and look at it first).
- Save paintings, portraits and photos as `image`, scans of treaties, letters, acts, title pages, newspapers as `document`, maps as `map` (the folders `assets/images|documents|maps/` follow from the `use` field).

## Quality bar (the video is full screen, 1080p, with slow zooms)

- At least 1600 px on the long side; **at least 2500 px for large paintings and battle scenes** (take the largest Wikimedia or museum original).
- Public domain, CC0, US government, or CC BY / CC BY-SA with the credit filled in. Never NC, ND, "editorial use only", or a licence you could not read. Never Google Images, Pinterest, stock sites, or screenshots.
- No watermarks, no museum label strips, no modern captions on the picture. Crop a frame or border only if it is a photo of a frame.
- It must show **what the request says**. If the exact work is not available in good quality, a different well-known painting or print of the *same subject* is fine: set the request's `note` to say what you used instead and keep the `name`. If nothing real fits, leave the request `open` and write in `note` where you looked.
- **The mistakes the Napoleon job made, so do not repeat them:** a coin, medal, bronze plaque, statuette or book cover is never acceptable for a portrait, painting or battle request. Do not save a gravestone, a menu, a museum shop item or a modern illustration. A page from a different book is not the title page asked for. File names lie: look at every picture you save.
- **Dates matter.** This video is about 1600 to 1874. A photo of Kolkata today is not Calcutta in 1756. A famine engraving from 1877 is not the Bengal famine of 1770 (do not file it under that request; there are no pictures of the 1770 famine itself, which is why those requests ask for Company School paintings of Bengal villages and fields). A nineteenth-century painting of a seventeenth-century event is fine if it is a well-known one and you say so in `shows`.
- Photos of places or objects (Old Sarum, Humayun's Tomb, Job Charnock's tomb, Plassey monument, the Enfield rifle) must be CC BY / CC BY-SA / public domain Wikimedia Commons photos with `credit` filled in.
- Where two requests are the same picture, download it once and answer both.
- Do not use the modern "East India Company" brand, logo or shop (it is a trademark of a present-day business).

## Where the good material is

Wikimedia Commons (most of it), the British Library (Online Gallery and the Asia, Pacific & Africa collections), Yale Center for British Art (open access), Rijksmuseum, the Met Open Access, Library of Congress, the National Portrait Gallery (London) for portraits that are on Commons, Wellcome Collection, the Victoria and Albert Museum (open data), and Smithsonian Open Access. Artists that recur and are all public domain: Thomas and William Daniell, Francis Hayman, Nathaniel Dance, Joshua Reynolds, Tilly Kettle, Johan Zoffany, Dominic Serres, Benjamin West, Company School painters, James Gillray.

## Before you stop

- Run `python agents/downloader/fetch.py --help` if unsure of a flag; do not edit `fetch.py`.
- When all are done, make a contact sheet (a few pictures per row, labelled with the file name) of `projects/east_india_company/assets/images/` and **look at every picture**. Replace anything wrong.
- Report: how many were answered, which are still open and why, any licence you were unsure about, and any picture that is only a close substitute.
- **Do not touch `scenes.json`, `plan.md`, `script.md`, `audio/`, or any other project.** The scene plan is written afterwards from your `assets/index.json`.

## Round 2: replacements (26 Oct, after the owner and Claude looked at all 251 pictures)

About 210 pictures are good. **40 are wrong or unusable** and are `status: "open"` again in `requests.json`, each with a `note` starting `REPLACE:` that says what is wrong with the current file and what to find instead. Typical faults found: a blank envelope instead of a view of Fort St George, a portrait of James I as a child, faint pencil sketches filed as paintings, a black image, pages of unrelated books filed as statutes and proclamations, modern photos with power lines, museum-case photos with label strips.

For each: download the right picture with the **same `name`**, delete the old file and its `assets/index.json` entry, set the request to `downloaded`. Same quality rules as before, and the same two reminders: **open the saved file and look at it** before writing `shows`, and **a text page of the wrong book is not the document**; for statutes, treaties and proclamations the first page of the real printed text is what we want (archive.org Statutes at Large, HathiTrust, Wikisource, the British Library).

A few kept pictures are small (under 1600 px): `r037` Smythe portrait, `r060` Bombay map, `r061` Bombay Castle, `r121` council of war, `r190` Philip Francis, `r194` Asaf-ud-Daula, `r250` the Company's arms. If while you are looking for the replacements you pass a larger copy of any of them, replace it (same `name`). That is optional.

If nothing real exists for a request (there is no portrait of Thomas Best, for example), leave it `open` and write in `note` where you looked. Do not file a substitute of a different subject.

When done, make a contact sheet of the replaced pictures only, look at each, and report which you could not fix. **Do not touch `scenes.json`, `plan.md`, `script.md`, `audio/`, or any other project.**
