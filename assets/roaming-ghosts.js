/* Original site-wide wandering ghosts. Decorative only, no navigation or gameplay changes.
 * Uses compositor-friendly transforms and pauses movement when not visible.
 */
(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const layer = document.createElement('div');
  layer.className = 'roaming-ghost-layer';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  const random = (min,max) => min + Math.random() * (max-min);
  const spirits=[];
  const count=3;
  const edgeX=(w,i) => i===0? random(-75,w*.18) : i===1?random(w*.70,w-20):random(w*.24,w*.70);
  function position(spirit, initial=false) {
    if (document.hidden || reduce.matches) return;
    const w=innerWidth, h=innerHeight;
    const span = random(8,15);
    const x = initial ? (spirit.index===0?Math.max(8,w-142):spirit.index===1?12:Math.round(w*.55)) : edgeX(w,spirit.index);
    const y = random(70,Math.max(130,h-130));
    const scale=spirit.index===2? .65 : random(.75,1.08);
    spirit.node.style.transitionDuration = initial?'0s':`${span.toFixed(1)}s`;
    spirit.node.style.transform=`translate3d(${Math.round(x)}px,${Math.round(y)}px,0) scale(${scale.toFixed(2)})`;
    if (initial) return;
    if (Math.random()<.65) document.dispatchEvent(new CustomEvent('station:ghost-passes'));
    clearTimeout(spirit.timer);
    spirit.timer = setTimeout(() => position(spirit), span*1000+random(500,1800));
  }
  for (let i=0;i<count;i++) {
    const node=document.createElement('div');
    node.className=`roaming-ghost roaming-ghost-${i+1}`;
    node.style.setProperty('--ghost-delay',`${(-i*1.3).toFixed(1)}s`);
    node.innerHTML='<span class="roaming-ghost-sprite"></span>';
    layer.append(node);
    spirits.push({node,index:i,timer:0});
  }
  function refresh() {
    clearAll();
    layer.classList.toggle('ghosts-still',reduce.matches);
    layer.classList.toggle('ghosts-paused',document.hidden);
    if (reduce.matches) {
      for (const ghost of spirits) ghost.node.style.transform=`translate3d(${ghost.index%2?75:Math.max(0,innerWidth-160)}px,${100+ghost.index*160}px,0) scale(.65)`;
      return;
    }
    if(document.hidden)return;
    spirits.forEach((ghost,i)=>{
      position(ghost,true);
      ghost.timer=setTimeout(()=>position(ghost),450+i*950);
    });
  }
  function clearAll() {spirits.forEach(ghost=>clearTimeout(ghost.timer));}
  document.addEventListener('visibilitychange',refresh);
  reduce.addEventListener?.('change',refresh);
  window.addEventListener('pagehide',clearAll);
  let resizeTimer;
  window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(refresh,250);},{passive:true});
  refresh();
})();