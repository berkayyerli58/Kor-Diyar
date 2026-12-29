import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const spec=read('../src/game_spec.js'),vfx=read('../src/game_skill_vfx.js'),ay=read('../src/game_ay.js'),bs=read('../src/game_bs.js'),har=read('../src/game_bs_hareket.js'),fx=read('../src/game_bs_fx.js'),combat=read('../src/game_combat.js'),items=read('../src/game_items.js'),hud=read('../src/game_hud.js');
const specLogic=spec.slice(spec.indexOf('const SPECS='),spec.indexOf('// menzil:')),upgrade=spec.slice(spec.indexOf('skillUp=function(i,source)'),spec.indexOf('NPCS.push({id:\'ustasi\''));
const art=vfx.slice(0,vfx.indexOf('const KD_FX_STYLES')),hareket=har.slice(0,har.indexOf('/* Kılıç tutuşu'));
const ayVeri=ay.slice(ay.indexOf('const KD_AY_DAL='),ay.indexOf('/* ---- yol seçimi ---- */')),ayBuff=ay.slice(ay.indexOf('let kdAySira='),ay.indexOf('/* ---- hedef: dost ---- */'));
const p1=bs.slice(bs.indexOf('const KD_MAG_DAL='),bs.indexOf('/* ---- yol seçimi ve kayıt ---- */')),p2=bs.slice(bs.indexOf('/* ---- yol seçimi ve kayıt ---- */'),bs.indexOf('/* ---- arayüz metinleri ---- */'));
function kur(P,ek={}){
 const st=[0,0,0,0,0,0],vur=[],olay=[],q=[],ileti=[],yaz=[],c=vm.createContext({THREE,P,Math,CLASSES:{war:{},mag:{},spi:{},nin:{}},FXN:{},SKN:8,cds:Array(8).fill(0),KD_TIER_LV:[1,10,20],INV_N:40,WPN_ARCH:{mag:{iv:.59,hit:.48,range:11,dmg:.9}},KD_KOMBO:{},S:{},calc(){c.S={hp:3000,mp:900,atk:300,def:90,reduce:0,crit:5,pierce:0,mspd:0,vsmon:0}},SKILLS:null,skLv:null,skOpen:null,skStat:null,skillUp:null,refreshBooks:null,MATDEF:{},useMat(){},rollTable(){return[]},RI:()=>0,kdClassAvailable:()=>true,me:null,log:t=>yaz.push(t),banner(){},pillarFx(){},playSnd(){},qEvent(){},renderHot(){},refreshWins(){},save(){},$:()=>({hidden:true}),document:{addEventListener(){}},kdCharSwitch(){},renderSk(){},renderSysBody(){},equipSel(){c.kusandi=1},getSel:()=>c.secili,sel:null,updWeapon(){},enterWorld:async()=>{},updMob(e){c.gor=c.cfgOf(e).aggro},cfgOf:e=>e.c,skill:i=>olay.push('skill'+i),
  KD_KEYS:['1','2','3','4','5','6','7','8','Q'],kdZihinBes(){},kdQuickSlots:()=>P.quickSlots,kdWarDalNeden:()=>'',kdGearAllowed:()=>true,kdGearName:()=>'Kılıç',makeItem:(type)=>({type,tier:0,plus:0,b:[]}),kdJournal:()=>({stats:st}),kdCastReach:()=>0,kdMagicClipName:()=>'',kdMyId:()=>'ben',kdNet:{live:true,on:{ph(){olay.push('ph')}},send:(...a)=>ileti.push(a)},kdDuelReceive(){olay.push('dh')},dead:false,god:false,now:1,updHud(){},fmt:String,die(){c.dead=true},update(){},PAUSED:false,kdReplay:0,started:true,ents:[],reach:()=>2.5,throttle:()=>true,kdBsFx:(...a)=>olay.push(a[0]),kdAyFx(){},later:(t,f)=>q.push(f),kdPvp:{ent:new Map(),gelen:new Map()},kdPvpAlan:()=>true,protT:0,kdDuel:{},kdFoe:()=>false,kdIdOf:p=>p.id,kdFast:new Map(),performance:{now:()=>c.saat},saat:1e6,kdNum:(...a)=>a.every(Number.isFinite),kdCoopStrike:()=>false,hurtEnt(e,m,k){vur.push([e,Math.round(m*c.S.atk),k]);e.hp-=Math.round(m*c.S.atk)},kdConfirmImpact:()=>true,kdMageContact(){},kdContactVisual(){},landImpact(){},gY:()=>0,sizeOf:()=>1,face:0,kdSlowT:0,kdSlowK:1,pop:(...a)=>olay.push(a[3]),R:()=>1,KD_SKILL_DMG:.66,skHit(e,m){c.hurtEnt(e,m*.66,'skill')},kdZihinSonVurus:0,kdAttackable:()=>true,kdLook:()=>({fx:{}}),kdSetLook(p){p.fx={}},clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),kdActSira:s=>s.act.map((_,i)=>i),nearNpc:()=>true,esc:String,icoPos:()=>'',...ek});
 vm.runInContext(art+specLogic+upgrade+ayVeri+ayBuff+hareket+p1+p2+';Object.assign(this,{ensure:kdEnsureSpec,DAL:KD_MAG_DAL,SP:SPECS,sayi:kdBsSayi,tanim:kdBsTanim,sec:kdMagDalSec,ver:kdBsVer,tick:kdBsTick,coz:kdBsCozul,sil:kdBsSil,COZ:KD_COZULUR,alinan:(...a)=>kdAyAlinan(...a),em:kdBsEm,yukle:kdBsYukle,etki:kdCozEtki,asa:kdBsAsa,canCast:kdBsCanCast,AYAR:KD_BS_AYAR,V:KD_BS_VURUS,B:KD_BS_BECERI,mob:(...a)=>updMob(...a),vurE:(...a)=>hurtEnt(...a),olum:()=>die(),bak:()=>kdLook(),tak:(...a)=>kdSetLook(...a),cal:i=>skill(i),mermi:(...a)=>kdNet.on.ph(...a),kus:()=>equipSel(),hiz:()=>WPN_ARCH.mag,slots:()=>kdQuickSlots()})',c);c.calc();return {c,P,vur,olay,q,ileti,st,yaz}}
const buyucu=(ek={})=>({cls:'mag',lvl:60,name:'A',spec:'mag_element',specInit:1,kdSkillRevision:2,kdMageRev:5,sp:4,gold:777,exp:55,inv:[{type:'zirh'}],eq:{silah:{type:'silah',tier:3,plus:7}},mats:{book_mag_element_0:2,grandstone:5},ss:{mag_element:{a:[20,12,27,34,18,9]}},quickSlots:[{kind:'skill',id:2},null,{kind:'pot',id:'hp'},null,null,null,null,null,null],fx:{},...ek});
const silahci=(lv=28)=>{const k=kur(buyucu({magDal:'mag_silah',spec:'mag_silah',eq:{silah:{type:'silah',tier:2,gearClass:'mag'}}}));k.P.ss.mag_silah={a:Array(6).fill(lv)};k.P.mp=900;k.P.hp=1000;return k};

test('ikinci yol: altı özgün beceri, kimlik, simge, klip ve ses eksiksiz; birinci yol aynen durur',()=>{
 const {c}=kur(buyucu()),A=c.SP.mag_silah.act;assert.equal(A.map(a=>a.n).join(),'Parmak Darbesi,Ejderha Dönüşü,Büyü Çözme,Büyülü Keskinlik,Dehşet,Büyülü Zırh');assert.equal(c.SP.mag_element.act.map(a=>a.id).join(),'karakure,buzmizrak,golgepence,alevdarbe,runhalka,ateshayalet');assert.equal(c.SP.mag_element.n,'Kara Büyü Ustası');
 const ik=JSON.parse(read('../../oyun/assets/ui/yetenekler.json')).idx,ses=JSON.parse(read('../../oyun/assets/sfx/index.json')),imza=new Set();for(const a of A){assert.ok(Number.isInteger(ik[a.ic]),a.ic);assert.ok(ses['bs_'+a.bs]?.length);assert.ok(c.B[a.bs]);assert.ok(a.d.length>40);imza.add(JSON.stringify(c.B[a.bs].k))}assert.equal(imza.size,6);assert.equal(new Set(A.map(a=>ik[a.ic])).size,6);assert.ok(c.SP.mag_karanlik,'uykudaki kayıt tanımı silinmez')});

test('süreler ve temas anları tarif edildiği gibi',()=>{
 const {c}=kur(buyucu()),T={parmak:[1.10,.50],donus:[1.30,.66],cozme:[1.18,.70],keskin:[1.25,.82],dehset:[1.55,.85],zirh:[1.30,.72]};for(const k in T){assert.equal(c.B[k].d,T[k][0]);assert.ok(Math.abs(c.B[k].d*c.B[k].hit-T[k][1])<.012,k)}
 assert.equal(c.V.map(m=>m.d).join(),'0.48,0.46,0.51,0.68');const w=c.B.donus;const son=w.k.at(-1)[5][1];assert.ok(Math.abs(son-2*Math.PI)<1e-9,'tam tur');assert.ok(w.k.some(k=>k[5][0]>=.25&&k[5][0]<=.45));
 for(const m of [...c.V,...Object.values(c.B)])for(let i=1;i<m.k.length;i++)assert.ok(m.k[i][0]>m.k[i-1][0])});

test('kademe değerleri dört uçta tutar ve hiç düşmez',()=>{
 const {c,st}=kur(buyucu()),t=c.tanim,at=(ad,l)=>c.sayi(t[ad],l);[1,16,25,34].forEach((l,i)=>{assert.equal(at('parmak',l).sans,[1,5,8,12][i]);assert.equal(at('donus',l).isabet,[1,5,8,12][i]);assert.equal(at('cozme',l).coz,[2,25,41,62][i]);assert.equal(at('cozme',l).dur,[8,17,25,35][i]);assert.equal(at('keskin',l).emme,[0,5,8,12][i]);assert.equal(at('dehset',l).v,[2,15,24,37][i]);assert.equal(at('dehset',l).dur,[65,100,100,100][i]);assert.equal(at('dehset',l).cd,[35,58,74,95][i]);assert.equal(at('zirh',l).dur,[36,90,128,180][i]);assert.equal(at('zirh',l).cd,[35,58,74,95][i]);assert.equal(at('parmak',l).mp,Math.round([37,100,144,205][i]*.6))});
 st[4]=90;[1,16,25,34].forEach((l,i)=>{assert.equal(at('zirh',l).v,[6,60,98,150][i]);assert.ok(Math.abs(at('zirh',l).yans-[1.6,16.3,26.6,40.6][i])<.11);assert.equal(c.sayi(t.keskin,l,{...c.P,lvl:120}).v,Math.round(510*[.05,.5,.82,1.25][i]*.45))});
 for(const b of Object.values(t)){let o=null;for(let l=1;l<=34;l++){const s=c.sayi(b,l);if(o)for(const k in s)assert.ok(s[k]>=o[k],b.id+' '+k+' '+l);o=s}}});

test('yol seçimi: eski kademe, puan, kitap, taş, kısayol ve eşya korunur; gidip gelmek hiçbir şeyi çoğaltmaz',()=>{
 const P=buyucu(),{c}=kur(P);c.ensure(P);assert.equal(P.spec,'mag_element','var olan büyücü yerinde kalır');const once=JSON.stringify([P.ss.mag_element,P.sp,P.mats,P.gold,P.exp,P.quickSlots]);
 assert.ok(c.sec('mag_silah'));assert.equal(P.spec,'mag_silah');assert.equal(P.ss.mag_silah.a.join(),'1,1,1,1,1,1');assert.ok(c.canCast());assert.equal(P.eq.silah.plus,7);assert.equal(P.inv.filter(i=>i.type==='silah').length,0);assert.equal(c.slots().filter(q=>q?.kind==='skill').length,6);
 assert.ok(c.sec('mag_element'));assert.equal(JSON.stringify([P.ss.mag_element,P.sp,P.mats,P.gold,P.exp,P.quickSlots]),once);assert.equal(P.eq.silah.tier,3);assert.equal(P.eq.silah.plus,7);
 for(let i=0;i<4;i++){c.sec('mag_silah');c.sec('mag_element')}assert.equal(P.inv.filter(i=>i.yay).length,0,'yol değişimi kılıç vermez');const k=JSON.stringify(P);c.ensure(P);c.ensure(P);assert.equal(JSON.stringify(P),k);
 const Q=JSON.parse(k),y=kur(Q);Q.magDal='mag_silah';Q.spec=null;y.c.ensure(Q);assert.equal(Q.spec,'mag_silah');assert.equal(Q.ss.mag_element.a.join(),'20,12,27,34,18,9')});

test('uykudaki Karanlık Ruh verisi ve düşük seviye korunur; diğer sınıflar etkilenmez',()=>{
 const P=buyucu({kdLegacySkillBranches:{mag_karanlik:{a:[5,5,5,5,5]}}}),{c}=kur(P);c.ensure(P);c.sec('mag_silah');assert.deepEqual(Array.from(P.kdLegacySkillBranches.mag_karanlik.a),[5,5,5,5,5]);
 const G=buyucu({lvl:4,specInit:0,spec:null,ss:{}}),g=kur(G);assert.equal(g.c.sec('mag_silah'),false);for(const cls of ['war','nin','spi']){const O={cls,lvl:30,sp:1,mats:{},ninDal:null},z=kur(O);assert.equal(z.c.sec('mag_silah'),false);assert.equal(z.c.canCast(O),false)}});

test('Both paths require a staff and retain the ranged attack',()=>{
 const {c,P}=silahci();
 for(const path of ['mag_silah','mag_element']){
  P.spec=path;P.eq.silah={type:'silah',tier:2};
  assert.ok(c.asa());assert.deepEqual({...c.hiz()},{iv:.59,hit:.48,range:11,dmg:.9});
  for(const it of [null,{type:'silah',rod:1},{type:'silah',yay:1},{type:'silah',gearClass:'war'}]){
   P.eq.silah=it;assert.ok(!c.asa());assert.ok(!c.canCast())
  }
 }
 assert.doesNotMatch(combat,/magkilic/);assert.doesNotMatch(items,/cls:'mag',type:'silah'.*yay:1/)
});
test('Legacy mage gear keeps its attributes and other classes keep their weapons',()=>{
 const tag=new Function('kdGearDefinition',items.slice(items.indexOf('function kdTagClassGear('),items.indexOf('}}',items.indexOf('function kdTagClassGear('))+2)+';return kdTagClassGear')(()=>true);
 const weapon=gearClass=>({gearClass,type:'silah',tier:7,yay:1,plus:8,b:[{k:'str',v:3}]});
 const p={cls:'mag',eq:{silah:weapon('mag')},inv:[weapon('war'),weapon('mag')],depot:[weapon('nin'),weapon(undefined)]};
 tag(p);tag(p);const staff=weapon('mag');delete staff.yay;
 for(const it of [p.eq.silah,p.inv[1],p.depot[1]])assert.deepEqual(it,staff);
 assert.deepEqual(p.inv[0],weapon('war'));assert.deepEqual(p.depot[0],weapon('nin'))
});

test('Büyülü Keskinlik: SP harcar, SP bitince, silah çıkınca ve ölünce söner; saldırı geri iner',()=>{
 const {c,P,st}=silahci();st[4]=100;const a=c.S.atk;c.ver('keskin',28,3600);const v=c.sayi(c.tanim.keskin,28);assert.equal(c.S.atk,a+v.v);c.tick(1);assert.ok(Math.abs(900-P.mp-v.akis)<1e-6);assert.equal(P.fx.bsKeskin.t,3600);P.mp=.5;c.tick(.1);assert.ok(!P.fx.bsKeskin);assert.equal(c.S.atk,a);
 P.mp=900;c.ver('keskin',28,3600);P.eq.silah=null;c.tick(.01);assert.ok(!P.fx.bsKeskin);P.eq.silah={type:'silah'};for(const k of ['keskin','dehset','zirh'])c.ver(k,28,60);c.olum();assert.equal(Object.keys(P.fx).length,0);assert.equal(c.S.atk,a)});

test('can emme yalnız kabul edilen hasardan; yansıma, süreli hasar, ıska ve fazla hasar can vermez, saniyelik tavan vardır',()=>{
 const {c,P}=silahci(34);c.ver('keskin',34,3600);const e={hp:1e6},f=k=>{P.hp=1000;c.em.ak=0;c.vurE(e,1,k);return P.hp-1000};assert.ok(Math.abs(f('normal')-c.S.atk*.12)<1);assert.ok(f('skill')>0);assert.equal(f('yansima'),0);assert.equal(f('dot'),0);
 const z={hp:50};P.hp=1000;c.em.ak=0;c.vurE(z,5,'normal');assert.ok(Math.abs(P.hp-1006)<1e-6,'fazla hasar sayılmaz');P.hp=1000;c.em.ak=0;for(let i=0;i<50;i++)c.vurE(e,3,'normal');assert.ok(P.hp-1000<=c.S.hp*.06+1);delete P.fx.bsKeskin;assert.equal(f('normal'),0)});

test('Dehşet: yakın düz vuruş azalır, uzak düz vuruş ıskalayabilir, beceri etkilenmez, ikisi birden uygulanmaz',()=>{
 const {c,P}=silahci();P.x=P.z=0;c.ver('dehset',34,60);const r=c.Math.random;c.Math.random=()=>.99;assert.ok(Math.abs(c.alinan(100,{x:1,z:0},true)-63)<1e-9);assert.equal(c.alinan(100,{x:12,z:0},true),100);assert.equal(c.alinan(100,{x:1,z:0},false),100);c.Math.random=()=>0;assert.equal(c.alinan(100,{x:12,z:0},true),0);assert.ok(Math.abs(c.alinan(100,{x:1,z:0},true)-63)<1e-9);c.Math.random=r});
test('Dehşet: seviyeyi aşmayan, kışkırtılmamış sıradan yaratık oyuncuyu görmez; patron, şef, güçlü ve dövüşen yaratık görür',()=>{
 const {c,P}=silahci(),e=(ek={},l=40)=>({kind:'mob',state:'idle',hp:10,maxhp:10,c:{lvl:l,aggro:12},...ek}),g=q=>{c.mob(q);assert.equal(q.c.aggro,12,'ayar geri konur');return c.gor};assert.equal(g(e()),12);c.ver('dehset',5,60);assert.equal(g(e()),0);assert.equal(g(e({},61)),12);assert.equal(g(e({chief:{}})),12);assert.equal(g(e({kind:'boss'})),12);assert.equal(g(e({state:'chase'})),12);assert.equal(g(e({provoked:true})),12);assert.equal(g(e({hp:9})),12);assert.equal(g(e({guard:true})),12);delete P.fx.bsDehset;assert.equal(g(e()),12)});

test('Büyülü Zırh: yakın düz vuruşu bir kez yansıtır; yansıyan hasar, beceri ve uzak atış yansımaz',()=>{
 const {c,P,q,vur,st}=silahci();P.x=P.z=0;st[4]=90;const d=c.S.def;c.ver('zirh',34,60);assert.equal(c.S.def,d+150);const r=c.Math.random;c.Math.random=()=>0;const e={x:1,z:0,kind:'mob',hp:1e5};c.alinan(100,e,true);assert.equal(q.length,1);q.shift()();assert.equal(vur.length,1);assert.equal(vur[0][2],'yansima');assert.equal(vur[0][1],50);c.alinan(100,e,false);c.alinan(100,{...e,x:15},true);assert.equal(q.length,0);c.Math.random=r});

test('üç güçlendirme birlikte yaşar; karşı oyuncuya görünümle gider',()=>{
 const {c,P}=silahci();for(const k of ['keskin','dehset','zirh'])c.ver(k,28,60);assert.equal(Object.keys(P.fx).length,3);const l=c.bak();assert.equal(Object.keys(l.fx).join(),'bsKeskin,bsDehset,bsZirh');const p={cls:'mag'};c.tak(p,l);assert.equal(p.fx.bsZirh.lv,28);const w={cls:'war'};c.tak(w,l);assert.equal(Object.keys(w.fx).length,0);
 P.fx.bsZirh.t=9999;c.yukle();assert.ok(!P.fx.bsKeskin,'kayıttan kapalı gelir');assert.ok(P.fx.bsZirh.t<=146)});

test('Büyü Çözme yalnız becerilerin süreli olumlu etkilerini siler ve süre boyunca engeller',()=>{
 const kalan={yemek:1,balikSans:1,zehir:1,expb:1,goldb:1,mspd:1},P=buyucu({cls:'spi',ayDal:'spi_ejderha',kdAyRev:1,spec:'spi_ejderha',ss:{spi_ejderha:{a:[1,1,1,1,1,1]}}}),{c,olay}=kur(P);for(const k of [...Object.keys(c.COZ),...Object.keys(kalan)])P.fx[k]={t:50,v:1};
 assert.ok(c.coz(25,'B'));assert.equal(Object.keys(P.fx).sort().join(),[...Object.keys(kalan),'bsCozuk'].sort().join());assert.equal(P.fx.bsCozuk.t,25);assert.ok(olay.includes('Büyü Çözüldü'));for(const k of Object.keys(c.COZ))assert.ok(!/yemek|balik|zehir|exp|gold|drop/.test(k));
 olay.length=0;c.cal(3);assert.ok(!olay.includes('skill3'),'güçlendirme başlatılamaz');c.cal(0);assert.ok(olay.includes('skill0'),'saldırı açık');P.fx.ayBlessing={t:9,v:1};c.tick(.01);assert.ok(!P.fx.ayBlessing);delete P.fx.bsCozuk;c.cal(3);assert.ok(olay.includes('skill3'))});
test('çözme iletisi: vuruşu kabul edilmemiş, yinelenen ve sıklaştırılmış ileti işlemez',()=>{
 const {c,P,ileti}=silahci(),p={id:'x',name:'X'},f=c.kdNet.on.bc,r=c.Math.random;c.Math.random=()=>0;c.kdFast.set('x',{look:{cls:'mag'}});f({lv:34,n:5},p);assert.ok(!P.fx.bsCozuk);c.kdPvp.gelen.set('x',[c.saat]);f({lv:34,n:5},p);assert.equal(P.fx.bsCozuk.t,35);assert.equal(ileti.at(-1)[1].ok,1);delete P.fx.bsCozuk;f({lv:34,n:5},p);assert.ok(!P.fx.bsCozuk);f({lv:34,n:6},p);assert.ok(!P.fx.bsCozuk,'8 saniye dolmadan ikinci kez olmaz');c.saat+=9000;c.kdPvp.gelen.set('x',[c.saat]);c.Math.random=()=>.99;f({lv:34,n:7},p);assert.ok(!P.fx.bsCozuk);assert.equal(ileti.at(-1)[1].ok,0);c.Math.random=r});

test('renkler tek kaynaktan; kalıcı ışık ve kare başına yeni nesne yok, dar yardımcılar yüklü',()=>{
 for(const h of ['b0a7bf','586ddb','a3caff','c48422','ffce58','db4824','ff976b'])assert.ok(!new RegExp('0x'+h,'i').test(bs+fx),h);assert.ok(!/PointLight|SpotLight/.test(fx));const K=fx.slice(fx.indexOf('function kdBsIsik(dt)'),fx.indexOf("{const o=kdTickBlessing"));assert.ok(!/new THREE\./.test(K));
 assert.match(hud,/s\.t==='bs'\?kdBsBilgi/);assert.match(items,/s\?\.t==='bs'&&!lock\?kdBsBilgi/);assert.ok(read('../build2.py').includes("'src/game_bs_hareket.js','src/game_bs.js','src/game_bs_fx.js'"))});
