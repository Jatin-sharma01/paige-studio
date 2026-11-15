with open('paige_studio/agents/downloader/AGENT.md', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find("When you're done")
if idx != -1:
    print(text[idx:idx+1500])
else:
    print("Section not found, printing tail:")
    print(text[-1000:])

