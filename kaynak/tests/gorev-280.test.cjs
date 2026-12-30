const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const oku=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),G=oku('src/game_gorev.js'),S=oku('src/game_yelkor_starter.js'),W=oku('src/game_world3.js');
test('tek avda biten öğretici görevler yoktur',()=>{assert.match(W,/const TUT=\[\];/);assert.doesNotMatch(W,/t_kill|İlk canavarını yen/)});
test('at görevi defterde ve takip listesinde her durumda görünür',()=>{
 for(const k of ["id:'at1'","id:'at2'",'kdAtGorevTamam()','kdAtEgitim()'])assert.ok(G.includes(k),k);
 assert.match(G,/renderQT=function[\s\S]*Bozkırın Yol Arkadaşı/)});
test('eski kayıt kaldığı seviyeden sürer, ödül ikinci kez verilmez, göç bir kez çalışır',()=>{
 const c=vm.createContext({});vm.runInContext('const need=()=>100;'+S.slice(S.indexOf('const KD_AV_ZINCIR='),S.indexOf('const STARTER_QUESTS='))+G.slice(G.indexOf('const KD_ESKI_AV'),G.indexOf('{const o=migrateP'))+';this.goc=kdGorevGoc;this.Z=KD_AV_ZINCIR',c);
 const yeni={q:{act:{},done:[]}};c.goc(yeni);assert.deepEqual([...yeni.q.done],[]);
 const orta={q:{act:{ys5:3,at_x:1},done:['ys1','ys2','ys3','ys4','q5']}};c.goc(orta);
 assert.ok(orta.q.done.includes('q5')&&orta.q.act.ys5===undefined&&orta.q.act.at_x===1);
 assert.deepEqual(orta.q.done.filter(i=>/^ys/.test(i)),[...c.Z].filter(q=>q.lvl<8).map(q=>q.id));
 const once=JSON.stringify(orta);c.goc(orta);assert.equal(JSON.stringify(orta),once);
 const son={q:{act:{},done:Array.from({length:13},(_,i)=>'ys'+(i+1))}};c.goc(son);assert.equal(son.q.done.length,c.Z.length)});
