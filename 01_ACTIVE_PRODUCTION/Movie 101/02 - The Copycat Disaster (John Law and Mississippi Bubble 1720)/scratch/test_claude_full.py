import os
import sys
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')

html_path = os.path.abspath('motion_graphics/claude_full_shots.html')
chrome_path = r'C:\Program Files\Google\Chrome\Application\chrome.exe'

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=chrome_path, headless=True)
    page = browser.new_page(viewport={"width": 1920, "height": 1080})
    file_url = 'file:///' + html_path.replace('\\', '/')
    
    page.on('console', lambda msg: print('BROWSER CONSOLE:', msg.text))
    page.on('pageerror', lambda err: print('BROWSER ERROR:', err))
    
    page.goto(file_url)
    page.wait_for_timeout(1000)
    
    res = page.evaluate('''() => {
        return {
            sh_count: typeof SH !== 'undefined' ? SH.length : null,
            shots: typeof SH !== 'undefined' ? SH.map((s, idx) => ({
                index: idx,
                id: s.id,
                name: s.name,
                n: s.n,
                has_draw: typeof s.draw === 'function'
            })) : []
        };
    }''')
    
    print(f"Total shots in SH: {res['sh_count']}")
    has_draw_count = 0
    missing_draw = []
    for s in res['shots']:
        if s['has_draw']:
            has_draw_count += 1
        else:
            missing_draw.append(s)
    
    print(f"Shots with working draw function: {has_draw_count}")
    print(f"Shots without draw function: {len(missing_draw)}")
    for m in missing_draw:
        print(f"  Missing: Shot {m['id']} ({m['name']})")
        
    print("\nSample of shots defined:")
    for s in res['shots'][:5] + res['shots'][-5:]:
        print(f"  Index {s['index']}: Shot {s['id']:03d} - {s['name']} ({s['n']} frames, draw={s['has_draw']})")
        
    browser.close()
