# Source registry

Where claims come from. Checked on the web on 14 Nov 2026 by fetching each page with an automated client. "Agent can open" means a plain automated fetch returned the page that day. "Owner pastes" means the fetch was blocked or returned an empty page, so the owner opens it in a browser and pastes the text (CLAUDE.md, section 5, research requests).

**Wikipedia and every AI report (Gemini, Antigravity, ChatGPT) are leads, never citations.** Use them to find the name of a document, a date or a book, then open the primary source and cite that. A figure that only exists in an AI report or a Wikipedia article is `[VERIFY]` until the primary source is open (see `MISTAKES.md`, 8 Nov and 12 Nov 2026). A source counts as read only if the exact passage was open in front of you, not a search snippet.

Citation rule: write the publisher, the document or dataset title, the date, and the table, series ID, page or URL. "BLS" alone is not a source; "BLS, Current Employment Statistics, series CES0000000001, Oct 2008" is.

## US government: data

| Source | Good for | How to search | Access |
|---|---|---|---|
| FRED, St. Louis Fed (`fred.stlouisfed.org`, API docs at `fred.stlouisfed.org/docs/api/fred/`) | Any macro series: rates, CPI, GDP, M2, house prices, with the original agency named per series | Search by series name, note the series ID | Agent can open. API page loaded; its text did not say whether a key is needed, so assume a free key and check |
| BLS (`bls.gov/data/`) | Jobs, unemployment, CPI, wages, productivity | Data Finder, Series Report, Public Data API | Agent can open the data hub. Individual series pages not tested |
| BEA (`bea.gov/data`) | GDP, personal income, trade, by industry and state | Interactive Data, API | Agent can open |
| Census (`census.gov/data.html`) | Population, income, housing, poverty | data.census.gov, Census API | Agent can open the hub; data.census.gov is a JavaScript app, use the API or owner pastes |
| Treasury Fiscal Data (`fiscaldata.treasury.gov/api-documentation/`) | Debt to the Penny, deficits, interest, auctions | REST GET, no key: `api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny?format=json` | Agent can open, no key (docs say no registration) |
| FRASER, St. Louis Fed (`fraser.stlouisfed.org`) | Digitised Fed, Treasury and banking documents, annual reports, statistical releases back centuries | Browse by title or date | Agent can open the site |
| FOMC historical materials (`federalreserve.gov/monetarypolicy/fomc_historical.htm`) | Meeting transcripts, browsable by year; page says 1994 onward are from audio, earlier ones lightly edited raw transcripts that may contain errors | Pick the year, open the meeting | Agent can open the index. Transcripts are PDFs; if one will not open, owner pastes |
| CBO (`cbo.gov`) | Budget and cost estimates, score of a bill | Search by bill or report title | **Owner pastes.** Automated fetch got HTTP 403 on 14 Nov |
| GAO (`gao.gov`) | Audit reports, testimony | Search by report number (GAO-NN-NNN) | **Owner pastes.** Automated fetch got HTTP 403 on 14 Nov |
| Federal Register (`federalregister.gov`) | Rules, executive orders as published, notices | Search by document number | **Owner pastes.** Automated fetch was redirected to an "unblock" page. Executive orders are also in the American Presidency Project and govinfo |

## US government: documents and records

| Source | Good for | How to search | Access |
|---|---|---|---|
| govinfo (`govinfo.gov`, e.g. `/app/collection/crec` for the Congressional Record) | Congressional Record, bills, public laws, Federal Register PDFs, hearings | By collection, then date or citation | Page loaded but returned almost no text. Treat as owner pastes unless the PDF link opens |
| SEC EDGAR (`sec.gov/search-filings`) | Company filings (10-K, 8-K, S-1), proxy statements. Page advertises full text search of 20+ years of filings | Company name or CIK, form type | Agent can open the search page; EDGAR asks automated clients to identify themselves and limit rate, check its current policy before scripting |
| CourtListener (`courtlistener.com`, help moved to `wiki.free.law/c/courtlistener/help/api`) | Federal and state opinions, RECAP dockets | Case name, docket number | The help URL redirects; the redirect target was not opened. Search a docket in a browser; owner pastes if blocked |
| FEC (`fec.gov/data/`) | Candidate, committee and donor records, filings | Candidate or committee name, cycle | Agent can open |
| American Presidency Project, UC Santa Barbara (`presidency.ucsb.edu`) | Speeches, executive orders, signing statements, debates, party platforms, election data | Search by president and date | Agent can open |
| National Archives presidential libraries (`archives.gov/presidential-libraries`) | Sixteen libraries (Hoover to Obama era); each holds papers, audio, oral histories | Go to the individual library site | Index page opens. Individual library sites not tested |
| National Archives Catalog (`catalog.archives.gov`) | Federal records, photographs, film | Keyword | Fetch returned an empty page (JavaScript app). Owner pastes or downloads |
| Library of Congress (`loc.gov`, API overview at `loc.gov/apis/`) | Maps, prints, manuscripts, newspapers, Congress records | Keyword; JSON API exists. Whether a key is needed was not stated on the page read | Agent can open the API overview. Some loc.gov pages return 403 to automated fetch |
| Congress.gov | Bill text, roll calls, CRS reports, member records | Bill number | **Owner pastes.** Automated fetch got HTTP 403. An API with a sign-up key is reported by secondary sources only |
| OpenSecrets | Money in politics, lobbying | n/a | **Not confirmed.** Automated fetch was refused; a third-party listing says its public API was discontinued in 2025, unverified. Use FEC for donations and Senate lobbying disclosures for lobbying; owner pastes anything taken from OpenSecrets |

## International

| Source | Good for | How to search | Access |
|---|---|---|---|
| World Bank Indicators API (`datahelpdesk.worldbank.org`, V2 docs) | Country series: GDP, debt, inflation, poverty | Indicator code and country code | Agent can open. Docs state no key is needed |
| IMF (`imf.org/en/Data`, moving to `data.imf.org`) | World Economic Outlook, balance of payments, exchange rates, government finance | By dataset | Agent can open the portal page; the portal is being migrated, so dataset URLs change |
| BIS Data Portal (`data.bis.org`) | Global banking, credit, FX turnover, property prices | By dataset | Agent can open the home page |
| OECD Data Explorer (`data-explorer.oecd.org`) | Member-country economics, wages, taxes | By dataset | Fetch returned an empty page (JavaScript app). Owner pastes or exports a CSV |
| Eurostat (`ec.europa.eu/eurostat/web/main/data/database`) | EU and euro-area statistics | By dataset code | Agent can open the explanation page; the data browser itself was not tested |
| Our World in Data (`ourworldindata.org`) | Long-run charts with the original source named under each | Search topic, then follow the chart's source line to the original | Agent can open. Site says content is open access, many charts CC BY. **A chart is a lead: cite the underlying source it names** |
| UK National Archives (`nationalarchives.gov.uk`) | Cabinet papers, treaties, records; Discovery catalogue | "Search the catalogue" | Agent can open the home page; catalogue entries not tested |
| Historic Hansard (`api.parliament.uk/historic-hansard/`) | Commons and Lords debates, 1803 to 2005, by sitting date. URL pattern `/commons/1803/dec/1` | Date, or the people and sittings indexes | Search results showed pages exist, index level only; full debate text not opened. The `hansard.parliament.uk` site (modern Hansard) returned 403 to automated fetch: owner pastes |

## History and documents

| Source | Good for | How to search | Access |
|---|---|---|---|
| Founders Online (`founders.archives.gov`) | Papers of Washington, Jefferson, Hamilton, Adams, Franklin, Jay, Madison, annotated; hosted by the National Archives with UVA Press | Keyword or name | Page fetch was empty (JavaScript app); existence and scope from secondary pages. Owner pastes the letter text. Dataset licence listed as CC BY-NC, so quote, do not republish wholesale |
| Avalon Project, Yale (`avalon.law.yale.edu`) | Treaties, charters, laws, diplomatic papers, 4000 BCE to present | Browse by century | Agent can open |
| Wikisource (`en.wikisource.org`) | Transcribed public-domain texts. Check the page scan and edition named on the page; transcriptions are volunteer-made and can have typos | Title | Agent can open. Cite the original edition, not Wikisource |
| Chronicling America (Library of Congress, `loc.gov/chroniclingamerica/`) | Digitised US newspapers, free. Sources disagree on the start year (1777 to 1789) and run to the early 1960s; read the date range off the site before stating it. The old `chroniclingamerica.loc.gov` address redirects to the new site (since Aug 2025) | Date, state, keyword | Redirect confirmed; the new page itself returned 403 to the fetch. Owner pastes the page text |
| Internet Archive (`archive.org`; API list at `archive.org/developers/index-apis.html`) | Scanned books, magazines, government documents, Wayback Machine for dead pages | Metadata, OCR and Wayback APIs exist; the page lists no full text search API | Agent can open the developer page. Use the Wayback Machine to reach a page that moved |
| HathiTrust (`hathitrust.org`) | Full view of public-domain scans | Catalogue search | **Owner pastes.** Automated fetch got HTTP 403 |
| JSTOR free content (`about.jstor.org/oa-and-free/`) | Open-access journals, books and primary sources; a free account gives up to 10 free articles every 30 days | Search with the "open access" filter | Agent can open the info page only. Articles: owner pastes |
| NBER working papers (`nber.org/papers`) | Economics research. Papers older than 18 months are open; newer ones are limited (3 free a year) | Title or author | Agent can open the index. Recent papers: owner pastes the abstract or uses the author's own posted copy |
| Trove (Australia), Papers Past (New Zealand) | Free digitised newspapers | Keyword | **Not confirmed.** Trove refused the connection and Papers Past returned an empty page on 14 Nov. Do not plan around them |
| C-SPAN video library | Speeches and hearings, with transcripts | n/a | **Owner pastes.** Automated fetch got HTTP 403 |

## News: what opens without a paywall

Recent news is where scripts go wrong most, so: name the outlet and the date in the script ("the Times reported on 4 November"), keep the headline and URL in the claims table, and treat a snippet as unread.

- Free to read in full and usable as a source: AP News, Al Jazeera, CBS News live pages, NBC News, ABC News, PBS NewsHour, Politifact, law-firm and trade-group briefings, Brookings and similar think-tank pages. Several of these were read in full for Video 12 (`01_ACTIVE_PRODUCTION/12 - ... /sources.md`). Whether each is open on a given day is not guaranteed; the status column in the claims table records what was actually opened.
- Paywalled or blocked to automation (NYT, WSJ, Financial Times, Washington Post, Bloomberg, many regional papers): do not paraphrase from a search snippet. Put the exact headline and outlet in `research_requests.md` with the Google words, and the owner pastes the text.
- Pre-1964 US newspapers: Chronicling America (above).

## Rules for using the registry

1. Primary first: the law, the filing, the ledger, the transcript, the dataset. Then a standard history by a named historian. News reports are primary only for what the reporter saw or was told on the record.
2. A key figure needs two sources that do not copy each other. Two outlets quoting one dataset count as one source; name the dataset (MISTAKES 12 Nov).
3. Read the table header before you read the column (MISTAKES 12 Nov: a results column was assigned a meaning without checking its header).
4. If the page needs the owner, do not guess. Add a numbered line to `research_requests.md` (see `RESEARCH_PACK.md`).
5. When you find a new reliable source, add it here with how you opened it. Do not add a source you did not open.
