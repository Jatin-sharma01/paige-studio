import requests, sys

sys.stdout.reconfigure(encoding='utf-8')
headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

url = "https://archive.org/download/sim_illustrated-london-news_1859-01-29_34_957/sim_illustrated-london-news_1859-01-29_34_957_djvu.txt"
r = requests.get(url, headers=headers)
txt = r.text
print("Length of 1859-01-29 txt:", len(txt))
pos = 0
while True:
    idx = txt.find("Allahabad", pos)
    if idx == -1:
        break
    print("MATCH at", idx, ":")
    print(txt[max(0, idx-100):min(len(txt), idx+250)].replace('\n', ' '))
    pos = idx + 200
    if pos > len(txt):
        break
