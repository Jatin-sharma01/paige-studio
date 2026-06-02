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
_(Note for Prompt Generators: `[noesis]` = The character possesses a completely round hollow head outlined with a thick unrefined black line. The face contains two solid black dots serving as eyes positioned above a simple curved upward black line representing a smile. Three distinct thin black lines curve outward from the top center of the head acting as sparse hair. A single straight vertical black line forms the central torso. Two straight black lines extend downward from the base of the torso at a wide outward angle to form the legs. The character's left arm is a single slightly curved black line hanging downward. The right arm extends outward and bends upward at a sharp angle. At the end of the right arm sits a small irregular black blob functioning as a hand. This hand is firmly gripping the D-shaped handle of a completely solid bright red coffee mug. The mug itself features a heavy black outline to separate it from the white background. The overall aesthetic strictly utilizes basic colors consisting solely of stark black linework, the pure bright red of the prop, and the plain white negative space.)_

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
- **Length:** The script must be in the 10-12 minute range (approximately 1,500 to 2,000 words). Do not generate highly condensed 3-minute scripts.
- Focus on storytelling, pacing, and educational hooks.
- **"Let's Start" Opening:** The very first line of narration in every script must be `Let's Start.` — before the hook, before anything else. This is mandatory for every script.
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
