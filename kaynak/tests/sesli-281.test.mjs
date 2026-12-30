import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const S=readFileSync(new URL('../src/game_sesli.js',import.meta.url),'utf8'),kes=(a,b)=>S.slice(S.indexOf(a),S.indexOf(b,S.indexOf(a)));
test('ses kapısı: kapalıyken sessiz, tuşla ilk heceyi yutmadan açılır, bırakınca yumuşak kapanır, susturma anında',()=>{
 const src=Function(kes('const KD_SV_KAPI=','const KD_SV_HATA')+';return KD_SV_KAPI')();let K;
 class P{constructor(){this.port={postMessage(){}}}};Function('AudioWorkletProcessor','registerProcessor','sampleRate',src)(P,(_,c)=>K=c,48000);
 const k=new K(),yur=(ms,v)=>{const o=[];for(let i=0;i<ms*48/128;i++){const y=new Float32Array(128);k.process([[new Float32Array(128).fill(v)]],[[y]]);o.push(...y)}return o},say=o=>Math.max(...o.map(Math.abs));
 assert.equal(say(yur(200,.3)),0);
 k.port.onmessage({data:{m:1}});const a=yur(100,.3);assert.ok(a[600]>.29,'40 ms önceki ses de geçer');for(let i=1;i<a.length;i++)assert.ok(Math.abs(a[i]-a[i-1])<.01,'çıtırtı yok');
 k.port.onmessage({data:{m:0}});const b=yur(400,.3);assert.ok(b[2000]>.29&&b.at(-1)===0);
 k.port.onmessage({data:{m:2,e:.01}});assert.equal(say(yur(300,.004)),0);assert.ok(say(yur(100,.1))>.09);assert.equal(yur(900,.004).at(-1),0);
 k.port.onmessage({data:{m:1}});yur(50,.3);k.port.onmessage({data:{m:-1}});assert.equal(yur(60,.3).at(-1),0)});
test('Opus ayarı: kayıp düzeltme açık, tek kanal, 48 kbit',()=>{
 const f=Function(kes('const kdSvSdp=','/* K:')+';return kdSvSdp')(),s=f('a=rtpmap:63 red/48000/2\r\na=fmtp:63 111/111\r\na=rtpmap:111 opus/48000/2\r\na=fmtp:111 minptime=10\r\n');
 assert.match(s,/a=fmtp:111 [^\r]*useinbandfec=1;stereo=0[^\r]*maxaveragebitrate=48000\r\n/);assert.match(s,/a=fmtp:63 111\/111/);assert.match(f('a=rtpmap:96 opus/48000/2\r\n'),/a=fmtp:96 /)});
test('mikrofon yalnız görüşmede açılır; engellenen oyuncu ve grup dışındaki biri bağlanamaz',()=>{
 assert.equal(S.split('getUserMedia(').length,2);assert.match(S,/bitir\(\)\{[^}]*mikKapat\(\)/);assert.match(S,/if\(engel\)return;/);assert.match(S,/!engel&&\(kdSvM\.bul\(n\)\|\|o\.tip==='grup'&&kdSvGrupta\(n\)\)/);assert.match(S,/addEventListener\('pagehide',\(\)=>kdSvCik\(true\)\)/);assert.doesNotMatch(S,/MediaRecorder/)});
