"""V14 isolated Chromium checks: reactions, secret, playthrough, access and responsive layout."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,re
root=Path(__file__).resolve().parents[1]
js_names=['atmosphere.js','progression.js','game.js','antenna.js','ghost-breaker.js','haunt-effects.js','ghost-reactions.js']
def html_page():
    html=(root/'404.html').read_text()
    css=(root/'assets/game.css').read_text()
    for asset in ('haunted-consoles.svg','favicon.svg','the-watcher.svg'):
        uri='data:image/svg+xml;base64,'+base64.b64encode((root/'assets'/asset).read_bytes()).decode()
        html=html.replace('/assets/'+asset,uri)
    html=html.replace('<link href="/assets/game.css" rel="stylesheet"/>','<style>'+css+'</style>')
    html=re.sub(r'<script\s+defer(?:="")?\s+src="/assets/[^\"]+\.js"></script>', '', html)
    scripts=''.join('<script>'+ (root/'assets'/f).read_text()+'</script>' for f in js_names)
    return html.replace('</body>',scripts+'</body>')
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    for width,height in [(1440,900),(768,900),(360,780),(320,720)]:
        page=browser.new_page(viewport={'width':width,'height':height},reduced_motion='reduce' if width==320 else 'no-preference')
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.set_content(html_page(),wait_until='load')
        page.wait_for_timeout(100)
        assert not errors,errors
        assert not page.evaluate('document.documentElement.scrollWidth > innerWidth'), (width,page.evaluate('document.documentElement.scrollWidth'),page.evaluate('innerWidth'))
        assert page.locator('#breaker-count').inner_text()=='18 BLOCKS REMAIN'
        assert page.locator('#breaker-secret-text').inner_text().count('░')>10
        assert not page.locator('#ghost-reaction').evaluate('(el)=>el.classList.contains("is-visible")')
        assert page.get_by_role('link',name='Back to Earth').count()>0
        assert page.locator('#final-links').is_hidden()
        if width==1440:
            # Two wrong frequency lock attempts prompt the watcher, no fragments awarded.
            page.locator('#lock-frequency').click()
            page.locator('#lock-frequency').click()
            assert page.locator('#ghost-reaction').evaluate('(el)=>el.classList.contains("is-visible")')
            assert 'second attempt' in page.locator('#ghost-reaction-text').inner_text()
            assert page.locator('.console-scene').evaluate('(el)=>el.classList.contains("specter-aware")')
            assert page.locator('#board-counter').inner_text()=='0 / 3 RESTORED'
            # Solve first and verify ghost temporarily vanishes.
            page.locator('#tuner').evaluate('(el)=>{el.value=64;el.dispatchEvent(new Event("input",{bubbles:true}))}')
            page.locator('#lock-frequency').click()
            for i,value in enumerate(['low','high','medium'],1):page.locator(f'#coil-{i}').select_option(value)
            page.locator('#verify-coils').click()
            assert page.locator('#reward-1').is_visible()
            assert page.locator('.console-scene').evaluate('(el)=>el.classList.contains("specter-vanished")')
            assert page.locator('#board-counter').inner_text()=='1 / 3 RESTORED'
            # Wrong alternative stays locked and triggers reaction; correct option reveals secret.
            page.locator('.breaker-alternative summary').click()
            page.locator('#breaker-alt-answer').select_option('lamp')
            page.locator('#breaker-alt-submit').click()
            assert page.locator('#breaker-reward').is_hidden()
            page.locator('#breaker-alt-answer').select_option('tide')
            page.locator('#breaker-alt-submit').click()
            assert page.locator('#breaker-reward').is_visible()
            assert 'THE STATION NEVER WENT SILENT.'==page.locator('#breaker-secret-text').inner_text().replace(' / ',' ').strip()
            assert page.locator('#breaker-secret').evaluate('(el)=>el.classList.contains("is-decoded")')
            # Remaining puzzle rewards reveal the existing ending without a page transition.
            page.get_by_role('button',name='Move up: The tide rose').click()
            page.get_by_role('button',name='Move up: The harbour bell rang').click()
            page.locator('#verify-log').click()
            for item in ['Beacon','Ridge','Lighthouse','Home']:
                page.locator('#route-grid').get_by_role('button',name=item,exact=True).click()
            page.locator('#verify-route').click()
            assert page.locator('#board-counter').inner_text()=='3 / 3 RESTORED'
            assert page.locator('#final-links').is_visible()
            assert page.locator('#final-box').evaluate('(el)=>!el.classList.contains("locked")')
            page.screenshot(path=str(root/'preview-v14-desktop.png'),full_page=True)
            assert not errors, errors
        if width==360:
            page.screenshot(path=str(root/'preview-v14-mobile.png'),full_page=True)
        if width==320:
            assert page.locator('#breaker-steady').is_checked()
        print('PASS V14 browser',width,'px')
        page.close()
    browser.close()
