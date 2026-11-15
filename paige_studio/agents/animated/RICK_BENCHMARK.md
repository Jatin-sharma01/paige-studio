# Rick's Clips benchmark, and our numbers next to it (4 Nov 2026)

One file with everything measured about Rick's Clips Shorts and our four animated Shorts. Use it to judge a new Short, to set targets, or to compare any other workflow against the same numbers.

Rules that come with it:
- Rick's videos and frames are for private study only. The copies in `animated/reference/` are never committed, uploaded or shown in our videos. This file holds numbers and descriptions only.
- Every number below was measured, not guessed. Where a measure is rough, it says so.

## 0. Where the data comes from

| Source | What it is | Where |
|---|---|---|
| **R20**: 20-Short study | Rick's 20 newest Shorts as of 30 Oct 2026, 720x1280, 32,337 frames, measured by Mr Omni's study agents | `animated/reference/references/STYLE_BIBLE.md` and `references/reports/*.md` (grade, motion, lighting, depth, outlines, textures, characters) |
| **RN**: his newest Short | "Why Perfect Railroads Don't Work", 65 s, about 13 million views in its first day, given by the owner on 3 Nov | `animated/reference/rick_new/railroads.mp4` (YouTube download, so its bitrate is YouTube's, not his master) |
| **S1 to S4**: ours | Final files of our four Shorts | `01_ACTIVE_PRODUCTION/Animated Shorts/0N - .../final/*.mp4` |
| Channel numbers | yt-dlp count on 1 Nov 2026 | `agents/animated/WORKFLOW.md` |

S1 = The Salad Oil Tanks, S2 = The Rat Tail Bounty, S3 = The Country That Did Not Exist (Poyais), S4 = The Real Fake Money (Alves Reis, final file of 3 Nov 17:27).

How to re-measure, for any video:

```bash
python scripts/bench_short.py <label> <video.mp4> <out.json>
```

```bash
python scripts/bench_voice.py <label> <video.mp4>
```

Run both from `paige_studio/animated/`. The raw JSON for every video in this file is in `agents/animated/benchmark/`. The first script masks the caption band (55 to 78 % of the height) out of every picture number. The older tools, `scripts/measure.py` (stills) and `scripts/short_qa.py` (frame-by-frame QA), still work and give the same brightness and detail figures.

---

## 1. The channel

| Measure | Value |
|---|---|
| Shorts | 146 |
| Total views | about 344 million |
| Subscribers | 126,000 |
| Newest 24 Shorts (7 Oct to 1 Nov 2026) | median 6.7 million views, about 171 million in total, close to one upload a day |
| The 122 older Shorts | median 489,000 views |
| Newest Short (RN) | about 13 million views in its first day |

Views by length (newest 24): under 40 s, 3 Shorts, median 293,000. 40 to 49 s, 5 Shorts, 7.9 million. 50 to 59 s, 5 Shorts, 6.8 million. 60 to 69 s, 10 Shorts, 7.2 million. 70 s or more, 1 Short, 422,000. Small sample; our target is 45 to 65 s.

Best of the 24: The Ancient Jar That Warned an Empire (30.4 million), The Job Nobody Wants in Japan (15.6 million), The Window That Breaks Japan's Gambling Law (13.0 million), Your Brain's Secret Idea Zone (12.9 million), Why Humans Can't Pick Random Numbers (7.9 million). Weakest: The Science Behind Slot Machines (100,000: an explainer with no person and no paradox), How Painkillers Actually Work (293,000: opens on a question, no story), Every Memory Has a Price (422,000: pure fiction, 78 s).

---

## 2. Scoreboard: Rick's newest Short against our four

The numbers that matter most are in bold.

| Measure | Rick, newest (RN) | S1 Salad | S2 Rats | S3 Poyais | S4 Real Fake Money |
|---|---|---|---|---|---|
| Length | 65.2 s | 75.1 s | 58.5 s | 62.4 s | 62.6 s |
| **Picture change per frame, median** (540x960, caption band out) | **11.8** | 3.7 | 3.1 | 3.8 | **8.6** |
| **Frames that change a lot (diff over 8)** | **69 %** | 32 % | 19 % | 23 % | 53 % |
| Frames almost still (diff under 1) | 1.6 % | 4.5 % | 11.1 % | 0.6 % | 0.1 % |
| **Camera speed, median** (px a frame at 720p) | **9.2** | 2.3 | 1.9 | 1.8 | 6.6 |
| Camera speed, p90 | 38.3 | 31.3 | 13.5 | 18.5 | 27.1 |
| Camera moving (over 2 px a frame) | 81 % | 54 % | 49 % | 44 % | 97 % |
| Camera drifting (0.3 to 2) | 14 % | 44 % | 50 % | 53 % | 3 % |
| Camera held (under 0.3) | 5 % | 3 % | 1 % | 3 % | 0.3 % |
| Camera moves per 10 s (peaks of 6 px a frame or more) | 7.4 | 4.7 | 3.1 | 4.7 | **9.1** |
| Peak speed of a move, median | **31** | 28 | 19 | 22 | 23 |
| Move ramp up / ramp down (frames, to 10 % of peak) | 20 / 24 | 18 / 18 | 35 / 26 | 20 / 26 | 40 / 40 |
| Zoom rate while zooming (% of frame a frame) | **0.67** | 0.24 | 0.20 | 0.19 | 0.65 |
| Share of zooms that push in | 68 % | 81 % | 89 % | 85 % | 87 % |
| Hard cuts | 1 in the body (frame 112), plus 2 at the very end | 7 | 3 | 2 | 5 |
| **Fine detail** (edges over 0.08, % of pixels) | **9.0 %** (11.3 % on full-size stills) | 6.1 % | 4.6 % | 6.2 % | 5.8 % |
| Brightness, median luma | 0.46 | 0.51 | 0.49 | 0.52 | **0.36** |
| Brightness spread (luma std) | 0.19 | 0.22 | 0.18 | 0.22 | 0.23 |
| Darkest 2 % (luma p2) | **0.13** | 0.07 | 0.07 | 0.06 | 0.05 |
| Brightest 2 % (luma p98) | 0.88 | 0.87 | 0.85 | 0.89 | 0.89 |
| Very dark pixels (luma under 0.12) | **1.3 %** | 4.7 % | 3.5 % | 4.2 % | **12.7 %** |
| Saturation, HSV mean | 0.50 | 0.39 | 0.48 | 0.52 | 0.48 |
| Colour strength, chroma p90 | 55.7 | 54.5 | 49.3 | 50.3 | 49.2 |
| **Lit-surface colour, chroma median** (L* 40 to 85) | **38.6** | 20.5 | 24.1 | 39.5 | 22.6 |
| Warmth (mean R minus B) | 0.11 | 0.03 | 0.01 | 0.13 | 0.09 |
| Vignette (corners over centre) | 0.79 | 0.91 | 0.86 | 0.98 | 0.79 |
| **Black point** (darkest 0.5 %, RGB) | **38, 15, 28** (warm plum) | 14, 8, 22 | 18, 8, 23 | 17, 8, 23 | 16, 8, 22 |
| White point (brightest 0.5 %, RGB) | 251, 246, 243 (clean white) | 237, 226, 195 | 243, 231, 199 | 239, 235, 214 | 241, 234, 216 |
| Loudness, integrated | -14.2 LUFS | -14.4 | -14.5 | -14.5 | -14.5 |
| **Loudness range (LRA)** | **3.2 LU** | 1.2 | 1.3 | 1.3 | 1.3 |
| True peak | -1.2 dBFS | -3.9 | -4.0 | -3.9 | -3.9 |
| 400 ms level, p10 / p90 from the median | -2.9 / +2.8 dB | -2.9 / +1.8 | -3.9 / +1.7 | -3.9 / +1.4 | -4.0 / +1.8 |
| **Low end, 20 to 150 Hz share of energy** | **11.6 %** | 4.9 % | 5.5 % | 4.6 % | 5.5 % |
| 150 to 500 Hz | 70.2 % | 61.3 % | 60.9 % | 63.6 % | 62.3 % |
| **500 to 2,000 Hz** | **12.8 %** | 25.9 % | 25.2 % | 23.9 % | 23.3 % |
| 2,000 to 5,000 Hz | 3.1 % | 5.4 % | 6.1 % | 6.2 % | 6.6 % |
| 5,000 to 8,000 Hz | 2.2 % | 2.5 % | 2.3 % | 1.7 % | 2.4 % |
| Silence over 0.25 s (under -40 dB) | none | none | none | none | none |
| Words (Whisper) | 218 | 256 | 220 | 217 | 222 |
| **Words a second** (first to last word) | 3.35 | 3.41 | 3.78 | 3.49 | 3.56 |
| **Pauses over 0.25 s between words** | **10, 2.9 s in total** | 22, 10.1 s | 12, 5.7 s | 20, 8.3 s | 22, 10.0 s |
| Longest pause | **0.32 s** | 0.80 s | 0.70 s | 1.02 s | 0.64 s |
| Sentences | 19 | 17 | 16 | 13 | 16 |
| **Words per sentence, median** | **9** | 16 | 15.5 | 17 | 13.5 |
| Words per sentence, longest | 24 | 25 | 21 | 25 | 23 |
| First sentence, words | 9 | 11 | 16 | 17 | 10 |
| "you" in the script | 5 | 1 | 2 | 3 | 2 |
| Voice starts | 0.0 s | 0.0 s | 0.0 s | 0.0 s | 0.0 s |
| Silence after the last word | 0.16 s | 0.14 s | 0.21 s | 0.24 s | 0.23 s |
| File | H.264 4.0 Mbps, AAC 44.1 kHz 48 kbps (YouTube copy) | H.264 12.6 Mbps, AAC 48 kHz 253 kbps | 17.4 Mbps | 13.7 Mbps | 14.0 Mbps, 317 kbps |

Brightness and motion over the video, one value every 5 seconds:

| Video | Median luma per 5 s | Picture change per 5 s |
|---|---|---|
| Rick, newest | .36 .42 .43 .49 .46 .31 .37 .48 .49 .46 .43 .53 .58 .51 | 12.7 6.8 11.7 19.8 19.0 13.1 12.1 12.0 5.5 9.1 14.7 9.6 11.9 7.4 |
| S1 | .62 .60 .54 .63 .55 .51 .47 .46 .39 .34 .37 .44 .45 .41 .45 .48 | 9.5 13.4 1.5 8.3 4.0 2.3 6.3 3.6 1.9 4.2 3.0 3.1 3.4 2.7 3.9 1.5 |
| S2 | .56 .60 .58 .23 .57 .59 .47 .31 .33 .26 .46 .41 | 2.6 6.0 3.1 1.7 3.7 3.4 1.3 1.0 3.8 0.8 4.1 2.7 |
| S3 | .58 .50 .47 .61 .57 .53 .41 .31 .32 .44 .58 .48 .54 | 2.1 8.0 2.8 3.2 4.2 4.2 2.9 2.4 2.2 2.9 3.8 3.5 8.8 |
| S4 | .45 .44 .48 .49 .43 .36 .44 .36 .31 .28 .39 .42 .38 | 13.1 12.5 5.3 12.2 9.5 8.8 11.6 4.4 5.1 8.1 5.5 8.4 6.5 |

Rick never drops below 5 in any 5-second window; S1 to S3 sit at 1 to 4 for most of their length. His brightness dips in the middle (the night or shade beat) and ends at its brightest.

Hue mix (saturation-weighted share, 30-degree bins centred on each hue):

| Hue | Rick all | Rick shadows | Rick highlights | S3 all | S4 all | S4 shadows | S4 highlights |
|---|---|---|---|---|---|---|---|
| red | **28.5** | **42.7** | 2.9 | 5.7 | 12.1 | 8.1 | 0.4 |
| orange | 26.4 | 3.2 | 49.9 | 43.0 | 25.8 | 2.4 | 77.9 |
| yellow | 0.6 | 0.1 | 8.4 | 1.6 | 1.0 | 0 | 7.4 |
| green group (chartreuse, green, spring) | 0.6 | 0.3 | 0 | 9.1 | 3.3 | 3.5 | 7.0 |
| cyan | 0.6 | 0.8 | 0.5 | 1.4 | 3.0 | 2.5 | 0 |
| azure | 18.5 | 3.8 | **30.7** | 12.5 | 10.2 | 15.7 | 7.2 |
| blue | 11.4 | 22.8 | 6.9 | 14.5 | 26.0 | **42.5** | 0.1 |
| violet | 3.3 | 6.4 | 0.1 | 3.8 | 7.7 | 12.3 | 0 |
| magenta | 2.4 | 4.8 | 0.1 | 1.9 | 4.9 | 6.5 | 0 |
| rose | 7.7 | 15.1 | 0.5 | 6.5 | 6.1 | 6.5 | 0 |

What it shows: Rick's newest is a two-colour picture, red-orange rock against azure sky and water, almost no green or yellow. His shadows are red, rose and blue (warm plum darks); his highlights are orange plus azure sky. Our shadows are mostly blue and our highlights almost all orange, with no sky-blue in the brights.

---

## 3. The look, measured over his 20 Shorts (R20)

These come from the study reports; units are 720x1280 pixels unless marked.

### 3.1 Format
- 1080x1920, 30 fps, 31 to 78 s (median about 60 s). Voice on frame 1 to 4. No intro, logo, outro or call to action; the video ends on the last word.
- Captions on every Short: one word (sometimes 2 or 3), white bold rounded sans, thin black outline, centred, about 60 to 74 % of the height (RN: around 70 %), hard swap on each word. Ours sit at about 67 % and are about the same size.

### 3.2 Colour and tone (`reports/grade.md`)

| Per-frame median | Day | Golden | Night | Interior | All |
|---|---|---|---|---|---|
| Frames | 552 | 162 | 352 | 835 | 1,901 |
| Luma p5 | 0.205 | 0.180 | 0.087 | 0.121 | 0.137 |
| Luma p50 | 0.571 | 0.516 | 0.243 | 0.448 | 0.449 |
| Luma p95 | 0.895 | 0.828 | 0.669 | 0.870 | 0.857 |
| Luma p99 | 0.967 | 0.912 | 0.817 | 0.942 | 0.943 |
| Luma std | 0.202 | 0.182 | 0.176 | 0.221 | 0.205 |
| HSV saturation p50 | 0.429 | 0.448 | 0.611 | 0.422 | 0.467 |
| Lit chroma p50 / p90 | 33.8 / 54.9 | 36.8 / 53.0 | 36.7 / 64.4 | 28.4 / 54.9 | 31.9 / 56.6 |
| Vignette, corner over centre | 0.86 | 0.75 | 0.46 | 0.67 | 0.72 |
| Black point RGB | 35, 19, 20 | 48, 16, 22 | 9, 10, 38 | 23, 12, 20 | 25, 13, 22 |
| White point RGB | 254, 251, 246 | 254, 240, 220 | 242, 230, 236 | 253, 246, 239 | 253, 247, 240 |
| Shadow hue (S-weighted) | 331° rose | 322° | 239° blue | 333° | 277° |

- Darks are coloured and lifted (warm plum by day, deep blue at night); never pure black areas. Non-ink luma p5 by day is 0.23.
- Day lit colours by hue: red #e85648, orange #e3b684, yellow #d3c677, chartreuse #7cbb48, green #58af47, cyan #6dc7ce, azure #8fc4fa, blue #6d76aa. Golden: red #f09a93, orange #ffc590, yellow #fee792, blue #717be8, violet #8967b1, rose #d588a5.
- Day sky: upper #238bf4 to #5ca3e0, horizon pale #b5d9fb to #f1e3d4; horizon about 1.28 times as bright as the upper sky. Golden sky: upper mauve #9a7e7f, horizon #ffd18a.
- Light changes with the story: noon, then sunset, then night-blue for the explanation, then back.

### 3.3 Light (`reports/lighting.md`)
- Day key: side-back from screen right in about a third of shots, soft frontal on facades, sun elevation 40 to 65°. Sunset: backlit in 10 of 15 frames, sun ahead at 3 to 15° elevation, long shadows toward the camera.
- Day shadow on the same surface is about half the lit brightness (0.49 to 0.52), keeping the surface's own hue and a little more saturation. Sunset shadows are a violet-blue replacement colour (blue up to 3 times the lit blue).
- Characters: heads read V 0.97 in every light, tinted by the scene (saturation 0.03 day, 0.23 sunset), a side gradient of about 0.14 toward the key, no rim line.
- Ground shadows: soft blob offset away from the sun by day; long soft figure shadows at sunset. No SSAO-style darkening.
- Glow only on real sources (moon, lamp, fire, sun), falling off over 14 to 21 px. Specular only on metal.

### 3.4 Depth (`reports/depth.md`)
- Background blur on in about a third of shots: sigma 4.2 px (close-up), 4.0 (medium), 2.7 (full), 1.9 (wide). At 1080p that is a blur radius of about 12, 12, 8 and 6 px.
- 20 % of frames have a near foreground object, blurred to sigma 3.7 to 7.8.
- Aerial haze: far things sit 40 % closer to the horizon colour than near things.
- Camera height median 0.79 x character height; 82 % eye level, 11 % high, 3 % low, 3 % top-down. Head top at 28 % of the height in close-ups, 35 % medium, 38 % full, 50 % wide. Horizon at 45 %.
- Note: RN breaks this: many shots sit at rail or gravel level with a very wide lens.

### 3.5 Ink lines (`reports/outlines.md`)
- 74 % of 3D geometry edges carry a black line: silhouettes, depth jumps, convex creases, contacts. Not on wall-floor joins or the sea horizon.
- About 3 px wide at 1080p, near black (#0b0a0c), crisp, roughly the same width near and far.
- Plank seams, mortar and tile joints are painted into the textures (soft, dark brown), not inked.
- Characters have their own thicker drawn outline, about 4.6 px.

### 3.6 Surfaces (`reports/textures.md`)
- Every surface is a few flat colour fields with thin painted lines, 3 to 5 px at 1080p.
- Decks render at L* 72 to 80; nothing below L* 19.
- Sky chroma 40 to 89. Clouds in three tones with a lavender underside.
- RN adds more: gravel ballast with single stones, banded red rock layers, wood grain on sleepers, iron girders, a glass station roof. That is why its fine detail is 9 to 11 % against our 5 to 6 %.

### 3.7 Characters (`reports/characters.md`)
- Heads slightly wider than tall (H/W 0.93), crown a little pointed, jaw fuller, about 10 % left-right asymmetry, a few degrees of tilt. Eyes and mouth shifted 0.08 of the head width toward the facing side. No blush, no catchlights.
- Head outline about 5 % of head width, three times thicker on the bottom and shadow side than at the top.
- Adults about 3.5 heads tall: a bean torso on thin single-stroke legs, ink-dot hands.
- In RN the bodies are rounded 3D shapes with shading (jackets with folds and buttons), the heads are white with simple faces, and hats carry the identity (striped cap, bowler, top hat, conductor's cap).
- Acting: face turns purple with anger, steam puffs from the head, sweat drops, squinting smugness, wide grins, characters sit on beams with legs dangling, lean into the lens.

### 3.8 Motion (`reports/motion.md`, corrected version; it overrides STYLE_BIBLE)

| Measure | R20 median (range) |
|---|---|
| Camera held (under 0.3 px a frame) | 10 % (1 to 27) |
| Drift (0.3 to 2) | 24 % (4 to 38) |
| Moving (2 or more) | 65 % (34 to 94) |
| Median speed | 3.6 px a frame (1.3 to 12.9) |
| p90 speed | 16.9 (9.7 to 29.4) |
| Moves per 10 s | 6.0 (2.9 to 8) |
| Peak speed of a move | 13.7 (p75 24.6, p90 36) |
| Ramp up / ramp down | 10 f / 10 f, symmetric ease-in-out in 62 % of moves, about 23 f per move |
| Size of a move | 101 px, zoom 23 % |
| Zoom in quiet frames | active in 70 %, 83 % of those push in, 0.14 % a frame |
| Push-in runs | median 35 f, +22 %; slow ones 25 f, +3.7 % |
| Roll moves | 3.2 per 10 s, median 3.6° over 18 f |
| Hand-held float | none |
| Impact shake | flips direction every frame, about 3 px, gone in 6 to 8 f |
| Whip pans | 0.45 a minute, 45 to 93 px a frame for 7 to 25 f, strong motion blur |
| Hard cuts | 0 or 1 per video in 12 of 20 videos; changes of place use a continuous move, a whip, a fly-through, or a 6 to 8 frame dissolve |

RN moves about 2.5 times faster than the R20 median (median 9.2 against 3.6), so his newest work is more energetic than his average.

Characters: animated on ones, no line boil, no squash and stretch. Walks bob 3 to 7 % of height with 1 to 7° of lean, a step every 9 to 12 frames, feet planted. Blinks every 0.5 to 2.3 s, 4 frames (half, shut, shut, half), and on every expression change. Reactions land 0 to 3 frames before the word. Anticipation: a held wind-up, then a one-frame strike.

### 3.9 Effects
Muzzle flashes, glow bursts, sparkles, splashes, speed lines, dust puffs, music notes, stars, light shafts, smoke plumes, explosions, all flat 2D sprites in the 3D scene. RN adds glowing rainbow streaks along the rails for speed, steam from heads, and a fireball at the end.

### 3.10 Words in the world
No floating cards. Text is part of the scene: a station banner ("FIRST LINE IN GETS IT ALL!"), a newspaper a character holds up, a sign on a train car, a station sign.

### 3.11 Script (STYLE_BIBLE)
- Followed by 20 of 20 Shorts: a paradox hook stated as fact in sentence 1 (10 to 16 words), setting in 1 or 2 lines, 3 to 6 beats of escalation where others doubt or mock, one mystery beat, the pivot "You see," (14 of 20) into the real mechanism with an everyday analogy, then an ironic payoff in the last 1 or 2 sentences.
- Two modes: story ("he", a named everyman, present tense) or "Imagine you're...".
- R20 voice: 3.5 to 4.1 words a second (median 3.7), word gaps over 0.25 s total under 1 s a video, sentences about 13.5 words. RN: 3.35 words a second, sentences 9 words, pauses 2.9 s in total.

### 3.12 Sound
- -14 LUFS, LRA about 2.4 LU over R20 (3.2 in RN), heavily compressed. Music and effects 5 to 10 dB under the voice.
- RN has twice our low end (20 to 150 Hz: 11.6 % against about 5 %) and half our 500 to 2,000 Hz. His mix sounds fuller and warmer; ours is thinner and more forward in the mids.

---

## 4. What the frames show (RN beside S4, one frame every 2 s)

| Aspect | Rick, newest | Ours, S4 |
|---|---|---|
| Places | Huge and deep: a red canyon wall, a bridge over deep blue water, a glass-roofed station with a crowd, a dining car, desert mesas on the horizon | Small and close: brick facades, an office, a print works, a vault, a kiosk, a court; the horizon is rarely visible |
| Camera position | Very often at ground level: on the gravel, on the rails, beside the sleepers, so lines rush to a vanishing point. Very wide lens | Mostly eye level and straight on at a middle distance; FOV 40 to 66° |
| Framing | Big close-ups (a face filling half the frame), over-the-shoulder, extreme low angles, long views down the track | Medium shots and chest-up close-ups, frontal |
| Movement | The camera travels through the place (flies along the rails, sweeps over the canyon, rushes up to a face, pulls back to reveal) | Glides and slow orbits around a standing subject |
| Colour | Two strong families: red-orange rock and azure sky and water, with magenta and yellow accents in the effects | Brick orange-brown, cream, and blue at night; fewer pure hues |
| Surfaces | Gravel stones, rock strata, wood grain, iron, glass | Flat brick, flat cobbles, flat walls |
| Characters | Rounded 3D bodies with shading | Flat 2D cards with a thick outline |
| Text | In the world (banner, newspaper, signs) | Mostly held cards (contract, share, checklist) and signs |
| Effects | Rainbow speed streaks, smoke, an explosion, steam, a purple angry face | Steam puffs, halos, flying notes |
| Night | One short dark beat | About a third of the Short is at night |

---

## 5. Gaps, biggest first (for the next Short)

1. **Voice pacing.** Our sentences are up to twice his length (13.5 to 17 words against 9) and we pause about three times as long (5.7 to 10.1 s against 2.9 s; longest 0.64 to 1.02 s against 0.32 s). Write shorter sentences and tighten pauses in the voice edit. This costs nothing in render time.
2. **Motion.** S4 reached 8.6 against his 11.8 (S1 to S3 were 3 to 4). Remaining: faster peaks (31 against our 23) and shorter ramps (20 / 24 frames against our 40 / 40).
3. **Detail.** 9 % against our 5 to 6 %: textured ground (gravel, stone), grain, ironwork, and bigger places that show a horizon.
4. **Darks and colour.** Lift the black point to a warm plum (about 38, 15, 28) and keep very dark pixels near 1 % (S4 has 12.7 %). Raise lit-surface colour (38.6 against 20 to 24 in S1, S2 and S4; S3 already matches). Put azure sky into the brights.
5. **Sound.** Widen the loudness range (3.2 LU against our 1.3), add low end (music bass, effects body), peak near -1 dBFS rather than -4.
6. **Camera position.** More ground-level, very wide shots and more big face close-ups.
7. **Characters.** Rounded shaded bodies rather than flat cards; bigger acting (colour change, steam, leaning into the lens).

## 6. How to use this file to compare another workflow

1. Render or download the other workflow's Short at 1080x1920, 30 fps.
2. Run `bench_short.py` and `bench_voice.py` on it.
3. Add a column to the scoreboard in section 2. The bold rows decide most of the gap: picture change, camera speed, detail, darks, lit colour, loudness range, low end, words per sentence and pauses.
4. Put its frames beside Rick's at one every 2 s (`ffmpeg -i X.mp4 -vf "fps=0.5,scale=216:384,tile=11x3" -frames:v 1 sheet.jpg`) and fill in the table in section 4.
