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
    
    errors = []
    page.on('console', lambda msg: print('BROWSER CONSOLE:', msg.text) if msg.type == 'error' else None)
    page.on('pageerror', lambda err: errors.append(str(err)))
    
    page.goto(file_url)
    page.wait_for_timeout(1000)
    
    # Test every shot in SH
    test_res = page.evaluate('''() => {
        const results = [];
        for (let i = 0; i < SH.length; i++) {
            const s = SH[i];
            if (!s.draw) {
                results.push({id: s.id, name: s.name, status: 'NO_DRAW'});
                continue;
            }
            try {
                // Test frame 0, mid, and last frame
                const mid = Math.floor(s.n / 2);
                const last = s.n - 1;
                [0, mid, last].forEach(f => {
                    cur = i;
                    frame = f;
                    show();
                });
                results.push({id: s.id, name: s.name, status: 'OK', n: s.n});
            } catch (err) {
                results.push({id: s.id, name: s.name, status: 'ERROR', error: String(err)});
            }
        }
        return results;
    }''')
    
    print("\n--- TEST RESULTS ---")
    ok_count = 0
    err_count = 0
    no_draw_count = 0
    for r in test_res:
        if r['status'] == 'OK':
            ok_count += 1
        elif r['status'] == 'NO_DRAW':
            no_draw_count += 1
            print(f"Shot {r['id']:03d}: NO_DRAW ({r['name']})")
        else:
            err_count += 1
            print(f"Shot {r['id']:03d}: ERROR - {r.get('error')}")
            
    print(f"\nSummary: {ok_count} OK, {err_count} ERRORS, {no_draw_count} NO_DRAW")
    if errors:
        print(f"Page errors: {errors}")
        
    browser.close()
