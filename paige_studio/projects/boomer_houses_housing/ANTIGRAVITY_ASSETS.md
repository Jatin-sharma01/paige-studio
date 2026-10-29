# Brief for Antigravity: download the pictures for Video 05 (housing)

Project: `paige_studio/projects/boomer_houses_housing` ("Who Will Buy the Boomers' Houses", about 34 minutes). You are the **downloader agent**. Read these first, in this order:

1. `paige_studio/agents/downloader/AGENT.md` (sources, licences, naming, logging; your rulebook)
2. `paige_studio/rules/RULES.md` section 3 (assets)
3. `paige_studio/projects/boomer_houses_housing/assets/requests.json` (every request starts as `status: "open"`)

This is a US housing history explainer, so most pictures are **old public-domain photographs, scans of laws and court opinions, and modern US government works**. Licences are the main risk.

## What to do

For each request, download the picture with
`python agents/downloader/fetch.py get ... --name <the request's "name"> --request <its id>` (run from `paige_studio/`). **Use the request's `name` exactly**; the scene plan is written against these names. Fill `shows` with one plain sentence of what the picture really shows (open the saved file and look at it first). Save photos as `image`, scans of laws, opinions and papers as `document`, maps as `map`.

## Licence rules (strict)

- **OK:** works of the US federal government, Library of Congress, NARA, FDR, LBJ and Reagan Library photographs, pre-1930 works, CC0, CC BY and CC BY-SA with `credit` filled in.
- **Not OK:** AP, Getty, Reuters, newspaper photos, anything "editorial use only", NC or ND licences, real-estate listing photos, company logos, screenshots of websites, social-media images, Google Images.
- **Mapping Inequality (University of Richmond) scans are CC BY-NC-SA: do not use them.** Use the original HOLC maps from the National Archives instead (request `holc_map_national_archives`). If only the Richmond copy exists, leave it open and say so in `note`.
- Academic papers (NBER, Cui, Gu and Munro, Green and Wachter): we show only the first page as a document picture. Use the author's or publisher's public copy, and write the licence you saw in `note`. If a paper has no open copy, leave it open.
- No modern photo showing a recognisable private person's face unless the licence is clearly CC0 or CC BY. No brand names or logos in view.

## Quality bar

- At least 1600 px on the long side where available. No watermarks, no caption strips.
- It must show **what the request says**. A close substitute is fine; say what you used in `note`. If nothing real fits, leave the request open and write in `note` where you looked.
- **Look at every picture you save.** File names lie.
- Documents must be a readable page, not a thumbnail.

## Before you stop

- Make a contact sheet of everything you saved, labelled with file names, and look at each picture. Replace anything wrong.
- Report: how many were answered, which are still open and why, any licence you were unsure about, and any close substitute.
- **Do not touch `scenes.json`, `plan.md`, `script.md`, `audio/`, or any other project.**
