# Explainable scene-choice assistance

Use editorial intent to choose a visual before picking a template. This is a structured planning tool, not a raw-script classifier, fact checker or automatic episode editor.

```powershell
npm run scenechoices -- projects/obama_bailout/review/scene_intents.json
npm run scenechoices -- projects/obama_bailout/review/scene_intents.json --json
npm run planningtest
```

Input is a JSON object with a beats array. Each beat declares id, purpose, evidence, sourceVerified and available visual families. Optional action/setting select compatible original recipes; requiresPeriodAccuracy blocks generic unsourced costumes/sets. previousFamilies warns about repeated neighboring choices; recentRecipes deprioritizes a repeated preset only among otherwise matching recipes.

Purposes: prove-document, explain-mechanism, compare-quantity, spatial-change, show-human-action, emphasis. Evidence: illustration, document, event, data, geography. Families: document, archival, map, chart, mechanism, animated-action, text, host.

```json
{"beats":[{"id":"illustrative-order","purpose":"show-human-action","evidence":"illustration","sourceVerified":false,"available":["animated-action","host"],"action":"exchange","setting":"workshop","requiresPeriodAccuracy":false}]}
```

For factual beats, sourceVerified=true requires sourceRefs with traceable HTTP(S) links. The author must verify the actual claim/version/asset; a boolean and URL do not verify anything automatically. Use note to state the precise verification scope. Missing evidence stays a dependency. Illustrative action/text/host are support-only when evidence is required, and a specific historical event prefers archival material over invented performance. No ready choice is a useful outcome when dependencies are unmet.

Output explains candidates as ready, blocked or support-only. Ready means a suitable planning candidate under declared constraints, not a validated/renderable production scene or approval. Ranking uses a small explicit purpose table and gates, not learned audience retention or comprehensive visual reasoning. Human editorial review and override remain necessary. available is an author's declaration, not an asset scan. Review whole-shot duration, wording, date/place, continuity and accessibility yourself.

Episode 13 example separates document/version verification from the still-unverified private-handoff connection and oversight interpretation. Read review/primary_evidence.md with the generated advice; no approved script, voice or scenes are rewritten. CLI prints a report and writes no files itself.
