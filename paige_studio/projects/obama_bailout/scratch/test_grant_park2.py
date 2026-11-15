from search_candidates import category_commons

res = category_commons('Barack Obama presidential campaign, 2008 election night rally', limit=40)
for r in res:
    if 'speech' in r['title'].lower() or 'obama' in r['title'].lower() or 'podium' in r['title'].lower() or 'stage' in r['title'].lower():
        print(f"- {r['title']} ({r['width']}x{r['height']}) [{r['license_mapped']}]")

