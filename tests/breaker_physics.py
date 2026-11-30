from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
html=(root/'404.html').read_text()
css=(root/'assets/game.css').read_text()
html=html.replace('<link href="/assets/game.css" rel="stylesheet"/>','<style>'+css+'</style>')
import re
html=re.sub(r'<script\s+defer(?:="")?\s+src="/assets/[^\"]+\.js"></script>','',html)
html=re.sub(r'<img[^>]+src="/assets/haunted-consoles.svg"[^>]*>', '',html)
source=(root/'assets/ghost-breaker.js').read_text()
source=source.replace('  initBricks();initialize();','  window.__ghostBreakerTest={step,setPaddle,run:()=>{state="playing"},bricks:()=>bricks,ball:()=>ball,state:()=>state,stop};initBricks();initialize();')
scripts=''.join('<script>'+(root/'assets'/n).read_text()+'</script>' for n in ['atmosphere.js','progression.js','game.js','antenna.js']) + '<script>'+source+'</script>'
html=html.replace('</body>',scripts+'</body>')
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page()
 page.set_content(html)
 # Simulate a player tracking the ghost's x position at every frame.
 result=page.evaluate('''() => {
 const t=window.__ghostBreakerTest;
 t.run();let i=0;
 for(;i<60000 && t.state()==='playing';i++){
   t.setPaddle(t.ball().x);
   t.step(1);
 }
 return {steps:i,remaining:t.bricks().filter(b=>b.alive).length,state:t.state(),reward:!document.querySelector('#breaker-reward').hidden};
}''')
 print(result)
 b.close()
