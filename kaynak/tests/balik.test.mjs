import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const oku=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'),V=oku('src/balik_veri.js');
const A=new Function(V+';return{BLK,KD_BLK_VARS,BLK_NADIR,BLK_BALIK,BLK_OLTA,BLK_YEMEK,BLK_DEGER,BLK_COP,BLK_MALZEME,BLK_OZEL,blkPaylar,blkBalikSec,blkAgirlik,blkFiyat,blkZaman,blkSans,blkOdulTuru,blkInci,blkOltaYeni,blkOltaTemiz,blkTpVer,blkGelistir,blkHazir,blkGerek,blkYarisma,blkSira,blkBalik}')();
const rnd=(t=>()=>(t=t*16807%2147483647)/2147483647)(77);
test('40 tür, 7 nadirlik; her türün simgesi, yeri ve ağırlık aralığı var',()=>{
 assert.equal(A.BLK_BALIK.length,40);assert.equal(new Set(A.BLK_BALIK.map(b=>b.id)).size,40);assert.equal(new Set(A.BLK_BALIK.map(b=>b.n)).size,7);
 for(const b of A.BLK_BALIK){assert.ok(b.a>0&&b.b>b.a&&b.yer.length,b.id);assert.ok(fs.existsSync(new URL('../../oyun/assets/balik/i_'+b.id+'.webp',import.meta.url)),b.id)}
 for(const id of [...Object.keys(A.BLK.yem),...Object.keys(A.BLK_YEMEK),...A.BLK_COP,...Array.from({length:10},(_,i)=>'olta_'+i)])assert.ok(fs.existsSync(new URL('../../oyun/assets/balik/i_'+id+'.webp',import.meta.url)),id);
});
test('vuruş penceresi: erken, normal, mükemmel, normal, geç',()=>{for(const [t,k] of [[0,'erken'],[.34,'erken'],[.36,'normal'],[.8,'mukemmel'],[1.5,'mukemmel'],[1.6,'normal'],[2.5,'normal'],[2.51,'gec']])assert.equal(A.blkZaman(t),k,t)});
test('tutma şansı: seviye ve nadirlik; 5–95 arasında; erken ve geçte sıfır',()=>{
 assert.deepEqual([...A.BLK.ceza],[0,2,5,10,15,22,30]);assert.equal(A.blkSans(0,0,'yem_hamur','normal'),A.BLK.sans[0]);assert.equal(A.blkSans(0,0,'yem_hamur','mukemmel'),A.BLK.sans[0]+10);assert.equal(A.blkSans(9,6,'yem_altin','gec'),0);
 for(let p=0;p<10;p++)for(let n=0;n<7;n++)for(const y in A.BLK.yem)for(const z of ['normal','mukemmel']){const s=A.blkSans(p,n,y,z);assert.ok(s>=5&&s<=95)}
});
test('nadirlik payları 100 eder ve olta seviyesi nadiri artırır',()=>{for(const b of ['yelkor','sakura','aygolu']){const a=A.blkPaylar(b,0),z=A.blkPaylar(b,9);for(const p of [a,z])assert.ok(Math.abs(p.reduce((x,y)=>x+y,0)-100)<1e-6);const u=p=>p.slice(3).reduce((x,y)=>x+y,0);assert.ok(u(z)>u(a)*1.8)}
 const say=Array(7).fill(0);for(let i=0;i<60000;i++)say[A.blkBalikSec('sakura',0,0,false,rnd).n]++;assert.ok(Math.abs(say[0]/600-A.blkPaylar('sakura',0)[0])<1.5)});
test('kapalı tür çıkmaz, bölge dışı tür çıkmaz',()=>{for(let i=0;i<4000;i++)assert.ok(A.blkBalikSec('yelkor',5,0,true,rnd).yer.includes('yelkor'))});
test('ağırlık ve fiyat aralıkta',()=>{for(const b of A.BLK_BALIK)for(let i=0;i<60;i++){const g=A.blkAgirlik(b,rnd),f=A.blkFiyat(b,g);assert.ok(g>=b.a*999&&g<=b.b*1001);assert.ok(f>=A.BLK.fiyat[b.n][0]&&f<=A.BLK.fiyat[b.n][1])}});
test('olta geliştirme: TP yetmezse olmaz; başarıda fazla TP kalır; başarısızda olta ve seviye kalır, %20 gider',()=>{
 const it={plus:0,o:A.blkOltaYeni()};assert.equal(A.blkGelistir(it),null);assert.equal(A.blkTpVer(0,it.o,99),false);assert.equal(A.blkTpVer(0,it.o,31),true);assert.equal(A.blkGelistir(it),true);assert.equal(it.plus,1);assert.equal(it.o.tp,30);
 const y={plus:8,o:{...A.blkOltaYeni(),tp:21000}};assert.equal(A.blkGelistir(y,0,()=>.999),false);assert.equal(y.plus,8);assert.equal(y.o.tp,17000);
 let ok=0;for(let i=0;i<20000;i++){const k={plus:8,o:{...A.blkOltaYeni(),tp:20000}};if(A.blkGelistir(k,0,rnd))ok++}assert.ok(Math.abs(ok/200-40)<1.5);assert.equal(A.blkGelistir({plus:9,o:{tp:1e9}}),null);
 const t=A.blkOltaTemiz({id:5,tp:-4,n:'x',kg:1e99});assert.equal(t.tp,0);assert.equal(t.n,0);assert.equal(typeof t.id,'string')});
test('ödül ve inci dağılımı',()=>{const s={},q={};for(let i=0;i<100000;i++){const a=A.blkOdulTuru(rnd),b=A.blkInci(rnd);s[a]=(s[a]||0)+1;q[b]=(q[b]||0)+1}assert.ok(Math.abs(s.balik/1000-84)<.6);assert.ok(Math.abs(s.cop/1000-8)<.5);assert.ok(Math.abs(q.bos/1000-45)<.8);assert.ok(q.altin/1000<.9)});
test('yarışma pazar 20.00, elle başlatma ve sıralama',()=>{const t=new Date(2026,11,27,20,30).getTime();assert.ok(A.blkYarisma(t).acik);assert.ok(!A.blkYarisma(t+36e5).acik);assert.ok(A.blkYarisma(t+9e7,{...A.BLK.yarisma,elle:t+9e7}).acik);
 const L=[{kg:5,n:9,nad:'sazan',nadKg:5},{kg:9,n:2,nad:'ejder_sazani',nadKg:9}];assert.equal(A.blkSira(L,'agir')[0].kg,9);assert.equal(A.blkSira(L,'cok')[0].n,9);assert.equal(A.blkSira(L,'nadir')[0].nad,'ejder_sazani')});
test('bağlantılar: olta hasar vermez, demirci basmaz, takas tertemiz taşır, boşluk tuşu oltaya gider',()=>{
 const b=oku('base_pre.js');assert.match(b,/itemStat=it=>it\.rod[^?]{0,30}\?0/);assert.match(b,/if\(k==='Space'&&!kdBlkTus\(\)\)/);assert.match(b,/if\(!it\|\|it\.rod\|\|/);assert.match(oku('src/game_social.js'),/if\(i\.rod\)/);assert.match(oku('src/game_efsun.js'),/!it\.rod&&/);assert.match(oku('src/balik_panel.js'),/TABPERM\.balik='event'/)});
