# Brief for Antigravity: download the pictures for the midterms video

Project: `paige_studio/projects/midterms_2026_at_stake` (a 38-minute video, "The Midterms Explained"). You are the **downloader agent**. Read these first, in this order:

1. `paige_studio/agents/downloader/AGENT.md` (sources, licences, naming, logging; your rulebook)
2. `paige_studio/rules/RULES.md` section 3 (assets)
3. `paige_studio/projects/midterms_2026_at_stake/assets/requests.json` (**57 requests**, all `status: "open"`)

The video is a US politics explainer, so most pictures are **modern US government works** and old public-domain prints. That makes the licence question the main risk.

## What to do

For each request, download the picture with
`python agents/downloader/fetch.py get ... --name <the request's "name"> --request <its id>` (run from `paige_studio/`). **Use the request's `name` exactly**; the scene plan is written against these names. Fill `shows` with one plain sentence of what the picture really shows (open the saved file and look at it first). Save portraits and photos as `image`, scans of laws and constitutional text as `document`, maps as `map`.

## Licence rules for this topic (strict)

- **OK:** works of the US federal government (official White House, House, Senate, Supreme Court, Library of Congress, NARA, Department of Defense, Architect of the Capitol photos and portraits), Pete Souza and Eric Draper White House photos, pre-1930 works, CC0, CC BY / CC BY-SA with `credit` filled in.
- **Not OK:** AP, Getty, Reuters, news-agency photos, newspaper photos, anything "editorial use only", NC or ND licences, campaign photos, screenshots of TV, social-media images, Google Images.
- **Do not use a modern photo of a living politician from a news site.** Official government portraits only. If no government portrait exists, leave the request open and say where you looked.
- A `Dewey Defeats Truman` photo is only acceptable if the file page on Commons clearly says public domain. If not, leave `r056` open.
- For district maps (Texas, California, Ohio, North Carolina, Florida, Missouri, Virginia, Utah): Wikimedia Commons SVG/PNG maps are usually CC BY-SA, which is fine with credit. Prefer an official state or US Census map. The map must be the **2025 or 2026** map, not an old one. If you can only find an older map, say so in `note` and leave it open.

## Quality bar

- At least 1600 px on the long side; 2500 px for large photos where available. No watermarks, no caption strips, no modern text overlays.
- It must show **what the request says**. A different well-known picture of the same subject is fine; say what you used in `note`. If nothing real fits, leave the request open and write in `note` where you looked.
- **Look at every picture you save.** File names lie. A coin, a book cover, a cartoon of someone else, or a stock photo is never acceptable for a portrait request.
- Portraits of presidents must be the **official portrait or an official photo of the right person**, from roughly the year in the file name.

## Before you stop

- Make a contact sheet of everything you saved, labelled with file names, and look at each picture. Replace anything wrong.
- Report: how many were answered, which are still open and why, any licence you were unsure about, and any close substitute.
- **Do not touch `scenes.json`, `plan.md`, `script.md`, `audio/`, or any other project.**
