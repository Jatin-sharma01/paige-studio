# AI Channer — Video Creation Rulebook

This rulebook serves as the master guide for producing videos, standardizing the workflow, maintaining the visual MS Paint aesthetic, and ensuring that all generated assets are formatted correctly for bulk processing.

---

## 1. The Core Prompt Template

This is the master prompt template used for generating all imagery. All scene descriptions must be injected into the `[Scene description]` bracket.

**Master Template:**

```text
A crude, MS Paint style drawing. [Scene description]. Drawn by a child using a computer mouse on a solid, plain white canvas background, basic bright colors, sharp jagged pixelated edges, clean black digital ink outlines, no shading, flat minimalist 2D style. Dont USE TEXT in any images unless it is being told in a Scene.
```

**Avatar Tag:**
Whenever the channel's host character should appear in the image, use the exact tag `[noesis]` inside the scene description.
_(Note for Prompt Generators: `[noesis]` = The character possesses a completely round hollow head outlined with a thick unrefined black line. The face contains two solid black dots serving as eyes positioned above a simple curved upward black line representing a smile. Three distinct thin black lines curve outward from the top center of the head acting as sparse hair. A single straight vertical black line forms the central torso. Two straight black lines extend downward from the base of the torso at a wide outward angle to form the legs. The character's left arm is a single slightly curved black line hanging downward. The right arm extends outward and bends upward at a sharp angle. The overall aesthetic strictly utilizes basic colors consisting solely of stark black linework, the pure bright red of the prop, and the plain white negative space.)_

---

## 2. Visual Storyboarding Rules

When converting a written script into scene descriptions, strictly adhere to the following visual rules. The AI generates flat, static images, and the descriptions must reflect that.

- **No Invisible Layout Commands:** Do not use cinematic camera directions like "Zoom out," "Pan across," "Split screen," or "Montage." Every scene must be a single, static snapshot.
- **Show Physical Consequences, Not Abstract Graphs:** Do not rely on abstract line graphs to show economic shifts (e.g., "a red line shooting up"). Instead, show physical gags (e.g., "a merchant drowning in an ocean of white shells").
- **No Redundant Text Labels:** Do not use text overlays as a crutch to explain concepts. If money is "durable," do not write "DURABLE" on a blackboard. Instead, show a giant boot stomping on a shell while the shell remains unharmed.

---

## 2.1 Visual Continuity Rules (Scene-to-Scene Matching)

AI-generated images are produced independently. Without deliberate continuity in the scene descriptions, consecutive images will feel disconnected and random. These rules ensure every scene visually flows into the next.

### Recurring Character Anchoring

When the same character, object, or setting appears across multiple consecutive scenes, describe them with the **exact same visual descriptors** every time. Consistency is non-negotiable.

- ✅ "A fat merchant stickman" → always "the fat merchant stickman" in later scenes
- ❌ "A merchant" in one scene, "a trader" in the next

### Scene Threading

When two consecutive scenes are part of the same narrative beat (same paragraph in the script), the second scene **must reference a visual element from the first**.

- ✅ Scene 1: "A stickman holding a giant golden key" → Scene 2: "The same stickman inserting the giant golden key into a massive vault door"
- ❌ Scene 1: "A stickman holding a key" → Scene 2: "A vault door opening" _(lost the visual thread)_

### Progressive Transformation

When showing change over time (inflation rising, empires falling, values shifting), use the **same base visual** and progressively modify it. Do NOT introduce a completely new metaphor each time.

- ✅ "A small crack in a golden shield" → "The crack growing wider" → "The shield shattering"
- ❌ "A golden shield" → "A sinking ship" → "A falling building" _(three unrelated metaphors)_

### Environment Persistence

If a scene takes place in a specific location (market, palace, ship, desert), keep that location's visual elements **consistent across all scenes set there**. If the market has "wooden stalls and dusty ground," every return to the market should mention those same elements.

### Color and Object Callbacks

When introducing a visual metaphor early in the video, **bring it back later**. If shells are described as "glowing white cowrie shells" in scene 10, they must remain "glowing white cowrie shells" in scene 150 — not "shiny little shells" or "small white objects."

---

## 3. Scripting & Pacing Workflow

Every new video must move through a strict, 4-stage file pipeline before any images are generated. To prevent the AI from hitting token limits, **the AI must pause and verify with the user after generating each individual document**. The AI must ask the user to type "Continue" or provide edits before moving to the next stage.

### Stage 1: The Main Script (`script.md`)

- Write the full narrational script.
- **Length:** 1,500 to 2,000 words for standard episodes (~10-12 mins), or 2,800 to 3,300 words for 20+ minute mega-series episodes.
- Focus on storytelling, pacing, and educational hooks.
- **Immediate Cold Hook:** Drop directly into the story from the very first syllable (0.00s). Never use `Let's Start.`, "Welcome back", or throat-clearing intro lines. Hook the audience immediately.
- **Subscribe CTA:** Near the end of the script (after the modern lesson, before the final closing), include a natural, conversational call-to-action encouraging viewers to subscribe. Frame it around the channel's value proposition (exploring the history of money/financial systems). This is mandatory for every script.
- **🛑 CHECKPOINT:** After writing the script, ask the user for approval or edits before proceeding.

### Stage 2: The Line-By-Line (`line_by_line.md`)

- **🛑 CHECKPOINT:** After generating the line-by-line, ask the user for approval or edits before proceeding.
- **GOLDILOCKS PACING RULE:** Break the script down into **3-3.5 second narrational chunks** (roughly 8-12 words per line).
- This is the perfect balanced pacing. It is fast enough to keep visual momentum high, but slow enough that you aren't forced to draw hundreds of excessive, frantic frames.
- _Crucial:_ Ensure chunks are broken at natural speaking pauses (commas, conjunctions) so the voiceover flows naturally.

### Stage 3: Scene Mapping (`with_scenes.md`)

- Map every single 1-2 second chunk to a unique visual scene description.
- Format exactly like this:
  ```markdown
  🎨 **Scene:** [noesis] stands next to a giant pile of glowing shells.
  🗣️ **Narration:** But for over a thousand years,
  ```
- **🛑 CHECKPOINT:** After mapping all scenes, ask the user for approval or edits before proceeding.

### Stage 4: Bulk Prompt Generation (`image_prompts.txt`)

- Do not manually compile prompts. Use the automated workflow described in Section 5.
- **Formatting Rules for the Google Flow Extension:**
  - Do NOT include labels like "PROMPT 1", "PROMPT 2", etc.
  - Each prompt must be on a single line.
  - Separate each prompt with a double line break (an empty line between them).

---

## 3.1 Storytelling & Writing Craft Rules

These rules govern _how_ the script is written — the narrative craft, emotional architecture, and rhetorical structure. Every rule below was distilled from analyzing 101 top-performing transcripts across 7 elite channels (Veritasium, LEMMiNO, Bobby Broccoli, Nerdwriter1, Thomas Flight, Cleo Abram, Aevy TV). Full transcript library is in `Writing Material/`.

> **The Core Principle:** A viewer does not stay because a topic is interesting. A viewer stays because _they need to know what happens next_. Every sentence must create forward momentum. If a sentence can be removed without breaking the viewer's curiosity chain, it must be rewritten or deleted.

---

### 3.1.1 The Opening (First 60 Seconds)

The opening is the single most important part of the script. It determines whether the viewer stays or clicks away. These rules are non-negotiable.

#### Rule: Immediate Cold Open (Zero Throat-Clearing)

Never use `Let's Start.`, "Welcome back", or throat-clearing introductory filler. The script must start on the very first word of the hook (inspired by LEMMiNO, Veritasium, and Bobby Broccoli). Drop straight into the action, the date, the character, or the paradox.

#### Rule: Rotate Opener Archetypes

**Do NOT use the same opener structure for consecutive videos.** The AI must rotate through the following 5 archetypes. Track which one was used in the previous 2 videos and select a different one.

**Archetype 1: "The Ticking Time Bomb" (Veritasium-style)**
Drop the viewer into a crisis _already in progress_. No setup, no context. Something is going wrong _right now_.

- ✅ "For 2 years, this drug was a miracle. 75,000 patients were taking it. But now, an analyst sees something unusual..."
- Use when: The video's historical event has a clear moment of failure or discovery.

**Archetype 2: "The Visceral Scenario" (Current AI Channer default — "Imagine you are...")**
Places the viewer in a first-person, present-tense emotional experience.

- ✅ "Imagine you are sitting at your kitchen table at two in the morning, staring at a massive stack of bills..."
- Use when: The video's topic connects directly to a modern, relatable personal experience.
- ⚠️ **Limit:** Do not use this for more than 1 out of every 3 videos. It becomes predictable if overused.

**Archetype 3: "The Shocking Fact" (Direct assertion)**
Opens with a single, impossible-sounding statement that the viewer cannot ignore.

- ✅ "In 1602, a single company was given legal permission to wage war, mint its own money, and execute prisoners. It wasn't a government. It was a business."
- Use when: The topic has a single fact so extreme that it sounds fabricated.

**Archetype 4: "The Paradox" (Two truths that shouldn't coexist)**
Presents two facts that appear to contradict each other, forcing the viewer to stay and resolve the tension.

- ✅ "The most profitable company in human history also caused the largest famine in human history. These are not separate facts."
- Use when: The topic involves irony, moral complexity, or unexpected consequences.

**Archetype 5: "In Medias Res" (LEMMiNO-style cold open)**
Drops the viewer into a specific historical moment with clinical, precise details. No drama, no music cues — just raw narrative.

- ✅ "In the afternoon of November 24th, 1971, a middle-aged man carrying a briefcase walked into Portland International Airport and purchased a one-way ticket to Seattle."
- Use when: The topic centers on a specific event or person where the _details themselves_ are inherently gripping.

---

### 3.1.2 The Bridge (Connecting Hook → Historical Core)

The bridge is the transition from the opening hook into the educational/historical core of the video. This is where most scripts lose momentum.

#### Rule: Bridge Through Narrative, Not Explanation

**Do NOT use the phrase "To understand X, we have to understand Y."** This is a lecture transition. It pauses the story to announce that learning is about to happen. The viewer's brain interprets this as "class is starting" and disengages.

Instead, bridge by _moving the story forward_. The historical context should feel like a natural continuation of the hook's narrative momentum.

- ❌ "To understand how dangerous this is, we have to understand what money actually is."
- ✅ "Thirty-five million dollars disappeared with a single phone call. But this wasn't a new trick. In 1925, a man in Paris pulled off something even more audacious — with nothing but a piece of paper."

The second version moves the story forward. The viewer doesn't feel like they've left the hook — they feel like the hook is _expanding_.

#### Rule: The Bridge Must Contain a Promise

The bridge sentence must implicitly promise the viewer that something _even more interesting_ is coming. Use language that escalates:

- "But this was only the beginning."
- "And it was about to get much, much worse."
- "But the real story isn't the money. It's what happened next."

---

### 3.1.3 Character Development

People do not remember concepts. They remember _people_. Every historical section must be anchored to specific human beings with names, desires, and consequences.

#### Rule: The Named Character Minimum

Every video must have **at least 2 named historical characters** who are developed with the following:

1. **A physical or behavioral descriptor** that is reused every time they appear (e.g., "Victor Lustig, in his sharp, elegant tuxedo")
2. **A clear desire** — what do they want? (e.g., "Lustig wanted to prove he was smarter than everyone in the room")
3. **A clear action** — what specifically did they do? (e.g., "He forged government stationery and invited six scrap dealers to a secret meeting")
4. **A clear consequence** — what happened to them because of their actions?

#### Rule: Maintain Visual Descriptors for Characters

Once a character is described, that **exact description** must be used every subsequent time they appear. This is critical for both the script (narrative consistency) and the scene descriptions (visual continuity from Section 2.1).

- ✅ "Victor Lustig, wearing a sharp tuxedo" → always "Victor Lustig wearing a sharp tuxedo" in every later mention
- ❌ "Victor Lustig" in one paragraph, "the con man" in the next, "the scammer" later _(the reader/viewer loses the visual thread)_

#### Rule: The Victim Must Be Named

The story is not complete with only a protagonist. There must be a **named victim or counterpart** — someone whose life is affected by the protagonist's actions. This creates empathy and stakes.

- ✅ Video 14: Andre Poisson (the businessman who bought the Eiffel Tower) — he had a suspicious wife, he was eager to climb socially, he was humiliated
- ❌ "Many people lost money" _(no emotional anchor — this is a statistic, not a story)_

#### Rule: The "Desire → Action → Consequence" Chain

Every named character must complete this chain. If a character is introduced but their story doesn't have a clear consequence, either complete it or remove the character.

---

### 3.1.4 Structural Architecture

#### Rule: The "But / Therefore" Test

Every transition between narrative beats must be connectable by the words **"but"** or **"therefore."** If two consecutive beats can only be connected by **"and then,"** the structure is broken.

- ✅ "The farmers couldn't pay. **Therefore**, the merchants seized their land."
- ✅ "The Patricians refused to forgive the debts. **But** the Plebeians realized something."
- ❌ "The economy grew. And then a war started. And then the king raised taxes." _(three disconnected beats — no causality)_

Every paragraph in the script must pass this test during review.

#### Rule: The Nested Mystery Structure

The best-performing videos don't have a single central question — they have a **stack of questions**, each one revealed after the previous one deepens. Each new layer raises the stakes.

Structure:

1. **Surface Question:** (the hook) — "Why did this corporation become the most powerful company ever?"
2. **Layer 2:** (the first reveal) — "To answer that, you have to understand why spices were worth more than gold."
3. **Layer 3:** (the deeper reveal) — "But to understand THAT, you have to know what was killing half of Europe."
4. **Core Answer:** (the payoff) — the deepest truth that connects everything

This creates a drilling sensation — the viewer feels like they're going _deeper_ with each section, not just _further along_.

#### Rule: The 3-Act Emotional Arc

Every script must follow this emotional trajectory:

**Act 1 (Setup — ~20% of script):** Hook + Bridge + Initial Context. Emotional tone: _curiosity, intrigue, unease_.

**Act 2 (Confrontation — ~55% of script):** The historical deep-dive. The characters act, the stakes escalate, the consequences unfold. This is where the "but/therefore" chain does its heaviest work. Emotional tone: _escalating tension, disbelief, fascination_.

**Act 3 (Resolution — ~25% of script):** The modern parallel, the lesson, the subscribe CTA, the closing. Emotional tone: _recognition, personal relevance, lingering unease_.

#### Rule: The "Darkest Moment"

Somewhere in Act 2, there must be a single moment that represents the absolute worst outcome — the lowest point, the maximum damage, the peak of the crisis. This is the emotional climax of the story.

- ✅ V4 Cowries: "Sometimes, the cost of paying the laborers to carry the shells was actually higher than the value of the shells they were carrying. The entire system was eating itself alive."
- ✅ V15 Debt: "The farmer himself would become a slave."

The darkest moment should be followed by a brief pause (a short sentence or a section break) before the narrative begins its recovery toward the modern parallel.

---

### 3.1.5 Emotional Writing Rules

#### Rule: Show, Don't Tell — The Adjective Test

**Never tell the viewer how to feel.** Do not use emotional adjectives as a substitute for concrete details. If you can delete the adjective and the scene still conveys the emotion through specific action and detail, the adjective must be deleted.

- ❌ "The consequences were devastating."
- ✅ "In 1621, 14,000 Bandanese islanders were alive. By 1625, fewer than 1,000 remained."
- ❌ "The psychological weight of this moment is crushing."
- ✅ "Your rent is past due. Your credit cards are maxed out. Your emergency fund is entirely drained. And the math simply doesn't work anymore."

The second versions in each pair _create_ the feeling of devastation/crushing without ever using those words. The viewer feels it themselves.

**Banned emotional crutch words** (must be replaced with specific details):

- "Terrifying" → Show _what_ makes it terrifying
- "Devastating" → Show the _specific damage_
- "Incredible" → Show the _specific scale_
- "Shocking" → Show the _specific contrast_
- "Unbelievable" → Show the _specific numbers_

#### Rule: Specificity Beats Intensity

A specific number is always more powerful than a superlative adjective.

| ❌ Weak                       | ✅ Strong                                                                     |
| ----------------------------- | ----------------------------------------------------------------------------- |
| "An enormous amount of money" | "Their annual revenue exceeded the GDP of most European nations combined"     |
| "A devastating famine"        | "A famine that killed 15,000 people on a single island in under 3 years"      |
| "A massive empire"            | "An empire that controlled 40% of all global trade"                           |
| "Prices skyrocketed"          | "The price went from 8,000 cowries to 192,000 cowries in a single generation" |

#### Rule: The Escalation Chain

When demonstrating scale, growth, or collapse — build a chain of **3 or more consecutive beats**, each one topping the last. This is AI Channer's most powerful existing technique. Use it at least once per script.

- ✅ V4: "One ship → three ships → prices doubled → doubled again → need laborers to carry the money → laborers cost more than the money"
- ✅ V15: "First, they seized the land → then they took the livestock → then they took the children → then they took the farmer himself"

The chain must end with a **knockout sentence** — a final beat so extreme that it feels like the logical endpoint.

---

### 3.1.6 Transition Rules

#### Rule: The "Fast Forward" Bridge

When transitioning from the historical section back to the modern day, use the phrase **"Fast forward back to today"** or a close variant. This is now an established AI Channer signature that viewers expect. Keep it.

#### Rule: Section Breaks Must Earn Their Place

A `---` section break in the script represents a _major_ shift in time, location, or perspective. Do NOT use section breaks between paragraphs that are part of the same narrative beat. If the story is continuous, the text should flow continuously.

- ✅ Use `---` when: jumping centuries, shifting to a new character's perspective, transitioning from history to modern day
- ❌ Do not use `---` when: moving between consecutive events in the same timeline

#### Rule: No "And Then" Sequences Longer Than 2 Beats

If three or more consecutive narrative beats are connected only by chronology ("and then... and then... and then..."), the structure must be revised. Insert a **reversal**, an **obstacle**, or a **surprise** to create "but/therefore" connective tissue.

---

### 3.1.7 The Ending (Final 90 Seconds)

#### Rule: Close the Loop

The ending must **return to a specific element from the opening**. If the opener introduced a specific scenario, person, object, or question — the ending must revisit it with the new context the viewer has gained.

- ✅ V14 opens with a phone call → the ending should reference that phone ringing again
- ✅ If V16 opens with a VOC share certificate → end by returning to that document with devastating new meaning

**Do NOT** end with a completely new idea or metaphor that has no connection to the opening. The viewer's brain wants closure on the loop that was opened.

#### Rule: The Final Sentence Must Be a Punch, Not a Float

The last sentence of the script is the _final impression_. It should be **short, concrete, and rhythmic** — not a long, flowing philosophical question.

- ❌ Long, abstract: "Will the system absorb the loss, or will the working class? The answer to that question will define the next decade of the global economy." _(two sentences, vague, floats)_
- ✅ Short, punchy: "The tracks are being laid. The data centers are being built. The only question left is: who is going to be left holding the bill when the train crashes?" _(rhythmic buildup → single concrete question)_

The ideal ending structure:

1. **2-3 short rhythmic sentences** that build momentum
2. **1 final question or statement** that lands like a hammer

#### Rule: The Subscribe CTA Must Not Break Immersion

The subscribe CTA is mandatory (per Section 3, Stage 1), but it must feel like a _natural pause in the story_, not an interruption. Place it in a moment where the narrative naturally takes a breath — after the historical resolution but before the modern parallel's conclusion.

**Vary the CTA phrasing.** Do not reuse the exact same CTA wording in consecutive videos. Rotate between different framings of the channel's value proposition:

- "...exploring the history of money and the systems that run the world"
- "...diving into the financial crises that shaped civilization"
- "...uncovering the hidden economics behind the headlines"

---

### 3.1.8 Pacing & Rhythm

#### Rule: Sentence Length Variation

**Do NOT write consecutive sentences of the same length.** The script must alternate between short sentences (3-8 words) and longer sentences (15-25 words) to create a natural breathing rhythm in the narration.

- ❌ Monotonous: "The economy was growing rapidly. The merchants were becoming very wealthy. The king was losing his political power. The farmers were drowning in massive debt." _(all ~8-10 words, feels robotic)_
- ✅ Varied: "The economy was booming. Merchants grew fabulously wealthy hoarding massive vaults of shells. But there was a catch." _(6 words → 9 words → 5 words — the rhythm breathes)_

Short sentences create emphasis. Long sentences create flow. Alternating between them creates _music_.

#### Rule: The One-Line Paragraph

At least 2-3 times per script, use a **single sentence as its own paragraph**. This creates dramatic emphasis and gives the narrator a natural pause.

- ✅ "The money wasn't just losing value."
- ✅ "And then, AI broke the firewall."
- ✅ "The bubble will pop."

These single-line paragraphs should appear at **turning points** — moments where the story shifts direction.

#### Rule: The Rule of Three (Rhetorical Repetition)

When emphasizing a critical point, use a **three-beat repetition pattern**. Two beats feel incomplete. Four feel excessive. Three is the natural human rhythm.

- ✅ "They didn't riot. They didn't burn the city down. They didn't attack the rich. They simply stopped working." _(three negatives → one positive)_
- ✅ "A public presentation. A YouTube interview. A podcast appearance." _(three examples, escalating)_
- ✅ "We trust that a dollar is worth a dollar. We trust that the bank is actually holding our money. We trust the person on the other side of the transaction." _(three parallel constructions)_

---

### 3.1.9 The "Money Is Trust" Meta-Thesis

AI Channer's brand is built on a recurring meta-thesis: **money is a physical manifestation of trust, and when trust breaks, systems collapse.**

#### Rule: Background Hum, Not Foreground Lecture

This meta-thesis should be a _background hum_ throughout every video — a recurring undercurrent that connects all topics. It should NOT be explicitly stated as a lecture in every video. The viewer should _feel_ the thesis through the story, not be _told_ the thesis.

- ✅ V4 demonstrates "money is trust" through the cowrie collapse — the viewer arrives at the conclusion themselves
- ❌ Explicitly saying "At its absolute core, money is a physical manifestation of trust" in every video _(this lecture has appeared in V4, V14, and V15 — it's becoming repetitive)_

Each video should find its own **unique angle** on the meta-thesis without restating the thesis verbatim. The VOC angle might be: _"When a corporation becomes more powerful than the government that created it, trust is no longer a social contract — it's a weapon."_

---

### 3.1.10 Anti-Patterns (Things That Must NOT Appear in Scripts)

1. **"To understand X, we have to understand Y"** — Banned as a bridge. Use narrative bridges instead (3.1.2).
2. **Consecutive "Imagine you are..." openers** — Maximum 1 in every 3 videos (3.1.1).
3. **Emotional adjectives without supporting details** — "Terrifying," "devastating," "crushing" without specifics (3.1.5).
4. **Nameless historical crowds** — "Many people lost money" without a single named person (3.1.3).
5. **"And then" chains longer than 2 beats** — Must be broken with reversals or obstacles (3.1.6).
6. **Endings that introduce completely new metaphors** — Must close the loop from the opening (3.1.7).
7. **Identical CTA phrasing in consecutive videos** — Must rotate (3.1.7).
8. **Identical meta-thesis lecture in consecutive videos** — Must find unique angles (3.1.9).
9. **Monotonous sentence lengths** — Must vary between short and long (3.1.8).
10. **Characters introduced without consequences** — Every named character must complete the Desire → Action → Consequence chain (3.1.3).
11. **NO EM DASHES (`—` or `--`)** — The #1 giveaway of ChatGPT. Real human scripts do not use em dashes. Use periods, semicolons, or natural conjunctions.
12. **NO NEGATIVE PARALLELISM ("It's not X, it's Y" / "It wasn't just X, it was Y")** — The #2 AI structural crutch. State what actually happened directly without setting up a fake contrast first. (❌ "It wasn't about the gold, it was about control." ➔ ✅ "He didn't care about the gold. He wanted control of the ports.")
13. **NO COMPULSIVE TRIPLING (Rule of Three Addiction)** — AI reflexively groups adjectives and examples into balanced triplets ("dark, chaotic, and dangerous"). Break the pattern: use a single heavy word, or two contrasting details.
14. **NO RHETORICAL QUESTIONS & FAKE ENGAGEMENT PHRASES** — Never write *"Have you ever wondered...?"*, *"What happens when...?"*, *"Buckle up"*, *"Here's the kicker"*, *"Picture this"*, *"Let's take a look"*, *"Let's dive in"*. Deliver facts directly.
15. **STRICT PURGE OF AI GIVEAWAY VOCABULARY** — Instantly delete: *delve, dive into, unleash, harness, leverage, unlock, elevate, foster, empower, navigate, spearhead, bolster, unravel, underscore, game-changing, tapestry, beacon, crucible, symphony, robust, seamless, cutting-edge, pivotal, intricate, profound, testament, stark reminder, cautionary tale, landscape, quietly, fundamentally, deeply.*
16. **NO PREACHY MORALIZING / ESSAY CONCLUSIONS** — Never conclude with *"Ultimately," "In conclusion," "At the end of the day," "Looking back, it is clear that...", "This serves as a sobering reminder..."* End on raw historical irony, hard numbers, or unresolved tension.
17. **NO STACKED SNAPPY ONE-LINERS** — Do not write 5 consecutive single-sentence dramatic lines like a movie trailer or LinkedIn post. Alternate compound sentences with short, grounded stops.
18. **THE BAR TEST (Conversational Spoken Cadence)** — If you wouldn't say the sentence out loud to a smart friend at a bar, rewrite it. Use natural contractions (*didn't, wasn't, couldn't, he'd*) and conversational grammar (it's fine to start sentences with *And* or *But*).
19. **NO SMOOTHING / ACADEMIC SIGNPOST WORDS** — Ban: *furthermore, moreover, it is worth noting, indeed, in fact, needless to say, as previously mentioned.* Real humans jump directly into the next action.
20. **NO EXCESSIVE HEDGING / BOTH-SIDES SYMMETRY** — AI constantly hedges with *"While some believe X, others argue Y..."* or *"It remains to be seen..."*. Take a clear, grounded historical stance based on documented facts.

---

## 4. Thumbnails & Titles (Creator Hooks System)

Before producing the final video, always generate 5 different Title/Thumbnail combinations to A/B test.

**The Title Database:**
Always reference the `title database\creator_hooks_formulas.md` file. This contains 50 proven psychological frameworks. Filter your title based on these core drivers:

1. **Curiosity / Open Loops**
2. **Negativity / Fear of Mistakes**
3. **Desire / Aspirational Outcomes**
4. **Authority / Credibility**

**Core Thumbnail Angles:**

1. **Absurd Reality / Disbelief**
2. **Catastrophic Disaster**
3. **Economics / Cheat Code**
4. **Modern Connections (Crypto/Bitcoin)**
5. **Dark History / True Crime**

Thumbnail prompts follow the same MS Paint master template but should include a request for large, bold, crude text at the top (e.g., `Large, bold, crude text at the top reads "INFINITE MONEY".`).

---

## 5. Workflow Automations (Python Scripts)

To eliminate manual labor and speed up production, we use two critical Python automation scripts located in the root `video files` directory.

### 1. Auto-Generating Prompts (`generate_prompts.py`)

Instead of manually typing out hundreds of prompts, run this script. It reads your `with_scenes.md` file, extracts the scene descriptions, injects them into the Master MS Paint Template, and outputs a perfectly formatted `image_prompts.txt` ready for bulk generation.

### 2. Auto-Renaming Images (`rename_images.py`)

When Google Flow downloads your generated images, they are numbered sequentially (e.g., `001.jpg`, `002.jpg`). Run this script to cross-reference the `image_prompts.txt` file and automatically rename every single downloaded image to include its exact scene description (e.g., `001 - [noesis] holding up a dollar bill.jpg`). This makes dragging and dropping them into DaVinci Resolve infinitely easier.
