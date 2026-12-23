const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const oku=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const rpg=oku('src/game_rpg.js'),pen=oku('src/game_pencere.js'),sav=oku('src/zindan_savas.js'),ses=oku('src/game_ses.js');
const P={mats:{},eq:{},inv:[]};
const g=Function('MATDEF','P','SLOTS',rpg.slice(rpg.indexOf('const KD_GEM='),rpg.indexOf('function kdGemPut'))+pen.slice(pen.indexOf('const kdTasGiyili'),pen.indexOf('function kdTasPencere'))+'return {kdTasNeden,kdTasSonra}')({},P,['silah','zirh']);
test('ruh taşı: giyili eşyaya, yanlış türe, dolu yuvaya basılmaz; önizleme eşyayı değiştirmez',()=>{
 const k={type:'silah',s:['gem_avci_2']};P.mats={gem_avci_1:1,gem_avci_3:1,gem_bey_0:1,gem_yasam_0:1};
 assert.equal(g.kdTasNeden(k,'gem_bey_0'),'');assert.match(g.kdTasNeden(k,'gem_yasam_0'),/zırha/);assert.match(g.kdTasNeden(k,'gem_avci_1'),/zaten/);assert.equal(g.kdTasNeden(k,'gem_avci_3'),'');assert.match(g.kdTasNeden(k,'gem_keskin_0'),/çantanda yok/);
 assert.deepEqual(g.kdTasSonra(k,'gem_bey_0').s,['gem_avci_2','gem_bey_0']);assert.deepEqual(g.kdTasSonra(k,'gem_avci_3').s,['gem_avci_3']);assert.deepEqual(k.s,['gem_avci_2']);
 P.eq.silah=k;assert.match(g.kdTasNeden(k,'gem_bey_0'),/Giyili/);P.eq={};
 k.s=['gem_avci_0','gem_keskin_0','gem_delici_0'];assert.match(g.kdTasNeden(k,'gem_bey_0'),/dolu/);
});
test('kraliçe canını 10 saniyede bir %1 ya da %2 yeniler, eve dönünce dolmaz',()=>{
 const f=Function('kdTogether','kdDrives','d2','pop','H','fmt',sav.slice(sav.indexOf('const KR_CAN='),sav.indexOf('// Odadan uzaklaşınca'))+'return znKraliceCan')(()=>false,()=>true,()=>99,()=>{},()=>0,String);
 const e={hp:1000,maxhp:10000,state:'chase'};for(let i=0;i<99;i++)f(e,.1);assert.equal(e.hp,1000);for(let i=0;i<3;i++)f(e,.1);assert.equal(e.hp,1100);
 e.state='idle';for(let i=0;i<101;i++)f(e,.1);assert.equal(e.hp,1300);e.hp=9950;for(let i=0;i<101;i++)f(e,.1);assert.equal(e.hp,10000);
 assert.match(sav,/if\(!kr\)e\.hp=e\.maxhp/);
});
test('her canavar türüne ses ailesi, her ses kategorisine dosya',()=>{
 const t=Function('cfgOf',ses.slice(ses.indexOf('function kdSesTuru'),ses.indexOf('let kdMobSesT'))+'return kdSesTuru')(e=>e);
 assert.equal(t({model:'kd_grey_wolf'}),'sv_kedi');assert.equal(t({model:'zn_yavru',type:'zn_yavru',quad:true}),'sv_orum');assert.equal(t({model:'red_stag',quad:true}),'sv_ot');assert.equal(t({name:'Yayla Karacası',model:'kd_lynx'}),'sv_ot');assert.equal(t({kind:'stone'}),'');
 const idx=JSON.parse(oku('../oyun/assets/sfx/index.json'));for(const c of ['nida_e','nida_eb','nida_k','nida_kb','aci_e','aci_k','sv_kedi','sv_ot','sv_orum','sv_olu','sv_darbe'])for(const f of idx[c])assert.ok(fs.statSync(path.join(__dirname,'../../oyun/assets/sfx',f)).size>1500,f);
 assert.ok(!/monsterHitSnd=function[^\n]*createOscillator/.test(ses));
});
