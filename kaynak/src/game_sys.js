
/* =================== EK EKİPMAN YUVALARI =================== */
Object.assign(TYPES,{
 kalkan:{n:'Kalkan',stat:'def',sl:'Savunma',base:[6,12,20,30,44],tiers:['Kayın Kalkan','Demir Kalkan','Akıncı Kalkanı','Gök Kalkanı','Kadim Kalkan']},
 eldiven:{n:'Eldiven',stat:'atk',sl:'Saldırı Değeri',base:[3,6,10,15,22],tiers:['Deri Eldiven','Zincir Eldiven','Akıncı Eldiveni','Gök Eldiveni','Kadim Eldiven']},
 kupe:{n:'Küpe',stat:'hp',sl:'Maks. HP',base:[30,70,130,210,320],tiers:['Bakır Küpe','Gümüş Küpe','Kehribar Küpe','Gök Taşı Küpe','Kadim Küpe']},
 yuzuk:{n:'Yüzük',stat:'atk',sl:'Saldırı Değeri',base:[4,8,13,19,27],tiers:['Demir Yüzük','Gümüş Yüzük','Mühürlü Yüzük','Gök Yüzüğü','Kadim Yüzük']},
 kemer:{n:'Kemer',stat:'hp',sl:'Maks. HP',base:[40,90,160,250,380],tiers:['Deri Kemer','Tokalı Kemer','Akıncı Kuşağı','Gök Kuşağı','Kadim Kuşak']},
 pelerin:{n:'Pelerin',stat:'def',sl:'Savunma',base:[3,7,12,18,26],tiers:['Yün Pelerin','Keçe Pelerin','Akıncı Pelerini','Gök Pelerini','Kadim Pelerin']}});
SLOTS.push('kalkan','eldiven','kupe','yuzuk','kemer','pelerin');
Object.assign(ICON,{
 kalkan:'<path d="M17 3 L29 7 Q29 22 17 31 Q5 22 5 7 Z"/><path d="M17 7 L17 27" stroke="#1a1008" stroke-width="1.5"/>',
 eldiven:'<path d="M9 30 L9 16 L8 8 Q8 6 10 6 Q12 6 12 8 L13 14 L13 5 Q13 3 15 3 Q17 3 17 5 L17 13 L18 5 Q18 3 20 3 Q22 3 22 5 L22 14 L24 9 Q25 7 27 8 Q28 9 27 11 L24 22 L24 30 Z"/>',
 kupe:'<circle cx="17" cy="8" r="4" fill="none" stroke="#d8c48a" stroke-width="2"/><path d="M17 12 L22 22 L17 31 L12 22 Z"/>',
 yuzuk:'<circle cx="17" cy="20" r="9" fill="none" stroke-width="4" stroke="currentColor"/><path d="M12 9 L17 3 L22 9 L17 13 Z"/>',
 kemer:'<rect x="3" y="13" width="28" height="9" rx="2"/><rect x="13" y="11" width="9" height="13" fill="none" stroke="#d8c48a" stroke-width="2"/>',
 pelerin:'<path d="M10 4 L24 4 L30 31 Q17 27 4 31 Z"/><path d="M10 4 Q17 9 24 4" fill="none" stroke="#1a1008" stroke-width="1.5"/>'});
{const ext={hp:'kemer kupe pelerin',mp:'kupe',atkv:'eldiven yuzuk',defv:'kalkan pelerin eldiven',crit:'yuzuk kupe eldiven',pierce:'yuzuk',vsmon:'eldiven yuzuk',vsstone:'kalkan',vsboss:'yuzuk kupe',aspd:'eldiven',mspd:'pelerin',leech:'yuzuk',expb:'kupe kemer',reduce:'kalkan kemer pelerin'};
 for(const p of CFG.efsun.pool){const e=ext[p.k];if(e)for(const w of e.split(' '))if(!p.t.split(/\s+/).includes(w))p.t+=' '+w}}
const INV_N=64;

/* =================== İKSİRLER, PARŞÖMENLER, AKTİF ETKİLER =================== */
const POT_DEF={
 hp_m:{n:'Orta HP İksiri',c:'#ff8a8a',heal:.5,cd:1,price:120},hp_l:{n:'Büyük HP İksiri',c:'#ff5a5a',heal:.85,cd:1,price:320},
 mp_s:{n:'MP İksiri',c:'#7fb8ff',mana:.4,cd:1,price:90},mp_l:{n:'Büyük MP İksiri',c:'#4f8fff',mana:.85,cd:1,price:260},
 swift:{n:'Rüzgâr İksiri',c:'#b8f0c8',fx:'mspd',v:20,t:90,price:400,d:'Hareket hızı +%20 (90 sn)'},
 fury:{n:'Öfke İksiri',c:'#ffb070',fx:'aspd',v:15,t:90,price:500,d:'Saldırı hızı +%15 (90 sn)'},
 iron:{n:'Demir Deri İksiri',c:'#c8c8c8',fx:'defp',v:25,t:120,price:450,d:'Savunma +%25 (120 sn)'},
 wis:{n:'Bilgelik İksiri',c:'#e8d070',fx:'expb',v:50,t:600,price:1500,d:'Deneyim +%50 (10 dk)'},
 luckg:{n:'Bereket İksiri',c:'#f3d36a',fx:'goldb',v:50,t:600,price:1200,d:'Akçe +%50 (10 dk)'},
 hunt:{n:'Avcı İksiri',c:'#d8a8ff',fx:'dropb',v:30,t:600,price:1800,d:'Eşya düşme şansı +%30 (10 dk)'},
 ward:{n:'Element Direnci İksiri',c:'#9fd8ff',fx:'eres',v:25,t:180,price:700,d:'Mühür ve patron yetenek hasarı -%25 (3 dk)'},
 town:{n:'Köye Dönüş Parşömeni',c:'#e8dcc0',scroll:'town',price:150,d:'Seni Kut Köyü\'ne ışınlar.'},
 tele:{n:'Işınlanma Parşömeni',c:'#e8dcc0',scroll:'tele',price:400,d:'Seçtiğin bölgeye ışınlar.'}};
const FXN={mspd:'Hız',aspd:'Öfke',defp:'Demir Deri',expb:'Bilgelik',goldb:'Bereket',dropb:'Avcı',eres:'Direnç'};
for(const [k,p] of Object.entries(POT_DEF))MATDEF['pot_'+k]={n:p.n,c:p.c,d:p.d||(p.heal?`Canın %${p.heal*100}'ini yeniler.`:`Mananın %${p.mana*100}'ini yeniler.`),pot:k};
Object.assign(MATDEF,{luck:{n:'Kut Tılsımı',c:'#ffd88a',d:'Geliştirme başarı şansını +%10 artırır.'}});
P.fx=P.fx||{};P.opt=Object.assign({autoPot:false,autoPct:35},P.opt||{});
let pcd2=0;
function usePot(k){const p=POT_DEF[k],key='pot_'+k;if(!p||!(P.mats[key]>0)||dead)return;
 if(p.heal&&kdNoPot())return false;
 if(p.heal||p.mana){if(pcd2>0)return;pcd2=p.cd;if(p.heal){const h=Math.round(S.hp*p.heal);P.hp=Math.min(S.hp,P.hp+h);pop(P.x,P.y+2.6,P.z,'+'+fmt(h),'hl')}else{P.mp=Math.min(S.mp,P.mp+S.mp*p.mana)}tone(660,.15,'sine',.04)}
 else if(p.fx){P.fx[p.fx]={v:p.v,t:p.t};calc();log(`${p.n}: ${p.d}`,p.c);[523,659].forEach((f,i)=>tone(f,.2,'sine',.04,i*.1))}
 else if(p.scroll==='town'){P.x=SPAWN.x;P.z=SPAWN.z;P.y=gY(P.x,P.z);setTarget(null);ringFx(P.x,P.y+.3,P.z,4,0x9fd0ff,.6);log('Kut Köyü\'ne döndün.','#9fd0ff')}
 else if(p.scroll==='tele'){openSys('tele');return}
 P.mats[key]--;refreshWins();save()}
function tickFx(dt){let ch=false;for(const k in P.fx){P.fx[k].t-=dt;if(P.fx[k].t<=0){delete P.fx[k];ch=true;log(`${FXN[k]} etkisi sona erdi.`,'#b9a98a')}}if(ch)calc();pcd2-=dt;
 if(P.opt.autoPot&&!dead&&P.hp/S.hp*100<P.opt.autoPct&&pcd2<=0&&potCd<=0){const k=['hp_l','hp_m'].find(x=>P.mats['pot_'+x]>0);if(k)usePot(k);else if(P.pot>0)potion()}}
function renderFxBar(){const b=$('#fxbar');const h=Object.entries(P.fx).map(([k,f])=>`<span class="fxi" title="${FXN[k]}"><b>${FXN[k]}</b>${Math.ceil(f.t)} sn</span>`).join('');if(b.dataset.h!==h){b.innerHTML=h;b.dataset.h=h}}

/* =================== SİMYA KRİSTALLERİ =================== */
const CRY={fire:{n:'Ateş',c:'#ff7a3a',st:'atkp',per:4,u:'Saldırı +%'},ice:{n:'Buz',c:'#8fd8ff',st:'defp',per:5,u:'Savunma +%'},bolt:{n:'Yıldırım',c:'#f3e46a',st:'aspd',per:2,u:'Saldırı hızı +%'},
 earth:{n:'Toprak',c:'#c8a060',st:'hpp',per:6,u:'Maks. HP +%'},soul:{n:'Ruh',c:'#e8e8ff',st:'mpp',per:8,u:'Maks. MP +%'},shadow:{n:'Gölge',c:'#a07aff',st:'crit',per:1.5,u:'Kritik +%'}};
const CQ=['Kırık','Ham','Saf','Parlak','Kusursuz'];
P.cry=P.cry||{};P.cs=P.cs||[null,null,null,null,null,null];
const cryName=k=>{const [t,q]=k.split('_');return`${CQ[q-1]} ${CRY[t].n} Kristali`};
function cryBonus(k){const [t,q]=k.split('_');return{st:CRY[t].st,v:CRY[t].per*q}}

/* =================== HESAP: ETKİ VE KRİSTAL BONUSLARI =================== */
const _calcBase=calc;
calc=function(){_calcBase();if(!S)return;S.goldb=0;S.dropb=0;S.eres=0;let ap=0,dp=0,hp=0,mpp=0;
 for(const [k,f] of Object.entries(P.fx||{})){if(k==='defp')dp+=f.v;else S[k]=(S[k]||0)+f.v}
 for(const c of P.cs||[]){if(!c)continue;const b=cryBonus(c);if(b.st==='atkp')ap+=b.v;else if(b.st==='defp')dp+=b.v;else if(b.st==='hpp')hp+=b.v;else if(b.st==='mpp')mpp+=b.v;else S[b.st]=(S[b.st]||0)+b.v}
 S.atk=Math.round(S.atk*(1+ap/100));S.def=Math.round(S.def*(1+dp/100));S.hp=Math.round(S.hp*(1+hp/100));S.mp=Math.round(S.mp*(1+mpp/100));S.crit=Math.min(S.crit,80);S.aspd=Math.min(S.aspd,100);S.mspd=Math.min(S.mspd||0,60)};
calc();

/* =================== GÖREVLER =================== */
const QUEST_DEF=[
 {id:'q1',name:'Çorak Temizliği',d:'Köyün batısındaki Çorak Ucubelerinden 8 tane kes.',ev:'kill',t:'bozkurt',n:8,lvl:1,rw:{gold:600,exp:300,mats:{pot_hp_m:5}}},
 {id:'q2',name:'İlk Mühür',d:'Pas Tutmuş Mühür\'ü bul ve yok et.',ev:'seal',t:'s1',n:1,lvl:2,rw:{gold:1200,exp:700,mats:{book0:1,upstone:2}}},
 {id:'q3',name:'Demircinin Siparişi',d:'Demirci için 5 Ucube Pençesi topla.',ev:'collect',t:'claw',n:5,lvl:3,rw:{gold:900,exp:500,mats:{luck:1,upstone:2}}},
 {id:'q4',name:'Okuyan Savaşçı',d:'Bir beceri kitabı okuyarak yeteneğini geliştir.',ev:'book',t:'*',n:1,lvl:3,rw:{gold:800,exp:600,mats:{pot_fury:2}}},
 {id:'q5',name:'Keskin Kenar',d:'Bir eşyayı demircide +3 veya üstüne çıkar.',ev:'upg',t:'*',n:3,lvl:4,rw:{gold:1500,exp:900,mats:{protect:2}}},
 {id:'q6',name:'Yağmacı Akını',d:'Güneydeki Yağmacı Devlerden 10 tane kes.',ev:'kill',t:'domuz',n:10,lvl:6,rw:{gold:2400,exp:2200,mats:{pot_hp_l:5,upstone:3}}},
 {id:'q7',name:'Kemik Yazıtları',d:'Savaş alanındaki Kemik Yazıtlı Mühür\'ü yok et.',ev:'seal',t:'s2',n:1,lvl:9,rw:{gold:4000,exp:5000,mats:{book1:1,book2:1}}},
 {id:'q8',name:'Alkarısı\'nın Sonu',d:'Savaş alanının güneyindeki Alkarısı\'nı yen.',ev:'boss',t:'alkarisi',n:1,lvl:14,rw:{gold:12000,exp:15000,mats:{book3:2,luck:3}}}];
P.q=P.q||{act:{},done:[]};
const qDef=id=>QUEST_DEF.find(q=>q.id===id);
function qEvent(ev,t,n=1){let ch=false;for(const [id,c] of Object.entries(P.q.act)){const q=qDef(id);if(!q||q.ev!==ev||(q.t!=='*'&&q.t!==t))continue;const v=ev==='upg'?Math.max(c,n):Math.min(q.n,c+n);if(v!==c){P.q.act[id]=v;ch=true;if(v>=q.n){banner(`Görev tamamlandı: ${q.name}`);log(`Görev hazır: ${q.name}. Köy Muhtarı'na teslim et.`,'#f3d36a');sfx.lvl()}}}if(ch){renderQT();refreshWins()}}
function qAccept(id){const q=qDef(id);if(!q||P.q.act[id]!==undefined||P.q.done.includes(id))return;if(P.lvl<q.lvl){log(`Bu görev için Sv. ${q.lvl} gerekir.`,'#ff8a70');return}P.q.act[id]=0;
 if(q.ev==='collect')P.q.act[id]=Math.min(q.n,P.mats[q.t]||0);log(`Görev alındı: ${q.name}`,'#f3d36a');renderQT();renderSysBody();save()}
function qTurn(id){const q=qDef(id);if(!q||!(P.q.act[id]>=q.n))return;if(!nearNpc('muhtar')){log('Görevi teslim etmek için Köy Muhtarı\'nın yanına git.','#ff8a70');return}
 if(q.ev==='collect'){if((P.mats[q.t]||0)<q.n){log('Malzemeler eksik.','#ff8a70');return}P.mats[q.t]-=q.n}
 delete P.q.act[id];P.q.done.push(id);P.gold+=q.rw.gold;gainExp(q.rw.exp);for(const [k,v] of Object.entries(q.rw.mats||{}))P.mats[k]=(P.mats[k]||0)+v;
 log(`Ödül: ${fmt(q.rw.gold)} akçe, ${fmt(q.rw.exp)} TP${Object.entries(q.rw.mats||{}).map(([k,v])=>', '+MATDEF[k].n+' x'+v).join('')}`,'#f3d36a');sfx.up();renderQT();renderSysBody();save()}
function renderQT(){const el=$('#qtrack');const h=Object.entries(P.q.act).map(([id,c])=>{const q=qDef(id);return q?`<div class="${c>=q.n?'ok':''}"><b>${esc(q.name)}</b> ${c}/${q.n}</div>`:''}).join('');el.innerHTML=h;el.hidden=!h}

/* =================== KÖY NPC'LERİ =================== */
const NPCS=[{id:'demirci',n:'Demirci Ozan',r:'Silah ve zırh geliştirme',x:VILLAGE.x+9,z:VILLAGE.z-16,f:Math.PI*.9,open:()=>{if($('#wUp').hidden)toggleWin('wUp');if($('#wInv').hidden)toggleWin('wInv')}},
 {id:'tuccar',n:'Tüccar Ayaz',r:'İksir, parşömen ve ekipman',x:VILLAGE.x+15,z:VILLAGE.z+8,f:-Math.PI*.6,open:()=>openSys('shop')},
 {id:'simyaci',n:'Simyacı Nergis',r:'Kristal işleme ve üretim',x:VILLAGE.x-15,z:VILLAGE.z+6,f:Math.PI*.4,open:()=>openSys('alch')},
 {id:'muhtar',n:'Köy Muhtarı Tolun',r:'Görevler',x:VILLAGE.x-4,z:VILLAGE.z+12,f:Math.PI,open:()=>openSys('quest')}];
function nearNpc(id){const n=NPCS.find(q=>q.id===id);return n&&Math.hypot(P.x-n.x,P.z-n.z)<6}
function buildNpcs(){for(const n of NPCS){const ch=makeChar(WAR,1.84,m=>{const k=m.clone();k.metalness=.4;k.roughness=.6;k.envMapIntensity=1;return reg(k)});ch.obj.position.set(n.x,gY(n.x,n.z),n.z);ch.obj.rotation.y=n.f;{const pp=partsByShape(ch.obj);if(pp.sword)pp.sword.visible=false;if(pp.shield)pp.shield.visible=false}
  scene.add(ch.obj);n.an=new Anim(ch);n.an.loop('idle');n.an.c.mixer.update(Math.random()*3);
  const el=document.createElement('div');el.className='lt npc';el.innerHTML=`<b>${esc(n.n)}</b><small>${esc(n.r)}</small>`;el.onclick=e=>{e.stopPropagation();talk(n)};$('#lootL').appendChild(el);n.el=el;COL.push({x:n.x,z:n.z,r:.8})}}
function talk(n){if(Math.hypot(P.x-n.x,P.z-n.z)>7){log(`${n.n} ile konuşmak için yaklaş.`,'#b9a98a');return}n.open();tone(440,.08,'sine',.03)}
function tickNpcs(dt){const w=innerWidth,h=innerHeight;for(const n of NPCS){if(!n.an)continue;const d=Math.hypot(n.x-camera.position.x,n.z-camera.position.z);if(d<80)n.an.update(dt);
 if(d>40){n.el.style.display='none';continue}tv.set(n.x,gY(n.x,n.z)+2.35,n.z).project(camera);if(tv.z>1){n.el.style.display='none';continue}n.el.style.display='';n.el.style.transform=`translate(${(tv.x*.5+.5)*w}px,${(-tv.y*.5+.5)*h}px) translate(-50%,-100%)`}}
function talkNear(){const n=NPCS.slice().sort((a,b)=>Math.hypot(P.x-a.x,P.z-a.z)-Math.hypot(P.x-b.x,P.z-b.z))[0];if(n&&Math.hypot(P.x-n.x,P.z-n.z)<6)talk(n);else log('Yakında konuşulacak kimse yok.','#b9a98a')}

/* =================== ÇOK AMAÇLI PENCERE: TÜCCAR, SİMYA, ÜRETİM, GÖREV, REHBER =================== */
let sysKind='shop',alchTab='cry';
function openSys(k){sysKind=k;$('#wSys').hidden=false;renderSysBody()}
const SHOPW=[0,1,2,3].map(t=>({t,price:[300,1500,6000,20000][t]}));
const RECIPES=[
 {id:'r1',n:'Büyük HP İksiri x2',need:{claw:3},gold:100,out:{mats:{pot_hp_l:2}}},
 {id:'r2',n:'Demirci Taşı',need:{bone:4,claw:2},gold:300,out:{mats:{upstone:1}}},
 {id:'r3',n:'Kut Tılsımı',need:{shade:3,upstone:1},gold:800,out:{mats:{luck:1}}},
 {id:'r4',n:'Köye Dönüş Parşömeni x3',need:{hide:2},gold:50,out:{mats:{pot_town:3}}},
 {id:'r5',n:'Ham Ruh Kristali',need:{shade:5},gold:500,out:{cry:'soul_2'}},
 {id:'r6',n:'Ham Toprak Kristali',need:{hide:5},gold:500,out:{cry:'earth_2'}},
 {id:'r7',n:'Akıncı Kılıcı (Nadir)',need:{bone:6,hide:4,upstone:2},gold:3000,out:{item:['silah',14,1]}},
 {id:'r8',n:'Akıncı Kalkanı (Nadir)',need:{bone:5,hide:5,upstone:2},gold:2600,out:{item:['kalkan',14,1]}}];
function canCraft(r){return P.gold>=r.gold&&Object.entries(r.need).every(([k,v])=>(P.mats[k]||0)>=v)}
function craft(id){const r=RECIPES.find(x=>x.id===id);if(!r||!canCraft(r))return;if(r.out.item&&invFree()<1){log('Envanter dolu.','#ff8a70');return}
 P.gold-=r.gold;for(const [k,v] of Object.entries(r.need))P.mats[k]-=v;
 if(r.out.mats)for(const [k,v] of Object.entries(r.out.mats))P.mats[k]=(P.mats[k]||0)+v;if(r.out.cry)P.cry[r.out.cry]=(P.cry[r.out.cry]||0)+1;if(r.out.item){const [t,l,rr]=r.out.item;P.inv.push(makeItem(t,l,rr,0))}
 log(`Üretildi: ${r.n}`,'#f3d36a');[392,523,659].forEach((f,i)=>tone(f,.18,'triangle',.05,i*.07));renderSysBody();save()}
function cryCombine(k){const [t,q]=k.split('_');if(+q>=5||(P.cry[k]||0)<3)return;const cost=(+q)*400;if(P.gold<cost){log('Akçe yetmiyor.','#ff8a70');return}P.gold-=cost;P.cry[k]-=3;const nk=t+'_'+(+q+1);P.cry[nk]=(P.cry[nk]||0)+1;log(`Birleştirildi: ${cryName(nk)}`,CRY[t].c);sfx.ef();renderSysBody();save()}
function cryEquip(k){const i=P.cs.indexOf(null);if(i<0){log('Kristal yuvaların dolu. Önce birini çıkar.','#ff8a70');return}if(!(P.cry[k]>0))return;P.cry[k]--;P.cs[i]=k;calc();renderSysBody();save()}
function cryRemove(i){const k=P.cs[i];if(!k)return;P.cry[k]=(P.cry[k]||0)+1;P.cs[i]=null;calc();renderSysBody();save()}
const ZONES=()=>[['Kut Köyü',SPAWN.x,SPAWN.z],...Object.values(CFG.monsters).map(c=>[c.name+' Ovası',c.zx,c.zz])];
function dropSummary(tabKey,zm){return loot().tables[tabKey].rolls.map(r=>{const nm={cry:'Simya kristali',equip:'Ekipman',potion:'HP İksiri',zmat:MATDEF[zm]?MATDEF[zm].n:'Bölge malzemesi',mat:r.id?MATDEF[r.id].n:'',book:'Beceri kitabı',chest:'Patron sandığı'}[r.cat];return`<span>${esc(nm)} <b>%${r.ch}</b></span>`}).join('')}
function renderSysBody(){if($('#wSys').hidden)return;const B=$('#sysBd');let h='',title='';
 if(sysKind==='shop'){title='Tüccar Ayaz';h=`<p class="note">Akçe: <b>${fmt(P.gold)}</b>. Satmak için envanterde eşyayı seçip "Sat" düğmesine bas.</p><h4>İksir ve parşömenler</h4><div class="shg">`+Object.entries(POT_DEF).map(([k,p])=>`<div class="shi"><b style="color:${p.c}">${esc(p.n)}</b><small>${esc(MATDEF['pot_'+k].d)}</small><button class="mb sm" data-buy="pot:${k}" ${P.gold<p.price?'disabled':''}>${fmt(p.price)} akçe</button></div>`).join('')+`<div class="shi"><b style="color:#ff9a8a">HP İksiri (küçük)</b><small>Canın %35'ini yeniler (Q).</small><button class="mb sm" data-buy="hp:1" ${P.gold<40?'disabled':''}>40 akçe</button></div></div><h4>Silahlar (Normal, +0)</h4><div class="shg">`+SHOPW.map(w=>`<div class="shi"><b>${esc(TYPES.silah.tiers[w.t])}</b><small>Seviye ${w.t*7+1}+ · Saldırı ${TYPES.silah.base[w.t]}</small><button class="mb sm" data-buy="w:${w.t}" ${P.gold<w.price?'disabled':''}>${fmt(w.price)} akçe</button></div>`).join('')+`</div>`}
 if(sysKind==='alch'){title='Simyacı Nergis';h=`<div class="ag"><button class="mb ${alchTab==='cry'?'on':''}" data-at="cry">Kristaller</button><button class="mb ${alchTab==='craft'?'on':''}" data-at="craft">Üretim</button></div>`;
  if(alchTab==='cry'){h+=`<p class="note">Aynı türden 3 kristal birleşince bir üst kaliteye çıkar. Yuvaya takılan kristaller karakterine güç verir.</p><div class="csl">${P.cs.map((k,i)=>`<div class="cs" style="--c:${k?CRY[k.split('_')[0]].c:'#3a2a18'}">${k?`<b>${esc(cryName(k))}</b><small>${CRY[k.split('_')[0]].u}${cryBonus(k).v}</small><button class="mb sm" data-cr="${i}">Çıkar</button>`:'<small>Boş yuva</small>'}</div>`).join('')}</div>
   <div class="shg">${Object.keys(P.cry).filter(k=>P.cry[k]>0).map(k=>{const t=k.split('_')[0],q=+k.split('_')[1];return`<div class="shi"><b style="color:${CRY[t].c}">${esc(cryName(k))} x${P.cry[k]}</b><small>${CRY[t].u}${cryBonus(k).v}</small><span><button class="mb sm" data-ce="${k}">Tak</button>${q<5?`<button class="mb sm" data-cc="${k}" ${P.cry[k]<3?'disabled':''}>3 → 1 birleştir (${fmt(q*400)})</button>`:''}</span></div>`}).join('')||'<p class="tl">Henüz kristalin yok. Mühürlerden ve yaratıklardan düşer.</p>'}</div>`}
  else h+=`<div class="shg">${RECIPES.map(r=>`<div class="shi"><b>${esc(r.n)}</b><small>${Object.entries(r.need).map(([k,v])=>`<span style="color:${(P.mats[k]||0)>=v?'#9fe08a':'#ff8a70'}">${esc(MATDEF[k].n)} ${P.mats[k]||0}/${v}</span>`).join(' · ')} · ${fmt(r.gold)} akçe</small><button class="mb sm" data-cf="${r.id}" ${canCraft(r)?'':'disabled'}>Üret</button></div>`).join('')}</div>`}
 if(sysKind==='quest'){title='Görevler';h=QUEST_DEF.map(q=>{const a=P.q.act[q.id],done=P.q.done.includes(q.id);const st=done?'<span class="tl">Tamamlandı</span>':a!==undefined?(a>=q.n?`<button class="mb sm" data-qt="${q.id}">Teslim et</button>`:`<span class="tl">${a}/${q.n}</span>`):`<button class="mb sm" data-qa="${q.id}" ${P.lvl<q.lvl?'disabled':''}>Görevi al${P.lvl<q.lvl?' (Sv. '+q.lvl+')':''}</button>`;
  return`<div class="qr ${done?'dn':''}"><div><b>${esc(q.name)}</b><small>${esc(q.d)}</small><small class="rw">Ödül: ${fmt(q.rw.gold)} akçe · ${fmt(q.rw.exp)} TP${Object.entries(q.rw.mats||{}).map(([k,v])=>' · '+esc(MATDEF[k].n)+' x'+v).join('')}</small></div>${st}</div>`}).join('')+`<p class="note">Görevleri Köy Muhtarı Tolun'dan alıp ona teslim edersin.</p>`}
 if(sysKind==='guide'){title='Avlanma Rehberi';h=`<h4>Yaratıklar</h4>`+Object.entries(CFG.monsters).map(([k,c])=>`<div class="gr"><b>${esc(c.name)}</b> <small>Sv. ${c.lvl} · ${esc(c.name)} Ovası · %12 elit</small><div class="gd">${dropSummary('mob',ZMAT[k])}</div></div>`).join('')+
  `<h4>Kadim Mühürler</h4>`+Object.entries(CFG.stones).map(([k,c])=>`<div class="gr"><b>${esc(c.name)}</b> <small>Sv. ${c.lvl} · ${esc((SEALDEF[k]||{}).el||'')} · koruyucu: ${esc(CFG.monsters[c.guard].name)}</small><div class="gd">${dropSummary('seal',ZMAT[c.guard])}</div></div>`).join('')+
  `<h4>Patronlar</h4>`+Object.entries(CFG.bosses).map(([k,c])=>`<div class="gr"><b>${esc(c.name)}</b> <small>Sv. ${c.lvl} · özel sandık: ${esc(MATDEF['chest_'+k].n)}</small><div class="gd">${dropSummary('boss',ZMAT[c.summon])}</div></div>`).join('')}
 if(sysKind==='tele'){title='Işınlanma';h=`<p class="note">Bir bölge seç. Parşömen ışınlanınca harcanır.</p><div class="ag">${ZONES().map(([n,x,z],i)=>`<button class="mb" data-tz="${i}">${esc(n)}</button>`).join('')}</div>`}
 $('#sysT').textContent=title;B.innerHTML=h}
document.addEventListener('click',e=>{const t=e.target.closest('[data-buy],[data-at],[data-cf],[data-cc],[data-ce],[data-cr],[data-qa],[data-qt],[data-tz],[data-up2]');if(!t)return;const d=t.dataset;
 if(d.buy){const [k,v]=d.buy.split(':');if(sysKind==='shop'&&!nearNpc('tuccar')){log('Alışveriş için Tüccar Ayaz\'ın yanına git.','#ff8a70');return}
  if(k==='pot'){const p=POT_DEF[v];if(P.gold<p.price)return;P.gold-=p.price;P.mats['pot_'+v]=(P.mats['pot_'+v]||0)+1}
  if(k==='hp'){if(P.gold<40)return;P.gold-=40;P.pot++}
  if(k==='w'){const w=SHOPW[+v];if(P.gold<w.price)return;if(invFree()<1){log('Envanter dolu.','#ff8a70');return}P.gold-=w.price;P.inv.push(makeItem('silah',w.t*7,0,0))}
  tone(990,.06,'sine',.03);renderSysBody();refreshWins();save()}
 if(d.at){alchTab=d.at;renderSysBody()}if(d.cf)craft(d.cf);if(d.cc)cryCombine(d.cc);if(d.ce)cryEquip(d.ce);if(d.cr!==undefined)cryRemove(+d.cr);if(d.qa)qAccept(d.qa);if(d.qt)qTurn(d.qt);
 if(d.tz!==undefined){if(!(P.mats.pot_tele>0))return;const z=ZONES()[+d.tz];P.mats.pot_tele--;P.x=z[1];P.z=z[2];if(!walkable(P.x,P.z)){for(let r=2;r<40;r+=2){const a=R(0,6.28);if(walkable(z[1]+Math.cos(a)*r,z[2]+Math.sin(a)*r)){P.x=z[1]+Math.cos(a)*r;P.z=z[2]+Math.sin(a)*r;break}}}P.y=gY(P.x,P.z);$('#wSys').hidden=true;ringFx(P.x,P.y+.3,P.z,4,0x9fd0ff,.6);log(`Işınlandın: ${z[0]}`,'#9fd0ff');save()}});

/* =================== ELİT YARATIKLAR =================== */
LOOT_DEF.tables.elite={gold:2.5,rolls:[{cat:'equip',ch:30,rar:[35,45,16,4,0,0,0],plus:[60,30,10]},{cat:'zmat',ch:60,min:2,max:4},{cat:'mat',id:'upstone',ch:20},{cat:'mat',id:'change',ch:12},{cat:'book',ch:3,pity:true},{cat:'cry',ch:15},{cat:'potion',ch:30,min:1,max:3}]};
if(!CFG.loot.tables.elite)CFG.loot.tables.elite=clone(LOOT_DEF.tables.elite);
for(const k of ['mob','seal'])if(!CFG.loot.tables[k].rolls.some(r=>r.cat==='cry'))CFG.loot.tables[k].rolls.push({cat:'cry',ch:k==='seal'?60:2,min:1,max:k==='seal'?2:1});
for(const k of ['seal','boss'])if(!CFG.loot.tables[k].rolls.some(r=>r.id==='luck'))CFG.loot.tables[k].rolls.push({cat:'mat',id:'luck',ch:k==='seal'?8:40});
function makeElite(e){e.elite=true;const c=cfgOf(e);e.maxhp=e.hp=Math.round(c.hp*2.5);e.obj.scale.setScalar((c.size||1)*1.15);for(const m of e.mats){m.userData.baseEm=new THREE.Color(.16,.05,.0);m.emissive.copy(m.userData.baseEm)}}

/* =================== KAYIT: INDEXEDDB (yerel depo yedekli) =================== */
let IDB=null;try{const rq=indexedDB.open('kut_oyun',1);rq.onupgradeneeded=()=>rq.result.createObjectStore('kayit');rq.onsuccess=()=>{IDB=rq.result;idbLoad()}}catch(e){}
function idbSave(){if(!IDB)return;try{P.ts=Date.now();IDB.transaction('kayit','readwrite').objectStore('kayit').put(JSON.parse(JSON.stringify(P)),'oyuncu')}catch(e){}}
function idbLoad(){try{const g=IDB.transaction('kayit').objectStore('kayit').get('oyuncu');g.onsuccess=()=>{const v=g.result;if(v&&v.ts&&(!P.ts||v.ts>P.ts+2000)&&!started){Object.assign(P,v);calc();log('Kayıt IndexedDB\'den yüklendi.','#9fd0ff')}}}catch(e){}}
