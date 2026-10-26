import urllib.request
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

url = 'https://archive.org/download/annalsofruralben00huntuoft/annalsofruralben00huntuoft_djvu.txt'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req) as resp:
    raw = resp.read().decode('utf-8', errors='ignore')

# Search for page 26 header: "26 THE ANNALS"
pos = raw.find('26  THE  ANNALS')
if pos == -1:
    pos = raw.find('26 THE ANNALS')
if pos == -1:
    pos = raw.find('THE GREAT FAMINE OF 1769-70. 25')
    if pos != -1:
        pos += 500

print(raw[pos-100:pos+1500])
