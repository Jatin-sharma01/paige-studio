import urllib.request
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

# 1. Danvers Bengal its chiefs
url1 = 'https://archive.org/download/bengalitschiefsa00danvrich/bengalitschiefsa00danvrich_djvu.txt'
req1 = urllib.request.Request(url1, headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req1) as resp:
        t1 = resp.read().decode('utf-8', errors='ignore')
    m1 = re.search(r'JOHN CARTIER', t1, re.IGNORECASE)
    if m1:
        print("Cartier found in Danvers at char", m1.start())
        print(t1[m1.start()-100:m1.start()+400])
except Exception as e:
    print("Danvers error:", e)

# 2. Forrest Administration of Warren Hastings
url2 = 'https://archive.org/download/administrationof00forr/administrationof00forr_djvu.txt'
req2 = urllib.request.Request(url2, headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req2) as resp:
        t2 = resp.read().decode('utf-8', errors='ignore')
    m2 = re.search(r'3rd November 1772|3 November 1772|famine of 1770', t2, re.IGNORECASE)
    if m2:
        print("Hastings 1772 famine letter found in Forrest at char", m2.start())
        print(t2[m2.start()-100:m2.start()+500])
except Exception as e:
    print("Forrest error:", e)
