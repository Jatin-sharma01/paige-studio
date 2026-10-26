import os

if os.path.exists("script.md"):
    path = "script.md"
else:
    path = os.path.join("01_ACTIVE_PRODUCTION", "02 - The Entire Life of Napoleon Bonaparte", "script.md")
with open(path, "r", encoding="utf-8") as f:
    content = f.read()

lines = content.splitlines()
chapters = [line for line in lines if line.startswith("## Chapter ")]
print(f"Total Chapters: {len(chapters)}")
for ch in chapters:
    print(" ", ch)

words = content.split()
print(f"\nTotal words in full script: {len(words)}")

wpm = 148
total_seconds = (len(words) / wpm) * 60
mins = int(total_seconds // 60)
secs = int(total_seconds % 60)
print(f"Estimated Spoken Duration: {mins}m {secs}s ({total_seconds:.1f}s)")

banned = [
    'delve', 'harness', 'leverage', 'unlock', 'elevate', 'foster', 'empower',
    'navigate', 'spearhead', 'bolster', 'unravel', 'underscore', 'tapestry',
    'beacon', 'crucible', 'symphony', 'monument', 'robust', 'seamless',
    'cutting-edge', 'pivotal', 'intricate', 'profound', 'monumental',
    'unprecedented', 'stark reminder', 'cautionary tale', 'testament',
    'quietly', 'fundamentally', 'deeply', 'remarkably', 'inextricably'
]

found_banned = [b for b in banned if b in content.lower()]
print(f"Banned Words Found: {found_banned}")

# Check for em dash characters outside markdown horizontal rules (---)
text_no_hr = "\n".join([l for l in lines if not l.strip().startswith("---")])
has_em = ("\u2014" in text_no_hr) or ("--" in text_no_hr)
print(f"Has Em Dash (outside markdown rules): {has_em}")
qm_count = content.count("?")
print(f"Question marks count: {qm_count}")
