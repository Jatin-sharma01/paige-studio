import urllib.request
import json
import re

# Let's search Walters API or webpage
url = "https://art.thewalters.org/detail/77519"  # let's check Walters accession 35.176
# Or search art.thewalters.org
search_url = "https://api.thewalters.org/v1/objects?keyword=35.176&apikey=dummy"
# Let's search web via read_url_content or duckduckgo / google
