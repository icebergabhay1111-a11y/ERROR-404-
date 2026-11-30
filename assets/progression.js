/* Station 40.4 FM — live restoration progression. No navigation, trackers or sound. */
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = id => document.getElementById(id);
  if (!$('station-progress')) return;
  const recovered = new Set();
  const next = ['The static softens. One console has power.', 'The log is legible. Another monitor comes alive.', 'The relay has power. The station can speak again.'];
  const whispers = [
    '“The storm was real. The forecast was not.”',
    '“Someone altered the charts. Look for the bell in the log.”',
    '“The lighthouse failed last. Where did its signal go?”',
    '“You repaired the road. The final voice was waiting for you.”'
  ];
  function restore(number, count) {
    if (recovered.has(number) || ![1,2,3].includes(number)) return;
    recovered.add(number);
    root.dataset.restored = String(count);
    const track = $(`mission-${number}`);
    track?.classList.add('is-restored');
    const status = track?.querySelector('.mission-status');
    if (status) status.textContent = 'RESTORED ✓';
    track?.setAttribute('aria-label',`Mission ${number}: tape recovered. Go to its game.`);
    const stage = $(`stage-state-${number}`);
    if (stage) { stage.textContent = '✓ TRANSMISSION RECOVERED';stage.classList.add('restored'); }
    const seal = $(`seal-${number}`);
    if (seal) { seal.classList.add('unsealed'); seal.textContent = `TAPE 0${number} · RECOVERED ✓`; }
    $('board-counter').textContent = `${count} / 3 RESTORED`;
    $('station-state').textContent = next[Math.min(count, 3)-1];
    $('operator-whisper').textContent = whispers[Math.min(count,3)];
    $('scene-power-label').textContent = count === 3 ? 'TRANSMISSION RESTORED' : `POWER RESTORED / ${count} OF 3`;
    for (let i=1;i<=count;i++) $(`scene-led-${i}`)?.classList.add('active');
  }
  document.addEventListener('station:tape-recovered',e => restore(e.detail.number,e.detail.count));
  document.addEventListener('station:ending-unlocked',() => {
    root.classList.add('ending-restored');
    $('station-state').textContent = 'LAST MESSAGE RESTORED — THE EXIT IS STILL OPEN';
    const message = $('final-message');
    if (message) message.setAttribute('tabindex','-1');
  });
  document.addEventListener('station:bonus-recovered',() => {
    root.classList.add('tower-restored');
    const led = $('station-state');
    if (led && recovered.size < 3) led.textContent = 'SECRET TOWER SIGNAL RECEIVED — MAIN TAPES STILL WAIT';
    const secret = $('bonus-ending-note');
    if (secret) secret.hidden = false;
  });
})();
