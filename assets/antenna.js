/* Station 40.4 — original, optional radio tower timing game.
 * Common stacking mechanic independently implemented; no third-party assets or code.
 */
(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const stage = el('antenna');
  if (!stage) return;
  const total = 4;
  const targets = [50, 44, 58, 51];
  const status = el('antenna-status');
  const start = el('antenna-start');
  const drop = el('antenna-drop');
  const reset = el('antenna-reset');
  const steady = el('antenna-steady');
  const slider = el('antenna-slider');
  const manual = el('antenna-manual');
  const mark = el('antenna-mark');
  const moving = el('antenna-moving');
  const rig = el('antenna-rig');
  const reward = el('antenna-reward');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let placed = 0, running = false, x = 5, direction = 1, frame = 0, last = 0, completed = false;

  const updatePosition = () => {
    moving.style.left = `${x}%`;
    slider.value = String(Math.round(x));
    slider.setAttribute('aria-valuetext',`Position ${Math.round(x)} of 100. Target ${targets[placed] ?? 50}.`);
  };
  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
  }
  function redraw() {
    mark.style.left = `${targets[placed] ?? 50}%`;
    updatePosition();
  }
  function tick(now) {
    if (!running || steady.checked || completed) return;
    const dt = last ? Math.min(50,now-last) : 16;
    last = now;
    x += direction * dt * .055;
    if (x >= 94) {x=94;direction=-1;}
    if (x <= 6) {x=6;direction=1;}
    updatePosition();
    frame = requestAnimationFrame(tick);
  }
  function run() {
    if (running || completed) return;
    running = true;
    start.disabled = true;
    drop.disabled = false;
    x = steady.checked ? 50 : 6;
    direction=1;
    redraw();
    if (!steady.checked) frame=requestAnimationFrame(tick);
    status.textContent = `Antenna ${placed+1} of ${total}: place it over the green signal mark.`;
  }
  function resetGame() {
    stop();running=false;completed=false;placed=0;x=50;direction=1;
    rig.replaceChildren();reward.hidden=true;
    start.disabled=false;drop.disabled=true;
    redraw();
    status.textContent='Four segments remaining. Start when you are ready.';
  }
  function place() {
    if (!running || completed) return;
    const diff = Math.abs(x-targets[placed]);
    if (diff > 9) {
      status.textContent='The segment slipped past the mark. Try placing it closer to the green area.';
      if (steady.checked) slider.focus();
      return;
    }
    const piece = document.createElement('span');
    piece.className='antenna-piece';
    rig.append(piece);
    placed += 1;
    if (placed === total) {
      completed=true;running=false;stop();
      reward.hidden=false;start.disabled=true;drop.disabled=true;
      document.dispatchEvent(new CustomEvent('station:bonus-recovered'));
      status.textContent='Tower repaired! The secret recording is yours. The three original tapes still unlock the main ending.';
      reward.scrollIntoView({block:'nearest',behavior:reduced.matches?'auto':'smooth'});
      return;
    }
    x=steady.checked ? 50 : 6;
    redraw();
    status.textContent=`Signal anchored. ${placed} of ${total} segments placed. Align the next one.`;
  }
  function setSteady() {
    stop();
    manual.hidden=!steady.checked;
    x=50;
    redraw();
    if (running && !steady.checked) frame=requestAnimationFrame(tick);
    status.textContent = steady.checked
      ? 'Steady mode active. Adjust the slider to match the green marker, then place the segment.'
      : (running ? 'Moving mode active. Press Place segment when it crosses the green marker.' : 'Moving mode ready. Start the antenna repair.');
  }
  start.addEventListener('click',run);
  drop.addEventListener('click',place);
  reset.addEventListener('click',resetGame);
  steady.addEventListener('change',setSteady);
  slider.addEventListener('input',()=>{if(steady.checked && running){x=Number(slider.value);updatePosition();}});
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) {stop();}
    else if(running && !steady.checked) frame=requestAnimationFrame(tick);
  });
  reduced.addEventListener?.('change',()=>{if(reduced.matches && !steady.checked){steady.checked=true;setSteady();}});
  if (reduced.matches) steady.checked=true;
  resetGame();
  setSteady();
})();
