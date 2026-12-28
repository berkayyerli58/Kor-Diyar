import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync as rf,existsSync,statSync} from 'node:fs';import vm from 'node:vm';import {kur,olc,X} from './cift-lab.mjs';
const S=f=>rf(new URL('../src/'+f,import.meta.url),'utf8'),O=p=>new URL('../../oyun/'+p,import.meta.url),Z=S('game_zihin.js'),C=S('game_cift_el.js'),json=p=>JSON.parse(rf(O(p),'utf8'));
const L=await kur();
test('Çift el kliplerinde iki avuç sapın üstündedir, bilek kırılmaz, silah yere sürtmez',()=>{
 for(const a of ['guard','idle','walk','run','atk1','atk2','atk3','atk4'].map(n=>'kd_ce_'+n).concat(['irade','sarsinti','yaran','ruh','muhur'].map(n=>'kd_wsk_ce_'+n))){const o=olc(L,a);
  assert.ok(o.hata<1,a+' tutuş hatası '+o.hata);assert.ok(o.bilek<55,a+' bilek '+o.bilek);if(!/irade|sarsinti|ruh/.test(a))assert.ok(o.ar[0]>.2&&o.ar[1]<.75,a+' avuç arası '+o.ar);if(/guard|idle|walk|run|atk[123]/.test(a))assert.ok(o.ucMin>.02,a+' uç '+o.ucMin)}});
test('Dört vuruş ve beş beceri istenen sürededir',()=>{const d=n=>+X.M[n].d.toFixed(2);assert.deepEqual(['atk1','atk2','atk3','atk4','irade','sarsinti','yaran','ruh','muhur'].map(d),[.52,.56,.62,.78,1.1,1.05,1.15,1.25,1.6]);
 for(const n in X.M){const c=L.g.animations.find(a=>a.name===(/^atk/.test(n)?'kd_ce_':'kd_wsk_ce_')+n);assert.ok(Math.abs(c.duration-X.M[n].d)<.02,n);assert.ok(c.userData.kdCift)}});
function oyun(P){const w={P,SPECS:{war_yikim:{cls:'war',n:'Yıkım',act:[{},{},{},{},{}]}},FXN:{},SPEC_LV:5,now:100,lastHurt:-99,dead:false,kdDuel:{on:false,wait:-1},ATK:{on:false},me:null,kdWarSequence:null,castT:0,cds:[0,0,0,0,0,0,0,0],S:null,KD_FIXED_SPEC:{war:'war_yikim'},KD_KEYS:Array(9).fill(''),logs:[],Date,Math,Object,Array,Number};
 Object.assign(w,{refreshBooks(){},calc(){w.S={def:200,mspd:0};},skStat:i=>({...w.SPECS[P.spec].act[i],lv:w.lv,mult:1}),SKILLS:()=>w.SPECS[P.spec].act,skLv:()=>w.lv,kdCastReach:()=>0,kdBodyRadius:()=>1,kdMeDown:()=>true,pop(){},landImpact(){},update(){},kdQuickSlots(){return P.quickSlots},log:t=>w.logs.push(t),renderHot(){},qEvent(){},refreshWins(){},save(){},banner(){},kdCiftEl:()=>true,
  kdDalOf:p=>p.warDal==='war_zihin'?'war_zihin':'war_yikim',kdEnsureSpec(p){p.spec=w.kdDalOf(p);p.ss??={};p.ss[p.spec]??={a:w.SPECS[p.spec].act.map(()=>1)}}});
 vm.createContext(w);vm.runInContext(Z.slice(0,Z.indexOf('// Kısayollar:'))+';Object.assign(this,{sec:kdWarDalSec,stats:kdIradeStats,ste:()=>skStat,hesap:()=>calc(),dus:d=>kdMeDown(d)})',w);return w}
test('İki yol ayrı ilerler; geçiş puan, kitap ya da taş üretmez ve eski kayıt kılıç yolunda kalır',()=>{
 const P={cls:'war',lvl:40,sp:7,gold:100,mats:{book_war_yikim_0:3},ss:{war_yikim:{a:[17,9,8,25,4]}},spec:'war_yikim',specInit:1,fx:{},quickSlots:[{kind:'skill',id:4}]},w=oyun(P),once=JSON.stringify([P.sp,P.gold,P.mats]);
 assert.equal(P.spec,'war_yikim');assert.equal(w.sec('war_zihin'),true);assert.deepEqual([...P.ss.war_zihin.a],[1,1,1,1,1]);P.ss.war_zihin.a=[20,1,1,1,1];P.quickSlots=[{kind:'skill',id:2}];
 assert.equal(w.sec('war_yikim'),true);assert.deepEqual([...P.ss.war_yikim.a],[17,9,8,25,4]);assert.equal(P.quickSlots[0].id,4);assert.equal(w.sec('war_zihin'),true);assert.equal(P.ss.war_zihin.a[0],20);assert.equal(P.quickSlots[0].id,2);assert.equal(JSON.stringify([P.sp,P.gold,P.mats]),once)});
test('Savaşta, düelloda, ölüyken ve beceri sırasında yol değişmez',()=>{for(const k of [{lastHurt:98},{dead:true},{kdDuel:{on:true,wait:-1}},{ATK:{on:true}},{castT:.4}]){const w=oyun({cls:'war',lvl:40,ss:{},spec:'war_yikim',fx:{}});Object.assign(w,k);assert.equal(w.sec('war_zihin'),false,JSON.stringify(k));assert.equal(w.logs.length,1)}});
test('Demir İrade savunma verir, yavaşlatır, bitince iz bırakmaz; direnç Grand Master’da başlar ve tam bağışıklık vermez',()=>{
 const P={cls:'war',lvl:40,ss:{},spec:'war_yikim',fx:{irade:{t:10,lv:34}}},w=oyun(P);w.hesap();assert.equal(w.S.def,268);assert.ok(w.S.mspd<0);w.hesap();assert.equal(w.S.def,268);P.fx.irade.t=0;w.hesap();assert.equal(w.S.def,200);assert.equal(w.S.mspd,0);
 assert.equal(w.stats(24).direnc,0);assert.ok(w.stats(25).direnc>0);assert.ok(w.stats(34).direnc<100);for(const l of [1,16,25,34])assert.ok(w.stats(l).cd>w.stats(l).dur)});
test('Beş becerinin her biri kendi klibi, sesi, görünüşü ve simgesiyle hazırdır',()=>{
 const w=oyun({cls:'war',lvl:40,ss:{},spec:'war_yikim',fx:{}}),A=w.SPECS.war_zihin.act,j=json('assets/ui/yetenekler.json'),ses=json('assets/sfx/index.json');assert.deepEqual([...A.map(a=>a.zh)],['irade','sarsinti','yaran','ruh','muhur']);assert.ok(!A.some(a=>a.t==='weaponAura'));
 assert.equal(new Set(A.map(a=>j.idx[a.ic])).size,5);for(const a of A){assert.ok(j.idx[a.ic]>=48,a.ic);assert.ok(X.M[a.zh]);assert.ok(a.d.length>40);assert.ok(Z.includes(` if(ad==='${a.zh}')`),a.zh);assert.ok(new RegExp('\\n '+a.zh+'\\(s').test(Z));for(const f of ses['ce_'+a.zh])assert.ok(existsSync(O('assets/sfx/'+f)))}
 assert.deepEqual([A[1].cd,A[2].cd,A[2].en,A[3].en,A[4].cd],[25,15,7,4,60])});
test('Eski beceri simgelerinin sırası değişmedi',()=>{const j=json('assets/ui/yetenekler.json').idx;assert.equal(Math.max(...Object.entries(j).filter(([k])=>!/^(z(irade|sarsinti|yaran|ruh|muhur)|ay(tilsim|darbe|kukreme|kutsama|yansitma|yardim|sifa|cabuk|saldiri)|simsek(at|cagir|pence)|bs(parmak|donus|cozme|keskin|dehset|zirh))$/.test(k)).map(([,v])=>v)),47)});
test('On dört çift el silahının kendi modeli, adı ve simgesi vardır',()=>{const s=S('game_items.js'),M=[...s.matchAll(/\{cls:'war',type:'silah',tier:(\d+),name:'([^']+)',icon:'(war_cift_t\d+\.webp)',price:(\d+),yay:1\}/g)];assert.equal(M.length,14);assert.equal(new Set(M.map(m=>m[2])).size,14);const b=new Set();
 for(const m of M){assert.ok(existsSync(O('assets/ui/'+m[3])));b.add(statSync(O('assets/silah/war_c'+m[1]+'.glb')).size)}assert.equal(b.size,14)});
test('Çift el silahı yalnız büyük göründüğü için üstün değildir',()=>{const a=/KD_CE=\{iv:([\d.]+).*?dmg:([\d.]+)/.exec(C),r=(a[2]/a[1])/(.93/.53);assert.ok(r>.92&&r<1.03,'oran '+r)});
test('Karede yeni malzeme üretilmez ve etki diğer oyunculara gider',()=>{assert.ok(Z.includes("kdCeFx=kdWrap('cefx',kdCeFx)"));assert.ok(S('game_coop.js').includes("irade:f('irade')"));const k=C.slice(C.indexOf('function kdCiftPoz'),C.indexOf("{const o=kdWeaponRigAfterPose"));assert.ok(!/new THREE\.\w*(Material|Geometry)/.test(k))});

// ---- 234: hareketlerin silüeti, kademe renkleri ve Gök Darbesi'nin kaldırılması ----
const kare=(ad,u,f)=>{const c=L.g.animations.find(a=>a.name==='kd_wsk_ce_'+ad);L.mix.stopAllAction();L.mix.clipAction(c).reset().play();L.mix.setTime(c.duration*u);L.r.updateMatrixWorld(true);return f(n=>X.bone(L.r,n).getWorldPosition(X.bone(L.r,n).position.clone()))};
test('Demir İrade’de iki kol geniş V biçiminde açılır ve en az 0,20 saniye kalır',()=>{for(const u of [.60,.70,.79])kare('irade',u,p=>{const o=(p('LeftArm').y+p('RightArm').y)/2;for(const s of ['Left','Right']){assert.ok(p(s+'Hand').y>o+.18,u+' '+s);assert.ok(Math.abs(p(s+'Hand').x)>.36,u+' '+s)}assert.ok(p('LeftFoot').x-p('RightFoot').x>.45)})});
test('Yer Sarsıntısı’nda diz kalçaya çıkar, ayak vuruş anında yere iner',()=>{const y=kare('sarsinti',.40,p=>[p('LeftFoot').y,p('LeftLeg').y,p('LeftUpLeg').y]);assert.ok(y[0]>.5&&y[1]>y[2]-.05,String(y));assert.ok(kare('sarsinti',.505,p=>p('LeftFoot').y)<.17)});
test('Dağ Yaran’da kalça derine iner, arka bacak uzanır',()=>kare('yaran',.60,p=>{assert.ok(p('Hips').y<.62,'kalça '+p('Hips').y);assert.ok(p('LeftFoot').z-p('RightFoot').z>.85)}));
test('Hiçbir eklem iki örnek arasında kırılmaz',()=>{for(const n of ['irade','sarsinti','yaran','ruh','muhur']){const c=L.g.animations.find(a=>a.name==='kd_wsk_ce_'+n);for(const t of c.tracks)if(/quaternion/.test(t.name)&&!/Leg|Foot/.test(t.name))for(let i=4;i<t.values.length;i+=4){let d=0;for(let j=0;j<4;j++)d+=t.values[i+j]*t.values[i-4+j];assert.ok(2*Math.acos(Math.min(1,Math.abs(d)))*57.3<40,n+' '+t.name+' '+i/4)}}});
test('Gök Darbesi’nden iz kalmadı',()=>{for(const t of [Z,C,S('game_hud.js'),S('game_coop.js')])assert.ok(!/gokdarbesi|zgok|ce_gok|kd_bekci/.test(t));assert.ok(!('zgok' in json('assets/ui/yetenekler.json').idx));assert.ok(!json('assets/sfx/index.json').ce_gok);assert.ok(!('gok' in X.M))});
const spec=S('game_spec.js'),goc=new Function("const KD_GRAND_STONE='grandstone';"+spec.slice(spec.indexOf('const KD_ZIHIN_MAP'),spec.indexOf('// Ninja iki daldan'))+'return kdZihinBes')();
test('Eski kayıtta Gök Darbesi’nin puanı, kitabı ve taşı iade edilir; öbür beceriler ve kısayollar kaymaz',()=>{
 const P={cls:'war',warDal:'war_zihin',sp:3,mats:{book_war_zihin_2:4,book_war_zihin_3:2,book_war_zihin_4:1,book_war_zihin_5:7,grandstone:1},depotStacks:{mats:{book_war_zihin_5:2}},ss:{war_yikim:{a:[17,9,8,25,4]},war_zihin:{a:[34,17,27,12,20,9]}},quickSlots:[{kind:'skill',id:0},{kind:'skill',id:2},{kind:'skill',id:5},{kind:'pot',id:'hp'},null],warQuick:{war_yikim:[{kind:'skill',id:4}]},warCd:{war_zihin:{t:1,c:[1,2,3,4,5,6]}}};goc(P);
 assert.deepEqual(P.ss.war_zihin.a,[34,17,12,20,9]);assert.deepEqual(P.ss.war_yikim.a,[17,9,8,25,4]);assert.equal(P.sp,3+15);assert.equal(P.mats.grandstone,1+2);assert.deepEqual([2,3,4,5].map(i=>P.mats['book_war_zihin_'+i]),[4+2+9,1,7,undefined]);assert.equal(P.depotStacks.mats.book_war_zihin_4,2);
 assert.deepEqual(P.quickSlots,[{kind:'skill',id:0},null,{kind:'skill',id:4},{kind:'pot',id:'hp'},null]);assert.equal(P.warQuick.war_yikim[0].id,4);assert.deepEqual(P.warCd.war_zihin.c,[1,2,4,5,6]);const bir=JSON.stringify(P);goc(P);assert.equal(JSON.stringify(P),bir)});
test('Kılıç yolundaki ve öbür sınıflardaki kayda dokunulmaz',()=>{const P={cls:'war',sp:1,ss:{war_yikim:{a:[1,2,3,4,5]}},quickSlots:[{kind:'skill',id:4}]};goc(P);assert.deepEqual([P.sp,P.ss.war_yikim.a,P.quickSlots[0].id],[1,[1,2,3,4,5],4]);const N={cls:'nin',ss:{}};goc(N);assert.ok(!('kdZihinRev' in N))});
test('Beş zihinsel beceri Üç Yönlü Kesme ile aynı renk ve güç eşiklerini kullanır',()=>{
 const fx=S('game_skill_vfx.js'),war=S('game_savasci.js');
 const art=fx.slice(fx.indexOf('const KD_SKILL_RANK_ART='),fx.indexOf('// Unranked'));
 const levels=war.slice(war.indexOf('const KD_SAVAS_KADEME='),war.indexOf('const KD_SAVAS_AYAR='));
 const zh=Z.slice(Z.indexOf('const KD_ZH_SIRA='),Z.indexOf('const KD_ZH_BAS='));
 const [rank,get,names]=new Function(art+levels+zh+';return [kdSkillRank,kdZhRenk,KD_ZH_SIRA]')();
 assert.deepEqual(names,['irade','sarsinti','yaran','ruh','muhur']);
 for(const [lv,i] of [[1,0],[15,0],[16,1],[24,1],[25,2],[33,2],[34,3]]){
  const r=rank(lv),p=get(lv);
  assert.equal(p.i,i);assert.deepEqual(p.r.slice(0,3),[r.core,r.base,r.hi]);
  assert.deepEqual(p.r2,[r.base,r.core]);assert.equal(p.k.guc,r.power);assert.equal(p.life,r.life);assert.equal(p.k.boy,Math.min(1.45,r.size));
  assert.equal(p,get(lv));
 }
 assert.ok(Z.includes('KD_ZH_PATLA=[[.05,0],[.47,.13],[.89,.26]]'))
});
