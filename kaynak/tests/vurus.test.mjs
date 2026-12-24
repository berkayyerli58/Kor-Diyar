import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const S=readFileSync(new URL('../src/game_vurus.js',import.meta.url),'utf8'),C=readFileSync(new URL('../src/game_combat.js',import.meta.url),'utf8');
const src=S.slice(S.indexOf('const KD_VR='),S.indexOf('// Eski silah katmanları')),{KD_VR,kdVrOku}=new Function(src+';return {KD_VR,kdVrOku}')();
const KOMBO=new Function(C.slice(C.indexOf('const KD_KOMBO='),C.indexOf('const kdKombo='))+';return KD_KOMBO')();
test('kombo süre payları saniyelik hasarı değiştirmez',()=>{for(const [k,o] of Object.entries(KOMBO)){const n=o.pay.length;assert.ok(Math.abs(o.pay.reduce((a,b)=>a+b)/n-1)<.006,k);assert.ok(o.dur[0]<=.05&&o.dur[1]<=.075)}});
test('her vuruş öncekinin bittiği duruştan başlar ve kendi süresinde temas eder',()=>{for(const [k,o] of Object.entries(KD_VR)){o.v.forEach((m,i)=>{assert.ok(m.hit>.3&&m.hit<.62);assert.equal(m.k[0][0],0);assert.equal(m.k.at(-1)[0],1);const e=kdVrOku(m,1),n=o.v[(i+1)%o.v.length],b=kdVrOku(n,0);for(let j=0;j<16;j++)if(j!==15)assert.ok(Math.abs(e[j]-b[j])<.02,k+i+':'+j)})}});
test('silah en hızlı anını temas çevresinde yaşar',()=>{for(const [k,o] of Object.entries(KD_VR))o.v.forEach((m,i)=>{if(m.tur)return;const h=(a,b)=>{let L=0,p=kdVrOku(m,a);for(let u=a+.01;u<=b+1e-6;u+=.01){const y=kdVrOku(m,u);L+=Math.hypot(...(m.ol||[0,1,2,6,7,8]).map(j=>p[j]-y[j]));p=y}return L/(b-a)};assert.ok(h(m.hit-.10,m.hit+.06)>1.35*h(.0,.24),k+i+' '+h(m.hit-.10,m.hit+.06).toFixed(1)+' / '+h(0,.24).toFixed(1));assert.ok(h(.82,1)<.6*h(m.hit-.10,m.hit+.06),k+i+' toparlanma')})});

// ol: vuran uzuv — dürtmede yalnız elin ileri hızı, itişte sol el ölçülür.
test('dört sınıf zinciri tam, eski kombo seçilince saklanan klip geri gelir',()=>{for(const c of ['war','mag','spi'])assert.equal(KD_VR[c].v.length,4);
 const i=S.indexOf('let KD_KOMBO_ESKI'),kod=S.slice(i,S.indexOf('{const o=Anim.prototype.once',i)),A=new Function(kod+';return {k:kdKomboKip,s:v=>KD_KOMBO_ESKI=v}')();
 const eski={name:'a'},yeni={name:'a',kdEski:eski},act=c=>({getClip:()=>c}),c={acts:{a:act(yeni),b:act({name:'b'})},mixer:{clipAction:act}},b=c.acts.b;
 A.k(c);assert.equal(c.acts.a.getClip(),yeni);A.s(true);A.k(c);assert.equal(c.acts.a.getClip(),eski);assert.equal(c.acts.b,b);A.s(false);A.k(c);assert.equal(c.acts.a.getClip(),yeni)});
