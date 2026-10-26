import requests, sys

sys.stdout.reconfigure(encoding='utf-8')
headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

url = "https://archive.org/download/india.history.resource.92253/92253_djvu.txt"
r = requests.get(url, headers=headers, stream=True)
print("djvu.txt stream status:", r.status_code)

buffer = ""
leaf = 0
found = False

for chunk in r.iter_content(chunk_size=1024*64, decode_unicode=True):
    buffer += chunk
    while '\x0c' in buffer: # page break in djvu.txt is form feed \x0c
        page_text, buffer = buffer.split('\x0c', 1)
        leaf += 1
        if "East India Stock" in page_text or "Dividend Redemption" in page_text or "CHAP. 17" in page_text or "CH AP. 17" in page_text:
            print(f"MATCH on leaf {leaf}:")
            print(page_text[:400])
            print("---")
            found = True
            if leaf > 200: # get enough matches
                break
    if leaf > 400:
        break
