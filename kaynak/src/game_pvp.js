/* =================== PvP MODU VE DERECE ===================
   Dört mod: Barış, Düşman, Lonca, Serbest. Şehirde, zindanda, düelloda ve Sv. 15 altında oyuncuya saldırılamaz.
   Derece -20.000 ile 20.000 arasıdır: suçsuz oyuncu kesen düşer; Düşman modundakiler onu kesebilir.
   286: Serbest modda suçsuz kesenin derecesi her zaman eksiye iner. Eksi derece ismin rengini değiştirmez ama ölünce çantadan eşya düşürtür.
   Serbest ya da Lonca modunda suçsuz birine vuran 30 saniye saldırgan sayılır: adı herkeste koyulaşır, modu ne olursa olsun herkes ona saldırabilir.
   Hasarı düelloda olduğu gibi vurulan taraf kendi zırhıyla hesaplar. Sunucu yoktur: kurallar iki istemcide de denetlenir. */
const KD_PVP={lvl:15,suc:-2000,sinir:20000,kin:60,savas:10,saldirgan:30,renk:'#cc6426',menzil:34,
 mod:{baris:['Barış','Oyunculara ilk sen saldıramazsın. Sana saldırana karşılık verebilirsin.'],
  dusman:['Düşman','Yalnız derecesi eksi olanlara saldırırsın. Derecen düşmez.'],
  lonca:['Lonca','Kendi loncan ve grubun dışında herkese saldırırsın. İlk vuran sen olursan adın koyulaşır, herkes sana saldırabilir.'],
  serbest:['Serbest','Grubun dışında herkese saldırırsın. Suçsuz birini öldürürsen derecen eksiye düşer; eksi derecede ölünce eşya düşürürsün.']},
 derece:[[12000,'Kahraman','#4fa8ff'],[8000,'Soylu','#66b6ff'],[4000,'İyi','#84c6ff'],[1000,'Arkadaşça','#a6d8ff'],[0,'Tarafsız',''],[-3999,'Agresif','#ff9c86'],[-7999,'Hileli','#ff7560'],[-11999,'Kötü Niyetli','#ff4f3e'],[-Infinity,'Zalim','#ff2a22']],
 // İyi derecenin gücü: [canavara, Kor Taşına, patrona karşı %]. Oyuncuya karşı etkisi yoktur.
 guc:[[10,10,5],[6,6,3],[4,4,2],[2,2,1]],
 // Eksi derecede ölünce: [en az bir eşya düşürme olasılığı %, en çok parça]. Sıra: Agresif, Hileli, Kötü Niyetli, Zalim.
 dusur:[[30,1],[50,1],[75,2],[100,2]]};
const kdDereceDusur=k=>KD_PVP.dusur[k-5]||[0,0];
// Suçsuz keseni bekleyen yeni puan. Serbest modda artı puan korumaz: önce sıfıra, sonra eksiye iner.
const kdPvpCeza=(mod,n)=>kdPvpSinir((mod==='serbest'?Math.min(0,n):n)+KD_PVP.suc);
const KD_DERECE_GUC=['Canavarlara Karşı Güç','Metinlere Karşı Güç','Patronlara Karşı Güç'],kdDereceGuc=k=>KD_PVP.guc[k]||[0,0,0];
const kdPvpKademe=n=>KD_PVP.derece.findIndex(q=>n>=q[0]);
const kdPvpSinir=n=>Math.max(-KD_PVP.sinir,Math.min(KD_PVP.sinir,Math.round(Number.isFinite(+n)?+n:0)));
/* Saldırı izni. o: karşı oyuncu {lvl,kademe,guild,party,sal}; sal: az önce suçsuz birine saldırdı. kin: o oyuncu önce bana saldırdı mı. */
function kdPvpIzin(mod,ben,o,kin){
 if(!(ben.lvl>=KD_PVP.lvl)||!(o.lvl>=KD_PVP.lvl)||o.party)return false;if(typeof kdLonSavasta==='function'&&kdLonSavasta(ben.guild,o.guild))return true;if(kin||o.sal)return true;
 if(mod==='dusman')return o.kademe>4;if(mod==='lonca')return !!ben.guild&&ben.guild!==o.guild;return mod==='serbest'}
// Bu vuruş beni saldırgan yapar mı: karşılık, kırmızı isim, başka bir saldırgan ve lonca savaşı saymaz.
const kdPvpSuc=(mod,ben,o,kin)=>(mod==='serbest'||mod==='lonca')&&!kin&&!o.sal&&!(o.kademe>4)&&!(typeof kdLonSavasta==='function'&&kdLonSavasta(ben.guild,o.guild));
/* 284 · Her canavar, her metin (Kor Taşı) ve her patron 1 derece puanı verir. */
const kdPvpAv=e=>!e.kdDuel&&!e.kdPvp&&['mob','stone','boss'].includes(e.kind)?1:0;

const kdPvp={ent:new Map(),once:new Map(),ilk:new Map(),vur:new Map(),gelen:new Map(),son:-99,t:0,sure:0,sal:-99,p:null,n:0,tut:0,key:'',guild:''};
const kdPvpP=()=>{let v=P.pvp;if(!v||typeof v!=='object')v=P.pvp={mod:'baris',derece:0,oldurme:0};if(!Object.hasOwn(KD_PVP.mod,v.mod))v.mod='baris';v.derece=kdPvpSinir(v.derece);v.oldurme=Math.max(0,v.oldurme|0);return v};
const kdPvpTaze=(m,id,s)=>{const t=m.get(id);return t!==undefined&&now-t<s&&now>=t};
const kdPvpBen=()=>({lvl:P.lvl,guild:kdPvp.guild});
function kdPvpO(id){const a=kdPeers.get(id),l=kdFast.get(id)?.look,k=l?.dr;return a?{lvl:l?.lvl||a.v.lvl||1,kademe:Number.isInteger(k)&&k>=0&&k<9?k:4,guild:a.v.guild||'',party:!!a.v.party,sal:l?.sg===1}:null}
const kdPvpSal=(pay=0)=>now<kdPvp.sal+pay;
// Güvenli bölge denetimi oyunun kendi kuralıyla, başka bir nokta için yapılır.
function kdPvpGuven(x,z){const a=P.x,b=P.z;P.x=x;P.z=z;try{return inSafe()||(typeof znHere==='function'&&znHere())||navRegion(x,z)==='kule'}finally{P.x=a;P.z=b}}
const kdPvpAlan=()=>started&&!dead&&!DGS.on&&!kdDuel.id&&kdNet.live&&kdInField()&&!kdPvpGuven(P.x,P.z);
const kdPvpDovus=()=>now-kdPvp.son<KD_PVP.savas&&now>=kdPvp.son;
function kdPvpBirak(id){const e=kdPvp.ent.get(id);if(!e)return;kdPvp.ent.delete(id);e.dead=true;const i=ents.indexOf(e);if(i>=0)ents.splice(i,1);scene.remove(e.obj);if(target===e)setTarget(null);if(CMD?.e===e)cancelCmd()}
function kdPvpUygun(id,a){
 const f=kdFast.get(id);if(!a.ch||!f?.last||a.kdHidden||f.hide||a.v.dead||f.buf.at(-1)?.d||kdMs()-f.at>3500)return false;
 if(Math.hypot(f.last.x-P.x,f.last.z-P.z)>50||kdPvpGuven(f.last.x,f.last.z))return false;
 if(typeof kdLsRakip==="function"&&kdLs.on)return kdLsRakip(id);
 return kdPvpIzin(kdPvpP().mod,kdPvpBen(),kdPvpO(id),kdPvpTaze(kdPvp.once,id,KD_PVP.kin))}
function kdPvpTick(dt){
 if(kdPvp.p!==P){for(const id of [...kdPvp.ent.keys()])kdPvpBirak(id);for(const m of [kdPvp.once,kdPvp.ilk,kdPvp.vur,kdPvp.gelen])m.clear();kdPvp.p=P;kdPvp.son=-99;kdPvp.sal=-99;kdPvp.sure=0}
 if(kdPvp.salVar&&!kdPvpSal()){kdPvp.salVar=false;kdLookKey='';kdLookT=0;kdPvp.t=0;if(started&&!dead)log('Adın eski rengine döndü. Artık yalnız PvP kuralına göre saldırıya açıksın.','#9ff797')}
 if(!started)return;const v=kdPvpP();
 // Şehir dışında geçen süre: eksi derece dakikada 6, diğerleri iki dakikada 1 puan toparlar.
 if(!dead&&kdInField()&&!inSafe()&&!(typeof kdLsRakip==="function"&&kdLs.on)){kdPvp.sure+=dt;const s=v.derece<0?10:120;if(kdPvp.sure>=s){kdPvp.sure=0;kdPvpEkle(1)}}
 kdPvp.t-=dt;if(kdPvp.t<=0){kdPvp.t=.25;kdPvp.guild=kdRoomUI?.state()?.guild||'';const alan=kdPvpAlan();
  for(const id of [...kdPvp.ent.keys()])if(!alan||!kdPeers.has(id)||!kdPvpUygun(id,kdPeers.get(id)))kdPvpBirak(id);
  if(alan)for(const [id,a] of kdPeers)if(!kdPvp.ent.has(id)&&kdPvpUygun(id,a)){const e=kdDuelEnt(a);e.kdPvp=id;e.hp=clamp(a.v.hp??1,.01,1)*e.maxhp;kdPvp.ent.set(id,e)}
  kdPvpCiz()}
 for(const [id,e] of kdPvp.ent){const a=kdPeers.get(id);if(!a?.ch)continue;const p=a.ch.obj.position;
  e.x=e.hx=p.x;e.z=e.hz=p.z;e.face=a.ch.obj.rotation.y;e.kt=0;e.state='idle';e.moving=false;e.kdCfg.lvl=kdPvpO(id)?.lvl||e.kdCfg.lvl;
  if(now-(e.kdHpT??-9)>3)e.hp=clamp(a.v.hp??1,.01,1)*e.maxhp;
  if(e.stun>0||e.root>0||e.slowT>0){if(kdPvpTaze(kdPvp.vur,id,3))kdNet.send(kdFast.get(id)?.netId,{t:'ps',s:kdR(Math.min(1.2,e.stun||0)),r:kdR(Math.min(1.5,e.root||0)),w:kdR(Math.min(3,e.slowT||0)),k:kdR(clamp(e.slow||0,0,.6))});e.stun=e.root=e.slowT=e.slow=0}}}
function kdPvpEkle(n){const v=kdPvpP(),a=kdPvpKademe(v.derece);v.derece=kdPvpSinir(v.derece+n);const b=kdPvpKademe(v.derece);
 if(a!==b){const [,ad,renk]=KD_PVP.derece[b];log('Yeni derecen: '+ad,renk||'#e6dcc6');kdLookKey='';calc();save()}}
{const o=calc;calc=function(){const r=o.apply(this,arguments);if(S&&P){const [a,b,c]=kdDereceGuc(kdPvpKademe(kdPvpSinir(P.pvp?.derece)));S.vsmon=(S.vsmon||0)+a;S.vsstone=(S.vsstone||0)+b;S.vsboss=(S.vsboss||0)+c}return r}}
function kdPvpMod(m){
 if(!Object.hasOwn(KD_PVP.mod,m)||!started)return false;const v=kdPvpP();if(v.mod===m)return true;
 if(m!=='baris'&&P.lvl<KD_PVP.lvl){log('PvP modları Sv. '+KD_PVP.lvl+' ile açılır.','#ffbd84');return false}
 if(m==='lonca'&&!kdRoomUI?.state()?.guild){log('Lonca modu için önce bir loncaya gir.','#ffbd84');return false}
 if(kdPvpDovus()){log('Dövüş sırasında PvP modu değişmez. '+Math.ceil(KD_PVP.savas-(now-kdPvp.son))+' sn bekle.','#ffbd84');return false}
 v.mod=m;kdPvp.t=0;kdLookKey='';kdLookT=0;log('PvP modu: '+KD_PVP.mod[m][0]+'. '+KD_PVP.mod[m][1],m==='baris'?'#9ff797':'#ffd27a');save();return true}

/* ---- vuruş ---- */
{const old=update;update=function(dt){kdPvpTick(dt);return old(dt)}}
{const old=nearestAuto;nearestAuto=function(r){ // kendiliğinden hedef seçimi oyuncuya kilitlenmez
 const l=[...kdPvp.ent.values()];for(const e of l)e.dead=true;try{return old(r)}finally{for(const e of l)e.dead=false}}}
{const old=hurtEnt;hurtEnt=function(e,mult,kind){
 const id=e?.kdPvp;if(!id)return old.apply(this,arguments);if(kdReplay||e.dead||kdPvp.ent.get(id)!==e||!kdPvpAlan())return;
 const net=kdFast.get(id)?.netId;if(!net)return;
 const crit=Math.random()*100<S.crit,pierce=Math.random()*100<S.pierce;e.kdCritical=crit;let d=S.atk*kdZar(kind)*mult;if(crit)d*=2+(S.critDmg||0)/100;
 kdPvp.son=now;kdPvp.vur.set(id,now);{const o=kdPvpO(id),kin=kdPvpTaze(kdPvp.once,id,KD_PVP.kin);if(o&&!(typeof kdLsRakip==="function"&&kdLs.on)&&kdPvpSuc(kdPvpP().mod,kdPvpBen(),o,kin)){if(!kdPvpSal()){kdLookKey='';kdLookT=0;kdPvp.t=0;kdPvp.salVar=true;log('Suçsuz birine saldırdın: adın koyulaştı. Son vuruşundan sonra '+KD_PVP.saldirgan+' saniye herkes sana saldırabilir.','#ff9a5c')}kdPvp.sal=now+KD_PVP.saldirgan}}
 if(!kdPvpTaze(kdPvp.once,id,KD_PVP.kin))kdPvp.ilk.set(id,now);
 kdWaitImpact(e,++kdPvp.n,kind);
 kdNet.send(net,{t:'ph',...(e.kdBsEk||{}),basic:['normal','finisher','secondary'].includes(kind),n:kdPvp.n,m:kdPvpP().mod,d:Math.round(d),q:kdR(Math.min(1,mult)),c:crit?1:0,p:pierce?1:0,k:e.kdSektir?3:kind==='finisher'?2:kind==='dot'?0:mult>=2.4?2:1});
}}
function kdPvpKabul(p,mod){ // gelen saldırı benim kurallarıma göre de geçerli mi
 if(!kdPvpAlan()||god||protT>0)return null;const id=kdIdOf(p),f=kdFast.get(id)?.last,o=id&&kdPvpO(id);if(!f||!o)return null;
 if(Math.hypot(f.x-P.x,f.z-P.z)>KD_PVP.menzil||kdPvpGuven(f.x,f.z))return null;
 if(typeof kdLsRakip==="function"&&kdLs.on)return kdLsRakip(id)?{id,f}:null;
 return kdPvpIzin(mod,{lvl:o.lvl,guild:o.guild},{lvl:P.lvl,kademe:kdPvpKademe(kdPvpP().derece),guild:kdPvp.guild,party:o.party,sal:kdPvpSal(5)},kdPvpTaze(kdPvp.ilk,id,KD_PVP.kin+10))?{id,f}:null}
kdNet.on.ph=(m,p)=>{
 if(!kdNum(m.d)||m.d<=0||!Object.hasOwn(KD_PVP.mod,m.m))return;const q=kdPvpKabul(p,m.m);if(!q)return;const {id,f}=q;
 // Oyuncu başına saniyede en fazla 24 vuruş
 const t=performance.now(),w=(kdPvp.gelen.get(id)||[]).filter(x=>t-x<1000);if(w.length>=24)return;w.push(t);kdPvp.gelen.set(id,w);
 kdPvp.son=now;if(!kdPvpTaze(kdPvp.ilk,id,KD_PVP.kin)){if(!kdPvpTaze(kdPvp.once,id,KD_PVP.kin)){log(p.name+' sana saldırıyor!','#ff7560');kdPvp.t=0}kdPvp.once.set(id,now)}
 let d=Math.min(m.d,1e6);if(!m.p)d=kdDengeOyuncu(kdDn(),d,S.def,m.q);d*=1-Math.min(75,S.reduce||0)/100;if(shield>0)d*=1-SHIELD_R/100;
 d=Math.min(d*(m.basic?kdFuryRisk():1)*KD_DUEL_SCALE,S.hp*KD_DUEL_CAP);if(typeof kdAyAlinan==='function')d=kdAyAlinan(d,f,!!m.basic,{id});if(typeof kdKorumaPay==='function')d=kdKorumaPay(d,f);d=Math.max(1,Math.round(d));P.hp=Math.max(0,P.hp-d);lastHurt=now;kdImpactKick(m.k===2?'elite':'hurt');pop(P.x,P.y+2.6,P.z,'-'+fmt(d),'me');
 if(typeof kdBlkIptal==='function')kdBlkIptal('Hasar aldın, balık tutmayı bıraktın.');
 kdNet.send(p.id,{t:'pr',n:m.n,d,c:m.c?1:0,h:Math.round(P.hp),m:S.hp});
 if(P.hp<=0){if(typeof kdLsOlum==='function'&&kdLs.on){kdLsOlum(id);return}kdNet.send(p.id,{t:'po'});log(p.name+' seni yendi.','#ff7560');for(const x of [kdPvp.once,kdPvp.ilk])x.delete(id);kdPvp.son=-99;kdPvp.sal=-99;kdPvp.katil={net:p.id,ad:p.name,ayni:p.build===GAME_BUILD};try{die()}finally{kdPvp.katil=null}return}
 const dx=P.x-f.x,dz=P.z-f.z;
 if(m.k===3){if(now>=(kdPvp.sek||0)&&Math.hypot(dx,dz)<5){kdPvp.sek=now+.28;kdMePush(dx,dz,1.82,.22);hitReact('mob')}}
 else if(m.k===2){kdMePush(dx,dz,1.9,.30);if(!kdMeDown(1.25,!!m.basic&&f.c==='kd_nin_d_atk4'))hitReact('boss')}else if(m.k===1){kdMePush(dx,dz,.22,.12);hitReact('mob')}};
kdNet.on.pr=(m,p)=>{const e=kdPvp.ent.get(kdIdOf(p));if(!e||!kdNum(m.d,m.h,m.m))return;if(!kdConfirmImpact(e,m))return;e.maxhp=Math.max(1,m.m);e.hp=clamp(m.h,0,e.maxhp);e.kdCfg.hp=e.maxhp;e.kdHpT=now;pop(e.x,gY(e.x,e.z)+2.9,e.z,fmt(m.d),m.c?'cr':'');if(target===e)updTF()};
kdNet.on.ps=(m,p)=>{const w=kdPvp.gelen.get(kdIdOf(p));if(!kdNum(m.s,m.r,m.w,m.k)||!w?.length||performance.now()-w.at(-1)>3000||!kdPvpAlan()||god||protT>0)return; // yalnız az önce geçerli vuruş yapan tutabilir
 const h=clamp(Math.max(m.s,m.r),0,1.5);if(h>0&&now>kdPvp.tut){kdHold=Math.max(kdHold,h);kdPvp.tut=now+h+2.5;clearMoveState();log(m.s>0?'Sersemledin!':'Yerinde tutuldun!','#ff9a70')}if(m.w>0){kdSlowT=clamp(m.w,0,3);kdSlowK=1-clamp(m.k,0,.6)}};
kdNet.on.po=(m,p)=>{ // yendiğim oyuncu bildirir; son 15 saniyede ona vurmuş olmalıyım
 const id=kdIdOf(p);if(!id||!kdPvpTaze(kdPvp.vur,id,15))return;const o=kdPvpO(id),hak=kdPvpTaze(kdPvp.once,id,KD_PVP.kin)||o?.kademe>4||o?.sal||typeof kdLonSavasta==='function'&&kdLonSavasta(kdPvp.guild,o?.guild),v=kdPvpP();
 (kdPvp.yendi??=new Map()).set(p.id,{t:now,n:0});kdPvp.vur.delete(id);kdPvp.once.delete(id);kdPvp.ilk.delete(id);v.oldurme++;kdPvpBirak(id);banner(p.name+' yenildi');
 if(hak)log(p.name+' oyuncusunu yendin. Derecen düşmedi.','#9ff797');else{const n=kdPvpCeza(v.mod,v.derece)-v.derece;log(p.name+' suçsuzdu. Derece '+fmt(n),'#ff7560');kdPvpEkle(n)}save()};
{const old=kill;kill=function(e){const v=e.dead,r=old.apply(this,arguments);if(!v&&!kdReplay&&e.dead){const n=kdPvpAv(e);if(n)kdPvpEkle(n)}return r}}

/* ---- eksi derecede ölüm: çantadan eşya düşer ----
   Oyuncu öldürdüyse düşen eşya onun önüne, canavar öldürdüyse öldüğün yere düşer. Giyili, bağlı ve kilitli eşya, binek ve pet düşmez. Düello sayılmaz. */
function kdPvpDusecek(p,kademe,rnd=Math.random){
 const [sans,en]=kdDereceDusur(kademe);if(!sans||rnd()*100>=sans)return [];
 const h=p.inv.filter(i=>i&&!i.bound&&!i.locked&&!i.rod).map(it=>({it})),y=[...(p.pot>0?[['hp',p.pot]]:[]),...Object.entries(p.mats||{})].filter(([k,n])=>Number.isInteger(n)&&n>0&&(k==='hp'||MATDEF[k]&&!MATDEF[k].mount&&!MATDEF[k].pet)).map(([id,n])=>({id,q:Math.max(1,Math.min(20,Math.ceil(n*.25)))})),L=[];
 // Önce ekipman; çantada ekipman yoksa yığın eşyası
 for(let n=en;n>0;n--){const c=h.length?h:y;if(!c.length)break;L.push(c.splice(Math.floor(rnd()*c.length),1)[0])}return L}
function kdPvpDusur(){
 const L=kdPvpDusecek(P,kdPvpKademe(kdPvpP().derece));if(!L.length)return;const k=kdPvp.katil,ad=[];
 L.forEach((d,i)=>{const a=i*2.1+.6,x=P.x+Math.cos(a)*1.4,z=P.z+Math.sin(a)*1.4;
  if(d.it){P.inv.splice(P.inv.indexOf(d.it),1);ad.push(itemName(d.it))}else{if(d.id==='hp')P.pot-=d.q;else P.mats[d.id]-=d.q;ad.push((d.id==='hp'?kdHp.name:MATDEF[d.id].n)+' ×'+d.q)}
  if(k?.ayni)kdNet.send(k.net,{t:'pd',x:kdR(x),z:kdR(z),...(d.it?{i:JSON.parse(JSON.stringify(d.it))}:{k:d.id,q:d.q})});
  else spawnDrop(d.it?{kind:'item',it:d.it,eski:1}:d.id==='hp'?{kind:'pot',q:d.q,eski:1}:{kind:'mat',id:d.id,q:d.q,eski:1},x,z)});
 sel=null;kdSelected=null;log('Derecen eksi olduğu için düşürdün: '+ad.map(esc).join(', '),'#ff7560');refreshWins();save()}
{const o=die;die=function(){const v=dead,r=o.apply(this,arguments);if(!v&&dead&&!kdReplay&&!DGS.on&&!kdDuel.id)kdPvpDusur();return r}}
kdNet.on.pd=(m,p)=>{ // yalnız az önce yendiğim oyuncudan, ölüm başına en çok iki parça
 const y=kdPvp.yendi?.get(p.id);if(!started||!y||now-y.t>10||now<y.t||y.n>=2||!kdNum(m.x,m.z)||Math.hypot(m.x-P.x,m.z-P.z)>60)return;y.n++;
 if(m.i){const it=kdTrItem(m.i);if(it)spawnDrop({kind:'item',it,eski:1},m.x,m.z)}
 else{const q=kdTrMats({[m.k]:m.q})[m.k];if(q&&q<=20&&!MATDEF[m.k]?.mount&&!MATDEF[m.k]?.pet)spawnDrop(m.k==='hp'?{kind:'pot',q,eski:1}:{kind:'mat',id:m.k,q,eski:1},m.x,m.z)}};

/* ---- isimler ---- */
{const old=kdLook;kdLook=function(){const l=old.apply(this,arguments);l.dr=kdPvpKademe(kdPvpP().derece);if(kdPvpSal())l.sg=1;return l}}
function kdPvpEtiket(kok,ad,kademe,kizgin,gm,sal){
 const [,yazi,renk]=KD_PVP.derece[kademe],b=ad;let s=kok.querySelector('.kd-derece');const key=kademe+'|'+(kizgin?1:0)+(sal?1:0);if(s?.dataset.k===key)return;
 if(!s){s=document.createElement('i');s.className='kd-derece';b.after(s)}s.dataset.k=key;s.textContent=kademe===4?'':yazi;s.style.color=renk;
 // Yalnız derece yazısı renklidir; eksi derece ismin rengini değiştirmez. Bana saldıranın adı kırmızıdır.
 // Suçsuza saldıranın adı herkeste koyu turuncudur.
 const c=sal?KD_PVP.renk:kizgin?'#ff4a3c':'';kok.kdRenk??=b.style.color;if(c)b.style.setProperty('color',c,'important');else b.style.color=kok.kdRenk;kok._w=0}
function kdPvpCiz(){
 for(const [id,a] of kdPeers){const b=a.label?.querySelector('.k-nl b');if(!b)continue;if(!a.label.querySelector('.kd-derece'))a.label.kdRenk=b.style.color;{const o=kdPvpO(id);kdPvpEtiket(a.label,b,o.kademe,kdPvpTaze(kdPvp.once,id,KD_PVP.kin),a.v.gm===true,o.sal)}}
 const b=MYNP.querySelector('.k-nl b'),v=kdPvpP(),k=kdPvpKademe(v.derece);if(b)kdPvpEtiket(MYNP,b,k,false,false,kdPvpSal());
 const key=v.mod+k+(P.lvl<KD_PVP.lvl);if(key!==kdPvp.key){kdPvp.key=key;KD_PVP_DUGME.dataset.mod=v.mod;KD_PVP_DUGME.textContent='PvP: '+KD_PVP.mod[v.mod][0];kdPvpMenuYaz()}}
// Oyuncu hedefinin can çubuğu yalnız seçiliyken görünür; adı zaten kendi etiketinde yazar.
{const old=tickNames;tickNames=function(){const l=[];for(const e of kdPvp.ent.values())if(e!==target&&e.obj.visible){e.obj.visible=false;l.push(e)}try{return old.apply(this,arguments)}finally{for(const e of l)e.obj.visible=true}}}

/* ---- karakter penceresinde (C) ismin üstüne gelince açılan bilgi: puan, şimdiki ve sonraki derece ---- */
function kdDereceIpucu(n){
 n=kdPvpSinir(n);const k=kdPvpKademe(n),D=KD_PVP.derece,ad=i=>'<b'+(D[i][2]?' style="color:'+D[i][2]+'"':'')+'>'+D[i][1]+'</b>',
  guc=i=>kdDereceGuc(i).some(v=>v)?kdDereceGuc(i).map((v,j)=>'<div>'+KD_DERECE_GUC[j]+' +%'+v+'</div>').join(''):kdDereceDusur(i)[0]?'<div>Ölünce eşya düşürme %'+kdDereceDusur(i)[0]+'</div>':'<div class="sol">Ek güç yok</div>';
 // Eksi derecede sonraki basamak bir üst aralığın en küçük puanıdır: Tarafsız için 0.
 const ust=k?k===4?1000:k<4?D[k-1][0]:k===5?0:D[k-1][0]:null;
 return '<div class="kd-tip kd-der-ip"><div class="ti-ad">Derece Puanı: '+fmt(n)+'</div><hr><div class="bas">Şu anki derecen: '+ad(k)+'</div>'+guc(k)+'<hr>'
  +(k?'<div class="bas">Sonraki derece: '+ad(k-1)+'</div>'+guc(k-1)+'<div class="gri">'+fmt(ust-n)+' puan kaldı</div>':'<div class="bas">En yüksek derecedesin</div>')
  +'<hr><div class="sol">1 canavar = 1 puan · 1 metin = 1 puan</div><div class="sol">Suçsuz oyuncu kesmek '+fmt(KD_PVP.suc)+' · Serbest modda her zaman eksiye düşer</div></div>'}

/* ---- seçim: can çubuğunun altındaki düğme ve Oyun Ayarları ---- */
function kdPvpHtml(){const v=kdPvpP(),k=kdPvpKademe(v.derece),[,ad,renk]=KD_PVP.derece[k],dusuk=P.lvl<KD_PVP.lvl;
 return '<h4>PvP modu</h4><div class="kd-pvp-sec">'+Object.entries(KD_PVP.mod).map(([m,[n]])=>'<button type="button" class="k-btn'+(m===v.mod?' on':'')+'" data-pvp="'+m+'" aria-pressed="'+(m===v.mod)+'"'+(dusuk&&m!=='baris'?' disabled':'')+'>'+n+'</button>').join('')+'</div>'
 +'<p class="kd-pvp-ac">'+KD_PVP.mod[v.mod][1]+(dusuk?' Diğer modlar Sv. '+KD_PVP.lvl+' ile açılır.':'')+'</p><p class="kd-pvp-der">Derece <b'+(renk?' style="color:'+renk+'"':'')+'>'+ad+'</b> <span>'+fmt(v.derece)+'</span></p>'}
const KD_PVP_DUGME=document.createElement('button');KD_PVP_DUGME.id='kd-pvp';KD_PVP_DUGME.type='button';KD_PVP_DUGME.title='PvP modunu değiştir';
const KD_PVP_MENU=document.createElement('div');KD_PVP_MENU.id='kd-pvp-menu';KD_PVP_MENU.hidden=true;$('#hud').append(KD_PVP_DUGME,KD_PVP_MENU);
function kdPvpMenuYaz(){if(!KD_PVP_MENU.hidden)KD_PVP_MENU.innerHTML=kdPvpHtml()}
KD_PVP_DUGME.onclick=()=>{KD_PVP_MENU.hidden=!KD_PVP_MENU.hidden;kdPvpMenuYaz();KD_PVP_DUGME.blur()};
{const old=optsHTML;optsHTML=function(){return (started?kdPvpHtml():'')+old.apply(this,arguments)}}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-pvp]');if(!b){if(!KD_PVP_MENU.hidden&&!KD_PVP_MENU.contains(e.target)&&e.target!==KD_PVP_DUGME)KD_PVP_MENU.hidden=true;return}
 if(b.disabled)return;kdPvpMod(b.dataset.pvp);kdPvpMenuYaz();if(!ESC.hidden&&escView==='game')renderEsc();if(!KD_PVP_MENU.hidden)KD_PVP_MENU.hidden=true});
/* ---- yönetim paneli > Oyuncular: derece verme. İmza, yetki ve kayıt mevcut yönetici yolundan geçer. ---- */
const KD_PVP_VER=[[12000,'Kahraman'],[8000,'Soylu'],[4000,'İyi'],[1000,'Arkadaşça'],[0,'Tarafsız'],[-3999,'Agresif'],[-7999,'Hileli'],[-11999,'Kötü Niyetli'],[-20000,'Zalim']];
KD_GIVE.derece=v=>{const q=KD_PVP_VER.find(x=>x[0]===Number(v));if(!q)return '';kdPvpP().derece=q[0];kdPvp.t=0;kdLookKey='';if(typeof calc==='function')calc();return 'Derece: '+q[1]};
kdDraft.derece=0;
{const old=kdPlayersTab;kdPlayersTab=function(){const h=old.apply(this,arguments),i=h.indexOf('<div class="kd-ar"><span>Unvan</span>');if(i<0)return h;
 const k=kdPick==='ben'?kdPvpKademe(kdPvpP().derece):kdPvpO(kdPick)?.kademe??4;
 return h.slice(0,i)+'<div class="kd-ar"><span>Derece</span><select data-pd="derece">'+KD_PVP_VER.map(([p,n])=>'<option value="'+p+'"'+(p===Number(kdDraft.derece)?' selected':'')+'>'+n+' · '+fmt(p)+'</option>').join('')+'</select><button class="k-btn" data-pg-do="derece">Ver</button><small>Şu an: '+KD_PVP.derece[k][1]+'</small></div>'+h.slice(i)}}
window.__pvp={s:kdPvp,ol:()=>die(),yer:()=>DROPS.map(o=>[o.d.kind,o.d.it?.type||o.d.id,o.d.q||1]),p:kdPvpP,mod:kdPvpMod,ekle:kdPvpEkle,ent:()=>[...kdPvp.ent].map(([id,e])=>[id,kdR(e.x),kdR(e.z),Math.round(e.hp),e.maxhp]),guven:kdPvpGuven,vur:(m=1,k='normal')=>{const e=[...kdPvp.ent.values()][0];if(e)hurtEnt(e,m,k);return!!e}};
