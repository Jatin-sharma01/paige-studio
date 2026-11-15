import sys
sys.path.insert(0, 'paige_studio/projects/obama_bailout/scratch')
from investigate_target import search_images
import urllib.request

items = search_images('081117-N-8856L-002')
for it in items:
    print(it['title'])
    print(it['url'])
    req = urllib.request.Request(it['url'], headers={'User-Agent': 'PaigeStudio/0.2'})
    with urllib.request.urlopen(req) as resp, open('paige_studio/projects/obama_bailout/scratch/test_job_line.jpg', 'wb') as f:
        f.write(resp.read())
    print("Saved test_job_line.jpg")

