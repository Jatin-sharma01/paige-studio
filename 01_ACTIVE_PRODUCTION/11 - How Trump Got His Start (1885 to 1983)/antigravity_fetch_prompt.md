# Antigravity: fetch-and-copy prompt (round 6)

New idea (owner, 4 Nov 2026): use Antigravity as the scraper, not the researcher. It copies full article text; Claude reads it and writes. Paste this alone in a NEW Antigravity conversation. Save each returned article as its own .txt file in `sources_text/` inside this folder (name given per job), then tell Claude.

```
You are a copy machine. For each job, open the page, copy the FULL article text exactly as published (headline, byline, date, every paragraph), and return it. Do NOT summarise, shorten, paraphrase, correct or add anything. If you cannot open a page, or only the first paragraphs are visible because of a paywall, write CANNOT OPEN or PAYWALLED and give how much you could see. If a URL fails, search for the article by its headline and outlet and use the page you actually opened; give that real URL.

FORMAT for each job:
=== JOB <letter> | filename: <name>.txt
URL opened:
Outlet / headline / byline / date:
FULL TEXT:
<the exact text>
=== END JOB <letter>

JOBS
A  wapo_kranish_fred_jr_2019-08-08.txt: Washington Post, 8 Aug 2019, Michael Kranish, "Donald Trump pressured his brother about his career. Now he has regrets." https://www.washingtonpost.com/politics/donald-trump-pressured-his-brother-about-his-career-now-he-has-regrets/2019/08/08/0c326d9c-ab4e-11e9-a3a6-ab670962b084_story.html
B  nyt_tax_2018-10-02.txt: New York Times, 2 Oct 2018, Barstow, Craig and Buettner, "Trump Engaged in Suspect Tax Schemes as He Reaped Riches From His Father". https://www.nytimes.com/interactive/2018/10/02/us/politics/donald-trump-tax-schemes-fred-trump.html
C  guardian_decree_2016-11-21.txt: The Guardian, 21 Nov 2016, Kate Connolly, Trump's grandfather banished from Germany, historian reveals. https://www.theguardian.com/us-news/2016/nov/21/trump-grandfather-friedrich-banished-germany-historian-royal-decree
D  harpers_emigrants_2017-03.txt: Harper's Magazine, March 2017, "The Emigrants", Friedrich Trump's 1905 letter to Prince Regent Luitpold in full, with the editor's note. https://wp.harpers.org/archive/2017/03/the-emigrants
E  nyt_fred_trump_obit_1999-06-26.txt: New York Times, 26 Jun 1999, Tracie Rozhon, "Fred C. Trump, Postwar Master Builder of Housing for Middle Class, Dies at 93".
F  nyt_commodore_abatement_1976.txt: the New York Times article (May 1976) reporting the Board of Estimate vote on the tax abatement for the Commodore Hotel project (Donald Trump, Hyatt, Penn Central, Governor Carey, Mayor Beame). Search nytimes.com archive; give the real headline and date.
G  nyt_grand_hyatt_1978_1980.txt: up to three New York Times articles, 1978 to 1980, on the Commodore / Grand Hyatt deal and its financing (Hyatt, Pritzker, Fred Trump's guarantee). One file per article, letters G1, G2, G3.
H  nyt_trump_tower_1983.txt: New York Times article(s) on the opening of Trump Tower in 1983, and one on the 421-a tax exemption fight.
I  hardy_v_kaszycki_1994.txt: Hardy v. Kaszycki & Sons Contractors, 870 F. Supp. 489 (S.D.N.Y. 1994), full opinion. https://law.justia.com/cases/federal/district-courts/FSupp/870/489/1647895/
J  nyt_polish_workers_2017-11.txt: New York Times, Nov 2017, on the unsealed 1998 settlement of the Bonwit Teller demolition workers' suit, and the judge's order unsealing it (Judge Loretta Preska).

After the last job, list every job as: letter | OPENED fully / PAYWALLED / CANNOT OPEN. Nothing else.
```

## After it returns
Claude spot checks three articles against pages that open from here. If copies match, we trust the rest and cite each as "the New York Times, <date>". If any copy is paraphrased, we stop and go back to pasting by hand.
