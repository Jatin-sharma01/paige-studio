import requests

r = requests.get("https://framemark.vam.ac.uk/collections/2006AH4076/info.json", timeout=10).json()
print("Dims:", r.get("width"), "x", r.get("height"))
