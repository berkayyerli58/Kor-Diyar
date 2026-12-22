// Birlikte oynama: ortak can, taş koruyucuları, akış tamponu ve gizli anahtarın depoda olmaması.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),test=require('node:test');
const {makeRoom}=require('../../oyun/sohbet.js'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('Kor koruyucusunun canı iki oyuncuda ortak ve ödül ikisine de yazılır',()=>{
 const {handle}=makeRoom(()=>100),pose={cls:'war',x:2000,z:300,face:0,clip:'idle'},join=n=>{const {token}=handle({op:'join',name:n,pose});return hits=>handle({op:'poll',token,pose,hits:hits||[]}).world.state[0]};
 const a=join('Berkay'),b=join('Kardeş'),h=damage=>[{key:'kg_kor6_1_0',x:2001,z:300,damage,hp:500}];
 assert.equal(a(h(200)).hp,300);assert.equal(b().hp,300);assert.equal(b(h(300)).credit,true);assert.equal(a().credit,true);
 assert.equal(a([{key:'kg_kor9_1_0',x:2001,z:300,damage:5,hp:5}]).key,'kg_kor6_1_0');
});
test('konum akışı kaymadan ara değer üretir, boşlukta ileri uydurmaz',()=>{
 const s=read('src/game_coop.js'),cls=s.slice(s.indexOf('class KDFlow'),s.indexOf('/* ---- oyuncu bağlamı'));let t=1000;
 const F=new Function('kdMs',cls+';return KDFlow')(()=>t),f=new F();
 for(let i=0;i<=10;i++){f.clock(i*50);f.push({ts:i*50,x:i,z:0,f:0})}
 assert.ok(Math.abs(f.at_(225).x-4.5)<1e-9);assert.equal(f.at_(99999).x,10);
 f.push({ts:3000,x:11,z:0,f:0});assert.equal(f.at_(1500).x,10);
});
test('oda anahtarı kaynakta yok; ağ yalnız yerel başlatıcı izin verince açılır',()=>{
 assert.match(read('../baslatici/main.go'),/var roomKey = ""/);assert.match(read('src/game_net.js'),/__kor_oda__/);
});
