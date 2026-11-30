/* Station 40.4: site-wide flashlight and two OPTIONAL sounds: original footsteps and spectral calls.
   No autoplay, remote audio assets or trackers. */
(() => {
  'use strict';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(hover: none) and (pointer: coarse)');
  const overlay=document.createElement('div');overlay.className='site-lantern';overlay.setAttribute('aria-hidden','true');document.body.append(overlay);
  const controls=document.createElement('div');controls.className='site-tools';controls.setAttribute('role','group');controls.setAttribute('aria-label','Atmosphere controls');
  const lamp=document.createElement('button');lamp.type='button';
  const sound=document.createElement('button');sound.type='button';
  const status=document.createElement('span');status.className='sr-only';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  controls.append(lamp,sound,status);document.body.append(controls);

  let lampOn=!motion.matches&&!coarse.matches;
  function renderLamp(){document.documentElement.classList.toggle('lantern-on',lampOn);lamp.setAttribute('aria-pressed',String(lampOn));lamp.textContent=lampOn?'☼ Reveal page':'◉ Flashlight on';}
  function moveLight(x,y){document.documentElement.style.setProperty('--lantern-x',`${Math.round(x)}px`);document.documentElement.style.setProperty('--lantern-y',`${Math.round(y)}px`);}
  moveLight(innerWidth*.5,innerHeight*.42);renderLamp();
  lamp.addEventListener('click',()=>{lampOn=!lampOn;renderLamp();});
  document.addEventListener('pointermove',event=>{if(lampOn&&event.pointerType!=='touch')moveLight(event.clientX,event.clientY);},{passive:true});
  document.addEventListener('pointerdown',event=>{if(lampOn)moveLight(event.clientX,event.clientY);},{passive:true});
  document.addEventListener('focusin',event=>{if(!lampOn)return;const r=event.target.getBoundingClientRect?.();if(r&&r.width&&r.height)moveLight(r.left+r.width/2,r.top+r.height/2);});
  motion.addEventListener?.('change',event=>{if(event.matches){lampOn=false;renderLamp();}});

  const AudioContextCtor=window.AudioContext||window.webkitAudioContext;
  let engine=null,timer=null,starting=false;
  function updateSound(){const on=Boolean(engine&&engine.ctx.state==='running');sound.textContent=starting?'Starting…':on?'◼ Mute ambience':'▶ Enable footsteps + ghosts';sound.setAttribute('aria-pressed',String(on));sound.disabled=!AudioContextCtor||starting;if(!AudioContextCtor)status.textContent='Optional ambience is not supported on this device.';}
  function footstep(at,intensity=1){
    if(!engine)return;
    const {ctx,out,buffer}=engine;
    // A dull floor-thump with a brief filtered shoe scuff; no other sounds.
    const source=ctx.createBufferSource();source.buffer=buffer;
    const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=610;
    const scrape=ctx.createGain();scrape.gain.setValueAtTime(.0001,at);scrape.gain.exponentialRampToValueAtTime(.24*intensity,at+.018);scrape.gain.exponentialRampToValueAtTime(.0001,at+.19);
    source.connect(filter).connect(scrape).connect(out);source.start(at);source.stop(at+.23);
    const osc=ctx.createOscillator(),thud=ctx.createGain();osc.type='sine';osc.frequency.setValueAtTime(155,at);osc.frequency.exponentialRampToValueAtTime(74,at+.17);
    thud.gain.setValueAtTime(.0001,at);thud.gain.exponentialRampToValueAtTime(.36*intensity,at+.012);thud.gain.exponentialRampToValueAtTime(.0001,at+.21);
    osc.connect(thud).connect(out);osc.start(at);osc.stop(at+.23);
    source.onended=()=>{source.disconnect();filter.disconnect();scrape.disconnect();};
    osc.onended=()=>{osc.disconnect();thud.disconnect();};
  }
  let lastGhostCall=-100;
  function ghostCall(at) {
    if(!engine || engine.ctx.state!=='running') return;
    const {ctx,out}=engine;
    // Soft descending, formant-like vocal tone, generated locally, no sample files.
    const voice=ctx.createGain();voice.gain.setValueAtTime(.0001,at);
    voice.gain.exponentialRampToValueAtTime(.17,at+.28);
    voice.gain.exponentialRampToValueAtTime(.12,at+1.02);
    voice.gain.exponentialRampToValueAtTime(.0001,at+1.82);
    voice.connect(out);
    for (const [wave,start,end,amplitude] of [['sine',235,159,.9],['triangle',475,318,.26]]) {
      const o=ctx.createOscillator(), g=ctx.createGain();
      o.type=wave;o.frequency.setValueAtTime(start,at);
      o.frequency.exponentialRampToValueAtTime(end,at+1.8);
      g.gain.value=amplitude;o.connect(g).connect(voice);
      o.start(at);o.stop(at+1.85);
      o.onended=()=>{o.disconnect();g.disconnect();};
    }
    // Filtered airy part produces a subtle 'hoo', not a loud jump scare.
    const breath=ctx.createBuffer(1,Math.round(ctx.sampleRate*1.85),ctx.sampleRate);
    const data=breath.getChannelData(0);
    for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
    const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),hiss=ctx.createGain();
    noise.buffer=breath;filter.type='bandpass';filter.frequency.value=650;filter.Q.value=.62;
    hiss.gain.value=.13;noise.connect(filter).connect(hiss).connect(voice);noise.start(at);noise.stop(at+1.85);
    noise.onended=()=>{noise.disconnect();filter.disconnect();hiss.disconnect();voice.disconnect();};
    lastGhostCall=at;
  }
  document.addEventListener('station:ghost-passes',()=>{
    if(!engine || engine.ctx.state!=='running')return;
    const now=engine.ctx.currentTime;
    if(now-lastGhostCall>=10)ghostCall(now+.08);
  });
  function steps(){if(!engine||engine.ctx.state!=='running')return;const t=engine.ctx.currentTime+.03;[0,.53,1.14,1.73].forEach((delay,i)=>footstep(t+delay,i%2?.75:1));}
  function repeat(){clearTimeout(timer);if(!engine)return;timer=setTimeout(()=>{steps();repeat();},5200);}
  async function turnOn(){if(!AudioContextCtor||starting)return;starting=true;updateSound();let ctx;
    try{
      ctx=new AudioContextCtor();const out=ctx.createGain();out.gain.value=.3;const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-18;limiter.ratio.value=6;out.connect(limiter).connect(ctx.destination);
      const buffer=ctx.createBuffer(1,Math.round(ctx.sampleRate*.25),ctx.sampleRate);const samples=buffer.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1);
      engine={ctx,out,buffer};await ctx.resume();if(ctx.state!=='running')throw Error('Audio suspended');
      steps();ghostCall(ctx.currentTime+1.5);repeat();status.textContent='Footsteps and ghost calls enabled. Audio remains optional and can be muted.';
    }catch(_){engine=null;clearTimeout(timer);if(ctx)try{await ctx.close();}catch(_){}status.textContent='Could not start footsteps. Check your browser sound and media volume.';}
    finally{starting=false;updateSound();}
  }
  async function turnOff(){clearTimeout(timer);timer=null;const prev=engine;engine=null;updateSound();status.textContent='Haunted ambience muted.';if(prev)try{await prev.ctx.close();}catch(_){} }
  sound.addEventListener('click',()=>{if(engine)void turnOff();else void turnOn();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)void turnOff();});
  window.addEventListener('pagehide',()=>{void turnOff();});
  updateSound();
})();
