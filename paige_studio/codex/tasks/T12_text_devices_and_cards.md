# T12. Text devices and cards (the lettering layer)

Read `paige_studio/codex/STANDARDS.md` first. Files: `Card.tsx`, `devices.tsx`, `layout.ts`, `theme.ts`. Bible section 8 lists the reference devices.

## Build
1. **Fonts and lettering**: confirm the hand-lettered face used today; add a headline face, a clean small-print face, a monospaced doc face, all licence-clean (OFL) and already in the repo or fetched with a licence note. One `type` scale in `theme.ts` (labels 28/36/48/72/120 px at 1080p).
2. **Tags**: lower-third (name + office), scene label (exists), speech line, thought bubble, shout burst, sticky note, pill (exists), date tag, location tag, number chip, "VERIFY"-free source tag (small text).
3. **Cards (full-frame)**: R02 dark fact card with motif (candles, ballot, coin, gavel, flag, chain, skull-free), R03 date-over-photo card, T01 cold-open title, T02 chapter scroll with medallions, quote card (author + role + date, quote text max 25 words), stat card (one number picture), definition card (term + 1 sentence), question card, "then / now" split card, headline card (newspaper style), list card (3 to 5 bullets that tick), breaking-news banner, court-docket card, ledger card.
4. **Documents on screen**: letter, treaty, decree, contract, ledger page, court filing, bill text, memo, receipt, report cover. Each with highlight bars that sweep on a word, redaction bars (black, with "[redacted]" optional), stamps (APPROVED, DENIED, CLASSIFIED, RECEIVED, PAID, VOID), signature that writes itself, torn edge, aged paper look. Text from the beat sheet only, in monospaced or period face; lines never overflow (auto-fit, scale down max 25% then warn).
5. **Media mock devices**: TV news frame with chyron + ticker, phone screen with generic social post / message thread (no real brand marks), front page with big headline, video-call grid, tweet-like card (generic bird-free), search box typing a query, podcast waveform.
6. **Reveal mechanics**: letter-by-letter, word-by-word on aligned time, slam (no sound per owner rule), underline sweep, circle-around, arrow-point, strike-through, number roll. Each takes `"at"` word anchors.

## Acceptance
- Sheet of every tag (12), card (14), document (10 x 3 states: plain, highlighted, stamped), device (6).
- Hero stills: lower-third on a stand-in, quote card, redacted memo with highlight, TV frame with chyron, search box.
- Layout check extended: text over text, text under 24 px at 1080p, contrast; planted-case tests.
- No sound on slam (owner rule). Existing cards unchanged.
