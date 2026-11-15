from search_candidates import category_commons

res = category_commons('Janesville GM Assembly Plant', limit=20)
for r in res:
    print(f"- {r['title']} ({r['width']}x{r['height']}) [{r['license_mapped']}]")
    print(f"  URL: {r['url']}")
    print(f"  Desc: {r['desc'][:100]}")

