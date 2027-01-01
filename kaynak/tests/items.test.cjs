// Game-item module test with mock DOM and game state; does not exercise WebGL.
const fs=require('fs'), vm=require('vm'), assert=require('node:assert/strict'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../src/game_items.js'),'utf8')+';function kdStBul(id){return kdStacks().find(x=>x.id===id)||null}function blkYiginlar(){return []}';
const els={};const $=id=>els[id]||=( {innerHTML:'',hidden:false,scrollTop:0,prepend(){},textContent:''});
const P={gold:3000,pot:20,mats:{pot_mp_s:2,book0:1,chest_alkarisi:1,book_test_0:1,claw:3},cry:{ice_1:2},inv:[],eq:{}};
const p={hp_m:{n:'Orta',price:120},hp_l:{n:'Büyük',price:320},mp_s:{n:'MP',price:90},mp_l:{n:'MP büyük',price:260},town:{n:'Dönüş',price:150,scroll:'town'}};
const MATDEF={book0:{n:'Beceri Parşömeni',scroll:1},book_test_0:{n:'Beceri Kitabı',book:0},chest_alkarisi:{n:'Alkarısı Sandığı',chest:'alkarisi'},claw:{n:'Pençe'}};
for(const [k,v] of Object.entries(p))MATDEF['pot_'+k]={n:v.n,c:'#fff',d:'İksir',pot:k};
const SLOTS=['silah','zirh','kask','ayak','kolye'];const TYPES=Object.fromEntries(SLOTS.map(s=>[s,{tiers:['Bir','İki','Üç','Dört'],base:[5,10,15,20],sl:'Güç'}]));
TYPES.kanat={tiers:['Kızıl','Şimşek','Göksel'],base:[0,0,0],sl:'Kozmetik'};
const state={KD_PLAYABLE_CLASSES:['war','mag','spi','nin'],KD_DUSME_LV:60,KD_TIER_LV:[1,8,15,20,25,30,35,40,45,50,55,60,65,70],KD_WING_TYPES:[{id:'wings_crimson',name:'Kızıl',col:'#fff'},{id:'wings_lightning',name:'Şimşek',col:'#fff'},{id:'wings_feather',name:'Göksel',col:'#fff'}],P,POT_DEF:p,MATDEF,SLOTS,TYPES,SHOPW:[{t:0,price:300},{t:1,price:1500}],INV_N:180,MOUNTS:{},kdIsBowClass:()=>false,SHOPF:'',sysKind:'shop',dead:false,CRY:{ice:{c:'#fff'}},QUEST_DEF:[2,4,7,8].map(n=>({id:'q'+n,lvl:n})), $,document:{createElement:()=>({}),addEventListener(){}},fmt:String,esc:String,
 started:true,SKILLS:()=>[{n:'Ateş',ic:'fire'}],skOpen:()=>true,skLv:()=>16,kdRankClass:()=> ' kd-rank-m',kdBecBilgi:()=>'bilgi',kdRankBadge:()=>'<span class="kd-rank-mark">M1</span>',icoPos:()=>'',skill:i=>state.usedSkill=i,usePot:k=>state.usedPot=k,itemName:it=>it.type,renderHot(){},renderInv(){},renderSysBody(){},openSys(){},NPC_OPEN_ID:()=>'',cryName:()=> 'Buz Kristali',nearNpc:()=>true, invFree:()=>64-P.inv.length, makeItem:(type,l)=>({type,tier:l/7}), potion(){P.pot--},log(){},tone(){},refreshWins(){},save(){state.saves++},saves:0};
vm.createContext(state);vm.runInContext(src,state);
const run=expr=>vm.runInContext(expr,state);
assert.equal(run('kdStacks().length'),7);
assert.match(run("kdMatIcon('chest_alkarisi')"),/--kx:100%;--ky:40%/);
assert.match(run("kdMatIcon('book_test_0')"),/--kx:40%;--ky:40%/);
assert.match(run("kdMatIcon('pot_mp_s')"),/--kx:60%;--ky:0%/);
// Tüccar iksir, binek ve kanat; zırhçı zırh ve takı; silahçı silah satar.
assert.deepEqual(Array.from(new Set(run('kdShopRows().map(r=>r.row)'))),['tezgah','pot','scroll','wing']);
run("kdShopTab='al';kdShopQty=10;kdBuy('pot:mp_s');kdBuy('hp')");assert.equal(P.mats.pot_mp_s,12);assert.equal(P.pot,30);assert.equal(P.gold,1700);P.pot=20;P.mats.pot_mp_s=2;P.gold=3000;
run("kdShopQty=1;kdBuy('gear:zirh:0:war')");assert.equal(P.inv.length,0);assert.equal(P.gold,3000);
state.SHOPF='a';P.cls='war';
assert.deepEqual(Array.from(new Set(run('kdCatalog().gear.map(r=>r.type)'))),SLOTS.slice(1));
run("kdBuy('gear:zirh:0:war')");assert.equal(P.inv[0].type,'zirh');assert.equal(P.gold,2760);
run("kdBuy('gear:zirh:1:war')");assert.equal(P.gold,1360);run("kdBuy('gear:silah:0:war')");assert.equal(P.gold,1360);state.SHOPF='w';
run("kdBuy('gear:silah:0:war')");assert.equal(P.gold,1060);
run("kdBuy('gear:silah:1:war')");assert.equal(P.gold,1060,'para yetmezse alınmaz');
assert.deepEqual(Array.from(new Set(run('kdCatalog().gear.map(r=>r.type)'))),['silah']);
assert.equal(run('kdCatalog().wings.length'),0);
state.SHOPF='a';state.nearNpc=()=>false;run("kdBuy('gear:ayak:0')");assert.equal(P.gold,1060);state.nearNpc=()=>true;
run("kdShopTab='sat';kdBuy('gear:ayak:0')");assert.equal(P.gold,1060,'Sat açıkken alınmaz');
// Değerli eşya sorulmadan satılmaz.
state.sellPrice=()=>60;P.inv[0].plus=5;let kac=P.inv.length;run('kdSellClick(0)');assert.equal(P.inv.length,kac);run('kdSellClick(0)');assert.equal(P.inv.length,kac-1);assert.equal(P.gold,1120);
run('renderInv()');assert.match(els['#grid'].innerHTML,/Alkarısı Sandığı/);assert.match(els['#grid'].innerHTML,/Beceri Kitabı/);assert.match(els['#grid'].innerHTML,/Buz Kristali/);assert.match(els['#grid'].innerHTML,/Can İksiri/);
run("kdSelected='chest_alkarisi';renderInv()");assert.match(els['#grid'].innerHTML,/on" data-kd-stack="chest_alkarisi"/);assert.equal(els['#mats']?.innerHTML||'','','çantanın altında sabit bilgi paneli yok');
run('renderInv()');assert.match(els['#grid'].innerHTML,/SP İksiri/);assert.doesNotMatch(els['#kdBagNav'].innerHTML,/data-kd-bag=/);assert.equal(els['#kdBagNav'].innerHTML.match(/data-kd-page=/g).length,4);
state.SHOPF='';P.gold=260;run("kdShopTab='al';kdRenderShop()");assert.match(els['#sysBd'].innerHTML,/data-kd-buy="wing:0"/);assert.match(els['#sysBd'].innerHTML,/pot:mp_s/);assert.doesNotMatch(els['#sysBd'].innerHTML,/gear:zirh/);
assert.deepEqual(Array.from(run("QUEST_DEF.map(q=>q.lvl)")),[5,10,10,12,12,16,18,20]);
console.log('PASS: icon routing, unified inventory and counts, chest action, market stock separation, equipment prices, funds and distance checks, level 1–20 quest order.');
assert.match(run('kdSprite(51)'),/items-atlas2\.webp/);
assert.doesNotMatch(run('kdSprite(0)'),/<img/);
assert.match(run('kdSprite(0)'),/background-size:600% 600%/);
state.SHOPF='';run("kdShopTab='al';kdShopQty=50;kdBuy('wing:2')");assert.equal(P.inv.at(-1).type,'kanat');assert.equal(P.inv.at(-1).tier,2);assert.equal(P.gold,160);assert.match(run("kdItemIcon(P.inv.at(-1))"),/wing_icon_2/);
state.sysKind='depot';state.nearNpc=()=>true;
const held=P.inv[0];P.depot=[{type:'silah',tier:1,plus:4,u:987}];const stored=P.depot[0];
assert.equal(run("kdDepotTransfer('bag','0','gear','all')"),true);
assert.equal(P.depot[1],held);
assert.equal(run("kdDepotTransfer('depot','0','gear','all')"),true);
assert.ok(P.inv.includes(stored));assert.equal(P.depot.length,1);
let hp=P.pot;assert.equal(run("kdDepotTransfer('bag','hp','stack','10')"),true);
assert.equal(P.pot,hp-10);assert.equal(P.depotStacks.pot,10);
assert.equal(run("kdDepotTransfer('depot','hp','stack','all')"),true);assert.equal(P.pot,hp);
assert.equal(P.depotStacks.pot,0);
const mats=P.mats.claw;assert.equal(run("kdDepotTransfer('bag','claw','stack',1)"),true);
assert.equal(P.mats.claw,mats-1);assert.equal(P.depotStacks.mats.claw,1);
assert.equal(run("kdDepotTransfer('bag','cry:ice_1','stack','all')"),true);assert.equal(P.depotStacks.cry.ice_1,2);assert.equal(P.cry.ice_1,0);
assert.equal(run("kdDepotTransfer('depot','not-an-item','stack','all')"),false);
assert.equal(run("kdDepotTransfer('depot','1e9','gear','all')"),false);
state.nearNpc=()=>false;assert.equal(run("kdDepotTransfer('depot','claw','stack','all')"),false);
state.nearNpc=()=>true;P.depot=Array.from({length:80},()=>stored);const old=P.inv.length;
assert.equal(run("kdDepotTransfer('bag','0','gear','all')"),false);assert.equal(P.inv.length,old);
state.sysKind='shop';assert.equal(run("kdDepotTransfer('depot','0','gear','all')"),false);
state.SHOPF='w';run("kdShopTab='al';kdShopQty=1");let gold=P.gold;run("kdBuy('hp')");assert.equal(P.gold,gold);
console.log('PASS: portrait atlas image crops, storage legacy items, stack conservation, capacity, proximity and specialty vendor restrictions.');

assert.equal(run('kdQuickSlots().length'),10);
assert.equal(run('kdQuickSlots()[9].id'),'hp');
assert.equal(run("kdQuickAssign(4,{kind:'pot',id:'pot_mp_s'})"),true);
assert.equal(run("kdQuickAssign(5,{kind:'skill',id:0})"),true);
assert.equal(run("kdQuickAssign(9,{kind:'skill',id:0},5)"),true);
assert.equal(run("kdQuickSlots()[5].id"),'hp');
assert.equal(run("kdQuickSlots()[9].kind"),'skill');
assert.equal(run("kdQuickAssign(6,{kind:'pot',id:'pot_town'})"),false);
assert.equal(run("kdQuickUse(4)"),'mp_s');assert.equal(state.usedPot,'mp_s');
assert.equal(run("kdQuickUse(9)"),true);assert.equal(state.usedSkill,0);
assert.equal(run("kdQuickAssign(9,null)"),true);
assert.equal(run("kdQuickSlots()[9]"),null);
run("kdRenderQuick()");assert.match(els['#kslots'].innerHTML,/data-qslot="8"/);assert.match(els['#kslots'].innerHTML,/kd-rank-mark">M1/);
console.log('PASS: saved 10 shortcuts, moving/swapping and clearing, pot/skill activation, invalid scroll rejection.');
// Execute the production consumption and equip functions in a small isolated game state.
const pre=fs.readFileSync(path.join(__dirname,'../base_pre.js'),'utf8');
const hpCode=pre.slice(pre.indexOf('function potion(){'),pre.indexOf('\nconst mountSoon'));
const potCode=pre.slice(pre.indexOf('function usePot(k)'),pre.indexOf('function tickFx'));
const equipCode=pre.slice(pre.indexOf('function equipSel(){'),pre.indexOf('const W=$(\'#wInv\')'));
const hero={hp:100,mp:100,pot:3,mats:{pot_hp_m:2,pot_mp_s:2},inv:[{type:'silah',u:1}],eq:{silah:{type:'silah',u:2}}};
const hctx=vm.createContext({kdNoPot:()=>false,P:hero,S:{hp:100,mp:100},POT_DEF:{hp_m:{heal:.5,cd:1},mp_s:{mana:.4,cd:1}},dead:false,potCd:0,pcd2:0,log(){},pop(){},tone(){},fmt:String,save(){},refreshWins(){},calc(){},SLOTS:['silah'],INV_N:64,sel:{src:'inv',i:0},getSel(){return hctx.sel.src==='inv'?hero.inv[hctx.sel.i]:hero.eq[hctx.sel.slot]}});
vm.runInContext(hpCode+'\n'+potCode+'\n'+equipCode,hctx);
vm.runInContext("potion();usePot('hp_m');usePot('mp_s')",hctx);
assert.deepEqual([hero.pot,hero.mats.pot_hp_m,hero.mats.pot_mp_s],[3,2,2]);
hero.hp=50;vm.runInContext('potion()',hctx);assert.equal(hero.hp,85);assert.equal(hero.pot,2);
hero.mp=50;vm.runInContext("potCd=0;usePot('mp_s')",hctx);assert.equal(hero.mp,90);assert.equal(hero.mats.pot_mp_s,1);
vm.runInContext('equipSel()',hctx);assert.equal(hero.eq.silah.u,1);assert.equal(hero.inv[0].u,2);
vm.runInContext('equipSel()',hctx);assert.equal(hero.eq.silah,undefined);assert.equal(hero.inv.length,2);
console.log('PASS: full HP/SP pot preservation, actual healing, equipment swaps and unequipping preserve both items.');
// Anatomical inventory: each original equipment slot remains clickable and
// type-checked. No portrait draw or upgrade/enchant/sell buttons in the bag.
const shell=fs.readFileSync(path.join(__dirname,'../shell.html'),'utf8');
const inventory=shell.slice(shell.indexOf('id="wInv"'),shell.indexOf('<style>',shell.indexOf('id="wInv"')));
assert.doesNotMatch(inventory,/id="bSell"|data-w="wUp"|data-w="wEf"/);
assert.match(inventory,/id="bEq"/);
assert.doesNotMatch(run('kdEquipCabinet()'),/kdInvPortrait|<canvas|data-w="wChar"/);
assert.match(run('kdEquipCabinet()'),/class="kd-eq-siluet"/);
for(const s of SLOTS)assert.match(run('kdEquipCabinet()'),new RegExp('data-eq="'+s+'"'));
const css=fs.readFileSync(path.join(__dirname,'../../oyun/ui.css'),'utf8');
assert.doesNotMatch(run('kdEquipCabinet()'),/kd-eq-head|Seviye/);
const css263=fs.readFileSync(path.join(__dirname,'../arayuz.css'),'utf8');for(const [slot,yer] of [['kask','1/2'],['zirh','2/2/4/3'],['silah','2/1/5/2'],['kalkan','2/3'],['ayak','5/2']])assert.ok(css263.includes('#wInv [data-eq='+slot+']{grid-area:'+yer+'}'));
P.inv=[{type:'silah',u:701}];P.eq={silah:{type:'silah',u:702}};state.sel=null;state.getSel=()=>state.sel?.src==='inv'?P.inv[state.sel.i]:P.eq[state.sel?.slot];state.calc=()=>{};vm.runInContext(equipCode,state);
const drop=P.inv[0];assert.equal(run("kdEquipDrop(P.inv[0],'kask')"),false);assert.equal(P.inv[0],drop);assert.equal(P.eq.silah.u,702);
assert.equal(run("kdEquipDrop(P.inv[0],'silah')"),true);assert.equal(P.eq.silah,drop);assert.equal(P.inv[0].u,702);
assert.equal(run("kdEquipDrop({type:'silah'},'silah')"),false);
console.log('PASS: anatomical equipment positions, portrait/action removal, correct-slot drag swaps and wrong-slot rejection.');
// Released class armor and weapon definitions automatically populate the equipment merchant.
state.SHOPF='w';state.sysKind='shop';state.nearNpc=()=>true;state.kdIsBowClass=()=>false;P.lvl=1;
for(const [cls,armor,weapon] of [['war','Bronz Muhafız Zırhı','Demir Kılıç'],['mag','Kara Çırak Zırhı','Çırak Asası'],['spi','Ay Işığı Zırhı','Ay Çanı']]){
 state.SHOPF='a';P.cls=cls;P.gold=1000;P.inv=[];run("kdShopTab='al';kdShopQty=1;kdRenderShop()");
 assert.match(els['#sysBd'].innerHTML,new RegExp(armor));assert.doesNotMatch(els['#sysBd'].innerHTML,new RegExp(weapon));assert.equal(run('kdShopRows()[0].gearClass'),cls);assert.match(els['#sysBd'].innerHTML,new RegExp(cls+'_zirh_t0.webp'));
 run("kdBuy('gear:zirh:0:"+cls+"')");state.SHOPF='w';run("kdRenderShop()");
 assert.match(els['#sysBd'].innerHTML,new RegExp(weapon));assert.doesNotMatch(els['#sysBd'].innerHTML,new RegExp(armor));
 run("kdBuy('gear:silah:0:"+cls+"')");
 assert.deepEqual(P.inv.map(it=>it.gearClass),[cls,cls]);assert.equal(P.gold,460);
 assert.ok(run('kdGearAllowed(P.inv[0])'));assert.ok(!run("kdGearAllowed({type:'zirh',tier:0,gearClass:'asn'})"));
}
console.log('PASS: class-based starter stock, real armor icons, correct item identity and purchase prices.');
// A full legacy bag must still expose all original indices and all stack types.
{
 const before=P.inv, fish=state.blkYiginlar;
 state.blkYiginlar=()=>[{id:'blk:fish',name:'Balık',count:2,group:'balik',art:()=>''}];
 P.inv=[];
 run('kdBagPage=0;renderInv()');
 assert.match(els['#grid'].innerHTML,/data-kd-stack="blk:fish"/);
 assert.equal((els['#grid'].innerHTML.match(/kd-bag-cell/g)||[]).length,50);
 P.inv=Array.from({length:180},()=>({type:'silah',tier:0,plus:0,r:0,b:[],gearClass:'war'}));
 const found=[];
 for(let i=0;i<4;i++){
  run('kdBagPage='+i+';renderInv()');
  assert.equal(els['#kdBagNav'].innerHTML.match(/data-kd-page=/g).length,4);
  const html=els['#grid'].innerHTML;
  assert.ok(/grid-area:\d+\/\d+\/span 2/.test(html));
  found.push(...Array.from(html.matchAll(/data-i="(\d+)"/g),m=>Number(m[1])));
 }
 assert.deepEqual(found,Array.from({length:180},(_,i)=>i));
 P.inv=before;state.blkYiginlar=fish;run('kdBagPage=0');
}
