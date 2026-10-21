import os
import sys
import wave
import json
import numpy as np
from faster_whisper import WhisperModel

sys.stdout.reconfigure(encoding='utf-8', line_buffering=True)

# 1. Helper to load audio as 16kHz float32
def load_audio_16k(path):
    with wave.open(path, 'rb') as w:
        rate = w.getframerate()
        nchannels = w.getnchannels()
        nframes = w.getnframes()
        data = w.readframes(nframes)
        samples = np.frombuffer(data, dtype=np.int16).astype(np.float32) / 32768.0
        if nchannels == 2:
            samples = samples.reshape(-1, 2).mean(axis=1)
        if rate != 16000:
            import scipy.signal
            samples = scipy.signal.resample(samples, int(len(samples) * 16000 / rate))
        return samples

audio_acts = [
    {
        'act': 'cold_hook',
        'file': 'audio/01_cold_hook.wav',
        'shots': (1, 14),
        # On timeline: Clip 0 [Start 0, Dur 50, LeftOffset 8], Clip 1 [Start 50, Dur 1668, LeftOffset 65]
        'map_func': lambda t_src: (
            int(round(t_src * 24)) - 8 if int(round(t_src * 24)) < 58 
            else 50 + (int(round(t_src * 24)) - 65)
        )
    },
    {
        'act': 'act1',
        'file': 'audio/02_act1.wav',
        'shots': (15, 63),
        'timeline_start': 1719,
        'map_func': lambda t_src: 1719 + int(round(t_src * 24))
    },
    {
        'act': 'act2',
        'file': 'audio/03_act2.wav',
        'shots': (64, 109),
        'timeline_start': 7864,
        'map_func': lambda t_src: 7864 + int(round(t_src * 24))
    },
    {
        'act': 'act3',
        'file': 'audio/04_act3.wav',
        'shots': (110, 142),
        'timeline_start': 13184,
        'map_func': lambda t_src: 13184 + int(round(t_src * 24))
    },
    {
        'act': 'act4',
        'file': 'audio/05_act4.wav',
        'shots': (143, 195),
        'timeline_start': 17372,
        'map_func': lambda t_src: 17372 + int(round(t_src * 24))
    }
]

print("Initializing faster-whisper base.en model...")
model = WhisperModel('base.en', device='cpu', compute_type='int8')

all_transcriptions = {}

for act_info in audio_acts:
    act_name = act_info['act']
    fpath = act_info['file']
    print(f"\n--- Transcribing {act_name} ({fpath}) ---")
    audio = load_audio_16k(fpath)
    segments, info = model.transcribe(audio, word_timestamps=True)
    
    words_list = []
    segments_list = []
    
    for seg in segments:
        seg_dict = {
            'start': seg.start,
            'end': seg.end,
            'text': seg.text.strip(),
            'words': []
        }
        for w in seg.words:
            tl_start_f = act_info['map_func'](w.start)
            tl_end_f = act_info['map_func'](w.end)
            w_dict = {
                'word': w.word.strip(),
                'src_start': round(w.start, 3),
                'src_end': round(w.end, 3),
                'tl_start_frame': max(0, tl_start_f),
                'tl_end_frame': max(0, tl_end_f)
            }
            seg_dict['words'].append(w_dict)
            words_list.append(w_dict)
        segments_list.append(seg_dict)
    
    print(f"Completed {act_name}: {len(segments_list)} segments, {len(words_list)} words.")
    all_transcriptions[act_name] = {
        'file': fpath,
        'shots_range': act_info['shots'],
        'segments': segments_list,
        'words': words_list
    }

output_path = 'audio/precise_word_transcriptions.json'
with open(output_path, 'w', encoding='utf-8') as f:
    json.dump(all_transcriptions, f, indent=2, ensure_ascii=False)

print(f"\nSaved all precise word transcriptions to '{output_path}'!")
