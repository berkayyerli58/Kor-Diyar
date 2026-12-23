// Karanlık Ağ Zindanı: bölge ayrımı, yürünebilirlik, yuvalar, ortak can tablosu ve varlıklar.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),test=require('node:test');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),oyun=f=>path.join(root,'../oyun/assets/zindan',f);
const yapi=read('src/zindan_yapi.js'),g=read('src/game_zindan.js');
const Z=new Function(yapi.slice(yapi.indexOf('const ZN_ODA='),yapi.indexOf('/* ---------------- parçalar'))+g.slice(g.indexOf('const ZN_MOBS='),g.indexOf('const ZN_SLOTS='))+';return {ZN_ODA,ZN_MOBS,ZN_YUVA,znWalk,znYer,ZN_KOPRU}')();
const navRegion=new Function('const YELKOR_WALK_LIMIT=620;'+read('src/navigation.js').match(/function navRegion[\s\S]*?\n}/)[0]+';return navRegion')();
const {makeRoom}=require('../../oyun/sohbet.js');
test('zindan ayrı bölgedir, diğer haritalarla karışmaz',()=>{assert.equal(navRegion(4000,60),'zindan');assert.equal(navRegion(4000,90),'');assert.equal(navRegion(2000,345),'sakura');assert.equal(navRegion(0,0),'yelkor')});
test('girişten kızıl odaya yürünür, zehre girilmez',()=>{
 const S=.5,k=(x,z)=>x+','+z,seen=new Set([k(0,60)]),q=[[0,60]];while(q.length){const [x,z]=q.pop();for(const [a,b] of [[S,0],[-S,0],[0,S],[0,-S]]){const n=[x+a,z+b];if(seen.has(k(...n))||!Z.znWalk(...n))continue;seen.add(k(...n));q.push(n)}}
 for(const o of [[0,40],[0,0],[0,-20]])assert.ok(seen.has(k(...o)),o.join());
 for(const [id,L] of Z.ZN_YUVA)for(const [t,x,z] of L){assert.ok(Z.znWalk(x,z),id+' '+t);assert.ok(seen.has(k(Math.round(x*2)/2,Math.round(z*2)/2)),id+' ulaşılmıyor')}
 assert.ok(!Z.znWalk(3.5,-2));assert.ok(!Z.znWalk(-18,33));assert.ok(!Z.znWalk(30,0));assert.equal(Z.znYer(0,28),.22);assert.equal(Z.znYer(10,40),0)});
test('oda ile istemci aynı canı kullanır; ölüm herkese geçer',()=>{
 let t=1e6;const {handle}=makeRoom(()=>t),pose=x=>({x:4000+x,z:20,face:0,cls:'war',lvl:30});
 const M=new Map(Z.ZN_MOBS.map(m=>[m[0],m]));const a=handle({op:'join',name:'Bir',pose:pose(0)});assert.ok(a.token);
 for(const [k,L] of Z.ZN_YUVA)L.forEach(([id,x,z],i)=>{const l=M.get(id)[2],hp=Math.round(Math.round(70+26*l+4.2*l*l)*(id==='kraliyet'?3.2:1)),p={...pose(x),z},key='zn'+k+'_'+i;t+=4000;const r=handle({op:'poll',token:a.token,pose:p,hits:[{key,x:4000+x,z,damage:1}]});assert.ok(r.world,JSON.stringify(r).slice(0,200));const f=r.world.state.find(f=>f.key===key);assert.ok(f,key);assert.equal(f.hp,hp-1,key)});
 t+=2000;const p=pose(-6);const hit=n=>handle({op:'poll',token:a.token,pose:p,hits:[{key:'zna1_1',x:3994,z:16,damage:n}]});for(let i=0;i<3;i++){t+=300;hit(5000)}t+=300;
 const b=handle({op:'join',name:'Iki',pose:p}),r=handle({op:'poll',token:b.token,pose:p});assert.equal(r.world.state.find(f=>f.key==='zna1_1').hp,0)});
test('varlıklar depoda ve altı ayrı gövde var',()=>{for(const n of ['duvar','doseme','tas','kusak','muhur','ipek'])for(const k of ['diff','nor','arm'])assert.ok(fs.statSync(oyun(n+'_'+k+'.webp')).size>1e4);
 const s=new Set();for(const m of Z.ZN_MOBS){const b=fs.readFileSync(oyun('orumcek_'+m[3]+'.glb')),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));assert.equal(j.skins[0].joints.length,36);s.add(JSON.stringify(j.accessors[0].min.concat(j.accessors[0].max)))}assert.equal(s.size,6)});
