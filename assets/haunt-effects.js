/* A silent original spectral layer: progressive shadows, no surprise audio or flashes. */
(() => {
  'use strict';
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const sections=[...document.querySelectorAll('.stage')];
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(entry.isIntersecting)entry.target.classList.add('is-haunted');
      }
    },{threshold:.12});
    sections.forEach(el=>observer.observe(el));
  } else sections.forEach(el=>el.classList.add('is-haunted'));
  const scene=document.querySelector('.console-scene');
  if(scene && !reduced.matches){
    scene.addEventListener('pointermove', event=>{
      const box=scene.getBoundingClientRect();
      scene.style.setProperty('--scene-x', `${((event.clientX-box.left)/box.width*100).toFixed(1)}%`);
      scene.style.setProperty('--scene-y', `${((event.clientY-box.top)/box.height*100).toFixed(1)}%`);
    },{passive:true});
  }
  const observerFace=document.createElement('div');
  observerFace.className='haunt-witness';observerFace.setAttribute('aria-hidden','true');
  document.body.appendChild(observerFace);
  if(reduced.matches||window.matchMedia('(hover: none) and (pointer: coarse)').matches)return;
  // The watcher is deliberately subtle and limited to one brief, silent appearance.
  let shown=false;
  window.addEventListener('scroll',()=>{
    if(shown || scrollY < innerHeight*.8)return;
    shown=true;
    const x=Math.max(100,innerWidth-115),y=Math.round(innerHeight*.38);
    document.documentElement.style.setProperty('--witness-x',`${x}px`);
    document.documentElement.style.setProperty('--witness-y',`${y}px`);
    document.documentElement.classList.add('haunt-witness-visible');
    setTimeout(()=>document.documentElement.classList.remove('haunt-witness-visible'),1900);
  },{passive:true});
})();
