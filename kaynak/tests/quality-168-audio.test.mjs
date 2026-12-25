import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');
const pre=read('../base_pre.js'),audio=read('../src/game_audio.js'),coop=read('../src/game_coop.js'),build=read('../build2.py');
const part=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
function audioFixture(){
 const output=[],gains=[],pans=[],buffers=[],decoded=[];
 const AC={sampleRate:48000,currentTime:0,destination:{},
  createBuffer(c,n){const a=new Float32Array(n);buffers.push(a);return{getChannelData:()=>a}},
  createBufferSource(){const s={playbackRate:{},connect(){},start(){output.push(s)},stop(){s.onended?.()}};return s},
  createGain(){const g={gain:{value:0},connect(){}};gains.push(g);return g},
  createStereoPanner(){const p={pan:{value:0},connect(){}};pans.push(p);return p},
  decodeAudioData(a,fn){decoded.push(()=>fn({decoded:true}))}};
 const env={AC,SND:{buf:{blade0:{cached:true}},list:{blade:[null],raw:[new ArrayBuffer(2)]},live:0,max:14},
  P:{x:30,z:8,opt:{}},VOL:{master:1,sfx:1},kdHome:{x:0,z:0},output,gains,pans,buffers,decoded};
 const src=part(pre,'function playSnd(','function swing()')+part(audio,'let kdWoodContext=null;','// isabet: silah türüne göre')+part(coop,'{const old=playSnd;kdFX.snd=','{const old=kdImpactKick');
 const f=new Function('env',`const {AC,SND,P,VOL,kdHome}=env;const yaw=0,dead=false,kdFX={},kdSharing=()=>false,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),RI=()=>0,R=()=>1;let kdReplay=0;
 `+src+`;return {play:(...a)=>playSnd(...a),remote:(...a)=>kdFX.snd(...a),replay:v=>kdReplay=v}`)(env);
 return {...env,...f}
}
test('recipient hears wood impacts on first network event, attenuated by receiver location and its volume sliders',()=>{
 const e=audioFixture();e.VOL.master=.5;e.VOL.sfx=.4;
 assert.equal(e.remote('woodhit',10,0,1,1),true);
 assert.equal(e.buffers.length,3);assert.equal(e.output.length,1);
 assert.ok(Math.abs(e.gains[0].gain.value-.7*.5*.4*(1-10/45))<1e-8);
 assert.ok(Math.abs(e.pans[0].pan.value-.7)<1e-8);
 e.remote('woodhit',10,0,1,1);assert.equal(e.buffers.length,3);
 assert.equal(e.remote('woodhit',46,0,1,1),false);
 e.VOL.sfx=0;e.remote('woodhit',5,0,1,1);assert.equal(e.output.length,2,'muting effects suppresses future sound playback');
 // A directly replayed VFX call also goes through local listener routing.
 e.VOL.sfx=1;e.replay(1);e.play('blade',10,0,1,1);assert.equal(e.output.length,3);
 assert.ok(Math.abs(e.gains.at(-1).gain.value-.7*.5*(1-10/45))<1e-8);
});
test('deferred decoding preserves local receiver position and limits concurrent audio nodes',()=>{
 const e=audioFixture();e.SND.max=2;
 e.remote('raw',10,0,1,1);e.remote('raw',10,0,1,1);e.remote('raw',10,0,1,1);
 e.kdHome.x=100;e.P.x=100;
 e.decoded.forEach(f=>f());
 assert.equal(e.output.length,2);assert.equal(e.SND.live,2);
 assert.ok(e.gains.every(g=>Math.abs(g.gain.value-.7*(1-10/45))<1e-8));
 e.output[0].onended();assert.equal(e.SND.live,1);
});
test('region sound wrappers preserve the local listener on peer playback',()=>{
 assert.doesNotMatch(build,/rp\("g\.gain\.value=v\*\.7;"/);
 for(const f of ['game_sakura','game_ayaz']){
  const s=read('../src/'+f+'.js');assert.match(s,/playSnd=function\(cat,x,z,v,r,listener\)/);
  assert.match(s,/_p\(cat,x,z,v,r,listener\)/);
 }
});
