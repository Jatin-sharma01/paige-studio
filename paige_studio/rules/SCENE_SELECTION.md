# Choosing scenes by meaning

Applies to new plans and review of existing plans. Supplements RULES/WRITING/PLANNER; does not bypass approvals or make isolated animations production-ready.

## Before choosing a template

Read the passage in chapter context. Write one sentence for what the viewer must understand, then record:

| Field | Question |
|---|---|
| Narrative job | Does this beat establish, reveal, explain cause, demonstrate a mechanism, compare, prove a claim, show consequences or transition? |
| Concrete change | What changes on screen, and which spoken words motivate that change? |
| Evidence | Does the viewer need the actual person/place/document/event, sourced quantitative data, or an explicitly illustrative mechanism? |
| Constraints | Time/place/identity, available assets, voice timing, previous/next scene, supported character/action views |
| Candidates | At least two plausible visual families for important beats; name why one explains the beat better |
| Choice | Selected family, reason, required assets/action, word anchors and missing dependencies |

Keep notes in project `review/visual_intent.md` or existing plan notes. This is a planning sidecar, not a scenes.json migration. Don't add unsupported keys to production scenes.

## Candidate families

- **Evidence/documentary footage:** when the real image, speaker or event matters. Show what the asset actually depicts; do not use generic footage as proof of a specific event.
- **Map:** when location, distance, route, territory or spatial change explains the story. A place name alone is insufficient reason for a globe shot.
- **Chart/quantity/mechanism:** when magnitude, comparison, accumulation or movement of money/resources is the point. Prefer an understandable relationship to a decorative counter. Preserve scale, units and sources.
- **Original illustrated action:** when a human decision/process/consequence is clearer as action. Match the intended setting/costume and mark invented staging as illustration; do not imply an exact historical exchange happened because we can animate one.
- **Objects/environment:** when work, scarcity, production or material change can be shown through relevant tools/items and space. The action must explain the narration, not loop decoratively.
- **Text/host:** when exact words, a short emphasis or direct explanation genuinely carries the beat. Avoid restating an entire spoken paragraph as animated text.

## Verify asset fit before ranking

Compare the proposed claim/scene to the asset's actual image, title, provenance and date. A convenient filename or request ID does not establish what it depicts. A hearing photo cannot silently stand in for an exact private meeting, and a generated placeholder is not a document facsimile. Mark illustrative use/context honestly; request the missing evidence when it matters. Video 13 trial: `projects/obama_bailout/review/visual_intent.md` records examples from the local manifest, pending external/source verification.

## Choose and sequence

Reject candidates that misrepresent evidence, need unavailable assets, don't fit the voice duration, or require unsupported animation. Rank remaining choices by explanatory value, specificity to this passage, visual continuity, readable staging and production cost. Use repetition as a penalty, not a rule that forces an unrelated scene. Reuse a meaningful setting with a changed action/detail rather than swapping randomly between templates.

After choosing, inspect the surrounding 30–60 seconds: repeated host poses/text/stat blocks, unchanged pictures, unmotivated maps, redundant narration/text, and cuts that interrupt an action. When three close host shots start within 45 seconds, review the sequence as one passage. Give a beat to a sourced image, a process to a diagram, or a documented event to original staging. Use close host talk when the delivery itself needs emphasis. Plan transitions at changes of idea, attention or evidence. Respect existing pacing/anchor rules; a quota of animation cannot substitute for a visual explanation.

## Writer-to-planner handoff

The writer supplies the sourced causal chain and visualizable specifics; the planner chooses staging using the approved text and voice. Missing visual evidence becomes an asset/research request, not an invented claim. Record missing animation capability separately. Current original components are isolated previews: using them in an episode needs the additive integration package, not a fictitious template name in plan_scenes.py.

## Evaluate the change

Compare an old plan and proposed plan on the same passage. Record what the viewer learns, why the scene fits, whether it uses the right evidence, which revision it avoids, and production effort. Then check/syncaudit/preview any actual rebuilt scenes. Don't label a keyword classifier or a scene-count audit as a quality/retention score. No automatic selector has been implemented by this document.

## Executable planning assistance

docs/SCENE_CHOICE_ASSISTANCE.md documents npm run scenechoices and its structured intent sidecar. It supplies explainable candidates/dependency gates, not automatic fact verification or scene edits. The Video 13 example now has primary_evidence.md with source/version limitations; the older pending-source note above predates that scoped research. Read both before production use.
