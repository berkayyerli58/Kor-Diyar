require('./denge-ortak.cjs');// Karanlık Ağ Zindanı: bölge ayrımı, yürünebilirlik, yuvalar, ortak can tablosu ve varlıklar.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),test=require('node:test');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),oyun=f=>path.join(root,'../oyun/assets/zindan',f);
const yapi=read('src/zindan_yapi.js'),g=read('src/game_zindan.js');
const Z=new Function(yapi.slice(yapi.indexOf('const ZN_W='),yapi.indexOf('/* ---------------- parçalar'))+yapi.match(/const ZN_YER0=.*\n/)[0]+g.slice(g.indexOf('const ZN_MOBS='),g.indexOf('const ZN_SLOTS='))+';return {ZN_ODA,ZN_KOR,ZN_MOBS,znYuvalar,znWalk,znYer}')(),YUVA=Z.znYuvalar();
const navRegion=new Function('const YELKOR_WALK_LIMIT=620;'+read('src/navigation.js').match(/function navRegion[\s\S]*?\n}/)[0]+';return navRegion')();
const {makeRoom}=require('../../oyun/sohbet.js');
test('zindan ayrı bölgedir, diğer haritalarla karışmaz',()=>{assert.equal(navRegion(4000,40),'zindan');assert.equal(navRegion(4000,90),'');assert.equal(navRegion(2000,345),'sakura');assert.equal(navRegion(0,0),'yelkor')});
test('on oda birbirine bağlı, zehre girilmez, her yuvaya yürünür',()=>{
 assert.equal(Z.ZN_ODA.length,11);for(const o of Z.ZN_ODA.slice(1))assert.equal(o.r[1]-o.r[0],56);
 const S=.5,k=(x,z)=>x+','+z,seen=new Set([k(0,40)]),q=[[0,40]];while(q.length){const [x,z]=q.pop();for(const [a,b] of [[S,0],[-S,0],[0,S],[0,-S]]){const n=[x+a,z+b];if(seen.has(k(...n))||!Z.znWalk(...n))continue;seen.add(k(...n));q.push(n)}}
 for(const y of YUVA){assert.ok(Z.znWalk(y.x,y.z),y.id);assert.ok(seen.has(k(Math.round(y.x*2)/2,Math.round(y.z*2)/2)),y.id+' ulaşılmıyor')}
 const zg=Z.ZN_KOR.find(c=>c.zehir&&c.dik);assert.ok(!Z.znWalk(zg.cx+3.5,zg.cz));assert.ok(Z.znWalk(zg.cx,zg.cz));assert.equal(Z.znYer(0,0),.22);assert.equal(Z.znYer(20,0),0)});
test('her odada tek tür var; seviye ve boy büyüyor, sayı oda tablosuyla aynı',()=>{const boy=[];Z.ZN_MOBS.forEach((m,i)=>{const y=YUVA.filter(q=>q.oda===i+1);assert.equal(y.length,m[7],m[1]);assert.ok(y.every(q=>q.mob===m[0]));if(i)assert.ok(m[2]>Z.ZN_MOBS[i-1][2]);
  const b=fs.readFileSync(oyun('orumcek_'+m[0]+'.glb')),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12))),a=j.accessors[0];boy.push((a.max[2]-a.min[2])*m[3]);for(const p of y)for(const r of y)if(p!==r)assert.ok(Math.hypot(p.x-r.x,p.z-r.z)>1.9)});
 for(let i=1;i<10;i++)assert.ok(boy[i]>boy[i-1],'boy '+boy.map(v=>v.toFixed(2)).join(' '))});
test('oda ile istemci aynı canı kullanır; ölüm herkese geçer',()=>{
 let t=1e6;const {handle}=makeRoom(()=>t),pose=(x,z)=>({x:4000+x,z,face:0,cls:'war',lvl:30});let token=null;
 for(const y of YUVA){const l=Z.ZN_MOBS[y.oda-1][2],hp=Math.round(kdDengeCan(kdDn(),l)*(y.oda===10?2.2:1));t+=400;token??=handle({op:'join',name:'Bir',pose:pose(0,0)}).token;const r=handle({op:'poll',token,pose:pose(y.x,y.z),hits:[{key:y.id,x:4000+y.x,z:y.z,damage:1}]});assert.ok(r.world,JSON.stringify(r).slice(0,200));const f=r.world.state.find(f=>f.key===y.id);assert.ok(f,y.id);assert.equal(f.hp,hp-1,y.id)}
 const y=YUVA[0],p=pose(y.x,y.z);for(let i=0;i<4;i++){t+=1500;handle({op:'poll',token,pose:p,hits:[{key:y.id,x:4000+y.x,z:y.z,damage:5000}]})}t+=300;
 const b=handle({op:'join',name:'Iki',pose:p}),r=handle({op:'poll',token:b.token,pose:p});assert.equal(r.world.state.find(f=>f.key===y.id).hp,0)});
test('varlıklar depoda ve on ayrı gövde var',()=>{for(const n of ['duvar','doseme','tas','kusak','muhur','ipek'])for(const k of ['diff','nor','arm'])assert.ok(fs.statSync(oyun(n+'_'+k+'.webp')).size>1e4);
 const s=new Set();for(const m of Z.ZN_MOBS){const b=fs.readFileSync(oyun('orumcek_'+m[0]+'.glb')),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));assert.equal(j.skins[0].joints.length,36);s.add(JSON.stringify(j.accessors[0].min.concat(j.accessors[0].max)))}assert.equal(s.size,10)});
test('Altın Kraliçe: can iki tarafta eşit, yavru anahtarları sınırlı',()=>{let t=1e6;const {handle}=makeRoom(()=>t),pose={x:4000,z:-216,face:0,cls:'war',lvl:50},k=handle({op:'join',name:'Bir',pose}).token;t+=400;
 const r=handle({op:'poll',token:k,pose,hits:['zrq','zrk_0','zrk_5','zrk_6'].map(key=>({key,x:4000,z:-222,damage:1}))}),hp=a=>r.world.state.find(f=>f.key===a)?.hp;
 const H=l=>kdDengeCan(kdDn(),l);assert.equal(hp('zrq'),10*H(50)-1);assert.equal(hp('zrk_0'),H(30)-1);assert.equal(hp('zrk_5'),H(30)-1);assert.equal(hp('zrk_6'),undefined);
 const j=(()=>{const b=fs.readFileSync(oyun('orumcek_kralice.glb'));return JSON.parse(b.subarray(20,20+b.readUInt32LE(12)))})();assert.equal(j.skins[0].joints.length,36)});
