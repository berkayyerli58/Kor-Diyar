const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),{test}=require('node:test');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const mod=read('src/game_interface.js'),hud=read('src/game_hud.js'),items=read('src/game_items.js'),pre=read('base_pre.js'),shell=read('shell.html'),css=read('../oyun/ui.css');
const c=vm.createContext({fmtTR:n=>Math.round(n).toLocaleString('tr-TR')});vm.runInContext(mod,c);
const frame=(...args)=>vm.runInContext('kdExperienceFrame',c)(...args);
test('orb fills from real TP, remains between 0 and 100%, and has no effect on progression',()=>{
 const hero={};let a=frame(null,5,20,100,.05,hero);assert.equal(a.fill,.2);
 for(let i=0;i<30;i++)a=frame(a,5,75,100,.05,hero);
 assert.ok(Math.abs(a.fill-.75)<.001);assert.equal(a.level,5);
 assert.equal(frame(null,1,-12,100,.05,hero).fill,0);
 assert.equal(frame(null,1,999,100,.05,hero).fill,1);
 assert.equal(frame(null,100,0,100,.05,hero).fill,1);
});
test('level-up fills to the rim, empties and resumes remainder, character changes reset',()=>{
 const hero={};let a=frame(null,4,90,100,.05,hero);
 let sawFull=false,sawReset=false;
 for(let i=0;i<42;i++){a=frame(a,5,30,150,.05,hero);if(a.fill===1)sawFull=true;if(a.fill===0)sawReset=true;assert.ok(a.fill>=0&&a.fill<=1)}
 assert.ok(sawFull&&sawReset);assert.ok(Math.abs(a.fill-.2)<.001);assert.equal(a.level,5);assert.equal(a.flash,0);
 assert.equal(frame(a,1,5,100,.05,{}).fill,.05);assert.equal(frame(a,3,10,100,.05,hero).fill,.1);
});
test('new interface reflects genuine player stats and respects max level',()=>{
 const fn=vm.runInContext('kdCharacterValues',c);const a=fn({hp:50,mp:20,lvl:10,exp:100,sp:3},{hp:100,mp:40,atk:35,def:40,crit:5,vsmon:12},200);
 assert.equal(a.ratio,.5);assert.deepEqual(Array.from(a.rows[0][1][0]),['Can','50 / 100']);
 assert.deepEqual(Array.from(a.rows[1][1][0]),['Kritik vuruş','%5']);assert.deepEqual(Array.from(a.rows[2][1][0]),['Canavara karşı','%12']);
 assert.equal(fn({hp:1,mp:1,lvl:100,exp:0},{hp:1,mp:1},100).ratio,1);
});
test('existing shortcut order and drag/drop stay unchanged; character panel closes normally',()=>{
 assert.match(hud,/id="kslots"><\/div>\s*<button id="kdKure"/);
 assert.match(css,/repeat\(5,50px\) var\(--kd-gap\) repeat\(5,50px\)/);
 assert.match(css,/#kslots>.k-slot:nth-child\(6\)\{grid-column:7\}/);
 assert.match(items,/const KD_KEYS=\['1','2','3','4','5','6','7','8','Q'\]/);
 assert.match(items,/const el=els\[i\+1\]/);assert.match(items,/KD_PAGE_SIZE=50,KD_BAG_COLUMNS=5,KD_BAG_PAGES=4/);
 assert.match(shell,/id="wChar" hidden/);assert.match(pre,/KeyC:\(\)=>toggleWin\('wChar'\)/);assert.match(pre,/function closeAll\(\).*'wChar'/);
 assert.match(pre,/function renderWin\(id\)\{if\(id==='wChar'\)kdRenderCharacter\(true\)/);
});

test('the same movable sheet hosts stats, skills and paged quests',()=>{
 const els={};
 const el=key=>els[key]??={id:key.slice(1),dataset:{},style:{setProperty(k,v){this[k]=v}},setAttribute(){},hidden:true,scrollTop:0};
 const P={lvl:12,name:'Ada',exp:0,hp:100,mp:20,q:{act:{},done:[]},sp:3,ss:{},mats:{}},j={stats:[5,3,2,10,11,1]};
 const ctx=vm.createContext({KD_GOREV_ESYA:{},kdGorevEsyaAd:()=>'',kdDuelSheet:()=>'',P,S:{atk:25,def:10,hp:100,mp:30},started:true,$:k=>k==='#kpor'?null:el(k),kdJournal:()=>j,need:()=>200,fmtTR:String,esc:String,spec:()=>({n:'Ay Işığı'}),MIC:{},document:{querySelectorAll:()=>[]},renderSk:()=>el('#skBd').innerHTML='beceri',QUEST_DEF:Array.from({length:8},(_,id)=>({id,name:'Av '+id,d:'Yelkor',lvl:1,rw:{exp:15,gold:5}})),starterNext:()=>null,yelkorQuestPaused:()=>false,innerWidth:800,innerHeight:600,calc(){},save(){},refreshWins(){},updHud(){}});
 vm.runInContext(mod,ctx);
 const w=el('#wChar'),body=el('#kdCharBody');
 ctx.kdCharToggle('status');assert.equal(w.hidden,false);assert.match(body.innerHTML,/Kalan 1</);
 const click=dataset=>body.onclick({target:{closest:()=>({dataset})}});
 const vital={dataset:{}},handler=body.onclick;body.querySelector=sel=>sel.includes('hp')?vital:null;
 P.hp=83.27;P.mp=23.1;ctx.kdRenderCharacter();
 assert.equal(body.onclick,handler);assert.equal(vital.textContent,'83 / 100');
 click({stat:'1'});click({stat:'1'});assert.equal(j.stats[1],4);
 assert.match(body.innerHTML,/Kalan 0</);
 assert.match(body.innerHTML,/<dt>VIT<\/dt><dd>4<\/dd>/);
 assert.match(body.innerHTML,/data-stat="1"[^>]*disabled/);
 w.getBoundingClientRect=()=>({width:342,height:442});
 ctx.kdPlaceWindow(w,900,800);assert.equal(w.style.left,'414px');assert.equal(w.style.top,'152px');
 ctx.kdCharToggle('skills');assert.ok(!w.hidden&&body.hidden&&!el('#wSk').hidden);assert.equal(el('#skBd').innerHTML,'beceri');
 ctx.kdCharToggle('quest');assert.ok(!body.hidden&&el('#wSk').hidden);assert.match(body.innerHTML,/Av 0/);
 click({shift:'1'});assert.match(body.innerHTML,/Av 3/);assert.doesNotMatch(body.innerHTML,/Av 0/);
 click({shift:'1'});click({shift:'1'});assert.match(body.innerHTML,/3 \/ 3/);assert.equal(w.style.left,'414px');
 ctx.kdCharToggle('quest');assert.ok(w.hidden);
});

test('title drag captures the pointer, ignores controls and stops on cancel',()=>{
 const listeners={},win={id:'wInv',dataset:{},getBoundingClientRect:()=>({left:70,top:30,width:310,height:420}),style:{setProperty(k,v){this[k]=v}},setAttribute(){},setPointerCapture(id){this.captured=id}};
 const doc={querySelectorAll:()=>[],addEventListener:(n,fn)=>listeners[n]=fn};
 const ctx=vm.createContext({document:doc,window:{addEventListener(){}},ResizeObserver:class{observe(){}},MutationObserver:class{observe(){}},innerWidth:1200,innerHeight:800,requestAnimationFrame:f=>{f();return 0},cancelAnimationFrame(){}});
 win.getBoundingClientRect=()=>({left:parseFloat(win.style.left||70),top:parseFloat(win.style.top||30),width:310,height:420});
 vm.runInContext(mod,ctx);
 const down={pointerId:7,clientX:100,clientY:42,button:0,preventDefault(){},target:{closest:s=>s.includes('button')?null:win}};
 listeners.pointerdown(down);assert.equal(win.captured,7);
 listeners.pointermove({...down,clientX:130,clientY:102,stopPropagation(){}});assert.equal(win.style.transform,'translate3d(30px,60px,0)');assert.equal(win.style.left,'70px');
 listeners.pointercancel(down);assert.equal(win.style.left,'100px');assert.equal(win.style.top,'90px');assert.equal(win.style.transform,'none');listeners.pointermove(down);assert.equal(win.style.left,'100px');
 listeners.pointerdown({...down,pointerId:9,target:{closest:()=>win}});assert.equal(win.captured,7);
});

test('one point updates both combat attributes including fractional percentages and survives a save',()=>{
 const chat=read('src/game_chat.js'),code=chat.slice(chat.indexOf('function kdJournal('),chat.indexOf('let kdRoomEvent='));
 const api=Function(code+'return {kdJournal,kdProgressBonus}')();
 const p={lvl:4},j=api.kdJournal(p);j.stats=[1,1,1,1,1,1];
 const saved=JSON.parse(JSON.stringify(p)),s={hp:80,mp:40,atk:30,def:5,aspd:0,crit:5,pierce:0,reduce:0};
 api.kdProgressBonus(saved,s);
 assert.deepEqual([s.atk,s.def,s.aspd,s.crit,s.pierce,s.reduce,s.hp,s.mp,s.skillp,s.dodge],[31,6,.2,5.15,.03,.05,94,47,.2,.1]);
 const values=c.kdCharacterValues(saved,s,200).rows[1][1].map(r=>r[1]);
 for(const label of ['%0,2','%5,15','%0,03','%0,05','%0,1'])assert.ok(values.includes(label),label);
});
test('portrait HUD shares two live gauges across modes and keeps the separate XP orb',()=>{
 const unit=hud.slice(hud.indexOf('<div id="kpl"'),hud.indexOf('<div id="ktf"'));
 assert.equal(unit.match(/class="k-bar /g).length,2);
 for(const id of ['kpor','khp','khpd','khpt','kmp','kmpt','klv','kfx'])assert.ok(unit.includes('id="'+id+'"'));
 assert.doesNotMatch(unit,/kxp|kd-exp-orb|kdKure/);
 assert.doesNotMatch(css,/\.kd-yeni #kpl \.k-por\s*\{display:none/);
 assert.match(hud,/kdHudFaces\.get\(c\)/);
});
