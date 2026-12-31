const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const k=path.join(__dirname,'..'),oku=f=>fs.readFileSync(path.join(k,f),'utf8'),A=oku('src/game_at_beceri.js'),V=oku('src/kostum_veri.js');
const kes=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+a.length);assert.ok(i>=0&&j>i,a);return s.slice(i,j)};
const DEG='var started=true,dead=false,PAUSED=false,kdReplay=0,kdHold=0,now=0,face=0,dash=null,target=null,kdGirdiYon=null,sw=0;';
// Kullanım yolu: çubuk, seviye, SP, bekleme ve hareket gerçek koddan; dünya çok küçük bir taklit.
function kur({lv=25,mp=500,silah={},engel=1e9,moblar=[]}={}){
 return Function('lv','mp','silah','engel','ents',DEG+`
 let CMD=null;const cmdAttack=e=>{CMD={k:'attack',e}};const L=[],V=[],G=[],P={x:0,y:0,z:0,mp,at:{lv},eq:{silah}},S={mp:500,mspd:60},CFG={player:{walk:6}},m={id:'at'},AT={m,durum:'binili'};let mount=m,me={an:{lock:9}};const ATK={},SLOT=[];
 const log=t=>L.push(t),kdUyar=(a,t)=>L.push(t),pop=()=>{},cancelCmd=()=>{CMD=null},renderHot=()=>{},calc=()=>{},kdAttackable=e=>!!e&&!e.dead,d2=e=>Math.hypot(e.x-P.x,e.z-P.z),losOk=()=>true,moveOk=(a,b,c,d)=>d<engel,kdDuelBlocks=()=>false,gY=()=>0,sizeOf=()=>1,kdImpactKick=()=>{},kdKnockDown=()=>false,kdZihinIt=()=>{},kdSersemFx=()=>{},kdDuzBirim=()=>1,kdDn=()=>({binek:{guc:100}});
 const inR=(x,z,r)=>ents.filter(e=>!e.dead&&Math.hypot(e.x-x,e.z-z)<r+.6),hurtEnt=(e,k,t)=>{V.push([e.ad,k,t])};const kdSharing=()=>false,kdEmit=()=>{},kdR=n=>n;const KD_SAHA={vur:.74,son:1.02};
 function kdAtbGor(t){G.push(t)}
 ${kes(A,'const KD_ATB=[','const kdAtbKademe=')}${kes(A,'function kdAtbGorunum','{const o=kdQuickSlots')}${kes(A,'function kdAtbYon','// Ağ: yalnız')}function kdAtbYay(){}${kes(A,'function kdAtbVur','{const o=basicAttack')}
 return {P,L,V,G,KD_ATB,gor:kdAtbGorunum,kul:kdAtbKullan,adim:dt=>{if(dash?.at)kdAtbAdim(dt)},dash:()=>dash,cd:kdAtbCd,yuz:()=>face,cmd:()=>CMD,emir:e=>{CMD=e&&{k:'attack',e}},oran:kdAtbOran,in_:()=>{mount=null},acik:kdAtbAcik}`)(lv,mp,silah,engel,moblar)}
test('binince ilk dört göz at becerisi olur; oradaki iksir boş göze kayar ve kayıtlı dizilim değişmez',()=>{
 const a=kur(),q=[{kind:'skill',id:0},{kind:'pot',id:'hp'},{kind:'skill',id:2},null,{kind:'skill',id:4},null,null,null,{kind:'pot',id:'pot_mp'}],once=JSON.stringify(q),v=a.gor(q);
 assert.deepEqual(v.slice(0,4).map(x=>x.kind+x.id),['atb0','atb1','atb2','atb3']);assert.deepEqual(v[5],{kind:'pot',id:'hp'});assert.deepEqual(v[8],q[8]);assert.equal(JSON.stringify(q),once);assert.equal(v.length,9);
 const dolu=q.map((x,i)=>i<4?{kind:'pot',id:'p'+i}:{kind:'skill',id:i}),d=a.gor(dolu);assert.equal(d.filter(x=>x.kind==='pot').length,4)});
test('beceri yalnız atın üstünde, yeterli at seviyesi, SP ve silahla çalışır; bekleme süresi tekrar basmayı engeller',()=>{
 let a=kur({lv:1});assert.equal(a.kul(2),false);assert.match(a.L.at(-1),/10\. seviyeye/);assert.equal(a.kul(0),true);assert.equal(a.kul(0),false);assert.equal(a.cd[0],9);assert.ok(a.P.mp<500);
 a=kur({mp:3});assert.equal(a.kul(0),false);assert.match(a.L.at(-1),/SP/);assert.equal(a.cd[0],0);a=kur({silah:null});assert.equal(a.kul(1),false);assert.match(a.L.at(-1),/silah/);
 a=kur();a.in_();assert.equal(a.acik(),false);assert.equal(a.kul(0),false);assert.equal(a.G.length,0)});
test('hücum her kare hızında aynı yolu alır, engelde durur ve her düşmana bir kez vurur',()=>{
 for(const fps of [30,60,144]){const mob=[{ad:'a',x:.5,z:5,kind:'mob'},{ad:'b',x:-1,z:9,kind:'mob'},{ad:'uzak',x:7,z:6,kind:'mob'}],a=kur({moblar:mob});a.kul(0);let n=0;while(a.dash()&&n++<999)a.adim(1/fps);assert.ok(Math.abs(a.P.z-13)<.02,fps+' '+a.P.z);assert.ok(n/fps<.85);assert.deepEqual(a.V.map(v=>v[0]).sort(),['a','b']);assert.equal(a.V[0][2],'skill')}
 const e=kur({engel:4});e.kul(0);for(let i=0;i<200&&e.dash();i++)e.adim(1/60);assert.ok(e.P.z<4&&e.P.z>3.2);assert.equal(e.dash(),null)});
test('kasırga iki, şaha kalkış bir kez vurur; kasırga bitince yüz eski yönüne döner',()=>{
 const yap=(i,fps)=>{const mob=[{ad:'a',x:2,z:1,kind:'mob'},{ad:'b',x:-3,z:-1,kind:'mob'}],a=kur({moblar:mob});a.kul(i);for(let n=0;n<400&&a.dash();n++)a.adim(1/fps);return [a,mob]};
 for(const fps of [20,60,144]){const [a]=yap(1,fps);assert.equal(a.V.length,4);assert.equal(a.yuz(),0);const [b,m]=yap(2,fps);assert.equal(b.V.length,2);assert.ok(m.every(e=>e.stun===1.3))}});
test('süren saldırı emri beceriden sonra devam eder; ölen hedefe dönülmez',()=>{const e={ad:'a',x:2,z:1,kind:'mob'},a=kur({moblar:[e]});a.emir(e);a.kul(1);assert.equal(a.cmd(),null);for(let i=0;i<200&&a.dash();i++)a.adim(1/60);assert.equal(a.cmd().e,e);const f={ad:'b',x:2,z:1,kind:'mob'},b=kur({moblar:[f]});b.emir(f);b.kul(2);f.dead=true;for(let i=0;i<200&&b.dash();i++)b.adim(1/60);assert.equal(b.cmd(),null)});
test('ağdan yalnız bilinen beceri adı ve sayısal yer kabul edilir',()=>{const f=Function(`const G=[],KD_ATB=[{id:'hucum'},{id:'saha'}];let mount={id:'at'};const me={},a={},kdAtbGor=(...x)=>G.push(x[0]);let kdEvent=(a,e)=>G.push('eski '+e[0]);${kes(A,"const KD_ATB_AD=",'function kdAtbVur')};return {G,e:(e,y=0)=>kdEvent(a,e,y),in_:()=>{mount=null}}`)();f.e(['atb','saha',1,2,0]);f.e(['atb','yok',1,2,0]);f.e(['atb','saha','x',2,0]);f.e(['atb','saha',1,2,0],2000);f.e(['o','atk1']);f.in_();f.e(['atb','saha',1,2,0]);assert.deepEqual(f.G,['saha','eski o'])});
test('hasar düz vuruş cinsindendir: at seviyesiyle artar, yerdeki en güçlü tek kullanımı geçmez',()=>{const a=kur();
 for(const b of a.KD_ATB.filter(b=>b.kat)){const v=l=>a.oran(b.kat,l)*(b.vur||1);assert.ok(v(1)<v(12)&&v(12)<v(25));assert.equal(v(25),v(40));assert.ok(v(25)<=5.2,b.id)}assert.deepEqual(a.KD_ATB.map(b=>b.at),[1,5,10,15])});
test('tam takım: üç kostüm aynı takımdan ve üçü de etkin olmalı',()=>{
 const f=Function(DEG+V+`;const P={},kdCur=null,kdBinekKos=p=>{const d=kdKosTanim(p.kos?.binek);return d?.tur==='binek'?d:null},kdSilahUyar=(k,it)=>!!it&&!it.rod&&!!k.yay===!!it.yay;${kes(A,'const KD_TAM_TUR=','const KD_TAM_SES')}${kes(A,'function kdTamTakim','// Kanat')}return {f:kdTamTakim,T:KD_TAM_TUR,K:KD_KOS_TAKIM}`)(),k=id=>({type:'kostum',kos:id});
 const p={cls:'war',eq:{silah:{tier:1},zirh:{tier:1}},kos:{binek:k('anka_binek'),zirh:k('anka_zirh'),silah:k('anka_tek_r')}};assert.equal(f.f(p),'anka');
 assert.equal(f.f({...p,kos:{...p.kos,binek:k('gok_binek')}}),'');assert.equal(f.f({...p,kos:{...p.kos,silah:null}}),'');assert.equal(f.f({...p,eq:{silah:{tier:1}}}),'');assert.equal(f.f({...p,eq:{zirh:{},silah:{yay:1}}}),'');assert.equal(f.f({...p,cls:'spi'}),'');assert.deepEqual(Object.keys(f.T).sort(),Object.keys(f.K).sort())});
test('yavru binek: yalnız sahip olunan binek kostümünün yavrusu gelir, ağdan gelen ad doğrulanır, hiçbir değer vermez',()=>{
 const S=kes(A,'function kdYavruSec','function kdYavruYer'),f=Function(DEG+`const L=[],P={yavru:''},log=t=>L.push(t),kdYavruAd=t=>t,kdKosSahip=id=>id==='kor_binek',kdYavruKaldir=()=>{},save=()=>{},kdPetRender=()=>{},kdIslemSes=()=>{};let kdYavruHata=0;${S}return {P,s:kdYavruSec}`)();
 assert.equal(f.s('gok'),false);assert.equal(f.P.yavru,'');assert.ok(f.s('kor'));assert.equal(f.P.yavru,'kor');f.s('kor');assert.equal(f.P.yavru,'');
 assert.match(A,/typeof l\.yv==='string'&&Object\.hasOwn\(KD_KOS_TAKIM,l\.yv\)/);const Y=kes(A,'class KdYavru','/* ---- Atım penceresi');assert.doesNotMatch(Y,/\bcalc\(|S\.atk|gainExp/)});
test('gerçek ışık eklenmez, eski atılış yolu yerinde durur, modül derlemededir ve simgeler vardır',()=>{assert.doesNotMatch(A,/PointLight|SpotLight|lightBurst/);const pre=oku('base_pre.js');assert.match(pre,/if\(dash\?\.at\)\{if\(kdAtbAdim\(dt\)\)moving=true\}/);assert.match(pre,/else if\(dash\)\{const st=Math\.min\(dash\.left,40\*dt\)/);assert.match(oku('build2.py'),/game_binek_kostum\.js','src\/game_at_beceri\.js'\]/);assert.ok(fs.existsSync(path.join(k,'../oyun/assets/ui/at_beceri.webp')))});
