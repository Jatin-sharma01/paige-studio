# Episode 13 short production trial

The first timed pass reviewed 20 seconds beginning at 1374.5s, around the
credit-freeze transition and the next chapter's payrolls board. The working
episode was not rebuilt or edited.

| Measurement | Result |
|---|---:|
| Previous full audio mix for a short preview | 2.31 s, 138,071,084 bytes |
| New 20-second audio mix | 1.12 s, 960,044 bytes |
| End-to-end 20-second preview, warmed local bundle | 9.85 s |
| Preview stream duration | 20.00 s each, 600 video frames at 30 fps |

The new PCM matches the old full-mix excerpt byte for byte in this trial.
Preview audio reads only the frame-aligned narration/music window when sample
rates match. It preserves cue tails from before the cut. When music needs
resampling, the full music track is resampled to retain the original phase.
Peak limiting is local to the excerpt, so gain can differ from a full export
if a peak outside the preview would have triggered the full mix limiter.
These are single-run local measurements, not an estimate of daily throughput.

## Editorial finding and trial artifacts

Scene s161 starts its statistics board with no title and waits 13.81 seconds
before showing the first figure. The new P10 warning identifies this pattern.
A local proposal adds **Nonfarm payrolls** and keeps the existing footage,
figures, and timing. Before/after stills were rendered at frame 41715. The
planner accepts the proposal but still flags the existing F02 narration match
for 500,000; verify that claim before adopting the shot. The heading adds
context, but the pace of the full lead-in still needs an editorial review.

- Clip: `out/obama_bailout/clip_1375.mp4`
- Comparison: `out/obama_bailout/clip_trial/s161_comparison.png`
- Proposal and evaluation: `out/obama_bailout/clip_trial/s161_proposal.json` and
  `s161_evaluation.txt`
- Shared checks: `out/studio_checks/2026-11-10T23-59-06-349Z/report.json` (30/30)

No proposal was queued. No project assets, media or previews are in this
commit. Resume by reviewing the local comparison, checking the existing
figure against narration and source, and timing the next representative pass.
