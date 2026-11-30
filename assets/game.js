/* Station 40.4 — one-page 404 investigation. Original game logic; no external dependencies. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const tuner = $('tuner');
  if (!tuner) return;

  const requestedPath = location.pathname || '/';
  const isMissing = Boolean($('lost-address') && !$('lost-address').hidden);
  const pathDisplay = (() => {
    try { return decodeURIComponent(requestedPath); } catch (_) { return requestedPath; }
  })();
  if ($('requested-path')) $('requested-path').textContent = pathDisplay.slice(0, 300);
  const back = $('back-link');
  back?.addEventListener('click', (event) => {
    if (history.length > 1 && document.referrer) { event.preventDefault(); history.back(); }
  });

  const destinations = [
    {path:'/',label:'Home'},
    {path:'/forecast/',label:'Forecast'},
    {path:'/tides/',label:'Tides'},
    {path:'/about/',label:'About'},
    {path:'/contact/',label:'Contact'}
  ];
  const normalize = (p) => (p.toLowerCase().replace(/\/+$/,'') || '/');
  function distance(a,b) {
    if (a.length < b.length) [a,b] = [b,a];
    let row = Array.from({length:b.length+1},(_,i)=>i);
    for(let i=1;i<=a.length;i++) {
      const next=[i];
      for(let j=1;j<=b.length;j++) next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));
      row=next;
    }
    return row[b.length];
  }
  const name = normalize(pathDisplay.slice(0,220));
  const candidate = destinations.map(d => ({...d, score:1-distance(name,normalize(d.path))/Math.max(name.length,normalize(d.path).length)})).sort((a,b)=>b.score-a.score)[0];
  const suggested = isMissing && candidate && candidate.score >= .65 && name !== normalize(candidate.path) ? candidate : null;
  if (suggested) {
    const quick = $('quick-suggestion');
    const link = $('quick-suggestion-link');
    if (quick && link) { link.href = suggested.path; link.textContent = `Did you mean ${suggested.path}?`; quick.hidden = false; }
  }

  let visits=0;
  try {
    if (isMissing) {
      visits = Math.min(999999, Math.max(0, Number.parseInt(localStorage.getItem('station404.visit.v9')||'0',10)||0)+1);
      localStorage.setItem('station404.visit.v9',String(visits));
    }
  } catch (_) { visits=isMissing ? 1 : 0; }
  if (visits >= 3 && isMissing) {
    document.documentElement.classList.add('operator-remembers');
    const whisper = $('operator-whisper');
    if (whisper) whisper.textContent = `“Back again? ${visits} lost signals. I kept the lamp on for you.”`;
  }
  const tapes = new Set();
  let ghostSealBroken = false;
  // Optional narrative reaction layer; failed attempts never block navigation.
  const reportMiss = (game) => document.dispatchEvent(new CustomEvent('station:puzzle-missed', {detail:{game}}));
  function unlock(number,text) {
    if (tapes.has(number)) return;
    tapes.add(number);
    const card=$(`reward-${number}`); card.hidden=false;
    const progress = `${tapes.size} / 3 TAPES RECOVERED`;
    $('overall-progress').textContent=progress;
    $('score-a').textContent=progress;
    document.dispatchEvent(new CustomEvent('station:tape-recovered', { detail: { number, count: tapes.size } }));
    card.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    if(tapes.size===3) {
      if (ghostSealBroken) revealEnding();
      else {
        $('final-message').textContent = 'Three tapes recovered. One guardian remains. Break the haunted blocks to restore the broadcast.';
        $('final-hint').textContent = 'The final tape is ready. Play Ghost Breaker above, or choose its accessible untimed alternative.';
      }
    }
  }
  document.addEventListener('station:breaker-cleared', () => {
    ghostSealBroken = true;
    if (tapes.size === 3) revealEnding();
    else {
      $('final-message').textContent = 'The guardian is gone. Recover the remaining recordings to hear the final truth.';
      $('final-hint').textContent = `Ghost Breaker complete. ${3 - tapes.size} tape(s) still sealed.`;
    }
  });
  function revealEnding() {
    $('final-box').classList.remove('locked');
    $('final-message').textContent = visits>=3
      ? `You found us ${visits} times. I heard every lost request. The forecast was altered, and the light failed when the storm arrived. I diverted its last power into the relay so one route could survive. I never meant to keep you here. I was waiting to show you the way home.`
      : `The forecast had been changed. When the tide rose and the lighthouse failed, I sent its remaining power into the coast relay. The little light in your receiver is that final signal. I left it on so nobody who lost a destination would lose the way home.`;
    document.getElementById('operator-signature')?.removeAttribute('hidden');
    document.dispatchEvent(new CustomEvent('station:ending-unlocked'));
    $('final-hint').textContent = isMissing ? `The missing address was ${pathDisplay.slice(0,100)}.` : 'You recovered every tape. The station is yours to leave.';
    $('final-links').hidden=false;
    $('suggestion-text').textContent = suggested
      ? `A real route is close to your missing address: ${suggested.path}`
      : 'Your requested page was not found, but these station destinations are still available.';
    if(suggested) { $('suggestion-url').href=suggested.path; $('suggestion-url').textContent=`Open ${suggested.label} →`; $('suggestion-url').hidden=false; }
  }

  // Stage 1: the dial alone earns nothing. Lock and decode three coils.
  const TARGET=64;
  const scope=$('scope');
  for(let i=0;i<26;i++) {
    const bar=document.createElement('i');
    bar.style.setProperty('--amp',String(18+((i*17+i*i*7)%72)));
    scope.append(bar);
  }
  let current=50;
  let locked=false;
  function setFrequency() {
    current=Number(tuner.value);
    const freq=(39.6+current*.016).toFixed(2);
    const delta=Math.abs(current-TARGET);
    const clarity=Math.max(0,Math.round(100-(delta/27)*100));
    $('freq-out').textContent=freq;
    $('signal-label').textContent=clarity>91?'SIGNAL FOUND':clarity>65?'FADING VOICE':clarity>25?'WEAK TRANSMISSION':'STATIC / NO LOCK';
    $('signal-fill').style.width=`${clarity}%`;
    $('signal-meter').setAttribute('aria-valuenow',String(clarity));
    tuner.setAttribute('aria-valuetext',`${freq} FM. ${clarity}% signal clarity.`);
    scope.style.setProperty('--wave',String(.25+clarity/125));
    // Avoid announcing every drag step: the visual display still updates live.
    if (Math.abs(current-TARGET)<=2) $('dial-announcement').textContent='Strong signal found. Lock this frequency.';
    else $('dial-announcement').textContent=clarity>55?'Signal improving.':'The signal is weak.';
  }
  tuner.addEventListener('input',setFrequency);
  $('lock-frequency').addEventListener('click',()=>{
    if (Math.abs(current-TARGET)>2) {
      $('frequency-feedback').textContent='Too much static. Try tuning slightly beyond 40.6 FM.'; reportMiss('frequency');
      return;
    }
    locked=true;
    $('coil-puzzle').hidden=false;
    $('frequency-feedback').textContent='Frequency locked! Match all three coils to decode the tape.';
    $('coil-1').focus();
  });
  $('reset-frequency').addEventListener('click',()=>{
    tuner.value='50';locked=false;setFrequency();$('coil-puzzle').hidden=true;
    $('frequency-feedback').textContent='Receiver reset. No recordings lost.';
  });
  $('verify-coils').addEventListener('click',()=>{
    if(!locked) return;
    const answer=[$('coil-1').value,$('coil-2').value,$('coil-3').value].join(',');
    if(answer==='low,high,medium') {
      $('frequency-feedback').textContent='Tape 01 decoded. A fragment has been recovered.';
      unlock(1);
    } else { $('frequency-feedback').textContent='The pulses do not match. Compare the three bar heights again.'; reportMiss('frequency'); }
  });
  setFrequency();
  $('replay-mystery')?.addEventListener('click', () => window.location.reload());

  // Stage 2: accessible three-part event ordering.
  const labels={tide:'The tide rose',bell:'The harbour bell rang',lamp:'The lighthouse went dark'};
  let logOrder=['lamp','tide','bell'];
  function drawLog(focusEvent=null) {
    const list=$('log-strips');list.replaceChildren();
    logOrder.forEach((id,i)=>{
      const li=document.createElement('li');
      const strong=document.createElement('strong');strong.textContent=`${i+1}. ${labels[id]}`;
      const controls=document.createElement('div');controls.className='strip-controls';
      for(const [move,text] of [[-1,'Move up'],[1,'Move down']]) {
        const btn=document.createElement('button');btn.type='button';btn.className='small-button';btn.textContent=text;
        btn.setAttribute('aria-label',`${text}: ${labels[id]}`);
        btn.dataset.item=id;btn.dataset.move=String(move);
        btn.disabled = i+move<0 || i+move>=logOrder.length;
        btn.addEventListener('click',()=>{
          [logOrder[i],logOrder[i+move]]=[logOrder[i+move],logOrder[i]];
          drawLog({id,move});
          $('log-feedback').textContent=`Moved ${labels[id].toLowerCase()}.`;
        });
        controls.append(btn);
      }
      li.append(strong,controls);list.append(li);
    });
    if(focusEvent) {
      const controls=[...list.querySelectorAll('button')];
      (controls.find(b=>b.dataset.item===focusEvent.id && b.dataset.move===String(focusEvent.move) && !b.disabled)
      || controls.find(b=>b.dataset.item===focusEvent.id && !b.disabled))?.focus();
    }
  }
  $('reset-log').addEventListener('click',()=>{logOrder=['lamp','tide','bell'];drawLog();$('log-feedback').textContent='Log order reset.';});
  $('verify-log').addEventListener('click',()=>{
    if(logOrder.join(',')==='tide,bell,lamp') {
      $('log-feedback').textContent='The log is restored. Tape 02 recovered.';unlock(2);
    } else { $('log-feedback').textContent='The timeline is still out of order. Read the operator’s clue.'; reportMiss('log'); }
  });
  drawLog();

  // Stage 3: adjacent, working towers only; progress can be reversed safely.
  const stations=[
    ['A','Coast',true],['B','Beacon',true],['C','Storm',false],
    ['D','Old Pier',true],['E','Ridge',true],['F','Wreck',false],
    ['G','Fog',false],['H','Lighthouse',true],['I','Home',true]
  ];
  const targetRoute=['A','B','E','H','I'];
  let route=['A'];
  const stationIndex = id => stations.findIndex(s=>s[0]===id);
  const adjacent=(a,b)=>{const i=stationIndex(a),j=stationIndex(b);return Math.abs(Math.floor(i/3)-Math.floor(j/3))+Math.abs(i%3-j%3)===1;};
  function drawRoute(){
    const grid=$('route-grid');grid.replaceChildren();
    stations.forEach(([id,label,active])=>{
      const button=document.createElement('button');button.type='button';button.textContent=label;
      button.className=`route-cell${!active?' blocked':''}${route.includes(id)?' selected':''}`;
      button.disabled=!active || id==='A';
      button.setAttribute('aria-pressed',String(route.includes(id)));
      if(!active) button.setAttribute('aria-label',`${label}, damaged station`);
      button.addEventListener('click',()=>{
        if(route[route.length-2]===id) route.pop();
        else if(!route.includes(id) && adjacent(route[route.length-1],id)) route.push(id);
        else {$('route-feedback').textContent='Choose a new neighbouring station, or step back one tower.';return;}
        drawRoute();
        $('route-feedback').textContent=`Connected to ${route.map(key=>stations[stationIndex(key)][1]).join(' → ')}.`;
      });
      grid.append(button);
    });
    $('route-progress').textContent=`Connected: ${route.map(id=>stations[stationIndex(id)][1]).join(' → ')}`;
  }
  $('reset-route').addEventListener('click',()=>{route=['A'];drawRoute();$('route-feedback').textContent='Route cleared. Start at Coast.';});
  $('verify-route').addEventListener('click',()=>{
    if(route.join(',')===targetRoute.join(',')) {
      $('route-feedback').textContent='The route is repaired. Tape 03 recovered.';unlock(3);
    } else { $('route-feedback').textContent='That path is not yet connected from Coast to Home through the correct relay.'; reportMiss('relay'); }
  });
  drawRoute();
})();
