# Editorial sound package

Generic Video.write now completes automatic sound placement before applying
native scene plans and original clip assignments. The final scene snapshot is
written atomically once; a later automatic pass cannot silently change the
saved choice. Builds using sfx=False retain their existing behavior. Legacy
project-specific postprocessing must still follow this ordering deliberately.

New automatic cues use actual local voiced20ms WAV blocks and the actual own
SFX waveform: gain never exceeds the existing default, a0.12 linear peak ceiling,
or12dB below local voiced RMS when speech is available. Weighted block energies
avoid partial-block bias. The volume is stored in the existing cue field, so
Remotion and offline mixing share it. Existing authored cues, [] silence and
already placed cues remain untouched. Missing voice falls back to default/peak
ceiling and reports voiceAvailable:false; this is not a measured speech pass.
No loudness, intelligibility or artistic judgment is inferred from these numbers.

Standalone sound pack/place/strip now share project leases and delivered guards.
The generic builder uses the internal pack function inside its existing lease.
Pack assets/index publication is not a multi-file transaction; a failed build can
leave generated own SFX, but preserves the prior scenes.json. strip is deliberate
cue removal, never an automatic cleanup action. No actual project was processed.

Verification: python agents/sound/test_editorial_sound.py exercises actual WAVs,
levels, preserved authored/silent cues, repeatability, live-writer/frozen refusal
and real Video.write ordering.26/26 consolidated checks including renderer proof
passed: out/studio_checks/2026-11-10T22-03-00-685Z/report.json. An earlier failed
fixture/report remains recorded; it exposed an incomplete fixture pack and then
partial-block metering bias, both corrected and rechecked.

Synthetic audiovisual proof: run npm run templateproof, then
python cli/editorialSoundProof.py. Output out/editorial_sound/editorial_sound.mp4
is12seconds of labelled template QA with test tones replacing speech and four
own synthesized effects. Three cues metered over active tones; peak0.08844.
The rendered label/sequence was visually inspected. Human listening review and
representative real-narration editorial evaluation remain pending; this agent
did not claim to have heard the file. Tone QA does not validate real speech.

Sources: agents/sound/sound.py, agents/sound/test_editorial_sound.py,
agents/builder/scenekit.py, cli/editorialSoundProof.py.

## Real narration comparison

`python cli/editorialExcerptProof.py obama_bailout 1376.2 11 out/obama_bailout/clip_1376.mp4`
uses the existing short clip and reads the original voice and music over that
window. It regenerates automatic cue candidates only in complete shots in the
copy, then uses identical picture packets for default vs speech-aware gain.
No project/voice/scene writes, no full render and no replacement narration.

Proof output: `out/obama_bailout/editorial_sound_proof/20261110T225804Z-5838a4e7/`.
Both files last 11 seconds and have identical copied video SHA256. Shots s159
and s160; brush at 0s and coin at 3.2s in s159. New brush gain 0.141185 vs
0.22 default; coin stays 0.14. Both effects had local spoken WAV activity; peak
0.77246 for either full mix. Paint transition and later diagram inspected
visually. Listening and broader sequence assessment still require a human
reviewer. This excerpt does not reevaluate the entire episode's transition
budget or change any authored cue.

Speech metering now seeks only the few PCM windows needed by automatic cues,
so a long narration isn't decoded into a full array merely to choose gains.
Unreadable/non-supported PCM falls back to the explicit unmetered peak/default
ceiling. The regression exercises two local levels in one actual WAV and
confirms they yield different gains. 29/29 final shared checks passed, including
read-only Episode13 checks: out/studio_checks/2026-11-10T22-58-41-658Z/report.json.
