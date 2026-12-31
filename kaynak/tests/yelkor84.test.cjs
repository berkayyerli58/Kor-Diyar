require('./denge-ortak.cjs');const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const part=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert.ok(i>=0&&j>i,a);return s.slice(i,j)};
const pre=read('base_pre.js'),sp=read('src/game_spec.js');
test('only the first weapon, 15 red and 10 blue potions and 500 akçe are issued; armour comes from quests and creation preview has no merchant armor',()=>{
 const newPlayer=Function('newItem',part(pre,'function newPlayer','let P=ls')+'return newPlayer')((type,lvl)=>({type,lvl}));
 for(const cls of ['war','mag','spi']){
  const make=Function('newPlayer','kdClassAvailable',part(read('src/game_cls.js'),'function newChar(','function migrateP')+'return newChar')(newPlayer,()=>true);
  const c=make('Ada',cls);assert.deepEqual(c.eq,{silah:{type:'silah',lvl:1,bound:true}});assert.deepEqual(c.inv,[]);assert.deepEqual([c.gold,c.pot,c.mats],[500,15,{pot_mp_s:10}])
 }
 assert.ok(read('src/game_armor.js').includes("menuMode==='create'?null"));
});
test('smith receives the actual inventory item or worn slot, routes distant drops and refuses stale items',()=>{
 const n={id:'demirci',el:{contains:el=>el.label}},it={type:'silah'},other={type:'zirh'},listeners={};
 let near=true,opens=0;
 const c={kdArtisiz:i=>i.type==='kanat'||i.type==='kostum',P:{inv:[other,it],eq:{zirh:other}},dead:false,NPCS:[n],renderer:{domElement:{}},document:{addEventListener:(k,f)=>listeners[k]=f},hoverAt:()=>({kind:'npc',o:n}),nearNpc:()=>near,cmdNpc:n=>c.CMD={n},cancelCmd(){},renderUp:()=>opens++,renderInv(){},$:()=>({}),log(){}};
 vm.runInNewContext(part(read('src/game_world3.js'),'function kdShowForge','new MutationObserver'),c);
 const drop=(d,label=false)=>{c.kdGearDrag=d;listeners.drop({target:label?{label}:c.renderer.domElement,preventDefault(){}})};
 drop({it});assert.equal(c.sel.i,1);drop({slot:'zirh',it:other},true);assert.equal(c.sel.slot,'zirh');assert.equal(opens,2);
 near=false;drop({it});assert.equal(c.CMD.forgeGear.it,it);near=true;c.P.inv.pop();c.kdShowForge(c.CMD.forgeGear);drop({it:{type:'kanat'}});assert.equal(opens,2)
});
test('master and headman dialogs are separate and training requires proximity and level',()=>{
 const c={sysKind:'headman',P:{lvl:4,cls:'spi',name:'Ay'},spec:()=>null,renderSysBody(){},kdEnsureSpec:(p,ok)=>ok?(p.spec='learned'):p.spec,esc:x=>x,SPEC_LV:5,KD_FIXED_SPEC:{spi:'a'},SPECS:{a:{act:[{n:'Kutsama'}]}}};
 const nodes={};c.$=x=>nodes[x]??={};vm.runInNewContext(part(sp,'function kdLesson','document.addEventListener'),c);
 c.renderSysBody();assert.match(nodes['#sysBd'].innerHTML,/1\. Lonca.*2\. Görevler/);
 c.sysKind='master';c.renderSysBody();assert.doesNotMatch(nodes['#sysBd'].innerHTML,/data-kd-village/);
 assert.equal(c.kdLesson(c.P,true),false);c.P.lvl=5;c.renderSysBody();assert.match(nodes['#sysBd'].innerHTML,/Kutsama.*Yeteneklerimi öğren/);
 assert.equal(c.kdLesson(c.P,false),false);assert.equal(c.kdLesson(c.P,true),true);assert.equal(c.kdLesson(c.P,true),false)
});
test('removed screens, raid and second village have no entry points',()=>{
 const shell=read('shell.html'),chat=read('src/game_chat.js');
 assert.doesNotMatch(shell+pre+read('src/game_hud.js'),/wEf|Efsun Masası/);
 assert.doesNotMatch(chat,/kdRaidFrame|kdSiege|kdRewards|kdClaim|Ödüller|Gelişim/);
 assert.doesNotMatch(read('src/game_world2.js')+read('src/game_maps.js')+read('src/game_city3.js'),/Karataş|buildWorld2|V2\./);
 assert.ok(!read('src/game_interface.js').includes('growth'));
});
