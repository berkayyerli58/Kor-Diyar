// İki oyuncunun gerçek ticaret kodu iki ayrı kutuda çalışır; mesajlar birbirine taşınır.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../src/game_social.js'),'utf8'),kod=src.slice(src.indexOf('const KD_TR_MAX='),src.indexOf('function kdTrCell('));
function taraf(id,gold,inv,mats){
 const P={gold,inv,mats,pot:5,x:0,z:0},kutu=[],store={};let u=100;
 const env={P,kdFast:new Map(),crypto:{randomUUID:()=>'t-'+id+'-'+(++u)},performance:{now:()=>0},localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v},log(){},dead:false,started:true,kdDuel:{},kdRoomUI:null,document:{getElementById:()=>null,body:{append(){}}},
  kdEl:()=>({append(){},remove(){}}),clearMoveState(){},kdNet:{id,on:{},send:(to,m)=>kutu.push([to,JSON.parse(JSON.stringify(m))])},TYPES:{silah:{tiers:['a','b']},zirh:{tiers:['a','b']}},kdInt:(v,a,b)=>Math.max(a,Math.min(b,Math.trunc(+v)||0)),kdGemOf:()=>null,KD_SOCKETS:3,kdOsVar:()=>false,kdOs:()=>0,blkOltaTemiz:()=>null,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),MATDEF:{tas:{n:'Taş'}},INV_N:90,
  kdTagClassGear(){},calc(){},refreshWins(){},renderHot(){},updHud(){},save(){},kdPing(){},setInterval:()=>1,clearInterval(){},setTimeout(){}};
 const f=new Function('env','with(env){let uid=1,sel=null,kdSelected=null;'+kod+';function kdTradeDraw(){}\nreturn{open:kdTradeOpen,edit:kdTradeEdit,ready:kdTradeReady,get t(){return kdTrade}}}')(env);
 return{P,kutu,env,f}}
function kur(){const a=taraf('n1',50000,[{u:1,type:'silah',tier:0,plus:3}],{tas:4}),b=taraf('n2',900,[{u:2,type:'zirh',tier:1,plus:0}],{});
 a.env.kdFast.set('B',{netId:'n2',last:{x:0,z:0}});b.env.kdFast.set('A',{netId:'n1',last:{x:0,z:0}});
 const tasi=()=>{for(let i=0;i<40&&(a.kutu.length||b.kutu.length);i++){for(const [x,y,id,ad] of [[a,b,'n1','A'],[b,a,'n2','B']])for(const [,m] of x.kutu.splice(0))y.env.kdNet.on[m.t]?.(m,{id,name:ad})}};
 a.f.open('B','no','B');b.f.open('A','no','A');tasi();return{a,b,tasi}}
test('akçe, eşya ve malzeme iki tarafta da bir kez el değiştirir',()=>{const {a,b,tasi}=kur();
 a.f.edit(o=>{o.gold=12345;o.it.push(a.P.inv[0]);o.mt.tas=3});tasi();assert.equal(b.f.t.his.gold,12345);b.f.edit(o=>{o.gold=900;o.it.push(b.P.inv[0])});tasi();
 a.f.ready();tasi();assert.equal(a.P.gold,50000,'tek onayla değişmez');b.f.ready();tasi();
 assert.equal(a.P.gold,50000-12345+900);assert.equal(b.P.gold,12345);assert.equal(a.P.gold+b.P.gold,50900,'akçe çoğalmaz');
 assert.deepEqual([a.P.inv.map(i=>i.type),b.P.inv.map(i=>i.type)],[['zirh'],['silah']]);assert.equal(b.P.inv[0].plus,3);assert.deepEqual([a.P.mats.tas,b.P.mats.tas],[1,3]);assert.equal(a.f.t,null);assert.equal(b.f.t,null)});
test('teklif değişince onay düşer; olmayan akçe onaylanamaz',()=>{const {a,b,tasi}=kur();
 a.f.edit(o=>o.gold=100);tasi();b.f.ready();tasi();assert.equal(a.f.t.hisOk,1);a.f.edit(o=>o.gold=1);tasi();assert.equal(b.f.t.ok,0,'miktar düşürülünce karşı onay silinir');
 a.f.edit(o=>o.gold=5000);tasi();a.P.gold=10;a.f.ready();tasi();assert.equal(a.f.t.ok,0);b.f.ready();tasi();assert.equal(b.P.gold,900);assert.equal(a.P.gold,10)});
