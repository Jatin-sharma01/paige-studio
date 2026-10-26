import requests
import json

r = requests.get("https://api.wellcomecollection.org/catalogue/v2/works/bfckj9wm?include=images,items", timeout=10).json()
print("Images:", r.get("images"))
print("Items:", r.get("items"))
