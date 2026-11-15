# Voice pacing of one or more Shorts with Whisper (CPU): words a second, pauses, sentence length. See agents/animated/RICK_BENCHMARK.md.
# usage: python scripts/bench_voice.py <label> <video.mp4> [<label> <video.mp4> ...]   (writes voice.json in the current folder)
import json, sys, re
import numpy as np
from faster_whisper import WhisperModel
m = WhisperModel("small.en", device="cpu", compute_type="int8")
out = {}
for lab, path in zip(sys.argv[1::2], sys.argv[2::2]):
    segs, info = m.transcribe(path, word_timestamps=True, language="en", vad_filter=False)
    W = [w for s in segs for w in s.words]
    text = "".join(w.word for w in W)
    st = np.array([w.start for w in W]); en = np.array([w.end for w in W])
    gaps = st[1:] - en[:-1]
    sents = [s for s in re.split(r"(?<=[.!?])\s+", text.strip()) if s]
    sl = [len(s.split()) for s in sents]
    out[lab] = dict(words=len(W), first_word_s=round(float(st[0]), 2), last_word_end_s=round(float(en[-1]), 2),
                    dur=round(info.duration, 2), tail_after_voice_s=round(info.duration - float(en[-1]), 2),
                    wps_overall=round(len(W) / (en[-1] - st[0]), 2),
                    gaps_over_0_25=int((gaps > 0.25).sum()), gap_total_over_0_25_s=round(float(gaps[gaps > 0.25].sum()), 2),
                    longest_gap_s=round(float(gaps.max()), 2),
                    sentences=len(sents), sentence_words_median=float(np.median(sl)), sentence_words_max=int(max(sl)),
                    questions=text.count("?"), you_count=len(re.findall(r"\byou\b", text, re.I)),
                    first_sentence_words=sl[0], text=text.strip())
    print(lab, {k: v for k, v in out[lab].items() if k != "text"}, flush=True)
json.dump(out, open("voice.json", "w"), indent=1)
