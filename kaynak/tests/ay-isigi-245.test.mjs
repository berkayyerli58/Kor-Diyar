import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const spec=read('../src/game_spec.js'),vfx=read('../src/game_skill_vfx.js'),ay=read('../src/game_ay.js'),hareket=read('../src/game_ay_hareket.js');
const specLogic=spec.slice(spec.indexOf('const SPECS='),spec.indexOf('// menzil:'));
const upgrade=spec.slice(spec.indexOf('skillUp=function(i,source)'),spec.indexOf('NPCS.push({id:\'ustasi\''));
const art=vfx.slice(0,vfx.indexOf('const KD_FX_STYLES'));
const veri=ay.slice(ay.indexOf('const KD_AY_DAL='),ay.indexOf('/* ---- yol seçimi ---- */'));
const buff=ay.slice(ay.indexOf('let kdAySira='),ay.indexOf('/* ---- hedef: dost ---- */'));
function kur(P,ek={}){
 const st=[0,0,0,0,0,0],vur=[],fx=[],q=[],c=vm.createContext({THREE,P,CLASSES:{war:{},mag:{},spi:{},nin:{}},FXN:{},SKN:8,cds:[],S:{hp:1000,mp:900,atk:300,reduce:0,crit:5,mspd:0},calc(){c.S={hp:1000,mp:900,atk:300,reduce:0,crit:5,mspd:0,pierce:0,vsmon:0}},SKILLS:null,skLv:null,skOpen:null,skStat:null,skillUp:null,refreshBooks:null,MATDEF:{},useMat(){},rollTable(){return[]},RI:()=>0,kdClassAvailable:()=>true,me:null,log(){},banner(){},pillarFx(){},playSnd(){},qEvent(){},renderHot(){},refreshWins(){},save(){},$:()=>({hidden:true}),kdCharSwitch(){},renderSk(){},
  KD_KEYS:['1','2','3','4','5','6','7','8','Q'],kdZihinBes(){},kdJournal:()=>({stats:st}),kdCastReach:()=>0,kdMagicClipName:()=>'',kdMyId:()=>'ben',kdNet:{live:true,on:{}},dead:false,now:1,Date:{now:()=>c.saat},saat:1e6,updHud(){},fmt:String,die(){c.dead=true},update(){},kdReplay:0,started:true,ents:[],reach:()=>2.5,throttle:()=>true,kdAyFx:(...a)=>fx.push(a),later:(t,f)=>q.push(f),kdPvp:{ent:new Map()},kdDuel:{},hurtEnt:(e,m,k)=>vur.push([e,m*c.S.atk,k,c.S.crit]),landImpact(){},gY:()=>0,sizeOf:()=>1,face:0,kdSlowT:0,kdSlowK:1,pop(){},R:()=>1,KD_SKILL_DMG:.66,skHit(){},kdZihinSonVurus:0,kdAttackable:()=>true,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),...ek});
 vm.runInContext(art+specLogic+upgrade+veri+buff+';Object.assign(this,{ensure:kdEnsureSpec,goc:kdAyGoc,ver:kdAyVer,alinan:kdAyAlinan,sayi:kdAySayi,tanim:kdAyTanim,DAL:KD_AY_DAL,SP:SPECS,AY:KD_AY_AYAR,yukle:kdAyYukle,temizle:kdAyTemizle,deger:kdAyDeger,sure:kdAySure,tus:kdAyTus})',c);return {c,P,vur,fx,q,st}}
const eski=()=>({cls:'spi',lvl:60,spec:'spi_ilahi',specInit:1,kdSkillRevision:2,sp:4,gold:777,exp:55,inv:[{id:1},{id:2}],mats:{book_spi_ilahi_0:2,book_spi_ilahi_2:3,book_spi_ilahi_4:1,grandstone:5,book_war_yikim_1:8},depotStacks:{mats:{book_spi_ilahi_3:4,book_spi_ejder_0:1}},ss:{spi_ilahi:{a:[20,12,27,34,18]}},quickSlots:[{kind:'skill',id:0},{kind:'pot',id:'hp'},{kind:'skill',id:2},{kind:'skill',id:3},{kind:'skill',id:4},null,null,null,{kind:'pot',id:'mp_l'}],fx:{ayBlessing:{t:9,v:25,cls:'spi'}}});

test('iki yol, altışar beceri; isimler, açıklamalar, simgeler ve klipler eksiksiz ve benzersiz',()=>{
 const {c}=kur({cls:'spi',lvl:4,sp:3,mats:{}}),L=c.DAL.flatMap(k=>c.SP[k].act);assert.equal(c.DAL.length,2);for(const k of c.DAL)assert.equal(c.SP[k].act.length,6);
 assert.equal(c.SP.spi_ejderha.act.map(a=>a.n).join(),'Uçan Tılsım,Ejderha Darbesi,Ejderha Kükremesi,Kutsama,Yansıtma,Ejderha Yardımı');assert.equal(c.SP.spi_sifa.act.map(a=>a.n).join(),'Şimşek Atma,Şimşek Çağırma,Şimşek Pençesi,Şifa,Yıldırım Halkası,Saldırı+');
 const M=new Function(hareket+';return KD_AY_MOVES')(),ik=JSON.parse(read('../../oyun/assets/ui/yetenekler.json')).idx,ses=JSON.parse(read('../../oyun/assets/sfx/index.json')),imza=new Set();
 for(const a of L){assert.ok(M[a.id],a.id);assert.ok(a.d.length>30);assert.ok(Number.isInteger(ik[a.ic]),a.ic);assert.ok(ses['ai_'+(a.sound||a.ay)]?.length);imza.add(JSON.stringify(M[a.id].k))}assert.equal(imza.size,12);
 assert.equal(new Set(L.map(a=>a.id)).size,12);
 const sure={aytilsim:[.88,.38],aydarbe:[1.18,.52],aykukreme:[1.48,.80],aykutsama:[1.24,.62],ayyansitma:[1.08,.51],ayyardim:[1.32,.70],simsekat:[.82,.34],simsekcagir:[1.35,.78],simsekpence:[1.02,.46],aysifa:[1.08,.52],aycabuk:[.96,.48],aysaldiri:[1.18,.56]};for(const k in sure)assert.deepEqual([M[k].d,M[k].hit],sure[k])});

test('yol 5. seviyede Doruk’ta seçilir; seçim yapılmadan beceri açılmaz, iki yol aynı anda etkin olmaz',()=>{
 const {c,P}=kur({cls:'spi',lvl:4,sp:3,mats:{}});assert.equal(c.ensure(P),null);assert.equal(c.SKILLS().length,0);assert.equal(c.specsOf?.('spi')?.length??2,2);P.lvl=5;assert.equal(c.ensure(P,true),null);
 for(const k of c.DAL){P.ayDal=k;P.specInit=1;const s=c.ensure(P,true);assert.equal(P.spec,k);assert.deepEqual(Array.from(s.a),[1,1,1,1,1,1]);assert.equal(c.SKILLS().length,6);assert.ok(c.SKILLS().every(b=>c.SP[k].act.includes(b)))}
 assert.equal(P.sp,3)});

test('kayıt taşıma: anlamca aynı beceri kademesini korur, kalanın puanı, kitabı ve taşı geri gelir, ikinci çalışma hiçbir şeyi çoğaltmaz',()=>{
 const P=eski(),{c}=kur(P);c.ensure(P);assert.equal(P.spec,null);assert.equal(P.ayDal,null);assert.equal(P.kdAySor,1);
 assert.deepEqual(Array.from(P.ss.spi_ejderha.a),[1,1,34,27,1,1]);assert.deepEqual(Array.from(P.ss.spi_sifa.a),[1,1,1,1,1,18]);assert.ok(!P.ss.spi_ilahi);
 assert.equal(P.sp,4+15+11+3); // İlahi Darbe 15, Ay Yeli 11, puanla açılmış üç yuva
 assert.equal(P.mats.book_spi_ejderha_0,2+4);assert.equal(P.mats.book_spi_ejderha_3,3);assert.equal(P.mats.book_spi_sifa_5,1);assert.equal(P.mats.grandstone,5);assert.equal(P.mats.book_war_yikim_1,8);assert.equal(P.depotStacks.mats.book_spi_ejderha_2,4);assert.equal(P.depotStacks.mats.book_spi_ejderha_0,1);
 assert.ok(!Object.keys({...P.mats,...P.depotStacks.mats}).some(k=>/spi_(ilahi|ejder)_/.test(k)));assert.deepEqual(Array.from(P.kdAyArsiv.ss.spi_ilahi.a),[20,12,27,34,18]);assert.equal(P.kdAyArsiv.sp,4);
 assert.equal(P.gold,777);assert.equal(P.exp,55);assert.equal(P.lvl,60);assert.equal(P.inv.length,2);assert.equal(P.fx.ayBlessing,undefined);
 const e=P.ayQuick.spi_ejderha,s=P.ayQuick.spi_sifa;assert.deepEqual({...e[2]},{kind:'skill',id:3});assert.deepEqual({...e[3]},{kind:'skill',id:2});assert.deepEqual({...s[4]},{kind:'skill',id:5});for(const L of [e,s]){assert.deepEqual({...L[1]},{kind:'pot',id:'hp'});assert.deepEqual({...L[8]},{kind:'pot',id:'mp_l'});assert.equal(new Set(L.filter(q=>q?.kind==='skill').map(q=>q.id)).size,6)}
 const once=JSON.stringify(P);c.goc(P);c.ensure(P);c.goc(P);assert.equal(JSON.stringify(P),once);const kopya=JSON.parse(once),y=kur(kopya);y.c.ensure(kopya);assert.equal(JSON.stringify(kopya),once)});

test('çok eski iki dallı kayıt da tek seferde taşınır; hiç yol öğrenmemiş karakterde iade ve soru çıkmaz',()=>{
 const P={cls:'spi',lvl:40,sp:0,specInit:1,mats:{book_spi_ejder_2:2},ss:{spi_ilahi:{a:[10,3,2,0,1]},spi_ejder:{a:[1,1,10,4,1]}}},{c}=kur(P);c.ensure(P);assert.ok(P.ss.spi_ejderha.a[3]>=16);assert.equal(P.mats.book_spi_ejderha_3,2);assert.equal(P.kdAySor,1);const o=JSON.stringify(P);c.ensure(P);assert.equal(JSON.stringify(P),o);
 const Y={cls:'spi',lvl:3,sp:2,mats:{}},k=kur(Y);k.c.ensure(Y);assert.equal(Y.sp,2);assert.ok(!Y.kdAySor);assert.equal(Y.kdAyRev,1);
 for(const cls of ['war','mag','nin']){const O={cls,lvl:30,sp:1,mats:{},ninDal:null},z=kur(O);z.c.ensure(O,true);assert.equal(O.kdAyRev,undefined);assert.equal(O.sp,1)}});

test('sayılar kademeyle hiç düşmez; tarif edilen dört uç birebir tutar',()=>{
 const {c}=kur({cls:'spi',lvl:9,mats:{}});for(const b of Object.values(c.tanim)){let o=null;for(let l=1;l<=34;l++){const s=c.sayi(b,l);if(o)for(const k in s)if(typeof s[k]==='number')assert.ok(s[k]>=o[k],b.id+' '+k+' '+l);o=s}}
 for(const [ad,v,d] of [['kutsama',[19.7,26.8,30.6,34.6],[54,90,115,150]],['yansitma',[6,14.8,21.1,29.5],[70,160,224,310]],['yardim',[1,9.1,13.7,18.8],[65,112,145,185]],['cabuk',[19,35,46,61],[65,110,142,185]],['saldiri',[4.9,22,34.2,50.5],[65,110,142,185]]])[1,16,25,34].forEach((l,i)=>{const s=c.sayi(c.tanim[ad],l);assert.equal(s.v,v[i]);assert.equal(s.dur,d[i])});
 assert.equal(c.sayi(c.tanim.sifa,34).arin,100);assert.equal(c.sayi(c.tanim.cagir,34).sersem,20);assert.equal(c.sayi(c.tanim.pence,16).yavas,30.5);assert.equal(c.sayi(c.tanim.kukreme,25).yak,46)});

test('güçlendirme: yenilenir, yığılmaz, zayıf güçlüyü ezmez, farklılar birlikte yaşar, istatistik geri döner',()=>{
 const {c,P}=kur({cls:'war',lvl:50,mats:{},fx:{},spec:null});c.calc();const bas={...c.S};
 assert.ok(c.ver('kutsama',{lv:20,by:'a',n:1}));assert.ok(!c.ver('kutsama',{lv:20,by:'a',n:1}),'aynı döküm iki kez sayılmaz');assert.ok(!c.ver('kutsama',{lv:5,by:'b',n:2}));assert.equal(P.fx.ayBlessing.lv,20);
 c.saat+=30000;assert.ok(c.ver('kutsama',{lv:20,by:'a',n:3}));assert.equal(P.fx.ayBlessing.t,c.sayi(c.tanim.kutsama,20).dur);assert.ok(c.ver('kutsama',{lv:30,by:'b',n:4}));assert.equal(P.fx.ayBlessing.by,'b');
 for(const [i,a] of ['yansitma','yardim','cabuk','saldiri'].entries())assert.ok(c.ver(a,{lv:34,by:'a',n:10+i}));assert.equal(Object.keys(P.fx).length,5);
 assert.equal(c.S.crit,Math.min(80,bas.crit+18.8));assert.equal(c.S.atk,bas.atk+51);assert.equal(c.S.mspd,30.5);assert.equal(c.S.reduce,0,'Kutsama bütün hasarı değil, yalnız yakın vuruşu azaltır');
 c.calc();c.calc();assert.equal(c.S.atk,bas.atk+51);c.temizle();assert.deepEqual(Object.keys(P.fx),[]);assert.equal(c.S.atk,bas.atk);assert.equal(c.S.crit,bas.crit)});

test('kendi payı bir kez uygulanır; süre saate bağlıdır; ölüm ve süresi dolmuş kayıt etkiyi siler',()=>{
 const {c,P}=kur({cls:'spi',lvl:50,mats:{},fx:{}});c.ver('yardim',{lv:34,by:'ben',n:1});assert.equal(P.fx.ayYardim.v,23.5);c.ver('yardim',{lv:34,by:'ben',n:2});assert.equal(P.fx.ayYardim.v,23.5);
 c.saat+=60000;c.update(.016);assert.ok(Math.abs(P.fx.ayYardim.t-125)<.01);assert.equal(c.sure(125),'2:05');assert.equal(c.sure(42.2),'43 sn');
 const k=JSON.parse(JSON.stringify(P));c.saat+=1000*1000;c.yukle();assert.equal(P.fx.ayYardim,undefined);
 c.saat-=1000*1000;P.fx=k.fx;P.fx.ayYardim.v=900;c.yukle();assert.ok(P.fx.ayYardim.v<30,'kurcalanmış kayıt tavana çekilir');c.die();assert.equal(P.fx.ayYardim,undefined)});

test('Kutsama yalnız yakındaki normal vuruşu azaltır; Yansıtma bir kez döner, yansıyan ve engellenen hasar yansımaz',()=>{
 const {c,P,vur,q}=kur({cls:'war',lvl:50,mats:{},fx:{},x:0,y:0,z:0});c.ver('kutsama',{lv:34,by:'a',n:1});const m={x:0,z:1.5,kind:'mob'};
 assert.ok(Math.abs(c.alinan(100,m,true)-65.4)<.01);assert.equal(c.alinan(100,m,false),100);assert.equal(c.alinan(100,{x:0,z:9,kind:'mob'},true),100);assert.equal(c.alinan(100,null,true),100);
 c.temizle();c.ver('yansitma',{lv:34,by:'a',n:2});P.fx.ayYansit.v=100;assert.equal(c.alinan(100,m,true),100);assert.equal(q.length,1);q.shift()();assert.equal(vur.length,1);assert.equal(vur[0][2],'yansima');assert.ok(Math.abs(vur[0][1]-50)<1e-6);assert.equal(vur[0][3],0,'yansıma kritik vurmaz');assert.equal(c.S.crit,5);
 assert.equal(q.length,0,'yansıyan hasar yeni yansıma doğurmaz');c.alinan(0,m,true);c.alinan(100,m,false);assert.equal(q.length,0);
 c.alinan(100,{...m,kind:'boss'},true);q.shift()();assert.ok(vur[1][1]<=12.51);c.alinan(100,{...m,kind:'stone'},true);assert.equal(q.length,0)});

test('görünüş: renk tek kaynaktan gelir, ejderha dosyası iki ayrıntı düzeyiyle okunur, sürekli ışık yoktur',()=>{
 const fx=read('../src/game_ay_fx.js');assert.ok(!/PointLight|SpotLight/.test(fx));assert.ok(fx.includes('...kdZhRenk(lv)'));for(const h of ['586ddb','c48422','db4824','a3caff'])assert.ok(!fx.includes(h)&&!ay.includes(h),'kademe rengi kopyalanmaz '+h);
 const oku=new Function('THREE',fx.slice(fx.indexOf('function kdAyEjderOku'),fx.indexOf('function kdAyEjderYukle'))+';return kdAyEjderOku')(THREE),b=fs.readFileSync(new URL('../../oyun/assets/vfx/ay_ejder.bin',import.meta.url)),L=oku(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));
 assert.equal(L.length,2);assert.ok(L[0].index.count/3<18000&&L[1].index.count/3<6500);for(const g of L){const p=g.attributes.position,a=g.attributes.aBil,ton=new Set();let on=0,ar=0,ce=0;for(let i=0;i<p.count;i++){on=Math.max(on,p.getZ(i));ar=Math.min(ar,p.getZ(i));ce+=a.getY(i)>.5;ton.add(a.getZ(i))}assert.ok(on>1.5&&ar<-9);assert.ok(ce>100,'çene ayrı oynar');assert.equal(ton.size,6);for(let i=0;i<g.index.count;i++)assert.ok(g.index.getX(i)<p.count)}});

test('249 · İki destek, dört saldırı, hedefsiz tek darbe ve iptal',()=>{
 const {c,q,fx,P}=kur({x:2,z:3}),hits=[];
 const L=c.SP.spi_sifa.act;
 assert.equal(L.filter(s=>s.buff).length,2);
 assert.equal(L.filter(s=>s.mult).length,4);
 assert.equal(c.SP.spi_ejderha.act[5].ay,'yardim');
 const r=c.tanim.kukreme,h=c.tanim.halka;
 assert.ok(r.self&&h.self&&r.radius>5.2);
 c.me={kdAyDokum:7};
 c.losOk=()=>true;c.inR=(x,z,r)=>{assert.deepEqual([x,z],[2,3]);assert.ok(r>0);return [{x:1,z:3},{x:4,z:5}]};
 c.kdAyVur=(s,e,m,d,down)=>hits.push([e.x,down]);
 vm.runInContext(ay.slice(ay.indexOf('function kdAyPulse'),ay.indexOf('function kdAySkill(i)')),c);
 c.kdAyPulse(r,c.me,true);assert.equal(hits.length,0);P.x=9;q.shift()();assert.deepEqual(hits,[[1,true],[4,true]]);
 P.x=2;c.kdAyPulse(h,c.me,false);assert.equal(hits.length,4);
 c.kdAyPulse(r,c.me,true);c.me.kdAyDokum++;q.shift()();assert.equal(hits.length,4);
 assert.deepEqual(fx.map(a=>a[0]),['kukreme','halka','kukreme'])
});
test('249 · Yalnız üç kademe geçişinde arma',()=>{
 const seen=[],{c}=kur({},{MYNP:{querySelector(){},append(e){seen.push(e.textContent)}},document:{createElement(){return {style:{},append(){},prepend(){},animate(){return {}}}}}});
 for(let l=0;l<34;l++)c.kdRankCrest(l,l+1);
 assert.deepEqual(seen,['MASTER','GRAND MASTER','PERFECT MASTER'])
});

test('250 · Slot keys stay stable, Saldırı+ returns and Çabukluk cannot be sent',()=>{
 const {c}=kur({cls:'spi',lvl:60,mats:{}});
 const L=c.SP.spi_sifa.act;
 assert.deepEqual(Array.from(L.slice(4),b=>[b.id,b.ay,!!b.buff]),[['aycabuk','halka',false],['aysaldiri','saldiri',true]]);
 assert.equal(c.sayi(L[5],34).v,50.5);
 assert.equal(c.sayi(L[5],34).dur,185);
 assert.equal(c.MATDEF.book_spi_sifa_4.n,'Yıldırım Halkası Beceri Kitabı');
 assert.equal(c.MATDEF.book_spi_sifa_5.n,'Saldırı+ Beceri Kitabı');
 assert.equal(vm.runInContext('KD_AY_DESTEK.indexOf("saldiri")',c),5);
 assert.equal(vm.runInContext('KD_AY_DESTEK[4]',c),null)
});
