// Kule tırmanışı: ayrı kopyalar, grup eşitliği, kayıttan devam
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('node:vm'),oku=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const {makeRoom}=require('../../oyun/sohbet.js');
test('oda: iki ayrı tırmanış aynı katta birbirini görmez, canavarını bölüşmez; aynı tırmanış bölüşür',()=>{let t=1e6;const {handle}=makeRoom(()=>t),p=ins=>({x:6260,z:0,face:0,cls:'war',lvl:60,atk:5000,hp:1,ins}),gir=n=>handle({op:'join',name:n}).token,w=(q,ins,hits)=>{t+=500;return handle({op:'poll',token:q,after:0,pose:p(ins),hits}).world};
 const a=gir('Ali'),b=gir('Veli'),c=gir('Can');w(a,'aaaaaa');w(b,'aaaaaa');w(c,'bbbbbb');assert.deepEqual(w(a,'aaaaaa').peers.map(v=>v.name),['Veli']);assert.deepEqual(w(c,'bbbbbb').peers,[]);
 w(a,'aaaaaa',[{key:'ku2_3@aaaaaa',x:6260,z:2,damage:900}]);const k=s=>s.state.map(f=>f.key+':'+f.hp).join();assert.match(k(w(b,'aaaaaa')),/ku2_3@aaaaaa:\d+/);assert.equal(k(w(c,'bbbbbb')),'');
 w(c,'bbbbbb',[{key:'ku2_3@aaaaaa',x:6260,z:2,damage:900}]);const h=+k(w(b,'aaaaaa')).split(':')[1];w(c,'bbbbbb',[{key:'ku2_3@bbbbbb',x:6260,z:2,damage:900}]);assert.equal(+k(w(b,'aaaaaa')).split(':')[1],h);assert.equal(k(w(c,'bbbbbb')).split(':')[0],'ku2_3@bbbbbb');
 w(c,'bbbbbb',[{key:'kup9@bbbbbb',x:6260,z:2,damage:900}]);assert.doesNotMatch(k(w(a,'aaaaaa')),/kup9/,'başka kulenin patronu görünmez');assert.deepEqual(w(c,'kötü!!').peers,[])});
// İki istemciyi gerçek kodla çalıştırır
function istemci(ad,ag){const gorev=oku('src/game_kule.js'),i=gorev.indexOf('function kuYeni(k)'),j=gorev.indexOf('/* ---------------- yönlendirme yazısı'),b0=gorev.indexOf('function kuBirles('),b1=gorev.indexOf('function kuBitKoy(i){');
 const c=vm.createContext({console,crypto:globalThis.crypto,performance,Map,window:{},ag,ad,gunluk:[],kay:0});
 vm.runInContext(oku('src/denge_veri.js')+oku('src/kule_veri.js')+`
 const KU_R=46,kuX=k=>6000+(k-1)*260,kuPZ=()=>-20,P={lvl:60,x:0,z:0,title:''},S={hp:1},KU_SLOT={},ZN_=0;let now=10,kuOn=false,kuKat=0,KUG=null,kuYukleniyor=false,PAUSED_LD=false,PAUSED=false,dead=false,started=true,kuSonMsj=null,kuYazT=0,kuHuntT=9,kdRoomId=ad,ents=[],NPC_OPEN=null,DROPS=[],sysKind='',kdPeerSpot=()=>null,kdGoPeer=async()=>{},kdPublicFrame=()=>({pose:{}});
 const bos=()=>{},R=(a,b)=>a,esc=s=>s,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),kdMs=()=>now*1000,log=(s)=>gunluk.push(s),kuYaz=s=>gunluk.push(s),later=bos,save=()=>{kay++},inSafe=()=>true,kuYetki=()=>false,closeAll=bos,kuOf=x=>1,walkable=()=>true,d2=()=>0,banner=bos,kuDuyuru=bos,kuSes=bos,kdImpactKick=bos,playSnd=bos,znHalka=bos,znSac=bos,kuAlevPus=bos,kuNesneGuncel=bos,navReset=bos,releaseHuntSlot=s=>{s.ent=null},kuDemirciGel=bos,kuMobSes=bos,kuOz=()=>0,kuSimge=()=>'',kdMatIcon=()=>'',MATDEF={},renderSysBody=bos,renderHud=bos,STARTER_MODELS=new Map(),spawnHuntSlot=()=>false,kdEl=(t,c,x)=>({append(){},remove(){},t:x}),kdPing=bos,kuTirmanis=()=>'',kuP=()=>P.kule||={fetih:0};
 const document={getElementById:()=>null,createElement:()=>({append(){}}),createTextNode:x=>x,head:{appendChild(){}},body:{append(){}}},setTimeout=bos,$=()=>({hidden:true});
 const kdFast=new Map(),kdPeers=new Map(),kdRemovePeer=id=>{kdPeers.delete(id)},kdNetOf=id=>id,kdIdOf=p=>p.id,kdRoomUI={me:()=>ad};let kdParty=null;const kdTogether=()=>true;
 const kdNet={on:{f(m,p){kdFast.set(m.r,{at:1});kdPeers.set(m.r,1)},e(){gunluk.push('olay')}},send(to,m){ag.push([ad,to,JSON.parse(JSON.stringify(m))])}};
 const spawnDrop=(d,x,z)=>DROPS.push({d,x,z,t:1}),freeDrop=o=>{o.d=null},kdCantaBos=()=>true,refreshWins=bos,kuNoktaFx=bos,KU_NOKTA={5:[[1,0],[2,0],[3,0],[0,1],[0,2]]};
 const kuG=()=>{const L=KU_GOREV[kuKat].asama;return L[KUG.ev]||L[0]},kuYukari=()=>'çıkış',kuHatir=()=>'';
 `+gorev.slice(i,j)+gorev.slice(b0,b1)+oku('src/kule_kosu.js')+`
 
 function kuGit(k){kuSakla();kuIlanEt(k);kuOn=true;kuKat=k;KU_SLOT[k]=Array.from({length:KU_ADET[k]},(_,i)=>({id:'ku'+k+'_'+i+kuEk(),type:'ku_'+kuSlotTur(k,i),no:i,kat:k,readyAt:0}));if(kuPatronlu(k))KU_SLOT[k].push({id:'kup'+k+kuEk(),type:'ku_'+Object.keys(KU_TUR).find(t=>KU_TUR[t][1]===k&&KU_TUR[t][2]),pat:1,kat:k,no:0});for(let i=0;i<KU_TASN[k];i++)KU_SLOT[k].push({id:'kut'+k+'_'+i+kuEk(),type:'ku_tas',no:i,kat:k});KUG=kuYeni(k);P.kuLast=k;kuKayittan(k);return true}
 function kuCik(){const r=kuRun();kuSakla();kuOn=false;KUG=null;if(r?.bitti)delete P.kule.run}
 
 var T={P,mu:kuMu,say:kuMuSay,yerde:()=>DROPS.length,alMu:()=>kuMuAl(DROPS[0]),koy:kuMuKoy,run:kuRun,git:kuGit,cik:kuCik,sec:kuSecenek,pen:kuPencere,katil:kuKatil,g:()=>KUG,kat:()=>kuKat,on:()=>kuOn,parti:p=>{kdParty=p},al:(m,p)=>kdNet.on[m.t]?.(m,p),tik(dt){now+=dt;kuAkis(dt);if(KUG&&kuOn)kuGrupTick(dt);if(KUG&&kuOn)kuYuksel(dt)},oldur(no,tur){const s=KU_SLOT[kuKat].find(s=>tur==='pat'?s.pat:tur==='tas'?s.type==='ku_tas'&&s.no===no:!s.pat&&s.type!=='ku_tas'&&s.no===no);s.ent={dead:true,x:6000+(kuKat-1)*260,z:0,dyingT:0};s.say=0},acik:no=>kuAcik(KU_SLOT[kuKat].find(s=>!s.pat&&s.type!=='ku_tas'&&s.no===no)),bit:i=>{KUG.b|=1<<i},dogru:n=>kuSecim(kuKat,KUG.tur,n),yaban:(m)=>kuYabanci(m),fast:kdFast,sakla:()=>kuSakla(1),cer:()=>kdPublicFrame(),gonder:m=>kdNet.send(null,m),mod:v=>{kuEmin=v}};`,c);c.T.gunluk=c.gunluk;return c.T}
function ikili(){const ag=[],A=istemci('ali',ag),B=istemci('veli',ag),I={ali:A,veli:B},par={leader:'ali',members:[{id:'ali',name:'ali'},{id:'veli',name:'veli'}]};A.parti(par);B.parti(par);const dagit=(kes={})=>{for(const [k,to,m] of ag.splice(0))for(const [ad,T] of Object.entries(I))if(ad!==k&&(!to||to===ad)&&!kes[ad]&&!kes[k])T.al(m,{id:k,name:k})},tur=(sn,kes)=>{for(let t=0;t<sn;t+=.1){for(const T of [A,B])if(T.on())T.tik(.1);dagit(kes)}};return {A,B,tur,dagit,ag}}
test('grup: lider girer, arkadaş çağrıyla katılır; ikisi aynı kulede, ölümler tek sayılır, geride kalan da çıkar',()=>{const {A,B,tur,dagit,ag}=ikili();A.sec('grup','1');assert.ok(A.on());const cag=ag.find(([,to,m])=>to==='veli'&&m.t==='kg');assert.ok(cag);dagit();B.katil(cag[2].i,1);assert.equal(B.run().ins,A.run().ins);assert.equal(A.g().tur,B.g().tur);
 tur(2);A.oldur(0,'tas');tur(4);assert.equal(A.g().as,3);assert.equal(B.g().as,3,'taşı görmese de kat arkadaşta da biter');assert.equal(A.kat(),1);
 tur(5);assert.equal(A.kat(),2,'kat bitince kapısız üst kata çıkılır');assert.equal(B.kat(),2);tur(2);
 for(let i=0;i<12;i++){A.oldur(i);B.oldur(i)}tur(4);assert.equal(A.g().b,4095);assert.equal(B.g().b,4095);assert.equal(A.acik(3),false,'ölen yaratık yeniden gelmez');assert.equal(A.acik(20),true);for(let i=12;i<20;i++)A.oldur(i);for(let i=20;i<25;i++)B.oldur(i);tur(3.6);assert.equal(A.g().as,3);assert.equal(B.g().as,3);tur(5);assert.equal(A.kat(),3);assert.equal(B.kat(),3);A.git(5);tur(3);assert.equal(B.kat(),3);tur(5);assert.equal(B.kat(),5,'geride kalan arkadaşının yanına çıkar')});
test('kopan oyuncu kaldığı kattan ve aşamadan devam eder; arkadaşı yükselmişse yanına çıkar',()=>{const {A,B,tur,dagit,ag}=ikili();A.sec('grup','1');dagit();B.katil(A.run().ins,1);A.git(3);B.git(3);tur(2);for(let i=0;i<7;i++)B.oldur(i);tur(3);B.sakla();const kayit=JSON.parse(JSON.stringify(B.P.kule));
 const ag2=ag,C=istemci('veli',ag2);C.P.kule=kayit;C.parti({leader:'ali',members:[{id:'ali',name:'ali'},{id:'veli',name:'veli'}]});assert.match(C.pen(),/Kaldığın Yerden Devam Et/);assert.match(C.pen(),/3\. kat/);C.sec('devam','1');assert.equal(C.kat(),3);assert.equal(C.g().b,127,'kesilen yedi yaratık kesik kalır');assert.equal(C.run().ins,A.run().ins);
 C.cik();assert.ok(C.run());A.git(5);for(const [k,,m] of ag.splice(0))if(k==='ali')C.al(m,{id:'ali',name:'ali'});assert.match(C.pen(),/5\. katta/);C.sec('devam','1');assert.equal(C.kat(),5)});
test('tek giriş: kayıt varken iki basış ister; grup ve tek birbirine karışmaz',()=>{const {A,B,tur}=ikili();A.parti(null);A.sec('tek','1');const ins=A.run().ins;A.cik();A.sec('tek','1');assert.equal(A.on(),false,'ilk basış yalnız sorar');assert.match(A.pen(),/Evet, baştan/);A.sec('tek','1');assert.ok(A.on());assert.notEqual(A.run().ins,ins);
 assert.equal(A.cer().pose.ins,A.run().ins);assert.equal(A.yaban({i:'zzzzzz'}),true);assert.equal(A.yaban({}),false);A.al({t:'f',r:'veli',i:'zzzzzz'},{id:'veli'});assert.equal(A.fast.has('veli'),false);A.al({t:'f',r:'veli',i:A.run().ins},{id:'veli'});assert.equal(A.fast.has('veli'),true);
 B.sec('tek','1');const b=B.g().b;A.git(2);A.oldur(3);tur(4);assert.equal(B.kat(),1);assert.equal(B.g().b,b);assert.match(B.pen(),/Kuleye Grup ile Giriş Yap/)});
test('dokuz kat baştan sona biter; patron yalnız patronlu katta uyanır, fetihten sonra kayıt silinir',()=>{const {A}=ikili();A.parti(null);A.sec('tek','1');const pat=[];
 for(let k=1;k<=9;k++){assert.equal(A.kat(),k);for(let d=0;d<900&&A.g().as<3;d++){const g=A.g();if(g.as===2){if(!pat.includes(k))pat.push(k);A.oldur(0,'pat')}else if(!g.as){const t=[null,'tas','av',['av','patron'],'gercek','muhur','patron',['tas','anahtar'],'ates',['av','patron']][k],q=Array.isArray(t)?t[g.ev]:t;if(q==='tas')A.oldur([0,1,2].find(i=>!(g.b>>i&1)),'tas');else if(q==='gercek')A.oldur(A.dogru(7),'tas');else if(q==='av')A.oldur([...Array(25).keys()].find(i=>!(g.b>>i&1)));else if(q==='muhur'){A.P.x=7040;
 if(A.yerde())A.alMu();
 if(A.say())A.koy([0,1,2,3,4].find(i=>!(g.b>>i&1)));
 const no=Array.from({length:25},(_,i)=>i).find(i=>A.acik(i));if(no!==undefined)A.oldur(no)}else if(q==='anahtar')A.bit(A.dogru(5));else if(q==='ates')A.bit([0,1,2,3,4,5].find(i=>!(g.b>>i&1)))}if(A.g().as<3)A.tik(.1)}assert.equal(A.g().as,3,k+'. kat bitti');for(let t=0;t<61&&A.kat()===k&&k<9;t+=.1)A.tik(.1)}
 assert.deepEqual(pat,[3,6,9]);assert.equal(A.P.kule.fetih,1);assert.equal(A.P.title,'Kule Fatihi');A.cik();assert.equal(A.run(),null);assert.doesNotMatch(A.pen(),/Kaldığın Yerden/)});
test('ışınlanma kapısı yoktur; aşağı yalnız Kule Bekçisi indirir, demirci katında süre uzundur',()=>{const o=oku('src/game_kule.js'),y=oku('src/kule_yapi.js'),v=oku('src/kule_kosu.js');assert.doesNotMatch(o+v,/kapısından|kuKapilar/);assert.doesNotMatch(y,/KUF\.gecit|'halka'|kapilar/);assert.match(o,/kuKayittan\(k\);kuBekciKoy\(\)/);assert.match(v,/KU_BEKLE=k=>k===6\?60:k===3\?12:5/)});
test('binek ve pet her katta serbesttir; kat değişince yanında kalır',()=>{const o=oku('src/game_kule.js'),a=oku('src/game_at.js'),w=oku('src/game_world2.js');assert.doesNotMatch(w,/Kulede bineğe/);
 const yasak=b=>Function("DGS={on:false},znOn=false,P={x:0,z:0},navRegion=()=>'"+b+"'",a.match(/const kdAtYasak=.*/)[0]+';return kdAtYasak()')();assert.equal(yasak('kule'),'');assert.equal(yasak('yelkor'),'');assert.match(yasak('zindan'),/Zindanda/);
 const kod=o.slice(o.indexOf('function kuYoldas('),o.indexOf('function kuVar(')),c=vm.createContext({P:{x:6000,z:41},mount:null,AT:{m:{},durum:'takip',x:10,z:10},pet:{inner:{},x:9,z:9},kdPetYer:()=>[6001,42],walkable:()=>true});vm.runInContext(kod+';kuYoldas()',c);
 assert.ok(Math.hypot(c.AT.x-6000,c.AT.z-41)<4);assert.deepEqual([c.pet.x,c.pet.z],[6001,42]);c.mount=c.AT.m;c.P.x=6260;vm.runInContext('kuYoldas()',c);assert.equal(c.AT.x,6260);assert.equal(c.mount,c.AT.m);assert.doesNotMatch(o.slice(o.indexOf('function kuVar('),o.indexOf('function kuGit(')),/rideMount\(null\)/)});
test('5. kat: çanta, uzak kaide, dolu kaide, kayıt ve dalga sınırı',()=>{
 const {A}=ikili();A.parti(null);A.sec('tek','1');A.git(5);
 for(let i=0;i<25;i++)A.oldur(i);
 A.tik(.5);assert.equal(A.mu().w,1);assert.equal(A.acik(0),false);
 const n=A.mu().plan.filter(([k])=>k===0).length;
 assert.equal(A.yerde(),n);assert.equal(A.say(),0);assert.equal(A.g().b,0);
 assert.ok(A.alMu());assert.equal(A.say(),1);assert.equal(A.koy(0),false);
 A.sakla();const {B}=ikili();B.P.kule=JSON.parse(JSON.stringify(A.P.kule));B.git(5);B.tik(.4);
 assert.equal(B.say(),1);assert.equal(B.yerde(),n-1);B.P.x=7040;
 assert.ok(B.koy(0));assert.equal(B.say(),0);assert.equal(B.koy(0),false);assert.equal(B.g().b,1)
});
test('5. kat grup: aynı ganimet iki kez kullanılamaz',()=>{
 const {A,B,tur,dagit}=ikili();A.sec('grup','1');dagit();B.katil(A.run().ins,1);
 A.git(5);B.git(5);tur(2);
 const i=A.mu().plan[0][1];A.oldur(i);B.oldur(i);tur(1);
 assert.equal(A.yerde(),1);assert.equal(B.yerde(),1);
 A.alMu();B.alMu();tur(2);assert.equal(A.say()+B.say(),1);
 const T=A.say()?A:B;T.P.x=7040;assert.ok(T.koy(1));tur(2);
 assert.equal(A.g().b,2);assert.equal(B.g().b,2);assert.equal(A.say()+B.say(),0)
});
test('Mühür tek hücrede görünür ve yalnız boş kaidenin ekran hedefine sürüklenebilir',()=>{
 const src=oku('src/game_kule.js'),inv=oku('src/game_items.js'),events={},used=[];
 const api=Function('events','used',`
 const P={x:0,z:0,inv:[]},kdStacks=()=>[],kuMuSay=()=>2,KUG={b:0},dead=false,kuX=()=>0,KU_NOKTA={5:[[2,0]]},
 renderer={domElement:{getBoundingClientRect:()=>({left:0,top:0,width:800,height:600})}},kdTasiBos=()=>true,
 camera={position:{distanceTo:()=>10},projectionMatrix:{elements:[0,0,0,0,0,1]}},THREE={Vector3:class{project(){return {x:0,y:0,z:.5}}}},
 kuMuKoy=i=>{if(i<0)return false;used.push(i);KUG.b|=1<<i;return true},log=()=>{},document={addEventListener:(k,f)=>events[k]=f};
 `+inv.slice(inv.indexOf('function kdBagEntries()'),inv.indexOf('function kdUpdateBagDetail'))+src.slice(src.indexOf('function kuMuIcon'))+'return {kdBagEntries,kuMuButton}')(events,used);
 const cells=api.kdBagEntries();assert.equal(cells.length,1);assert.equal(cells[0].st.count,2);
 assert.match(api.kuMuButton(2,'grid-area:1/1'),/draggable="true" data-ku-mu/);
 for(const x of [20,400,400]){
  const e={target:{closest:()=>true},clientX:x,clientY:300,preventDefault(){},stopImmediatePropagation(){},dataTransfer:{setData(){}}};
  events.dragstart(e);events.dragover(e);events.drop(e);events.dragend()
 }
 assert.deepEqual(used,[0])
})
