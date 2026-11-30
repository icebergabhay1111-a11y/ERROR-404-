/* Ghost Breaker — original canvas paddle game. No copied code, remote media or audio.
 * The three tape missions are still available. This is a final, optional-to-navigation game.
 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const canvas = $('breaker-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) { $('breaker-status').textContent = 'Canvas unavailable. Decode the seal using the accessible alternative below.'; return; }
  const W = 720, H = 420, ROWS = 3, COLS = 6, COUNT = ROWS * COLS;
  const start = $('breaker-start'), pause = $('breaker-pause'), retry = $('breaker-retry');
  const slider = $('breaker-slider'), steady = $('breaker-steady');
  const shade = $('breaker-screen-shade'), shadeTitle = $('breaker-overlay-title'), shadeCopy = $('breaker-overlay-copy');
  const status = $('breaker-status');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) steady.checked = true;
  const glyphs = ['404','NO','EXIT','LOST','ECHO','VOID','?','SIGNAL','STATIC','DARK','40.4','HELP','LOG','TAPE','GHOST','HOME','???','DOOR'];
  // Eighteen tiles conceal eighteen original fragments of the operator's sentence.
  // Each fragment becomes visible where a block was destroyed, not when passing a dial.
  const secretParts = [
    ['TH', 'E ', 'ST', 'AT', 'IO', 'N'],
    ['NE', 'VE', 'R ', 'WE', 'N', 'T'],
    ['S', 'I', 'L', 'E', 'N', 'T.']
  ];
  const secretLines = ['THE STATION', 'NEVER WENT', 'SILENT.'];
  const fullyShown = new Set();
  function updateSecret(force = false) {
    const output = $('breaker-secret-text');
    if (!output) return;
    let revealed = 0;
    output.textContent = secretParts.map((parts, row) => parts.map((fragment, col) => {
      const shown = force || !bricks[row * COLS + col].alive;
      if (shown) revealed++;
      return shown ? fragment : '░'.repeat(fragment.length);
    }).join('')).join(' / ');
    $('breaker-secret-progress').textContent = revealed === COUNT
      ? 'ALL 18 BLOCKS CLEARED — FINAL MESSAGE RECOVERED'
      : `${revealed} / ${COUNT} hidden letter fragments revealed`;
    for (let row = 0; row < ROWS; row++) {
      const completeRow = force || bricks.slice(row * COLS, (row + 1) * COLS).every(b => !b.alive);
      if (!completeRow || fullyShown.has(row)) continue;
      fullyShown.add(row);
      $('breaker-secret-live').textContent = `Recovered line ${row + 1}: ${secretLines[row]}`;
      document.dispatchEvent(new CustomEvent('station:secret-line', {detail:{line:row + 1,text:secretLines[row]}}));
    }
    if (revealed === COUNT) $('breaker-secret').classList.add('is-decoded');
  }

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  let bricks = [], state = 'ready', hearts = 3, x = W / 2, pressed = 0;
  let ball = { x: W / 2, y: 326, vx: 3.4, vy: -5.1, r: 14 };
  let raf = 0, last = 0, cleared = false;
  let lastAnnounced = COUNT;
  const paddle = {y: H - 35, h: 13, w: 120};
  const canvasBounds = () => canvas.getBoundingClientRect();
  function initBricks() {
    bricks = [];
    const bw = 91, bh = 32, gapX = 12, gapY = 13;
    const left = (W - COLS*bw - (COLS-1)*gapX)/2;
    for (let i = 0; i < COUNT; i++) {
      const row = Math.floor(i/COLS), col = i%COLS;
      bricks.push({x:left+col*(bw+gapX),y:56+row*(bh+gapY),w:bw,h:bh,label:glyphs[i],alive:true,phase: i%3});
    }
  }
  function countBricks() { return bricks.filter(b=>b.alive).length; }
  function updateCounters() {
    const remain = countBricks();
    $('breaker-count').textContent = `${remain} BLOCK${remain===1?'':'S'} REMAIN`;
    $('breaker-lives').textContent = `${hearts} CHANCE${hearts===1?'':'S'}`;
  }
  function setMessage(text) { status.textContent = text; }
  function shadeMessage(title, body) {
    shadeTitle.textContent=title; shadeCopy.textContent=body; shade.hidden=false;
  }
  function setPaddle(next) {
    x=clamp(next,paddle.w/2+12,W-paddle.w/2-12);
    const percent=Math.round(x/W*100);
    $('breaker-paddle-value').textContent=`${percent}%`;
    slider.value=String(percent);
    slider.setAttribute('aria-valuetext',`Paddle at ${percent} percent`);
  }
  function resetBall() {
    ball = { x: x, y: 325, vx: 3.25, vy: -5, r: 14 };
  }
  function initialize() {
    stop();state='ready';hearts=3;paddle.w=steady.checked?166:120;initBricks();setPaddle(W/2);resetBall();
    start.disabled=false;start.textContent='Start ghost breaker';pause.disabled=true;pause.textContent='Pause';
    $('breaker-reward').hidden=!cleared;
    updateCounters();updateSecret(cleared);shadeMessage(cleared?'THE SEAL WAS BROKEN':'THE GHOST IS WAITING',cleared?'Replay the arcade for fun, or continue below.':'Select Start to release the ghost. Bounce it into all 18 cursed blocks.');
    setMessage('18 cursed blocks remain. Start when you are ready.');draw();
  }
  function stop() { if (raf) cancelAnimationFrame(raf);raf=0;last=0; }
  function speed() { return steady.checked ? 3.65 : 5.8; }
  function startGame() {
    if (state==='playing') return;
    if (state==='won' || state==='lost') initialize();
    if (state==='ready') { resetBall(); }
    state='playing';shade.hidden=true;start.disabled=true;pause.disabled=false;pause.textContent='Pause';
    setMessage('The ghost is moving. Catch it with the molten paddle.');
    canvas.focus({preventScroll:true});stop();raf=requestAnimationFrame(frame);
  }
  function halt() {
    if(state!=='playing') return;
    state='paused';stop();pause.textContent='Resume';start.disabled=true;
    shadeMessage('SIGNAL ON HOLD','Select Resume or press P to return to the haunted chamber.');
    setMessage('Paused. Your progress is safe.');draw();
  }
  function togglePause() { if(state==='playing') halt(); else if(state==='paused') startGame(); }
  function complete() {
    state='won';stop();start.disabled=false;start.textContent='Replay Ghost Breaker';pause.disabled=true;
    // This also reveals the secret when the accessible untimed alternative is solved.
    updateSecret(true);
    shadeMessage('THE LAST SEAL IS BROKEN','The final broadcast is ready once all three original tapes have been recovered.');
    setMessage('All haunted blocks cleared! The final seal is broken.');
    $('breaker-reward').hidden=false;
    if(!cleared) { cleared=true; document.dispatchEvent(new CustomEvent('station:breaker-cleared')); }
    draw();
  }
  function lostLife() {
    hearts--;
    if(hearts===0) {
      state='lost';stop();start.disabled=false;start.textContent='Try again';pause.disabled=true;
      shadeMessage('THE GHOST GOT AWAY','Your tapes are safe. Try the paddle again, or use the untimed seal puzzle below.');
      setMessage('No chances left. Restart to try again.');
    } else {
      setMessage(`The ghost escaped the paddle. ${hearts} chances left. Keep the molten paddle below it.`);
      resetBall();
    }
    document.dispatchEvent(new CustomEvent('station:breaker-missed', {detail:{chances:hearts}}));
    updateCounters();draw();
  }
  function step(dt) {
    if(pressed) setPaddle(x+pressed*8*dt);
    const px=ball.x, py=ball.y;
    const factor = speed()/5.8;
    ball.x += ball.vx*dt*factor; ball.y += ball.vy*dt*factor;
    if (ball.x-ball.r<=8) {ball.x=8+ball.r;ball.vx=Math.abs(ball.vx);}
    if (ball.x+ball.r>=W-8) {ball.x=W-8-ball.r;ball.vx=-Math.abs(ball.vx);}
    if (ball.y-ball.r<=8) {ball.y=8+ball.r;ball.vy=Math.abs(ball.vy);}
    if (ball.vy>0 && py+ball.r<=paddle.y+5 && ball.y+ball.r>=paddle.y &&
        ball.x+ball.r>x-paddle.w/2 && ball.x-ball.r<x+paddle.w/2 && ball.y-ball.r<paddle.y+paddle.h) {
      ball.y=paddle.y-ball.r;
      const offset=clamp((ball.x-x)/(paddle.w/2),-1,1);
      const v=6.2;
      ball.vx=offset*5 + (Math.abs(offset)<.08?(ball.vx>0?.82:-.82):0);
      ball.vy=-Math.sqrt(Math.max(12,v*v-ball.vx*ball.vx));
    }
    for(const b of bricks) {
      if(!b.alive) continue;
      const cx=clamp(ball.x,b.x,b.x+b.w),cy=clamp(ball.y,b.y,b.y+b.h);
      if((ball.x-cx)**2 + (ball.y-cy)**2 <= ball.r*ball.r) {
        b.alive=false;
        const wasAbove=py+ball.r<=b.y,wasBelow=py-ball.r>=b.y+b.h;
        if (wasAbove || wasBelow) ball.vy*=-1;
        else ball.vx*=-1;
        const left=countBricks();
        if(left !== lastAnnounced && (left%4===0 || left===0)) {
          setMessage(`${left} cursed blocks remain. Keep bouncing the ghost.`);lastAnnounced=left;
        }
        updateCounters();updateSecret();
        if(left===0) complete();
        break;
      }
    }
    if(ball.y-ball.r>H) lostLife();
  }
  function frame(now) {
    if(state!=='playing') return;
    const delta = last ? Math.min((now-last)/16.67,2.2) : 1;
    last=now;
    const slices=Math.ceil(delta/0.65);
    for(let n=0;n<slices && state==='playing';n++)step(delta/slices);
    draw();
    if(state==='playing')raf=requestAnimationFrame(frame);
  }
  function draw() {
    ctx.clearRect(0,0,W,H);
    const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#0e1116');bg.addColorStop(.6,'#21131a');bg.addColorStop(1,'#140c12');
    ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    // Original deserted-station scene, all drawn locally.
    ctx.strokeStyle='rgba(236,130,123,.1)';ctx.lineWidth=1;
    for(let i=0;i<9;i++) {ctx.beginPath();ctx.moveTo(i*90,0);ctx.lineTo(i*90,H);ctx.stroke();}
    for(let i=0;i<7;i++) {ctx.beginPath();ctx.moveTo(0,i*70);ctx.lineTo(W,i*70);ctx.stroke();}
    ctx.save();ctx.globalAlpha=.2;ctx.fillStyle='#a5dfd0';
    for(const [gx,gy,r] of [[50,217,15],[669,252,22],[350,203,12]]) {
      ctx.beginPath();ctx.arc(gx,gy,r,Math.PI,0);ctx.lineTo(gx+r,gy+r*1.5);
      ctx.lineTo(gx+r/3,gy+r);ctx.lineTo(gx-r/3,gy+r*1.5);ctx.lineTo(gx-r,gy+r);ctx.closePath();ctx.fill();
      ctx.fillStyle='#0a0c0f';ctx.fillRect(gx-r*.4,gy-r*.15,4,5);ctx.fillRect(gx+r*.2,gy-r*.15,4,5);ctx.fillStyle='#a5dfd0';
    }
    ctx.restore();
    for (const [index, b] of bricks.entries()) {
      if (b.alive) continue;
      const fragment = secretParts[Math.floor(index / COLS)][index % COLS].trim();
      ctx.save();
      ctx.fillStyle = '#d2ffe3'; ctx.shadowColor = '#81ffc2'; ctx.shadowBlur = 15;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = 'bold 19px ui-monospace,monospace';
      ctx.fillText(fragment, b.x + b.w / 2, b.y + b.h / 2 + 1);
      ctx.restore();
    }
    for(const b of bricks) {
      if(!b.alive) continue;
      const grd=ctx.createLinearGradient(b.x,b.y,b.x,b.y+b.h);
      grd.addColorStop(0,b.phase===0?'#61434b':b.phase===1?'#45353f':'#345153');
      grd.addColorStop(1,'#1d1622');
      ctx.fillStyle=grd;ctx.strokeStyle=b.phase===2?'#83bbaa':'#b97a7b';ctx.lineWidth=2;
      ctx.fillRect(b.x,b.y,b.w,b.h);ctx.strokeRect(b.x+1,b.y+1,b.w-2,b.h-2);
      ctx.fillStyle='#fbe2d1';ctx.font='bold 13px ui-monospace,monospace';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText(b.label,b.x+b.w/2,b.y+b.h/2+1);
      ctx.fillStyle='#e5938d';ctx.fillRect(b.x+7,b.y+6,4,4);ctx.fillRect(b.x+b.w-12,b.y+6,4,4);
    }
    // Lava paddle with bright molten centre, visible at normal and reduced-motion settings.
    const y=paddle.y, left=x-paddle.w/2;
    const lava=ctx.createLinearGradient(0,y,0,y+paddle.h+9);
    lava.addColorStop(0,'#fff0a9');lava.addColorStop(.31,'#ff8e4a');lava.addColorStop(.75,'#a92739');lava.addColorStop(1,'#4c1423');
    ctx.shadowColor='#ff6849';ctx.shadowBlur=13;ctx.fillStyle=lava;
    ctx.beginPath();ctx.roundRect(left,y,paddle.w,paddle.h,6);ctx.fill();ctx.shadowBlur=0;
    ctx.strokeStyle='#ffbd8c';ctx.strokeRect(left+4,y+3,paddle.w-8,3);
    // Floating ghost head is our 'ball': white scalloped body, two eye sockets, glowing pupils.
    if(state==='playing' || state==='paused' || state==='ready' || state==='lost') {
      const bx=ball.x, by=ball.y, r=ball.r;
      ctx.shadowColor='#b1ffdf';ctx.shadowBlur=17;ctx.fillStyle='#e1f6e6';
      ctx.beginPath();ctx.arc(bx,by-3,r,Math.PI,Math.PI*2);ctx.lineTo(bx+r,by+r*.85);
      ctx.lineTo(bx+r*.55,by+r*.38);ctx.lineTo(bx,by+r*.85);ctx.lineTo(bx-r*.55,by+r*.38);ctx.lineTo(bx-r,by+r*.85);ctx.closePath();ctx.fill();
      ctx.shadowBlur=0;ctx.fillStyle='#17282c';
      ctx.beginPath();ctx.ellipse(bx-5,by-3,3.3,5,0,0,Math.PI*2);ctx.ellipse(bx+5,by-3,3.3,5,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#fd777e';ctx.beginPath();ctx.arc(bx-4.8,by-3,1.4,0,Math.PI*2);ctx.arc(bx+5.2,by-3,1.4,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#3e2733';ctx.beginPath();ctx.ellipse(bx,by+7,2.7,3.2,0,0,Math.PI*2);ctx.fill();
    }
    ctx.fillStyle='#bf9387';ctx.font='bold 10px ui-monospace,monospace';ctx.textAlign='left';ctx.fillText('STATION 40.4 // ARC-404',14,H-9);
  }
  start.addEventListener('click',startGame);
  pause.addEventListener('click',togglePause);
  retry.addEventListener('click',initialize);
  steady.addEventListener('change',()=>{paddle.w=steady.checked?166:120;setPaddle(x);draw();});
  reduced.addEventListener?.('change',()=>{if(reduced.matches){steady.checked=true;paddle.w=166;draw();}});
  slider.addEventListener('input',()=>setPaddle(Number(slider.value)/100*W));
  canvas.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='a'||e.key==='d'||e.key==='A'||e.key==='D') {
      e.preventDefault(); pressed=(e.key==='ArrowLeft'||e.key.toLowerCase()==='a')?-1:1;
      if(state!=='playing')setPaddle(x+pressed*22);
    } else if(e.key.toLowerCase()==='p' && state!=='ready') {e.preventDefault();togglePause();}
    else if(e.key===' ' && state==='ready'){e.preventDefault();startGame();}
  });
  canvas.addEventListener('keyup',e=>{if(['ArrowLeft','ArrowRight','a','d','A','D'].includes(e.key))pressed=0;});
  canvas.addEventListener('blur',()=>{pressed=0;});
  function pointer(e){const rect=canvasBounds();if(rect.width)setPaddle((e.clientX-rect.left)/rect.width*W);}
  canvas.addEventListener('pointerdown',e=>{pointer(e); if(e.pointerType!=='mouse')canvas.setPointerCapture?.(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons>0)pointer(e);});
  document.addEventListener('visibilitychange',()=>{if(document.hidden && state==='playing')halt();});
  document.querySelector('.breaker-alternative')?.addEventListener('toggle', e => {
    if(e.target.open && state === 'playing') halt();
  });
  $('breaker-alt-submit').addEventListener('click',()=>{
    if($('breaker-alt-answer').value==='tide') {
      $('breaker-alt-feedback').textContent='Correct. The tide was first. You decoded the final seal without timed movement.';
      complete();
    } else { $('breaker-alt-feedback').textContent='Not quite. Read the operator’s clue again and choose the first event.'; document.dispatchEvent(new CustomEvent('station:puzzle-missed', {detail:{game:'breaker-alternative'}})); }
  });
  initBricks();initialize();
})();
