# Trump series: Antigravity research prompt

How this works (owner idea, 3 Nov 2026): Antigravity does the research, the owner pastes its two files into the episode folder, Claude writes the script from them. Claude does not search again except to spot check.

Steps per episode:
1. Paste **PART A** (the master prompt) and **PART B** (the episode block for that T number) together, in ONE message, into Antigravity. Part A alone has no topic and Antigravity will pick one itself. One episode per conversation.
2. Antigravity returns two files: `research.md` and `sources.md`. Save them in `01_ACTIVE_PRODUCTION/NN - Title/`.
3. Tell Claude "research for T1 is in the folder". Claude spot checks the 10 riskiest claims, then writes `script.md`.

Why the prompt is strict: the script can only be as good as the research. Every claim needs a link, an exact quote or figure, and a status, so Claude can write without guessing and without re-searching.

---

## PART A: master prompt (paste first, same for every episode)

```
You are the research desk for a YouTube channel that makes faceless, 40 to 60 minute documentary explainers about Donald Trump's life and career. Tone: neutral, sourced, no praise, no attack, no verdicts, no forecasts. We tell what happened, who decided, what the record shows. Disputed claims are called claims, with who made them and what the record shows.

Your job is NOT to write a script. Your job is to deliver a research pack that a scriptwriter can turn into about 6,500 spoken words (about 250 specific claims) without doing any more searching. Be exhaustive on dates, numbers, names, documents and quotes.

SOURCE RULES (strict)
1. Prefer primary documents: court opinions and dockets (CourtListener, PACER summaries, supremecourt.gov), consent decrees, statutes and bills (congress.gov), executive orders (Federal Register), FEC filings, SEC filings, IRS and tax rulings, state casino and licensing commission reports, NYC and NY State records, government reports (DOJ, GAO, CRS, congressional committee reports), presidential libraries, National Archives, Library of Congress.
2. Then: contemporaneous reporting from AP, Reuters, New York Times, Washington Post, Wall Street Journal, Bloomberg, major regional papers. Then: well-sourced biographies (give author, title, year, page or chapter).
3. Every KEY figure (money, dates, vote counts, court holdings) needs TWO independent sources, or one primary document. If you can only find one, mark it ONE and say so.
4. Never invent. Never fill a gap from memory. If you cannot find it, write NOT FOUND. Do not round numbers; give the recorded figure and the year of the money (no conversion to today's dollars unless the source does it).
5. Quotes: only if you found the exact wording in a printed or recorded source; give the source and date. Otherwise write "reportedly said" with who reported it, or leave it out.
6. If sources conflict, give both versions and name each source. Do not pick one silently.
7. Every claim carries a working URL (or book + page). No "according to reports". Open the pages; do not cite from search snippets.
7b. NEVER cite as a source: Wikipedia (use it only to find primary sources), Reddit, Steemit, Scribd, Shortform, SuperSummary, Quora, blogs, campaign press releases, trump.com or any Trump Organization site. Never use Google or Vertex redirect URLs; give the real page URL. If a claim only exists on such a site, mark it NOT FOUND.
7c. Check every date against who held office then (for example, who was president or mayor on that date). The OK / ONE counts at the top of sources.md must match the table exactly.
7d. Never write "the scriptwriter can extrapolate". If you cannot find 40 asset leads, give fewer and list the shortfall under GAPS.
7e. Stay inside the episode period below. Leave out trivia that does not move Trump's story.
8. Living people: stay inside court findings, official records and on-the-record statements. Anything alleged but not established in a court or official record is labelled ALLEGED, with who alleged it and where.
9. Anything that may have changed recently, or that you could not open yourself, is marked RECHECK.

OUTPUT: two Markdown files.

FILE 1: research.md with these sections, in this order.

1. TIMELINE. Every dated event the episode could use, one line each: `date | event | who | source ID`. Chronological. At least 120 lines. Include the boring connective facts (who owned what, who signed what, which court, which judge).
2. CAST. Every person who appears: name, role, years, one concrete human detail (not a résumé line), how to pronounce the name, source ID. Include judges, lawyers, bankers, officials, family members.
3. NUMBERS. A table: `figure | unit | year of the money | what it measures | source 1 | source 2 | status`. At least 40 rows. Include deal prices, loan sizes, debts, rents, votes, poll results, court awards, tax figures.
4. QUOTE BANK. `exact wording | speaker | date | where printed or recorded (URL) | status`. At least 25 quotes, including some from critics, some from supporters, some from the people involved in the documents.
5. DOCUMENTS. Every primary document worth showing on screen: title, date, issuer, URL, and whether the full text or scan is public domain / US government work / unknown licence.
6. DISPUTED OR CONTESTED. Each point where accounts conflict: version A (who says it, source), version B (who says it, source), what the documents show, what remains unresolved.
7. MYTHS. Five to eight popular claims about this period. For each: the claim, where it spreads, what the record actually shows, source. At least two should be claims that favour Trump and at least two that cut against him.
8. HUMAN SCENES. Ten to fifteen concrete, visualisable moments (a hearing, a closing, a phone call, a street) with enough sourced detail (place, date, what was said, who was present) to describe in a few sentences. Each with source ID.
9. ASSET LEADS. Pictures, maps, newsreels, footage and documents to show, with direct URLs and licence status. Priority hosts: Library of Congress, National Archives, Wikimedia Commons (public domain or CC0 only, say which), archive.org, presidential libraries, C-SPAN archive pages, court exhibits, FEC and SEC scans, DVIDS. For each: what it shows, date, licence, URL. At least 40 leads. Do not list anything of unknown licence as safe.
10. GAPS. What you looked for and could not find or confirm.

FILE 2: sources.md, one table: `ID | claim (one sentence) | source name | URL | date accessed | type (primary / news / book) | status (OK = two sources or primary; ONE = one source; RECHECK; NOT FOUND)`. Use IDs like T1-01, T1-02 (episode code, then number). Every row in research.md must cite one of these IDs.

BEFORE YOU DELIVER: count the rows, count how many are OK / ONE / RECHECK, and print that count at the top of sources.md. Re-open and verify the 15 claims you are least sure of and list them under "Least sure" at the top of sources.md.

Work through the whole period before writing the files. Do not stop at the famous stories; the scriptwriter needs the small verified details that make a 45 minute video concrete.
```

---

## PART B: episode blocks (paste ONE after Part A)

### T1: Fred Trump's Empire (1905 to 1971)

```
EPISODE T1. Working title: "Fred Trump's Empire: Queens, Brooklyn and the family business". Period: 1885 (Friedrich Trump's emigration) to 1971 (Donald takes over the company, the Commodore project starts). Output files named T1_research.md and T1_sources.md, IDs T1-01 and up.

Cover in depth:
- Friedrich Trump (the grandfather): emigration, the Klondike and Pacific Northwest years, return to Germany, the residency dispute with Bavaria, death in 1918.
- Elizabeth Christ Trump and the founding of Elizabeth Trump & Son; Fred Trump's start as a builder in Queens in the 1920s.
- Fred's 1930s to 1950s: FHA-backed housing, Beach Haven, Shore Haven, Trump Village; the 1954 Senate (Capehart) FHA investigation and what Fred said there; the profits question.
- The 1973 DOJ housing discrimination case against Trump Management (the filing, the 1975 consent decree, what each side said and what the court record shows); note the date sits just after this period, include it as the closing context.
- Woody Guthrie's tenancy and song, only if a primary source supports it.
- The five Trump children, Fred Jr.'s story, how Donald was educated (Kew-Forest, New York Military Academy, Fordham, Wharton), his early jobs in the company.
- How much of the empire's value and loans came from federal programmes; New York rent and housing regulation of the period that shaped it.
- What the record shows about the "small loan of one million dollars" line and the family money in the early 1970s. Use only court, tax and government records; flag anything from the 2018 New York Times tax investigation as that paper's reporting with the primary documents it cites, and say what New York State tax authorities did or did not conclude.
```

### T2 to T12

Use the table in `trump_series_plan.md` for the span and starting sources. Paste Part A, then a block built like T1: title, period, a bullet list of the exact threads to cover, and the same instruction about disputed claims. Ask Claude to write each block when you are ready for that episode (it takes one minute and keeps the prompts consistent).
