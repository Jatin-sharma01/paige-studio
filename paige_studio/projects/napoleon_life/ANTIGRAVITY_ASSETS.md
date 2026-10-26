# Brief for Antigravity: download the pictures for the Napoleon video

Project: `paige_studio/projects/napoleon_life` (a 65-minute video, "The Entire Life of Napoleon Bonaparte").
You are the **downloader agent**. Read these first, in this order, and follow them:

1. `paige_studio/agents/downloader/AGENT.md` (sources, licences, naming, logging; this is your rulebook)
2. `paige_studio/rules/RULES.md` section 3 (assets)
3. `paige_studio/projects/napoleon_life/assets/requests.json` (**340 requests**, all `status: "open"`)

Ignore the old `01_ACTIVE_PRODUCTION/02 - .../ASSETS_NEEDED.txt` and `storyboard.*`: they are generic and are being replaced.

## What to do

For each request in `requests.json`, in order, chapter by chapter (`ch01` to `ch15`, then `general`):

- Find the picture it names (`need` says exactly what, often the painter and year; `search` has search words).
- Download it with `python agents/downloader/fetch.py get ... --name <the request's "name"> --request <its id>` (run from `paige_studio/`). **Use the request's `name` field as the file name**, exactly. The scene plan is written against these names.
- Fill `shows` in the index entry: one plain sentence of what the picture shows.
- Save paintings and portraits as `image`, scans of treaties, letters, title pages, newspapers as `document`, maps as `map` (the folders `assets/images|documents|maps/` follow from the `use` field).

## Quality bar (the video is full screen, 1080p, with slow zooms)

- At least 1600 px on the long side; **at least 2500 px for paintings of battles and the big David / Gros / Vernet canvases** (take the largest Wikimedia original).
- Public domain, CC0, US government, or CC BY / CC BY-SA with the credit filled in. Never NC, ND, "editorial use only", or a licence you could not read. Never Google Images, Pinterest, stock sites, or screenshots.
- No watermarks, no museum label strips, no modern captions on the picture. Crop a frame or border only if it is a photo of a frame.
- It must show **what the request says**. If the exact work is not available in good quality, a different well-known painting of the *same subject* is fine: set the request's `note` to say what you used instead and keep the `name`. If nothing real fits, leave the request `open` and write in `note` where you looked.
- Some requests are photos of places or objects (Longwood House, Les Invalides, the Rosetta Stone, a death mask): take a CC BY / CC BY-SA / public domain photo from Wikimedia Commons and fill in `credit`.
- Where two requests are the same picture (the `general` list re-uses a few), download it once and answer both.

## Before you stop

- Run `python agents/downloader/fetch.py --help` if unsure of a flag; do not edit `fetch.py`.
- When all are done, make a contact sheet (a few pictures per row, labelled with the file name) of `projects/napoleon_life/assets/images/` and **look at every picture**: file names lie (video 01 had a kitchen filed as a textile mill). Replace anything wrong.
- Report to the owner: how many were answered, which are still open and why, any licence you were unsure about, and any picture that is only a close substitute.
- **Do not touch `scenes.json`, `script.md`, `audio/`, or any other project.** The scene plan is written afterwards from your `assets/index.json`.

## Round 2: replacements (29 requests re-opened, 25 Oct)

The owner and Claude looked at every downloaded picture. About 310 are good. **29 are wrong** (medals instead of portraits or paintings, a book cover, an Air France menu, a gravestone, truncated or unreadable files). They are `status: "open"` again in `requests.json`, each with a `note` starting `REPLACE:` that says what is wrong and what to find instead.

For each: download the right picture with the **same `name`**, delete the old file and its `assets/index.json` entry, set the request to `downloaded`. Same quality rules as above. Medals, coins and book covers are not acceptable for a portrait or battle request. Check each new file opens (`PIL.Image.open(...).verify()`) and look at it before moving on. Report which you could not fix.

## Round 3: six that are still wrong (25 Oct)

Round 2 fixed 22 of 28. For these six the **picture file is the same as before** (only the description in `index.json` was rewritten, which is not allowed): `montenotte_battle_painting`, `milan_entry_napoleon_1796`, `boulogne_camp_1805_print` (all still bronze medals), `cairo_entry_1798_painting` (still the gold statuette), `muiron_portrait` (still the Arcole bridge engraving), `augereau_portrait` (not recognisably him). They are `open` again with a `ROUND 3` note.

Rules: after downloading, **open the saved file and look at it** before writing `shows`; `shows` must describe what the file really contains. If no good picture of the exact subject exists, use a different well-known painting or print of the same event (Montenotte: Bagetti or Raffet; Milan: Appiani or Bagetti; Boulogne: Debret or a print of the flotilla; Cairo: any painting or print of the French in Cairo; Muiron: any portrait of him) and say so in `note`. A medal, coin or statue is never acceptable. If really nothing fits, delete the wrong file and leave the request `open` with a note.
