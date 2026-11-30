from pathlib import Path
from playwright.sync_api import sync_playwright
import re,base64
root=Path(__file__).resolve().parents[1]
js_names=['atmosphere.js','progression.js','game.js','antenna.js','ghost-breaker.js','haunt-effects.js','ghost-reactions.js']
def html_page(name):
    html=(root/name).read_text()
    css=(root/'assets/game.css').read_text()
    for asset in ('haunted-consoles.svg','favicon.svg','the-watcher.svg'):
        uri='data:image/svg+xml;base64,'+base64.b64encode((root/'assets'/asset).read_bytes()).decode()
        html=html.replace('/assets/'+asset,uri)
        css=css.replace("'/assets/"+asset+"'", "'"+uri+"'")
    image='data:image/webp;base64,'+base64.b64encode((root/'assets/cinematic-control-room.webp').read_bytes()).decode()
    html=html.replace('/assets/cinematic-control-room.webp',image)
    css=css.replace("url('/assets/cinematic-control-room.webp')", "url('" + image + "')")
    html=html.replace('<link href="/assets/game.css" rel="stylesheet"/>','<style>'+css+'</style>')
    html=re.sub(r'<script\s+defer(?:="")?\s+src="/assets/[^\"]+\.js"></script>', '', html)
    scripts=''.join('<script>'+ (root/'assets'/f).read_text()+'</script>' for f in js_names)
    return html.replace('</body>',scripts+'</body>')
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for name in ['index.html', '404.html']:
  for width,height in [(1440,900),(1024,768),(768,900),(360,780),(320,720)]:
   page=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=1,reduced_motion='reduce' if width==320 else 'no-preference')
   errs=[]
   page.on('pageerror',lambda e:errs.append(str(e)))
   page.set_content(html_page(name),wait_until='load')
   page.wait_for_timeout(300)
   metrics=page.evaluate('''() => ({scrollW:document.documentElement.scrollWidth,innerW:innerWidth,heroY:document.querySelector('.hero').getBoundingClientRect().y,scene:document.querySelector('.console-scene').getBoundingClientRect().toJSON(),imgLoaded:document.querySelector('.console-scene img').complete, imgWidth:document.querySelector('.console-scene img').naturalWidth,imgHeight:document.querySelector('.console-scene img').naturalHeight, current:document.querySelector('picture>img').currentSrc})''')
   if metrics['scrollW']>metrics['innerW']:
    offenders=page.evaluate('''() => [...document.querySelectorAll('body *')].map(x => ({cls:x.className?.baseVal||x.className||x.tagName,tag:x.tagName,txt:x.textContent?.trim()?.slice(0,20)||'',r:x.getBoundingClientRect().right,l:x.getBoundingClientRect().left,w:x.getBoundingClientRect().width})).filter(x => x.r>innerWidth+1 || x.l < -1).slice(0,40)''')
    print('OVERFLOW',name,width,metrics['scrollW'], 'offenders',offenders)
   assert metrics['scrollW']<=metrics['innerW'],(name,width,metrics['scrollW'],metrics['innerW'])
   assert metrics['imgLoaded'] and metrics['imgWidth']>=1200,(name,width,metrics)
   assert metrics['current'].startswith('data:image/webp'),metrics['current'][:34]
   assert not errs,(name,width,errs)
   assert page.locator('#board-counter').inner_text()=='0 / 3 RESTORED'
   assert page.locator('#breaker-count').inner_text()=='18 BLOCKS REMAIN'
   if name=='404.html':assert page.get_by_role('link',name='Back to Earth').count()>0
   if width in [1440,360]:page.screenshot(path=str(root/f'v15-{name[:-5]}-{width}.png'),full_page=False)
   print('PASS V15 visual',name,width,metrics['imgWidth'], 'no overflow, no exceptions')
   page.close()
 browser.close()
