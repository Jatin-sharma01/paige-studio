import urllib.request
import sys

sys.stdout.reconfigure(encoding='utf-8')

url = 'https://archive.org/download/annalsofruralben00huntuoft/annalsofruralben00huntuoft_djvu.txt'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req) as resp:
    raw = resp.read().decode('utf-8', errors='ignore')

# Check how pages are separated
# In djvu.txt, often page breaks are marked by form feed \x0c or \n\n or specific markers
print("Length:", len(raw))
print("Count of \\x0c:", raw.count('\x0c'))
print("Count of \\f:", raw.count('\f'))

# Let's see what follows the title
idx_title = raw.find('Annals  of  Rural  Bengal')
print("Index title:", idx_title)

# Search for Roman numeral II or FAMINE
idx_fam = raw.find('FAMINE')
if idx_fam == -1:
    idx_fam = raw.find('Famine')
print("Index famine:", idx_fam)
if idx_fam != -1:
    print("Famine snippet:", raw[idx_fam-100:idx_fam+300])

# Count form feeds up to idx_title and idx_fam
print("Form feeds before title:", raw[:idx_title].count('\x0c'))
print("Form feeds before famine:", raw[:idx_fam].count('\x0c'))
