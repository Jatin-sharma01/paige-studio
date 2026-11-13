# Source-bound scene planning

The studio Scene planning view connects visual intent, evidence requirements,
authored proposals, actual media availability, the existing checker and the
generic builder. It does not generate or verify historical claims automatically.

1. Pick a shot and specify its visual purpose and required evidence.
2. Record verification status/source links and what viewers must understand.
3. Use Build a visual proposal for an intact registered photo, a document with
   optional separately labelled takeaway, or a three-part transfer diagram.
   Pick exact cues from the aligned words or enter scene-local times. The advanced
   editor and agent JSON still support1–12 custom scene/reason alternatives.
   Use Scene templates/templatecatalog for broader authored visuals.
   Keep the same scene ID/start/end; preserve the narration boundary.
4. Evaluate. Ready candidates must have valid registered media, proper evidence
   roles and no checker errors. Missing/placeholder/unregistered/outside images,
   generated images offered as authentic primary evidence, unsupported legacy
   actor proposals and unverified factual dependencies are rejected. Checker
   warnings remain visible. The primary-source declaration is still the author's.
5. Compare current/selected stills at the same scrubbed moment; queue a ready
   choice for the next rebuild. Source declarations reset when switching shots.
   Queueing changes only review/scene_plan.json, not the current episode.
6. The generic Video.write applies the contract after its visual passes and
   before original clip assignments. The history builder also reads the contract
   when dry-running or installing a plan. Then run check, syncaudit and a short preview.

History action shots expose controls for the existing camera and prop tracks.
Pick a scene-local time or use an aligned word, compare the alternative, and
queue it through the same evidence checks. The initial shot and its artwork
come from the history plan. See [the production guide](HISTORY_PRODUCTION.md#review-and-rebuild-in-studio).

Family choice uses actual non-decorative layer kinds, rather than a leading setup
card alone. Actual authored original stages/installed original clips can be ready
without pretending every action matches a factory recipe. A mechanism illustration
does not become primary document/event evidence merely because a source is marked
verified. Ready is technical/editorial eligibility, not a source-authentication,
retention or artistic-quality score. Repetition is only a tie-breaker among ready
proposals of equal visual-purpose priority; no unrelated photo substitution.

## Agent/CLI contract

`npm run sceneplan -- <project>` prints current revision/sourceVersion/choices.
Draft JSON contains sceneId, intent (BeatIntent), proposals:[{scene,reason}], and
optionally pick (zero-based). Add the reviewed revision/sourceVersion when saving:

```powershell
npm run sceneplan -- <project> <proposal.json>
npm run sceneplan -- <project> <proposal.json> --apply
```

Default is evaluation only. --apply validates current tokens and queues the
choice; it does not modify scenes.json. API GET/POST /api/scene-plan and POST
/evaluate /reset require explicit open-project identity. Saves share the project
writer lease and frozen/revision/source guards. Reset archives previous contracts
under review/scene_plan_history before clearing choices; it deletes no media.

The source fingerprint binds raw approved script, alignment words, audio path and
shot IDs/bounds. Numeric timestamps use canonical IEEE754 bytes for TypeScript/
Python parity. It is not a full audio-content hash; audio/word alignment must
still follow the normal voice workflow. Selected assets retain SHA256 fingerprints
and current registered licences. Builder application rejects changed media,
changed narration bounds and altered authored visuals rather than overwriting.

Plans with project-specific postprocessing after Video.write must apply
apply_scene_plan after their own final editorial pass, then original assignments.
No Episode13 plan was modified during studio-first work. A stale contract should
be archived/reset after building a fresh base with Video.write(planning=False),
then reauthored against that base. This opt-out is for deliberate rebasing, not a
frozen/source-verification bypass. Guided forms create proposals only; they do
not apply an episode edit, claim source verification or replace bespoke planning.
Existing sound cues are carried for deliberate review; unrelated visual overlays
are dropped from the new proposal. Wider maps/stats/animation authoring and
production throughput evaluation remain future work.

## Evidence

Tests exercise the real checker, source fingerprint parity, actual generic
Video.write hook, idempotence, media hash changes, AI-image evidence rejection,
outside/missing assets, stale source/revision, frozen and corrupt-file protection.
Read-only real Episode13 cases also passed: s136 actual archived document clause,
s159 mechanism diagram and s142 original character illustration. Their existing
curated visual/source scope was preserved; no new event-staging claim made and
no contract saved in the episode. Results: out/studio_checks/planning_real_cases.json.

Guided test forms passed the actual checker for flow and document/takeaway.
Actual s136 guided clause-only alternative evaluated read-only:0problems/0warnings;
see out/studio_checks/guided_episode13_case.json. Existing chosen edit retained.
New full-evidence-followthrough template visually tested on both sides of its
cue with `npm run templateproof -- --case followthrough`; synthetic source and
takeaway frames under out/template_quality/.29/29 shared checks pass
(out/studio_checks/2026-11-10T22-36-39-734Z/report.json).

Source: review/shared/guidedProposals.ts, review/app/GuidedProposal.tsx,
library/planning/, review/server/scenePlan.ts,
review/app/ScenePlanning.tsx, agents/builder/scene_plan.py, cli/scenePlan.ts.
The history action path was tested in Chrome on the Wright Flyer pilot, from
guided edit and comparison through queue, CLI apply, and a rendered clip.
That test covers the history action controls and the shared queue.
