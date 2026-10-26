import requests

for wid in ["bfckj9wm", "kn72xtbk"]:
    r = requests.get(f"https://api.wellcomecollection.org/catalogue/v2/works/{wid}", timeout=10).json()
    print("=" * 50)
    print("ID:", wid)
    print("Title:", r.get("title"))
    print("Description:", r.get("description"))
    print("Production:", r.get("production"))
    items = r.get("items", [])
    if items:
        locs = items[0].get("locations", [])
        for loc in locs:
            print("License:", loc.get("license", {}).get("label"))
            print("URL:", loc.get("url"))
