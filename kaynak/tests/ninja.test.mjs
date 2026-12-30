import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';
const R=new URL('../',import.meta.url),S=f=>readFileSync(new URL('src/'+f,R),'utf8'),O=f=>new URL('../oyun/'+f,R),I=S('game_items.js');
const defs=[...I.matchAll(/\{cls:'nin',type:'(\w+)',tier:(\d+),name:'([^']+)',icon:'([^']+)'([^}]*)\}/g)].map(m=>({type:m[1],tier:+m[2],name:m[3],icon:m[4],yay:/yay:1/.test(m[5]),model:/model:'([^']+)'/.exec(m[5])?.[1]}));
const glb=f=>{const b=readFileSync(O(f));return JSON.parse(b.subarray(20,20+b.readUInt32LE(12)))};
test('Ninja: on dört hançer, on dört yay ve on dört zırh ayrı ad ve simgeyle tanımlı',()=>{
 const h=defs.filter(d=>d.type==='silah'&&!d.yay),y=defs.filter(d=>d.yay),z=defs.filter(d=>d.type==='zirh');
 for(const l of [h,y,z])assert.deepEqual(l.map(d=>d.tier).sort((a,b)=>a-b),[...Array(14).keys()]);
 assert.equal(new Set(defs.map(d=>d.name)).size,42);for(const d of defs)assert.ok(existsSync(O('assets/ui/'+d.icon)),d.icon);
 for(let t=0;t<14;t++)for(const k of 'hy')assert.ok(existsSync(O(`assets/silah/nin_${k}${t}.glb`)))});
test('Ninja zırhları karakterin iskeletine bağlı ve bütçe içinde',()=>{
 const body=new Set(glb('assets/chars/meshy_ninja.glb').nodes.map(n=>n.name));
 for(const d of defs.filter(d=>d.type==='zirh')){const g=glb(d.model);assert.ok(g.skins?.length,d.model);for(const j of g.skins[0].joints)assert.ok(body.has(g.nodes[j].name),g.nodes[j].name);
  const tri=g.meshes.flatMap(m=>m.primitives).reduce((n,p)=>n+g.accessors[p.indices].count/3,0);assert.ok(tri<62000,d.model+' '+tri);assert.ok(g.materials.length<=4)}});
test('Her sanatın beş yeteneği var ve simgeleri hazır',()=>{const s=S('game_ninja_sanat.js'),j=JSON.parse(readFileSync(O('assets/ui/yetenekler.json')));const t=JSON.stringify(j);
 for(const id of ['suikast','hayaletbicak','bicakcevirme','songolge','kamuflaj','ardisik','okyagmuru','zehirok','gokejder','ruzgaradim'])assert.ok(s.includes("id:'"+id+"'"),id);assert.ok(t.length>100)});

test('Ninja kombosu: dört vuruş zincirlidir ve silah temas çevresinde en hızlıdır',()=>{const v=S('game_vurus.js'),src=v.slice(v.indexOf('const KD_VR='),v.indexOf('// Eski silah katmanları'))+v.slice(v.indexOf('function kdNinTablo'),v.indexOf('function kdNinBilek'));
 const T=new Function('kdNinBilek',src+";return {T:kdNinTablo([.2,-.4,-.15,.46,-.06,-.89,.22,-.4,.08,.8,-.34,-.49,.157,-.52,.09,0,0,.29,0,0],{acik:46,onArka:33,onAyak:6,arkaAyak:36}),oku:kdVrOku}")(0);assert.equal(T.T.v.length,4);
 T.T.v.forEach((m,i)=>{const e=T.oku(m,1),b=T.oku(T.T.v[(i+1)%4],0);assert.equal(e.length,19);for(let j=0;j<19;j++)if(j!==15)assert.ok(Math.abs(e[j]-b[j])<.02,i+':'+j);if(m.tur)return;const h=(a,c)=>{let L=0,p=T.oku(m,a);for(let u=a+.01;u<=c+1e-6;u+=.01){const y=T.oku(m,u);L+=Math.hypot(...[0,1,2,3,4,5].map(k=>p[k]-y[k]));p=y}return L/(c-a)};assert.ok(h(m.hit-.12,m.hit+.06)>1.1*h(0,.2),'vuruş '+(i+1))})});
test('koşu ve yürüyüş kolları tek formülden, birbirinin tersi evrede üretilir',()=>{const n=S('game_ninja.js');assert.match(n,/const o=e\.s<0\?sol:-sol/);assert.doesNotMatch(S('../base_pre.js'),/kdFlowFree\(\)\);\n   if\(L>0/)});

test('Hançer ritmi · 283: tepeden sağ, yükselen sol, geniş sağ, sıçrayan çift iniş',()=>{
 const v=S('game_vurus.js'),src=v.slice(v.indexOf('const KD_VR='),v.indexOf('// Eski silah katmanları'))+v.slice(v.indexOf('function kdNinTablo('),v.indexOf('function kdNinBilek('));
 const {T,read}=new Function('kdNinBilek',src+';return {T:kdNinTablo([.2,-.2,.2,-.1,.26,.96,.15,-.1,.3,-.5,.36,.79,.2,-.45,.2],{acik:43,onArka:31,onAyak:8,arkaAyak:38}),read:kdVrOku}')(0);
 assert.deepEqual(T.v.map(m=>[m.d,m.hit]),[[.38,.42],[.36,.42],[.46,.52],[.60,.50]],'süre ve temas anı değişmez');
 assert.deepEqual(T.v.map((m,i)=>T.veri(i).kdEl),[1,2,1,3]);
 const don=[];
 T.v.forEach((m,i)=>{
  const [a,b]=T.veri(i).kdIz;assert.ok(T.veri(i).kdReverse&&a<m.hit&&b>m.hit&&b-a<.45,'iz yalnız kesişte');
  let lo=9,hi=-9;for(let j=0;j<=50;j++){const q=read(m,j/50);assert.ok(q.every(Number.isFinite));assert.ok(Math.abs(q[10])<1.05&&q[15]===0,'pervane gibi dönmez');lo=Math.min(lo,q[10]);hi=Math.max(hi,q[10])}don.push(hi-lo)
 });
 for(let i=0;i<3;i++)assert.ok(don[i]>1.6,'bel tam kurulur '+(i+1)+' '+don[i]);
 const h=i=>[read(T.v[i],T.v[i].hit-.15),read(T.v[i],T.v[i].hit+.12)];
 let [x,y]=h(0);assert.ok(x[1]>.3&&y[1]<-.25&&x[0]>y[0]+.4,'1: omuz üstünden çapraz iner');
 [x,y]=h(1);assert.ok(y[4]>x[4]+.4&&x[3]>y[3]+.5,'2: kalçadan yükselir');
 [x,y]=h(2);assert.ok(x[0]-y[0]>.6&&Math.abs(x[1]-y[1])<.2,'3: geniş yatay biçer');
 [x,y]=h(3);assert.ok(x[1]>.4&&x[4]>.4&&y[1]<-.3&&y[4]<-.3&&x[13]>.1,'4: sıçrar, iki el birlikte iner');
});
