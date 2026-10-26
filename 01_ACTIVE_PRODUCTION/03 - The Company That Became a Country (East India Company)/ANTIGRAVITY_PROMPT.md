# Prompt for Antigravity: write the script for Video 03

Copy everything inside the box below into Antigravity as the first message. Then, when it finishes each stage, review and reply as described under "Your turns" at the bottom.

```text
You are writing the narration script for Video 03 of the Paige channel: "The Company That Became a Country" (the East India Company). The host is Paige. This is a faceless long-form documentary, about 9,000 words, about 60 minutes at 145 to 150 words a minute.

READ THESE FILES FIRST, IN THIS ORDER (do not skip any):
1. CLAUDE.md, section 2 (anti-hallucination rules).
2. planning_and_docs/mega_series_plans_and_writing_rules.md, PART 2 only (the anti-AI writing rulebook, all nine sections, plus the 3-pass self-audit).
3. 01_ACTIVE_PRODUCTION/03 - The Company That Became a Country (East India Company)/RESEARCH_BRIEF.md. This is your only source of facts. Obey its tiers: Tier A plainly, Tier B attributed or as a range, Tier C never.
4. 01_ACTIVE_PRODUCTION/02 - The Entire Life of Napoleon Bonaparte/script.md, first 3 chapters only. Match its FORMAT and voice: chapter heading, a "Word Count | Target Time" line, then plain narration paragraphs.

WHAT TO WRITE
- File: 01_ACTIVE_PRODUCTION/03 - The Company That Became a Country (East India Company)/script.md
- Header like the Napoleon script: title, "Host: Paige", style, target duration, target pacing.
- 13 chapters, in the order and with the word targets in section 2 of the brief. Total 8,700 to 9,300 words. Count the words of each chapter honestly and write the real number in its "Word Count" line. Compute "Target Time" from the real running total at 148 words a minute.
- Chapter 1 is a cold hook: start with the first fact, no greeting, no "welcome back", no "in this video".
- One natural subscribe line near the end of chapter 13, a single sentence, not a speech.
- Narration only. No camera directions, no visual notes, no markdown inside the narration (the headings and the word-count line are the only formatting). Spell out numbers, dates and currencies the way Paige should say them aloud: "sixteen hundred" style where natural, "twenty-two million rupees", "June twenty-third, seventeen fifty-seven".

HARD RULES
- Use ONLY facts from RESEARCH_BRIEF.md or obvious common knowledge. If you need something else, write it into the narration as [VERIFY: what you need] and add it to script_notes.md. Do not guess names, dates, numbers or quotes.
- Tier B facts must be attributed ("according to Dalrymple", "Hastings himself estimated") or given as the range in the brief's section 4 table. Tier C items must not appear.
- Quotes: only the ones in section 6 of the brief, and only with "reportedly" or as a paraphrase.
- Do not frame the Company as simply evil. Show who did what, with documents and numbers. Indian rulers and bankers are actors with their own interests (brief section 5).
- Follow the rulebook: none of the banned words, no "it wasn't X, it was Y" patterns, no triples as a habit, no em dashes, no rhetorical-question filler, no stacked one-liners, no moralizing last paragraph. Short spoken sentences (usually under 15 words), contractions, active voice, hard specifics over adjectives. Apply the Bar Test to every paragraph.
- Do not edit any file except script.md and script_notes.md in this episode folder. Do not touch paige_studio/, noesis_studio/, or anything under Movie 101.

HOW TO WORK (to keep it checkable and cheap)
- Stage 1: write chapters 1 to 3 into script.md. Then STOP and tell me. Wait for my review.
- Stage 2: after I approve, write chapters 4 to 8. STOP.
- Stage 3: write chapters 9 to 13. STOP.
- After each stage run the three-pass self-audit from the rulebook on the new chapters and fix what you find BEFORE you report. In your report, list: the word count per chapter, every [VERIFY] you left, and every place you were unsure whether something was Tier A or B.
- Keep script_notes.md updated with: the [VERIFY] list, any fact you used that is NOT in the brief (with where it came from), and any chapter where you ran short or long against the target.

When you are ready, say "Ready" and start Stage 1.
```

## Your turns (what to say to Antigravity at each stage)

**After Stage 1** (chapters 1 to 3): read it aloud, or have Paige read it. Check the hook, the voice, and that it sounds spoken. If it is good: "Approved. Do Stage 2." If not, give notes in plain words: "chapter 1 sounds like an essay, make it faster", "too many numbers in chapter 2".

**After Stage 2 and 3**: same. After Stage 3 say: "Now run the whole script through the three-pass self-audit once more, then give me the final word count per chapter and the full [VERIFY] list."

**When the script is done**: come back to Claude with `script.md` and `script_notes.md`. Claude will do a fact-check pass against the brief (cheap compared to writing), flag any invented numbers, quotes or dates, and produce a correction list for you or Antigravity to apply.

## If Antigravity drifts

- If it writes more than one stage at once: "Stop. Follow the stages. Only chapters 1 to 3 now."
- If it adds facts that are not in the brief: "Remove it or tag it [VERIFY] and put it in script_notes.md."
- If it sounds like an AI essay: "Re-read rulebook sections 1, 2, 3 and 7 and rewrite chapter N."
