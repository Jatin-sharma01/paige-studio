from search_candidates import category_commons

res = category_commons('Great Recession in the United States', limit=50)
for r in res:
    print(f"- {r['title']} ({r['width']}x{r['height']}) [{r['license_mapped']}]")
    print(f"  URL: {r['url']}")

