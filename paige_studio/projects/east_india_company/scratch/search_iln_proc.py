import requests, sys

sys.stdout.reconfigure(encoding='utf-8')
headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

issues = [
    'sim_illustrated-london-news_1858-12-04_33_948',
    'sim_illustrated-london-news_1858-12-11_33_949',
    'sim_illustrated-london-news_1858-12-18_33_950',
    'sim_illustrated-london-news_1858-12-25_33_951',
    'sim_illustrated-london-news_1859-01-01_34_953',
    'sim_illustrated-london-news_1859-01-08_34_954',
    'sim_illustrated-london-news_1859-01-15_34_955',
    'sim_illustrated-london-news_1859-01-22_34_956',
    'sim_illustrated-london-news_1859-01-29_34_957',
    'sim_illustrated-london-news_1859-02-05_34_958',
    'sim_illustrated-london-news_1859-02-12_34_959',
]

for issue in issues:
    url = f"https://archive.org/download/{issue}/{issue}_djvu.txt"
    r = requests.get(url, headers=headers)
    if r.status_code == 200:
        txt = r.text
        if "Allahabad" in txt and ("Proclamation" in txt or "Canning" in txt):
            print(f"MATCH in {issue}:")
            # find snippets
            pos = 0
            while True:
                idx = txt.find("Allahabad", pos)
                if idx == -1:
                    break
                snippet = txt[max(0, idx-100):min(len(txt), idx+200)]
                if "Proclamation" in snippet or "Canning" in snippet:
                    print("  Snippet:", snippet.replace('\n', ' '))
                pos = idx + 100
                if pos > len(txt):
                    break
