import fs from 'node:fs';import test from 'node:test';import assert from 'node:assert/strict';
const oku=n=>fs.readFileSync(new URL('../'+n,import.meta.url),'utf8'),I=oku('src/game_items.js'),E=oku('src/game_envanter.js'),R=oku('src/game_rpg.js');
const kes=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert.ok(i>=0&&j>i,a);return s.slice(i,j)};
function kur(P,MOUNTS={sedef:{n:'Sedef Geyiği',lvl:15,spd:48},deer:{n:'Orman Geyiği',lvl:15,spd:48},phoenix:{n:'Kor Anka',lvl:35,spd:60}}){
 const L=[],kod=`const KD_PAGE_SIZE=50,KD_BAG_COLUMNS=5,KD_BAG_PAGES=4;let mount=null,kdSelected=null,started=true,dead=false,kdTrade=null,migrateP=()=>{};
  const kdBagEntries=()=>[...P.inv.map((it,i)=>({it,i})),...Object.entries(P.mats).filter(([,q])=>q>0).map(([id,count])=>({st:{id,count}}))],log=t=>L.push(t),tone=()=>{},calc=()=>{},refreshWins=()=>{},renderHot=()=>{},save=()=>{},rideMount=id=>{mount=id?{id}:null};
  ${kes(I,'function kdCellSpan','function kdBagEntries')}
  ${kes(E,'const KD_CANTA_HUCRE','// Kuşanınca çıkan eşya')}
  ${kes(R,'const kdMountOwn=','// kısayoldaki binek')}
  ${kes(E,'const kdMountHas=','const KD_BINEK_BOS')}
  ${kes(E,'const kdBinekBitir=',"document.addEventListener('contextmenu'")}
  ${kes(E,'{const old=migrateP;migrateP=function','// Bin ve in durumu')}
  return {span:kdCellSpan,canta:kdCanta,bos:kdCantaBos,koy:kdCantaKoy,kusan:kdBinekKusan,cikar:kdBinekCikar,has:kdMountHas,goc:()=>migrateP(),bin:id=>rideMount(id),binili:()=>mount?.id||null}`;
 return {...Function('P','MOUNTS','L',kod)(P,MOUNTS,L),L}}
const say=(P,id)=>(P.mats['mnt_'+id]||0)+(P.binek===id?1:0);
test('Eşya boyutları tek kaynaktan gelir',()=>{const {span:s}=kur({cls:'war',inv:[],mats:{}});
 for(const [it,n] of [[{type:'zirh'},2],[{type:'silah',gearClass:'war'},2],[{type:'silah',gearClass:'war',yay:1},3],[{type:'silah',gearClass:'mag'},3],[{type:'silah',gearClass:'nin'},2],[{type:'silah',gearClass:'nin',yay:1},2],[{type:'silah',gearClass:'spi'},2],[{type:'kask'},1],[{type:'kalkan'},1],[{type:'kanat'},1]])assert.equal(s(it),n,JSON.stringify(it))});
test('Eşya bırakıldığı hücrede kalır, üst üste binmez, sayfa sonundan taşmaz, yer değişir',()=>{
 const P={cls:'war',binek:null,inv:[{u:1,type:'silah',gearClass:'mag'},{u:2,type:'zirh'},{u:3,type:'kask'}],mats:{claw:4}},k=kur(P);k.canta();
 assert.ok(k.koy('i1',3,63));assert.equal(P.canta.i1,63);k.canta();assert.equal(P.canta.i1,63);
 assert.ok(k.koy('i1',3,48),'sayfa sonunda yukarı kayar');assert.equal(P.canta.i1,38);
 assert.ok(k.koy('i2',2,20));assert.ok(k.koy('i3',1,25),'kask zırhın alt hücresine: yer değişir');k.canta();
 const dolu=new Map();for(const [a,n] of [['i1',3],['i2',2],['i3',1],['sclaw',1]])for(let r=0;r<n;r++){const c=P.canta[a]+r*5;assert.ok(!dolu.has(c),a);dolu.set(c,a)}
 P.inv.splice(0,1);k.canta();assert.equal(P.canta.i1,undefined);assert.equal(P.inv.length,2)});
test('Binek kuşanma, değiştirme ve çıkarma: ne kaybolur ne çoğalır; binmek ayrı durumdur',()=>{
 const P={cls:'war',lvl:40,inv:[],mats:{mnt_sedef:1,mnt_deer:1},binek:null},k=kur(P);k.canta();const yer=P.canta.smnt_deer;
 assert.ok(k.kusan('sedef'));assert.equal(P.binek,'sedef');assert.equal(k.binili(),null,'kuşanınca kendiliğinden binmez');assert.equal(P.mats.mnt_sedef,undefined);
 k.bin('sedef');assert.ok(k.kusan('deer'));assert.equal(k.binili(),null);assert.equal(P.binek,'deer');k.canta();assert.equal(P.canta.smnt_sedef,yer,'eskisi boşalan hücreye gelir');
 for(const id of ['sedef','deer'])assert.equal(say(P,id),1);
 k.bin('deer');assert.ok(k.cikar(42));assert.equal(P.binek,null);assert.equal(k.binili(),null);assert.equal(P.canta.smnt_deer,42);assert.equal(say(P,'deer'),1);assert.ok(!k.cikar());
 P.depotStacks={mats:{mnt_phoenix:1}};assert.ok(k.has('phoenix'));assert.ok(!k.kusan('phoenix'))});
test('Çanta doluysa binek yuvada kalır; seviye yetmezse kuşanılmaz',()=>{
 const P={cls:'war',lvl:20,inv:Array.from({length:200},(_,i)=>({u:i,type:'kask'})),mats:{},binek:'sedef'},k=kur(P);assert.equal(k.bos(),false);assert.equal(k.cikar(),false);assert.equal(P.binek,'sedef');assert.match(k.L.at(-1),/yeterli boş alan yok/);
 P.mats.mnt_phoenix=1;assert.ok(!k.kusan('phoenix'));assert.equal(say(P,'phoenix'),1)});
test('Eski kayıt: son binek bir kez yuvaya geçer, ikinci açılışta çoğalmaz',()=>{
 const P={cls:'war',lvl:40,inv:[],mats:{mnt_sedef:1,mnt_deer:1},mnt:'deer'},k=kur(P);k.goc();assert.equal(P.binek,'deer');k.goc();k.goc();for(const id of ['sedef','deer'])assert.equal(say(P,id),1);
 k.cikar();k.goc();assert.equal(P.binek,null);assert.equal(say(P,'deer'),1);
 const Q={cls:'war',lvl:1,inv:[],mats:{},mnt:'deer'};kur(Q).goc();assert.equal(Q.binek,null)});
test('+7, +8 ve +9 yıldızları eski parlaklığında; çantada her simgenin noktası var',()=>{
 const F=oku('src/game_forge_glow.js'),S=oku('src/game_gear_stars.js'),V=oku('src/game_isilti_veri.js');assert.match(F,/7:\{[^}]*n:9,size:\.105\}.*8:\{[^}]*n:15,size:\.125\}.*9:\{[^}]*n:24,size:\.150?\}/s);assert.match(S,/n:34.*n:54.*n:82/s);
 for(const m of I.matchAll(/icon:'(\w+)\.webp'/g)){assert.ok(V.includes(m[1]+":'"),m[1]);assert.ok(fs.existsSync(new URL('../../oyun/assets/ui/'+m[1]+'.webp',import.meta.url)))}
 for(const id of ['donkey','bear','buffalo','sedef','sancak','deer','phoenix'])assert.ok(fs.existsSync(new URL('../../oyun/assets/ui/ic_mnt_'+id+'.webp',import.meta.url)));
 assert.doesNotMatch(oku('src/game_arayuz.js')+oku('arayuz.css'),/wBinek|kd-bn/)});
test('Ticaret: 24 kutu, eşya gerçek boyuyla sığar, dolunca durur; alt çanta bölümü yok',()=>{
 const S=oku('src/game_social.js'),kod='const KD_PAGE_SIZE=50,KD_BAG_COLUMNS=5,KD_BAG_PAGES=4,P={cls:"war"};'+kes(I,'function kdCellSpan','function kdBagEntries')+kes(S,'const KD_TR_MAX=','let kdTrade')+kes(S,'const KD_TR_SUT=','function kdTradeDraw')+';return{yer:kdTrYer,sigar:kdTrSigar}',{yer,sigar}=Function(kod)();
 const o={it:[],mt:{}},asa=u=>({u,type:'silah',gearClass:'mag'});for(let i=0;i<6;i++){assert.ok(sigar(o,asa(i)));o.it.push(asa(i))}assert.ok(!sigar(o,asa(9)),'kalan tek satıra 3 hücre girmez');
 for(let i=0;i<6;i++){assert.ok(sigar(o));o.mt['m'+i]=1}assert.ok(!sigar(o));assert.equal(yer(o).length,24);assert.doesNotMatch(S,/İksir ve malzeme|tgrid canta|kd-ttab/)});
