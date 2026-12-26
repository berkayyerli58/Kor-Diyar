// Kara Büyücü 220: beceri listesi, değer tablosu, yörünge, hedef seçimi, koruma hesabı, hareketler.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const oku=f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8'),kb=oku('game_karabuyu.js'),spec=oku('game_spec.js'),hud=oku('game_hud.js'),poz=oku('game_mage_pose.js');
const bas=kb.slice(kb.indexOf('const kdKat4='),kb.indexOf('const kdKaraMi='))+kb.match(/const KD_ATES=\{[^\n]*/)[0];
const sabit=(ek,...a)=>Function(...a.filter((_,i)=>i%2===0),bas+ek)(...a.filter((_,i)=>i%2));
test('altı beceri, istenen sırayla; ilk beş yuvanın kimliği eski kayıtlarla aynı',()=>{
 const s=spec.slice(spec.indexOf('SPECS.mag_element.act=[{'),spec.indexOf('// Sekiz yetenekli')),L=[...s.matchAll(/\{id:'(\w+)',n:'([^']+)'/g)].map(m=>[m[1],m[2]]);
 assert.deepEqual(L.map(q=>q[0]),['karakure','buzmizrak','golgepence','alevdarbe','runhalka','ateshayalet']);
 const sira=JSON.parse(hud.match(/mag_element:(\[[\d,]+\])/)[1]);assert.deepEqual(sira.map(i=>L[i][1]),['Karanlık Vuruş','Alev Vuruşu','Hayalet Vuruşu','Karanlık Taş','Ateş Hayaleti','Karanlık Koruma']);
 for(const [i,cd] of [[0,24],[1,12],[2,7],[3,12]])assert.match(s.split('\n')[i],new RegExp(`cd:${cd},`));
});
test('referans süre, bekleme, SP ve yavaşlatma değerleri kademelerde tutar',()=>{
 const {a,k,y}=sabit(';return {a:kdAtesStats,k:kdKorumaStats,y:kdYavasSans}'),R=[1,16,25,34];
 assert.deepEqual(R.map(l=>[a(l).dur,a(l).cd,a(l).mp]),[[41,44,21],[55,58,35],[64,67,44],[77,80,57]]);
 assert.deepEqual(R.map(l=>[k(l).def,k(l).v,k(l).dur,k(l).cd,k(l).mp]),[[3,3,66,69,21],[30,30,120,123,35],[49,49,158,161,44],[75,75,210,213,57]]);
 assert.deepEqual(R.map(y),[34.8,48.3,57.9,70.8]);for(let l=2;l<35;l++)assert.ok(a(l).sps>=a(l-1).sps&&k(l).v>=k(l-1).v&&a(l).cd>a(l).dur);
});
test('koruma: 3000 hasarda 2000 HP ve Perfect Master için 250 SP; SP yetmezse koruma biter, fark candan iner',()=>{
 const src=kb.slice(kb.indexOf('function kdKorumaPay('),kb.indexOf('function kdKorumaBitir('));
 const yap=(mp,lv,fx=true)=>{const P={cls:'mag',mp,fx:fx?{runHalka:{t:9,lv}}:{},x:0,z:0};let bitti=0;const f=Function('P','kdKorumaBitir','kdKorumaDarbe',bas+'let dead=false,now=1,face=0;'+src+';return kdKorumaPay')(P,()=>{bitti++;delete P.fx.runHalka},()=>{});return [f(3000),P.mp,bitti]};
 assert.deepEqual(yap(1000,34),[2000,750,0]);const n=yap(1000,1);assert.equal(Math.round(n[0]),2000);assert.equal(Math.round(n[1]),30);
 const b=yap(125,34);assert.equal(b[0],2500);assert.equal(b[1],0);assert.equal(b[2],1);assert.equal(yap(500,34,false)[0],3000);
});
test('yörünge eğik ve kapalı: sağ omuz → arka → sol → bacak → ön; gövdeye girmez, kareden bağımsızdır',()=>{
 const {yol,A}=sabit(kb.match(/function kdAtesYol[^\n]*/)[0].replace(/^/,';')+';return {yol:kdAtesYol,A:KD_ATES}');const o=f=>yol(f,1,{});
 assert.ok(o(0).x<-.8&&Math.abs(o(0).y)<1e-9);assert.ok(o(Math.PI/2).z<-.6&&o(Math.PI/2).y>.6);assert.ok(o(Math.PI).x>.8);assert.ok(o(Math.PI*1.5).z>.6&&o(Math.PI*1.5).y<-.6);
 let enaz=9,al=9,ust=0;for(let f=0;f<6.283;f+=.02){const q=o(f);enaz=Math.min(enaz,Math.hypot(q.x,q.z));al=Math.min(al,A.orta+q.y);ust=Math.max(ust,A.orta+q.y)}
 assert.ok(enaz>.7);assert.ok(al>.25&&al<.50);assert.ok(ust>1.78&&ust<2);assert.ok(A.tur>=1.8&&A.tur<=2.4);const eg=Math.atan2(A.yukari,A.derin)*180/Math.PI;assert.ok(eg>=40&&eg<=50);
});
test('otomatik saldırı: düelloda yalnız rakip; seçilmeyen oyuncu, patron, taş ve menzil dışı vurulmaz',()=>{
 const src=kb.slice(kb.indexOf('function kdAtesHedef('),kb.indexOf('function kdAtesVur('));
 const cal=(ents,target=null,duel={})=>Function('ents','target','kdDuel',bas+'const P={x:0,z:0},d2=e=>Math.hypot(e.x,e.z),kdBodyRadius=()=>.4,losOk=(a,b,x)=>x<50,kdAttackable=e=>!!e&&!e.dead;'+src+';return kdAtesHedef()')(ents,target,duel);
 const m=(x,o={})=>({kind:'mob',x,z:0,...o}),y=m(6),k=m(9,{state:'chase'});
 assert.equal(cal([y]),y);assert.equal(cal([y,k]),k);assert.equal(cal([m(20)]),null);assert.equal(cal([m(3,{dead:true})]),null);
 for(const o of [{kdPvp:true},{chief:true},{kind:'boss'},{kind:'stone'}])assert.equal(cal([m(3,o)]),null);const b=m(4,{kind:'boss'});assert.equal(cal([b],b),b);
 const r=m(5,{kdDuel:true});assert.equal(cal([y,r],y,{id:'a',on:true,ent:r}),r);assert.equal(cal([y],y,{id:'a',on:false}),null);
 assert.match(kb,/bekle:4,/);
});
test('altı ayrı beden hareketi; ateşte sol el, korumada iki el başın üstünde, taşta diz çökülür',()=>{
 const M=Function('THREE',poz.slice(poz.indexOf('const KD_MAGIC_REST='),poz.indexOf('/* ---- Vuruşta gövde sırası'))+kb.slice(kb.indexOf('Object.assign(KD_MAGIC_MOVES,{'),kb.indexOf('/* ---- Renkler'))+';return {M:KD_MAGIC_MOVES,f:kdMagicMotion,e:kdMagicEk}')({MathUtils:{clamp:(x,a,b)=>Math.max(a,Math.min(b,x))}});
 const a=M.f('ateshayalet',.70),k=M.f('runhalka',.52),t=M.f('karakure',.53);assert.ok(a[4]>.5&&a[1]<-.3);assert.ok(k[1]>.4&&k[4]>.4);assert.ok(t[11]>.5&&t[5]<-.2&&M.f('karakure',.64)[5]>.5);
 assert.ok(M.e(M.M.ateshayalet,.7)[1]<-.4,'baş ele bakar');const id=['karakure','buzmizrak','golgepence','alevdarbe','runhalka','ateshayalet'],F=id.map(i=>M.f(i,M.M[i].hit));
 for(let i=0;i<6;i++)for(let j=0;j<i;j++)assert.ok(Math.hypot(...F[i].map((x,q)=>x-F[j][q]))>.25,id[i]+'/'+id[j]);
 for(const i of id){const q=M.f(i,M.M[i].d);assert.ok(Math.abs(q[9])+Math.abs(q[11])<1e-9)}
});
test('kademe renkleri ayrı; ağda konum gönderilmez, efektler karşı ekrana gider; 24 simge ve sesler yerinde',()=>{
 for(const f of ['kdKaraMermi','kdKaraPatla','kdAlevPatla','kdBagFx','kdKorumaDarbe'])assert.match(kb,new RegExp(f+"=kdWrap\\('"));assert.ok(!/kdNet\.send|kdEmit/.test(kb));assert.match(oku('game_coop.js'),/atesHayalet:f\('atesHayalet'\)/);
 const i=JSON.parse(fs.readFileSync(path.join(__dirname,'../../oyun/assets/ui/yetenekler.json'))).idx,v=JSON.parse(fs.readFileSync(path.join(__dirname,'../../oyun/assets/sfx/index.json')));
 for(const k of ['karavurus','alevvurus','hayaletvurus','karatas','ateshayalet','koruma'])assert.ok(i[k]>=0,k);for(const m of kb.matchAll(/'(sk_\w+)'/g))assert.ok(v[m[1]],m[1]);assert.ok(!/new THREE\.(PointLight|SpotLight|TextureLoader)/.test(kb));
});
