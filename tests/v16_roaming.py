"""Standalone no-server Playwright verification of the V16 visual-only ghost upgrade."""
from pathlib import Path
import base64,re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
js_names=['atmosphere.js','progression.js','game.js','antenna.js','ghost-breaker.js','haunt-effects.js','ghost-reactions.js','roaming-ghosts.js']
def page_html(name):
    html=(root/name).read_text()
    css=(root/'assets/game.css').read_text()
    for asset in ('haunted-consoles.svg','favicon.svg','the-watcher.svg','roaming-ghost.svg'):
        uri='data:image/svg+xml;base64,'+base64.b64encode((root/'assets'/asset).read_bytes()).decode()
        html=html.replace('/assets/'+asset,uri)
        css=css.replace("'/assets/"+asset+"'", "'"+uri+"'")
    image='data:image/webp;base64,'+base64.b64encode((root/'assets/cinematic-control-room.webp').read_bytes()).decode()
    html=html.replace('/assets/cinematic-control-room.webp',image)
    css=css.replace("url('/assets/cinematic-control-room.webp')", "url('" + image + "')")
    html=html.replace('<link href="/assets/game.css" rel="stylesheet"/>','<style>'+css+'</style>')
    html=re.sub(r'<script\s+defer(?:="")?\s+src="/assets/[^"]+\.js"></script>', '', html)
    scripts=''.join('<script>'+ (root/'assets'/f).read_text()+'</script>' for f in js_names)
    return html.replace('</body>',scripts+'</body>')
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
    for name in ['index.html','404.html']:
        for width,height in [(1440,900),(768,900),(360,780),(320,720)]:
            page=browser.new_page(viewport={'width':width,'height':height},reduced_motion='reduce' if width==320 else 'no-preference')
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.set_content(page_html(name),wait_until='load')
            page.wait_for_timeout(1500)
            state=page.evaluate('''() => ({ghosts:document.querySelectorAll('.roaming-ghost').length,layer:!!document.querySelector('.roaming-ghost-layer'),covered:document.elementFromPoint(innerWidth/2,innerHeight/2)?.closest('.roaming-ghost-layer')!=null,scrollW:document.documentElement.scrollWidth,windowW:innerWidth,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,ghostMotion:getComputedStyle(document.querySelector('.roaming-ghost-sprite')).animationName,soundButton:[...document.querySelectorAll('.site-tools button')].find(b=>/footsteps/.test(b.textContent))?.textContent,breakCount:document.getElementById('breaker-count')?.textContent.trim()})''')
            assert state['ghosts']==3 and state['layer'],(name,width,state)
            assert state['scrollW']<=state['windowW'],(name,width,state)
            assert not state['covered'],(name,width,'Ghost layer intercepts center click')
            assert state['soundButton']=='▶ Enable footsteps + ghosts',(name,width,state)
            assert state['breakCount']=='18 BLOCKS REMAIN',(name,width,state)
            if state['reduced']:
                assert state['ghostMotion']=='none',state
                assert page.locator('.roaming-ghost-2').evaluate('(x)=>getComputedStyle(x).display')=='none'
            else: assert state['ghostMotion']!='none',state
            assert not errors,(name,width,errors)
            if name=='404.html' and width in (1440,360):page.screenshot(path=str(root/f'v16-roaming-{width}.png'),full_page=False)
            print('PASS',name,width,'three decorative ghosts, no overflow/errors, original breaker remains')
            page.close()
    page=browser.new_page()
    page.set_content(page_html('404.html'),wait_until='load')
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.get_by_role('button',name='▶ Enable footsteps + ghosts').click()
    page.wait_for_timeout(300)
    sound=page.evaluate('''() => [...document.querySelectorAll('.site-tools button')].find(b=>b.getAttribute('aria-pressed')==='true'&&/Mute ambience/.test(b.textContent))?.textContent''')
    assert sound=='◼ Mute ambience',sound
    page.get_by_role('button',name='◼ Mute ambience').click()
    page.wait_for_timeout(200)
    assert page.get_by_role('button',name='▶ Enable footsteps + ghosts').count()==1
    assert not errors,errors
    print('PASS opt-in ghost calls + footsteps, immediate mute')
    browser.close()
