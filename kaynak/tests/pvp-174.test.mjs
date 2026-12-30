import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8'),src=read('../src/game_pvp.js');
const {KD_PVP,kademe,sinir,izin,av}=new Function(src.slice(0,src.indexOf('const kdPvp={'))+';return {KD_PVP,kademe:kdPvpKademe,sinir:kdPvpSinir,izin:kdPvpIzin,av:kdPvpAv}')();
const ad=n=>KD_PVP.derece[kademe(n)][1],o=(k=4,x={})=>({lvl:20,kademe:k,guild:'',party:false,...x}),ben={lvl:20,guild:'Kurt'};
test('nine ranks cover the whole range with exact borders and clamped, finite scores',()=>{
 for(const [n,a] of [[20000,'Kahraman'],[12000,'Kahraman'],[11999,'Soylu'],[7999,'İyi'],[3999,'Arkadaşça'],[1000,'Arkadaşça'],[999,'Tarafsız'],[0,'Tarafsız'],[-1,'Agresif'],[-3999,'Agresif'],[-4000,'Hileli'],[-8000,'Kötü Niyetli'],[-12000,'Zalim'],[-20000,'Zalim']])assert.equal(ad(n),a,n);
 assert.equal(sinir(-99999),-20000);assert.equal(sinir(1e9),20000);assert.equal(sinir(NaN),0);assert.equal(sinir('x'),0);
});
test('each mode attacks only its own targets; party members, low levels and unknown modes are always safe',()=>{
 assert.equal(izin('baris',ben,o(8),false),false);assert.equal(izin('baris',ben,o(4),true),true,'self defence');
 assert.equal(izin('dusman',ben,o(4),false),false);assert.equal(izin('dusman',ben,o(5),false),true);
 assert.equal(izin('lonca',ben,o(4,{guild:'Kurt'}),false),false);assert.equal(izin('lonca',ben,o(4,{guild:'Ay'}),false),true);assert.equal(izin('lonca',{lvl:20,guild:''},o(),false),false);
 assert.equal(izin('serbest',ben,o(4,{guild:'Kurt'}),false),true);
 for(const m of ['baris','dusman','lonca','serbest','x']){assert.equal(izin(m,ben,o(8,{party:true}),true),false);assert.equal(izin(m,ben,o(8,{lvl:14}),true),false);assert.equal(izin(m,{lvl:14,guild:''},o(8),true),false)}
 assert.equal(izin('x',ben,o(8),false),false);
});
test('her canavar, metin ve patron 1 puan verir; oyuncu ve düello rakibi av sayılmaz',()=>{
 for(const kind of ['mob','stone','boss'])assert.equal(av({kind}),1);assert.equal(av({kind:'mob',kdPvp:'x'}),0);assert.equal(av({kind:'mob',kdDuel:1}),0);assert.equal(av({kind:'npc'}),0);
});
test('isim ipucu puanı, şimdiki ve sonraki dereceyi doğru yazar',()=>{
 const ip=new Function('fmt',src.slice(0,src.indexOf('const kdPvp={'))+src.slice(src.indexOf('function kdDereceIpucu'),src.indexOf('/* ---- seçim: can çubuğunun'))+';return kdDereceIpucu')(String),oku=n=>ip(n).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
 assert.match(oku(350),/Puanı: 350 .*derecen: Tarafsız .*Ek güç yok .*Sonraki derece: Arkadaşça .*Güç \+%2.*650 puan kaldı/);
 assert.match(oku(8000),/derecen: Soylu .*%6.*Sonraki derece: Kahraman .*4000 puan kaldı/);
 assert.match(oku(-10),/derecen: Agresif .*Sonraki derece: Tarafsız .* 10 puan kaldı/);
 assert.match(oku(-5000),/derecen: Hileli .*Sonraki derece: Agresif .*1001 puan kaldı/);
 assert.match(oku(20000),/Kahraman .*%10.*En yüksek derecedesin/);
});
test('incoming strikes re-check safe areas, protection, range and rate before any health is lost',()=>{
 const ph=src.slice(src.indexOf('kdNet.on.ph='),src.indexOf('kdNet.on.pr=')),kabul=src.slice(src.indexOf('function kdPvpKabul'),src.indexOf('kdNet.on.ph='));
 assert.ok(ph.indexOf('kdPvpKabul')<ph.indexOf('P.hp='));assert.match(ph,/w\.length>=24/);assert.match(kabul,/kdPvpAlan\(\).*god.*protT>0/s);assert.match(kabul,/KD_PVP\.menzil\|\|kdPvpGuven/);
 assert.match(src,/kdPvpAlan=.*!DGS\.on.*!kdDuel\.id/);assert.match(read('../build2.py'),/src\/game_pvp\.js/);
});
test('the admin panel can set every rank exactly once and refuses any other value',()=>{
 const blok=src.slice(src.indexOf('const KD_PVP_VER'),src.indexOf('kdDraft.derece=0')),G={},v={derece:0};
 const L=new Function('KD_GIVE','kdPvpP','kdPvp','kdLookKey',blok+';return KD_PVP_VER')(G,()=>v,{},'');
 assert.deepEqual(L.map(q=>q[1]),KD_PVP.derece.map(q=>q[1]));for(const [p,n] of L){assert.equal(G.derece(String(p)),'Derece: '+n);assert.equal(v.derece,p);assert.equal(ad(p),n)}
 assert.equal(G.derece(5),'');assert.equal(G.derece('1e9'),'');assert.equal(v.derece,-20000);
});
test('suçsuza saldıran herkese açık olur, karşılık veren olmaz; seviye ve grup kuralı bozulmaz',()=>{
 const suc=new Function(src.slice(0,src.indexOf('const kdPvp={'))+';return kdPvpSuc')();
 for(const m of ['baris','dusman','lonca','serbest'])assert.equal(izin(m,ben,o(4,{sal:true,guild:'Kurt'}),false),true,m);
 assert.equal(izin('baris',ben,o(4,{sal:true,party:true}),false),false);assert.equal(izin('baris',ben,o(4,{sal:true,lvl:14}),false),false);
 assert.equal(suc('serbest',ben,o(4),false),true);assert.equal(suc('lonca',ben,o(4,{guild:'Ay'}),false),true);
 assert.equal(suc('serbest',ben,o(4),true),false,'karşılık');assert.equal(suc('serbest',ben,o(6),false),false,'kırmızı isim');assert.equal(suc('serbest',ben,o(4,{sal:true}),false),false,'saldırgana vurmak');assert.equal(suc('baris',ben,o(4),false),false);
 assert.match(src,/if\(kdPvpSal\(\)\)l\.sg=1/);assert.match(src,/sal:kdPvpSal\(5\)/)});
test('Serbest modda suçsuz kesen her zaman eksiye düşer; eksi derece ismin rengini değiştirmez',()=>{
 const ceza=new Function(src.slice(0,src.indexOf('const kdPvp={'))+';return kdPvpCeza')();
 for(const n of [20000,5000,1,0])assert.equal(ceza('serbest',n),-2000);assert.equal(ceza('serbest',-3000),-5000);assert.equal(ceza('lonca',5000),3000);assert.equal(ceza('serbest',-19999),-20000);
 const f=new Function('document',src.slice(0,src.indexOf('const kdPvp={'))+src.slice(src.indexOf('function kdPvpEtiket'),src.indexOf('function kdPvpCiz'))+';return kdPvpEtiket')({createElement:()=>({dataset:{},style:{}})});
 const dene=(k,kizgin,sal)=>{const st={color:'#ffe08a',setProperty(a,c){this.color=c}},ad={style:st,after(){}};f({querySelector:()=>null},ad,k,kizgin,false,sal);return st.color};
 for(const k of [0,4,5,8])assert.equal(dene(k,false,false),'#ffe08a');assert.equal(dene(8,false,true),KD_PVP.renk)});
test('eksi derecede ölünce yalnız çantadaki bağsız eşya düşer; artı derecede hiçbir şey düşmez',()=>{
 const f=new Function('MATDEF',src.slice(0,src.indexOf('const kdPvp={'))+src.slice(src.indexOf('function kdPvpDusecek'),src.indexOf('function kdPvpDusur'))+';return kdPvpDusecek')({a:{},mnt_at:{mount:1},p:{pet:1}});
 const a={u:1},P={inv:[{u:2,bound:true},{u:3,locked:true},{u:4,rod:1},a],pot:9,mats:{a:100,mnt_at:1,p:1}};
 for(const k of [0,1,2,3,4])assert.equal(f(P,k,()=>0).length,0);assert.deepEqual(f(P,5,()=>.29),[{it:a}]);assert.equal(f(P,5,()=>.31).length,0);
 assert.deepEqual(f(P,8,()=>.5).map(x=>x.it||x.id),[a,'a']);assert.deepEqual(f({inv:[],pot:0,mats:{mnt_at:1,p:1}},8,()=>0),[]);assert.equal(f({inv:[],pot:0,mats:{a:100}},8,()=>0)[0].q,20);
 assert.match(src,/!DGS\.on&&!kdDuel\.id\)kdPvpDusur/)});
