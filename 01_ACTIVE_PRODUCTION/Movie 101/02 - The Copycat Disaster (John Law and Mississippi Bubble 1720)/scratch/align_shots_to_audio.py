import json
import re
import difflib

with open('audio/precise_word_transcriptions.json', 'r', encoding='utf-8') as f:
    trans = json.load(f)

with open('timeline_shot_map.json', 'r', encoding='utf-8') as f:
    shot_map = json.load(f)

shots = shot_map['shots']

def clean_word(w):
    return re.sub(r'[^a-zA-Z0-9]', '', str(w)).lower()

def word_similarity(w1, w2):
    c1, c2 = clean_word(w1), clean_word(w2)
    if not c1 or not c2:
        return 0.0
    if c1 == c2:
        return 1.0
    # numbers vs words
    num_map = {
        '1719': 'seventeen nineteen', '1715': 'seventeen fifteen', '1716': 'seventeen sixteen',
        '1718': 'seventeen eighteen', '1720': 'seventeen twenty', '1729': 'seventeen twenty nine',
        '72': 'seventy two', '3': 'three', '4': 'four', '10000': 'ten thousand'
    }
    if c1 in num_map and c2 in num_map[c1].split():
        return 0.9
    if c2 in num_map and c1 in num_map[c2].split():
        return 0.9
    return difflib.SequenceMatcher(None, c1, c2).ratio()

act_mapping = [
    ('cold_hook', 1, 14),
    ('act1', 15, 63),
    ('act2', 64, 109),
    ('act3', 110, 142),
    ('act4', 143, 195)
]

shot_dict = {int(s['shot_id']): s for s in shots}
aligned_shots = []

for act_name, start_idx, end_idx in act_mapping:
    act_words = trans[act_name]['words']
    num_words = len(act_words)
    w_idx = 0
    
    print(f"\n=================== {act_name} (Shots {start_idx} to {end_idx}) ===================")
    
    for s_id in range(start_idx, end_idx + 1):
        s = shot_dict[s_id]
        narr = s['narration']
        narr_tokens = [clean_word(t) for t in narr.split() if clean_word(t)]
        n_tokens = len(narr_tokens)
        
        # We search a window around w_idx
        # Find best starting word
        best_start = w_idx
        best_score = 0.0
        
        # If we have tokens
        if n_tokens > 0:
            for cand_start in range(w_idx, min(w_idx + 10, num_words)):
                sim = word_similarity(act_words[cand_start]['word'], narr_tokens[0])
                if sim > 0.6:
                    best_start = cand_start
                    break
        
        # Now find end
        # Approximate span based on number of tokens
        # Scan forward from best_start for last token
        cand_end = min(best_start + n_tokens - 1, num_words - 1)
        
        # Refine cand_end by looking around it for the last token of narr
        if n_tokens > 0:
            last_target = narr_tokens[-1]
            best_end = cand_end
            best_end_sim = 0.0
            for look_e in range(max(best_start, cand_end - 4), min(cand_end + 5, num_words)):
                sim = word_similarity(act_words[look_e]['word'], last_target)
                if sim > best_end_sim and sim > 0.6:
                    best_end_sim = sim
                    best_end = look_e
            cand_end = best_end
            
        cand_end = max(best_start, cand_end)
        w_idx = cand_end + 1
        
        first_w = act_words[best_start]
        last_w = act_words[cand_end]
        
        spoken_text = " ".join(act_words[i]['word'] for i in range(best_start, cand_end + 1))
        
        shot_info = {
            'shot_id': f"{s_id:03d}",
            'act': act_name,
            'visual_layer': s['visual_layer'],
            'narration': narr,
            'spoken_text': spoken_text,
            'current_start_frame': s['start_frame'],
            'current_duration': s['duration_frames'],
            'audio_start_frame': first_w['tl_start_frame'],
            'audio_end_frame': last_w['tl_end_frame'],
            'audio_duration_frames': last_w['tl_end_frame'] - first_w['tl_start_frame']
        }
        aligned_shots.append(shot_info)
        
        diff = shot_info['audio_start_frame'] - shot_info['current_start_frame']
        print(f"Shot {s_id:03d} [{s['visual_layer']:15s}]: cur={s['start_frame']:5d} (dur {s['duration_frames']:3d}) | aud={shot_info['audio_start_frame']:5d} (dur {shot_info['audio_duration_frames']:3d}) | diff={diff:+4d}f")
        print(f"   Script: {narr}")
        print(f"   Spoken: {spoken_text}")

with open('scratch/alignment_audit.json', 'w', encoding='utf-8') as f:
    json.dump(aligned_shots, f, indent=2)

print("\nSaved alignment audit to 'scratch/alignment_audit.json'!")
