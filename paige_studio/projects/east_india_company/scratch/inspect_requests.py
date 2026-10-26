import json
import sys

def main():
    scene = sys.argv[1] if len(sys.argv) > 1 else 'general'
    data = json.load(open('projects/east_india_company/assets/requests.json', encoding='utf-8'))
    reqs = [r for r in data['requests'] if r['scene'] == scene or scene == 'all']
    print(f"Total for {scene}: {len(reqs)}")
    for r in reqs:
        print(f"[{r['id']}] {r['name']} ({r.get('use', 'image')})")
        print(f"   Need:   {r['need']}")
        print(f"   Search: {r.get('search')}")

if __name__ == '__main__':
    main()
