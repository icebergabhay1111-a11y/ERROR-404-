/* Station 40.4 FM — original V17 cinematic CRT glass animation only.
   No audio, no new controls, no outside requests and no changes to game state. */
(() => {
  'use strict';
  const scene = document.querySelector('.console-scene');
  const artboard = scene?.querySelector('.monitor-motion-artboard');
  const canvas = scene?.querySelector('.monitor-radar');
  if (!scene || !artboard || !canvas) return;
  const ctx = canvas.getContext('2d', {alpha:true});
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const W=canvas.width,H=canvas.height;
  let onScreen=true, frame=0, last=0;
  // Copy cover geometry of the original 1200x675 image, including mobile crops.
  function alignDisplays(){
    const w=scene.clientWidth,h=scene.clientHeight;
    const scale=Math.max(w/1200,h/675);
    const width=1200*scale,height=675*scale;
    artboard.style.width=width+"px";
    artboard.style.height=height+"px";
    artboard.style.left=(w-width)/2+"px";
    artboard.style.top=(h-height)/2+"px";
  }
  alignDisplays();
  if ('ResizeObserver' in window) new ResizeObserver(alignDisplays).observe(scene);
  else window.addEventListener('resize',alignDisplays,{passive:true});
  function line(time){
    const base=H*.58;
    ctx.clearRect(0,0,W,H);
    // Green analyzer grille, beneath the moving phosphor trace.
    ctx.strokeStyle='rgba(96,255,166,.16)';ctx.lineWidth=.7;
    for(let x=0;x<W;x+=35){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
    for(let y=12;y<H;y+=32){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
    // A continuous scrolling cardiograph-like waveform; no flashing or strobing.
    const pulse=time*.031;
    ctx.beginPath();
    for(let x=0;x<=W;x+=2){
      const cycle=((x+pulse)%118+118)%118;
      const peak=(at,width,height)=>height*Math.exp(-Math.pow((cycle-at)/width,2));
      const y=base+Math.sin(x*.105+time*.002)*2.2 + peak(30,4,17)-peak(46,2.5,59)+peak(56,5,25)-peak(75,7,12);
      if(x===0) ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }
    ctx.strokeStyle='rgba(112,255,163,.34)';ctx.lineWidth=9;ctx.shadowColor='#4fff91';ctx.shadowBlur=10;ctx.stroke();
    ctx.shadowBlur=0;ctx.strokeStyle='rgba(138,255,185,.93)';ctx.lineWidth=2.1;ctx.stroke();
    // Moving narrow phosphor scan, deliberately low contrast.
    const scan=(time*.023)%W;
    const band=ctx.createLinearGradient(scan-22,0,scan+22,0);
    band.addColorStop(0,'rgba(91,255,159,0)');band.addColorStop(.5,'rgba(91,255,159,.12)');band.addColorStop(1,'rgba(91,255,159,0)');
    ctx.fillStyle=band;ctx.fillRect(Math.max(0,scan-22),0,44,H);
  }
  function render(time){
    frame=0;
    if(motion.matches || !onScreen || document.hidden)return;
    if(time-last>=45){line(time);last=time;}
    frame=window.requestAnimationFrame(render);
  }
  function restart(){
    scene.classList.toggle('monitor-idle', !onScreen || document.hidden);
    if(frame){window.cancelAnimationFrame(frame);frame=0;}
    if(motion.matches){line(0);return;}
    if(!onScreen || document.hidden)return;
    frame=window.requestAnimationFrame(render);
  }
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{onScreen=Boolean(entries[0]?.isIntersecting);restart();},{threshold:0.02}).observe(scene);
  }
  document.addEventListener('visibilitychange',restart);
  if(motion.addEventListener)motion.addEventListener('change',restart);
  else if(motion.addListener)motion.addListener(restart);
  line(0);restart();
})();
