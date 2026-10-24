import re

script_path = r'c:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\01_ACTIVE_PRODUCTION\01 - Why Did the US Become Rich While Latin America Stayed Poor\script.md'
with open(script_path, 'r', encoding='utf-8') as f:
    content = f.read()

chapters_raw = re.split(r'## Chapter \d+:', content)[1:]
total_beats = 0
for i, c in enumerate(chapters_raw, 1):
    lines = [l.strip() for l in c.split('\n') if l.strip()]
    paras = [l for l in lines[1:] if not l.startswith('*') and not l.startswith('---')]
    
    sentences = []
    for p in paras:
        # Split sentences by period, exclamation, question mark, or semicolon
        s_list = re.split(r'(?<=[.!?])\s+', p)
        for s in s_list:
            s = s.strip()
            if not s:
                continue
            # If sentence is very long (> 22 words), split on comma or dash if needed
            words = s.split()
            if len(words) > 22 and any(sep in s for sep in [', and ', ', while ', ', but ', '; ', '—']):
                parts = re.split(r'(?<=, and )|(?<=, while )|(?<=, but )|(?<=; )|(?<=—)', s)
                for part in parts:
                    if part.strip():
                        sentences.append(part.strip())
            else:
                sentences.append(s)
    print(f"Chapter {i}: {len(sentences)} shots")
    total_beats += len(sentences)

print(f"Total shots across video: {total_beats}")
