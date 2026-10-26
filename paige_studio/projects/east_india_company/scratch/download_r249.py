import requests, sys

sys.stdout.reconfigure(encoding='utf-8')
headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

# Leaf 223 (n223)
# Archive.org BookReader image URL format:
# https://archive.org/download/india.history.resource.92253/page/n223_w1400.jpg
# Or https://ia800705.us.archive.org/BookReader/BookReaderImages.php?zip=...
# In IA, /download/{item}/page/n{leaf}_w{width}.jpg works directly!

url = "https://archive.org/download/india.history.resource.92253/page/n223_w1400.jpg"
r = requests.get(url, headers=headers)
print("Download n223_w1400.jpg status:", r.status_code, len(r.content))

with open('projects/east_india_company/scratch/r249_dissolution.jpg', 'wb') as f:
    f.write(r.content)

print("Saved to projects/east_india_company/scratch/r249_dissolution.jpg")
