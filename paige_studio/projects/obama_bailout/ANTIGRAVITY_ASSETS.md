# Brief for Antigravity: download the pictures for the Obama Bailout video

Project: `paige_studio/projects/obama_bailout` (a 48-minute video, "Obama to Trump, Part 1: The Bailout").
You are the **downloader agent**. Read these first, in this order, and follow them:

1. `paige_studio/agents/downloader/AGENT.md` (sources, licences, naming, logging; this is your rulebook)
2. `paige_studio/rules/RULES.md` section 3 (assets)
3. `paige_studio/projects/obama_bailout/assets/requests.json` (**88 requests**, all `status: "pending"`)

Ignore `01_ACTIVE_PRODUCTION/13 - .../research_requests.md` for this job: it is about facts, not pictures. The script is `projects/obama_bailout/script.md` if you need to see what a chapter says.

## What's different about this video: modern photos are not automatically public domain

Every East India Company picture was centuries old, so the licence question was simple. This one is not. **2008 to 2009 US political photos are mostly still under copyright, held by AP, Reuters, Getty, or named news photographers.** Taking one because "it's an old photo now" is wrong — age is not what makes something public domain; who took it and in what capacity is.

**What IS safely public domain here, and should be your main source:**
- **Official White House photos** (Bush and Obama administrations). The White House Flickr/photo stream work is created by federal employees as part of their job and is a US government work: public domain, no exceptions. This covers almost everything inside the White House, the Oval Office, Cabinet Room, Rose Garden, and most presidential travel and signing-ceremony shots (including the Denver ARRA signing).
- **Official congressional, Senate, and House portraits and floor photos** taken by official photographers (Speaker's photographer, member's official portrait) — also US government work, public domain.
- **Federal Reserve, Treasury, and other federal agency official photos** (Bernanke, Geithner, Paulson in an official capacity) — same rule.
- **Library of Congress and National Archives** holdings.
- **C-SPAN**: check before using. C-SPAN's own video/photography is NOT automatically public domain — it is a private non-profit, and its footage carries its own licence terms (generally allows non-commercial re-use with attribution, but verify the specific terms on the clip page before using any C-SPAN still).

**What is NOT public domain and must be avoided:**
- AP, Reuters, Getty, and named newspaper photographers' wire photos. These are what you will find first on most news-article image searches for 2008 campaign events (Iowa caucus night, RNC convention floor, Santelli's rant, the Lakeville town hall, the Caucus Room dinner). Do not use them even if a blog or Wikipedia article displays one — check the file's own licence tag on Wikimedia Commons, never the page that embeds it.
- Stock photo sites, Getty Images embeds, and any image marked "Editorial use only."

## What to do

For each request in `requests.json`, in order, chapter by chapter (`chapter 1` to `chapter 7`, then `general`):

- Find the picture it names (`need` says exactly what; `search` has search words to start with).
- Download it with `python agents/downloader/fetch.py get ... --name <the request's "name"> --request <its id>` (run from `paige_studio/`). **Use the request's `name` field as the file name**, exactly. The scene plan (`plan_scenes.py`) is written against these names.
- Fill `shows` in the index entry: one plain sentence of what the picture **really** shows (open the saved file and look at it first).
- Save paintings, portraits and photos as `image`, scans of documents (Paulson's draft, the Romer-Bernstein chart, the IRS withholding table) as `document`, maps as `map`.

## Quality bar (the video is full screen, 1080p, with slow zooms)

- At least 1600 px on the long side where the source allows it (modern official photos are usually high-res; take the largest version Wikimedia or the agency's own site offers).
- Public domain (US government work), CC0, or CC BY / CC BY-SA with the credit filled in. **Never** a wire-service photo, a stock site, or anything marked editorial-only, no matter how perfect it looks.
- No watermarks, no news-outlet logos burned into the frame, no modern caption bars.
- **It must show what the request says, at the right date.** A 2008-era John McCain photo is not a 2016 one; a Capitol photo from the wrong Congress is not the right one. Several requests ask for a *type* of scene rather than one famous photo (a packed Iowa caucus gym, a trading floor, a congressional office meeting) — find a real, correctly dated, honestly sourced photo of the actual kind of event, never a generic stock crowd or a stand-in from a different year. If you can't find an exact match, use the closest real substitute and say so plainly in the request's `note` — never silently swap in something that looks right but isn't.
- If nothing public-domain exists for a request (common for this era, since so much is wire-service copyrighted), leave it `open`/`pending` and say in `note` where you looked and why nothing qualified. Do not force a copyrighted photo through because it's the only thing that shows the moment.

## Where the good material is

The White House Flickr stream (on Wikimedia Commons, searchable by "The White House from Washington, DC"), whitehouse.gov archives (archive.org has mirrors of the Bush and Obama-era whitehouse.gov photo galleries), the Obama White House Archives (obamawhitehouse.archives.gov), the official Senate and House photo collections, the Federal Reserve's own press photo page, the Library of Congress Prints & Photographs, the National Archives Catalog, and C-SPAN's video library (check its licence per clip). For portraits specifically: official Congressional Pictorial Directory photos (public domain) are usually cleaner and safer than any news photo of the same person.

## Before you stop

- Run `python agents/downloader/fetch.py --help` if unsure of a flag; do not edit `fetch.py`.
- When all are done, make a contact sheet (a few pictures per row, labelled with the file name) of `projects/obama_bailout/assets/images/` and **look at every picture**. Replace anything wrong, wrong-dated, or borderline on licence.
- Report: how many were answered, which are still open and why, any licence you were unsure about (flag these even if you used the picture — the owner should see your reasoning), and any picture that is only a close substitute rather than the exact thing the request named.
- **Do not touch `scenes.json`, `plan.md`, `script.md`, `audio/`, or any other project.** The scene plan is already written (`plan_scenes.py`) and will pick up your real pictures automatically the next time it runs, replacing the "PICTURE NEEDED" placeholders currently standing in for all 88 requests.
