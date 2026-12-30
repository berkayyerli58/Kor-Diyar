// 285 · Statü etkileri tek yerden, başlangıç paketi, köy temizliği, yere oturan kayalar, yumuşak iniş, sabit meşale.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const S=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('her statü yalnız kendi özelliklerini, puan başına sabit adımla artırır',()=>{
 const c=S('src/game_chat.js'),a=c.indexOf('function kdStatEtki'),b=c.indexOf('function kdProgressBonus');
 const f=new Function('kdCaster','kdStatAtk','KD_STAT_ORT',c.slice(a,b)+';return kdStatEtki')(()=>false,(p,g,r,d)=>g*.7+(p.cls==='nin'?d*.4:0),.05);
 const art=(p,i,n=1)=>{const v=[0,0,0,0,0,0];v[i]=n;const e=f(p,v);return Object.keys(e).filter(k=>e[k]>0).sort().join()};
 const w={cls:'war'};assert.deepEqual([0,1,2,3,4,5].map(i=>art(w,i)),['atk,ort','def,reduce','crit,dropb,pierce','hp','mp,skillp','aspd,dodge']);
 for(let i=0;i<6;i++){const v=n=>{const s=[0,0,0,0,0,0];s[i]=n;return f(w,s)},x=v(1),y=v(50);for(const k in x)assert.ok(Math.abs(y[k]-x[k]*50)<1e-9,'sıçrama yok '+k)}});
test('yeni karakter 500 akçe, 15 kırmızı ve 10 mavi iksirle başlar',()=>{
 assert.match(S('src/denge_veri.js'),/KD_DENGE_SURUM=6/);const D=new Function(S('src/denge_veri.js')+';return KD_DENGE_VARS()')();
 assert.deepEqual(Object.values(D.baslangic).map(Number).sort((a,b)=>a-b),[10,15,500])});
test('köyde boş gezen hayvan ve demirci çırağı yok',()=>{const y=S('src/game_yelkor_life.js');assert.doesNotMatch(y,/[Çç]ırağı/);assert.match(y,/animals=\[\]/)});
test('kaya takımları tek tek kendi zeminine oturur',()=>{for(const [f,n] of [['base_pre.js',2],['src/game_orman.js',1],['src/game_safak.js',1]])assert.ok(S(f).split('kdKayaOturt(').length-1>=n,f)});
test('binekten inişte kamera oyuncu noktasından başlar, gövde sonunda tam yerindedir',()=>{
 const s=S('src/game_inis.js'),P={x:1,y:0,z:0},me={obj:{position:{x:1,y:0,z:0}}};
 const f=new Function('P','me',s.slice(0,s.indexOf('/* Eyerdeki'))+';return{b:kdInisBasla,g:kdInisKay,k:kdInisKam}')(P,me);
 f.b(0,1.2,0,.2,0);const k=f.k(.0001);assert.ok(Math.abs(k[0]+.8)<.01);let son=1.2;
 for(let i=0;i<60;i++){me.obj.position.x=1;me.obj.position.y=0;f.g(1/60);if(i>8)assert.ok(me.obj.position.y<=son+1e-9);son=me.obj.position.y;f.k(1/60)}
 assert.deepEqual([me.obj.position.x,me.obj.position.y,f.k(1)[0]],[1,0,0])});
test('meşaleler dik durur ve çizimin zemin noktasına bağlıdır',()=>{const s=S('src/game_sahne.js');assert.match(s,/kdMsYerlestir\(cam,u\.olc\.value,u\.kay\.value\)/);assert.doesNotMatch(s,/rotation\.y=y\*\.4/)});
