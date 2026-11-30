/* V14 — original, silent watcher reactions. No navigation changes or copied media. */
(() => {
  'use strict';
  const scene = document.querySelector('.console-scene');
  const panel = document.getElementById('ghost-reaction');
  const label = document.getElementById('ghost-reaction-text');
  if (!scene || !panel || !label) return;
  let mistakes = 0, missedGhost = 0, hideTimer = 0, returnTimer = 0;
  let ended = false;
  function speak(message) {
    if (!message || ended) return;
    label.textContent = message;
    panel.classList.add('is-visible');
    clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => panel.classList.remove('is-visible'), 4600);
  }
  function vanishForAWhile() {
    scene.classList.remove('specter-aware');
    scene.classList.add('specter-vanished');
    clearTimeout(returnTimer);
    returnTimer = window.setTimeout(() => scene.classList.remove('specter-vanished'), 6000);
  }
  document.addEventListener('station:puzzle-missed', (event) => {
    mistakes++;
    if (mistakes === 2 || mistakes === 4 || mistakes === 7) {
      scene.classList.add('specter-aware');
      speak(mistakes === 2
        ? 'Still searching? Something in the monitors noticed your second attempt.'
        : mistakes === 4
          ? 'The operator left more clues. I know you can find them.'
          : 'The screen is watching again. The way home is still open.');
    }
  });
  document.addEventListener('station:tape-recovered', (event) => {
    vanishForAWhile();
    speak(`Tape 0${event.detail.number} recovered. The face in the monitor has vanished.`);
  });
  document.addEventListener('station:breaker-missed', (event) => {
    missedGhost++;
    if (missedGhost === 2) {
      scene.classList.add('specter-aware');
      speak('Two catches missed. The watcher moves closer to the glass.');
    }
  });
  document.addEventListener('station:secret-line', (event) => {
    if (event.detail.line === 1) speak('A message is forming beneath the haunted bricks.');
    else if (event.detail.line === 2) speak('The words have been hidden here since the last broadcast.');
  });
  document.addEventListener('station:breaker-cleared', () => {
    vanishForAWhile();
    speak('THE STATION NEVER WENT SILENT. The final message is yours.');
  });
  document.addEventListener('station:ending-unlocked', () => {
    ended = true;
    scene.classList.add('specter-vanished');
    label.textContent = 'The last signal is clear. The watcher is gone. The road home is open.';
    panel.classList.add('is-visible');
    clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => panel.classList.remove('is-visible'), 6000);
  });
})();
