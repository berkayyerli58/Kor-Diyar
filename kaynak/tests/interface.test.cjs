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
 assert.deepEqual(Array.from(a.rows[1][1][0]),['Kritik vuruş','%5']);assert.deepEqual(Array.from(a.rows[2][1][0]),['Canavarlara karşı','%12']);
 assert.equal(fn({hp:1,mp:1,lvl:100,exp:0},{hp:1,mp:1},100).ratio,1);
});
test('existing shortcut order and drag/drop stay unchanged; character panel closes normally',()=>{
 assert.match(hud,/id="kslots"><\/div>\s*<button id="kxp"/);
 assert.match(css,/repeat\(5,50px\) var\(--kd-gap\) repeat\(5,50px\)/);
 assert.match(css,/#kslots>.k-slot:nth-child\(6\)\{grid-column:7\}/);
 assert.match(items,/const KD_KEYS=\['1','2','3','4','5','6','7','8','Q'\]/);
 assert.match(items,/const el=els\[i\+1\]/);assert.match(items,/KD_PAGE_SIZE=30/);
 assert.match(shell,/id="wChar" hidden/);assert.match(pre,/KeyC:\(\)=>toggleWin\('wChar'\)/);assert.match(pre,/function closeAll\(\).*'wChar'/);
 assert.match(pre,/function renderWin\(id\)\{if\(id==='wChar'\)kdRenderCharacter\(true\)/);
});
