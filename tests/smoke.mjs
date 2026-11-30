// One-page mystery: 404, assets and real links must retain correct HTTP status.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const port=49217,base=`http://127.0.0.1:${port}`;
const server=spawn(process.execPath,['dev-server.mjs',String(port)],{cwd:new URL('..',import.meta.url),stdio:'ignore'});
async function ready(){for(let i=0;i<40;i++){try{if((await fetch(base+'/')).ok)return;}catch(_){}await new Promise(r=>setTimeout(r,100));}throw Error('Server timeout');}
try{
 await ready();
 const checks=[
 ['/',200,'ENTER THE GAME'],['/forecast/',200,'Night forecast'],['/tides/',200,'The water keeps its secrets'],['/about/',200,'The station that stayed on'],['/contact/',200,'Leave a signal'],
 ['/assets/game.css',200,'site-lantern'],['/assets/game.js',200,'unlock'],['/assets/ghost-breaker.js',200,'Ghost Breaker'],['/assets/antenna.js',200,'antenna'],['/assets/progression.js',200,'tape-recovered'],['/assets/atmosphere.js',200,'footstep'],['/assets/haunt-effects.js',200,'spectral'],['/assets/ghost-reactions.js',200,'watcher'],['/assets/roaming-ghosts.js',200,'roaming-ghost'],['/assets/monitor-motion.js',200,'monitor-motion-artboard'],['/assets/roaming-ghost.svg',200,'<svg'],['/assets/the-watcher.svg',200,'<svg'],['/assets/haunted-consoles.svg',200,'<svg'],['/assets/favicon.svg',200,'<svg'],
 ['/forcast',404,'id="ghost-breaker"'],['/lost/station-404',404,'id="relay"'],['/deep/path/does-not-exist',404,'station-directory']
 ];
 for(const [path,status,snippet] of checks){const response=await fetch(base+path);const body=await response.text();assert.equal(response.status,status,path);assert.ok(body.includes(snippet),`Missing ${snippet} at ${path}`);const head=await fetch(base+path,{method:'HEAD'});assert.equal(head.status,status,`HEAD ${path}`);console.log(`PASS ${status} ${path}`);}
 const art=await fetch(base+'/assets/cinematic-control-room.webp');
 assert.equal(art.status,200,'Cinematic art GET');
 assert.ok((art.headers.get('content-type')||'').startsWith('image/webp'),'WebP MIME');
 const bytes=await art.arrayBuffer();assert.ok(bytes.byteLength>20000,'Cinematic artwork bytes');
 const headArt=await fetch(base+'/assets/cinematic-control-room.webp',{method:'HEAD'});assert.equal(headArt.status,200,'Cinematic art HEAD');
 console.log('PASS 200 /assets/cinematic-control-room.webp image/webp');
}finally{server.kill('SIGTERM');}
