import urllib.request
import re

html = urllib.request.urlopen("https://www.mediawiki.org/wiki/Common_thumbnail_sizes").read().decode('utf-8')
sizes = re.findall(r'(\d+px)', html)
print(sorted(set(sizes), key=lambda x: int(x[:-2])))
