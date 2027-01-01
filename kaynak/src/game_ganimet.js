/* =================== GANİMET EŞYALARI (266) ===================
   Özel malzemeler, isme özel sandıklar, simgeler, kaynak rehberi ve sandık bildirimi. Oranlar denge_veri.js / CFG.denge içindedir; burada yalnız tanım ve arayüz var. */
/* ---- simgeler: tools/ikon3d ile render edilir (192 px, assets/ui) ---- */
const kdSimResim=(ad,s='kd-malz')=>'<img src="assets/ui/'+ad+'.webp" alt="" draggable="false" decoding="async" class="'+s+'">';
const KD_AKCE_SIM=kdSimResim('mz_akce');
/* ---- tanımlar ---- */
const KD_BOLGE_AD={yelkor:'Yelkor',gulcan:'Gülçan',ayaz:'Ayaz Dağları',zindan:'Karanlık Ağ Zindanı',kule:'Kor Kulesi'},KD_TUR_AD={silah:'Silah',zirh:'Zırh',kask:'Kask',kalkan:'Kalkan',kolye:'Kolye',bilezik:'Bilezik',ayak:'Ayakkabı'};
for(const [id,[n,c,tur,b]] of Object.entries(KD_MALZ))MATDEF[id]={...(MATDEF[id]||{}),n,c,d:KD_BOLGE_AD[b]+' yaratıklarından düşer. +7, +8 ve +9 geliştirmesinde kullanılır.',malz:tur,bolge:b};
for(const [id,s] of Object.entries(KD_SANDIK))MATDEF['chest_'+id]={n:s[0],c:s[3],d:s[4]+(s[5]?' yenilince':' kırılınca')+' düşer · '+KD_BOLGE_AD[s[1]]+' · Sv. '+s[2],chest:id,sandik:1};
// Eski genel malzemeler artık düşmez; eldekiler bölge malzemesine çevrilebilir. Görevlerin istediği malzeme görev etkinken düşmeyi sürdürür.
const KD_ESKI_MALZ={claw:'mz_tavdis',hide:'mz_yun',bone:'mz_kurt',shade:'mz_orman'};
for(const [k,y] of Object.entries(KD_ESKI_MALZ)){MATDEF[k].act='Dönüştür';MATDEF[k].d='Eski malzeme. 3 tanesi 1 '+KD_MALZ[y][0]+' olur. Görev istiyorsa önce görevi teslim et.'}
MATDEF.hide.d+=' Dericinin Siparişi görevi etkinken yaban hayvanlarından düşer.';
{const old=useMat;useMat=function(id){const y=KD_ESKI_MALZ[id];if(!y)return old.apply(this,arguments);if(dead)return;if(!(P.mats[id]>=3)){log('Dönüştürmek için 3 tane gerekir.','#ffbd84');return}P.mats[id]-=3;P.mats[y]=(P.mats[y]||0)+1;log('3 '+MATDEF[id].n+' → 1 '+MATDEF[y].n,MATDEF[y].c);sfx.ef();refreshWins();save()}}
{const old=kdMatIcon;kdMatIcon=function(id){const m=MATDEF[id];return id==='upstone'||m?.malz?kdSimResim(id.startsWith('mz_')?id:'mz_'+id):m?.sandik?kdSimResim('sn_'+m.chest):m?.spec&&SPECS[m.spec]?.act[m.book]?'<span class="kd-kitap">'+old(id)+'<i class="sk-ic" style="'+icoPos(SPECS[m.spec].act[m.book].ic,20)+'"></i></span>':old(id)}}
// Eski genel kitaplar (book0, book1…) kendi uzmanlığındaki aynı sıradaki gerçek kitaba çevrilir; başka yeteneğe dönüşmez, akçe olmaz.
for(const q of QUEST_DEF)if(q.rw?.mats)for(const k of Object.keys(q.rw.mats))if(/^book\d$/.test(k)){q.rw.mats.upstone=(q.rw.mats.upstone||0)+q.rw.mats[k];delete q.rw.mats[k]}
{const old=useMat;useMat=function(id){const m=/^book(\d)$/.exec(id);if(!m)return old.apply(this,arguments);if(dead||!(P.mats[id]>0))return;const a=SPECS[P.spec]?.act;if(!a){log('Kitabı çevirmek için önce uzmanlığını seç.','#ffbd84');return}
 const y=bookId(Math.min(+m[1],a.length-1));P.mats[y]=(P.mats[y]||0)+P.mats[id];P.mats[id]=0;log('Eski kitap çevrildi: '+MATDEF[y].n,'#a3caff');refreshWins();save()}}
/* ---- satır adları ve simgeleri: bilgi paneli, sandık ipucu ve yönetim paneli ortak kullanır ---- */
const KD_SATIR_AD={iksir:'Küçük iksir',buyuk:'Büyük iksir',malz:'Bölge malzemesi',kitap:'Beceri kitabı',cry:'Simya kristali'};
const kdSatirAd=r=>r.k==='esya'?RAR[r.r|0].n+' ekipman':r.k==='mat'?MATDEF[r.id]?.n||r.id:KD_SATIR_AD[r.k]||r.k;
const kdSatirSimge=(r,l=1,bolge='yelkor')=>r.k==='mat'?kdMatIcon(r.id):r.k==='iksir'?kdHp.art():r.k==='buyuk'?kdMatIcon('pot_hp_l'):r.k==='kitap'?kdSprite(14):r.k==='cry'?kdCryIcon('soul_1'):r.k==='malz'?kdMatIcon((KD_BOLGE_MALZ[bolge]||KD_BOLGE_MALZ.yelkor)[0][0]):kdItemArt({type:'silah',tier:kdTierOf(l),gearClass:P.cls,plus:0});
const kdYuzde=v=>'%'+String(+(+v).toFixed(2)).replace('.',',');
function kdSandikIcHTML(id){const s=KD_SANDIK[id];return '<div class="kd-sd-ic"><span><i>'+KD_AKCE_SIM+'</i>Akçe<b>%100</b></span>'+kdSandikSatir(id).filter(r=>r.ch>0&&!(r.k==='mat'&&KD_YASAK.includes(r.id))).map(r=>'<span'+(r.k==='esya'&&r.r?' style="color:'+RAR[r.r].c+'"':'')+'><i>'+kdSatirSimge(r,s[2],s[1])+'</i>'+esc(kdSatirAd(r))+(r.max>1?' ×'+(r.min||1)+'–'+r.max:'')+'<b>'+kdYuzde(r.ch)+'</b></span>').join('')+'</div>'}
/* ---- kaynak rehberi ---- */
// Malzemeyi düşüren yaratıklar gerçek ganimet tablosundan bulunur.
function kdMalzKaynak(id){
 const L=[];for(const [t,c] of Object.entries(CFG.monsters)){const q=kdMalzOf(t).find(x=>x[0]===id);if(!q||!YELKOR_STARTERS[t]||/^(sk|ay)_.*[fh]$/.test(t)&&/\d/.test(t))continue;L.push({tip:t,ad:c.name,lvl:c.lvl,ch:q[1],yer:kdMobYer(t)})}
 // haritalar yüklenmeden de bilinsin
 if(!L.some(x=>/^sk_/.test(x.tip)))for(const [n,ad,zn] of SK_MOBS){const q=kdMalzVars('sk_'+n).find(x=>x[0]===id);if(q)L.push({tip:'sk_'+n,ad,lvl:skSv(n),ch:q[1],yer:{h:'gulcan',z:zn,ad:SK_ZONES.find(z=>z.id===zn)?.name}})}
 if(!L.some(x=>/^ay_/.test(x.tip)))for(const [n,,ad] of AY_MOB){const q=kdMalzVars('ay_'+n).find(x=>x[0]===id);if(q){const l=aySv(n),z=AY_ZONES.find(z=>z.min&&l>=z.min&&l<=z.max);L.push({tip:'ay_'+n,ad,lvl:l,ch:q[1],yer:{h:'ayaz',z:z?.id,ad:z?.name}})}}
 return L.sort((a,b)=>b.ch-a.ch||a.lvl-b.lvl)}
function kdMobYer(t){
 if(/^sk_/.test(t)){const n=t.slice(3).replace(/f$/,''),m=SK_MOBS.find(q=>String(q[0])===n),z=SK_ZONES.find(z=>z.id===m?.[2]);return {h:'gulcan',z:z?.id,ad:z?.name||'Gülçan'}}
 if(/^ay_/.test(t)){const l=parseInt(t.slice(3),10),z=AY_ZONES.find(z=>z.min&&l>=z.min&&l<=z.max);return {h:'ayaz',z:z?.id,ad:z?.name||'Ayaz Dağları'}}
 if(/^ku_/.test(t))return {h:'kule',ad:'Kor Kulesi'};if(/^zn_/.test(t))return {h:'zindan',ad:'Karanlık Ağ Zindanı'};
 const b=HUNT_BANDS[YELKOR_STARTERS[t]?.band];return {h:'yelkor',ad:b?.name||'Yelkor'}}
const KD_URETIM_KAYNAK={saf_kor:'Kor Taşı 45+, köy ve Ayaz patronları, bölge hâkimleri',buzul_cekirdek:'Buz Golemi, Grumar, Ayaz Kor Taşları',upstone:'Kor Taşı ve patron sandıkları, görevler'};
function kdMalzKullanim(id){const o=new Map();for(const [tur,T] of Object.entries(kdDn().tarif))T.forEach((k,t)=>k.forEach((r,i)=>{if(r[id]>0){const a=tur+'|'+(i+7);(o.get(a)||o.set(a,[]).get(a)).push(KD_KADEME[t])}}));
 return [...o].map(([a,l])=>{const [tur,p]=a.split('|');return KD_TUR_AD[tur]+' +'+p+' (Sv. '+(l.length>1?Math.min(...l)+'–'+Math.max(...l):l[0])+')'})}
function kdMalzIpucu(id){
 const K=kdMalzKaynak(id).slice(0,4),U=kdMalzKullanim(id);let h='';
 for(const k of K)h+=kdTipRow('Düşüren: '+esc(k.ad)+' (Sv. '+k.lvl+') · '+kdYuzde(k.ch),'efs')+kdTipRow('Bölge: '+esc(KD_BOLGE_AD[k.yer.h]+(k.yer.ad&&k.yer.ad!==KD_BOLGE_AD[k.yer.h]?' · '+k.yer.ad:'')),'gri');
 if(!K.length&&KD_URETIM_KAYNAK[id])h+=kdTipRow('Kaynak: '+KD_URETIM_KAYNAK[id],'efs');
 if(U.length)h+=kdTipRow('Kullanım: '+esc(U.slice(0,4).join(', '))+(U.length>4?' ve '+(U.length-4)+' tarif daha':''),'sol');return h}
{const old=kdStackTip;kdStackTip=function(st){
 const m=MATDEF[st.id];if(!m?.malz&&!m?.sandik&&st.id!=='upstone')return old(st);let h='<div class="ti-ad" style="color:'+(m.c)+'">'+esc(m.n)+'</div>';
 if(m.sandik){const s=KD_SANDIK[m.chest];h+=kdTipRow(esc(s[4])+(s[5]?' yenilince düşer':' kırılınca düşer'),'acik')+kdTipRow('Bölge: '+KD_BOLGE_AD[s[1]]+' · Sv. '+s[2],'gri')+kdSandikIcHTML(m.chest)+(st.fiyat?'':kdTipRow('Sağ tık: bir tane aç','sol'))}
 else h+=kdMalzIpucu(st.id);
 h+=kdTipRow('Adet: '+fmt(st.count),'sat');if(st.fiyat)h+=kdTipFiyat(st.fiyat,st.adet);return '<div class="kd-tip">'+h+'</div>'}}
// Demirci penceresindeki malzemenin ipucu.
{const old=kdTipTarget;kdTipTarget=function(t){const m=t?.closest?.('[data-kd-malz]');if(m){const id=m.dataset.kdMalz,q=MATDEF[id];return {kdStack:{id,name:q.n,color:q.c,desc:q.d,count:P.mats[id]||0,action:''}}}return old(t)}}
// Harita işareti: malzemeyi en çok düşüren yaratığın bölgesi.
function kdMalzHarita(id){
 const L=kdMalzKaynak(id),h=navRegion(P.x,P.z)==='sakura'?'gulcan':navRegion(P.x,P.z),k=L.find(x=>x.yer.h===h)||L[0];if(!k){log(MATDEF[id].n+': '+(KD_URETIM_KAYNAK[id]||'kaynağı yok')+'.','#ffbd84');return}
 if(k.yer.h==='yelkor'){const d=v=>Math.hypot(v.pos[0]-P.x,v.pos[1]-P.z),s=HUNT_SLOTS.filter(v=>v.type===k.tip).sort((a,b)=>d(a)-d(b))[0];if(s){atlasWay={id:'malz',name:k.ad,x:s.pos[0],z:s.pos[1]};starterPin=null}}
 else if(k.yer.h==='gulcan'){const z=SK_ZONES.find(z=>z.id===k.yer.z);if(z)skWay={x:z.x,z:z.z,n:z.name+' · '+k.ad}}
 else if(k.yer.h==='ayaz'){const z=AY_ZONES.find(z=>z.id===k.yer.z);if(z)ayWay={x:z.x,z:z.z,n:z.name+' · '+k.ad}}
 log(k.ad+' haritada işaretlendi · '+KD_BOLGE_AD[k.yer.h]+(k.yer.ad?' · '+k.yer.ad:''),'#f1cf91');tone(700,.08,'sine',.03)}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-kd-malz-yer]');if(b){e.preventDefault();kdMalzHarita(b.dataset.kdMalzYer)}});
/* ---- sandık bildirimi ---- */
const KD_SD=document.createElement('div');KD_SD.id='kd-sandik';KD_SD.hidden=true;document.body.appendChild(KD_SD);let kdSdT=0;
function kdSandikBildir(k,rew){
 KD_SD.innerHTML='<header><i>'+kdMatIcon(k)+'</i><b style="color:'+MATDEF[k].c+'">'+esc(MATDEF[k].n)+'</b></header>'+rew.map(d=>'<p style="color:'+dcol(d)+'"><i>'+(d.kind==='gold'?KD_AKCE_SIM:kdRewardIcon(d))+'</i><span>'+esc(ddesc(d))+'</span></p>').join('');
 KD_SD.hidden=false;KD_SD.classList.remove('git');void KD_SD.offsetWidth;KD_SD.classList.add('gel');clearTimeout(kdSdT);kdSdT=setTimeout(()=>{KD_SD.classList.add('git');kdSdT=setTimeout(()=>KD_SD.hidden=true,350)},4200)}
/* ---- bağlı eşya: satılamaz, takas edilemez, yere bırakılamaz; geliştirilir ve silinir ---- */
const kdBagli=it=>!!it?.bound;
{const old=kdSell;kdSell=function(i){if(kdBagli(P.inv[i])){log('Bu eşya karakterine bağlı, satılamaz. İstersen çantadan sürükleyip silebilirsin.','#ffbd84');return false}return old.apply(this,arguments)}}
{const old=kdTasiTeklif;kdTasiTeklif=function(t,q){if(kdBagli(t.it)){log('Karakterine bağlı eşya takas edilemez.','#ffbd84');return false}if(P.lvl<kdDn().ekonomi.ticaretLv){log('Eşya ve akçe vermek '+kdDn().ekonomi.ticaretLv+'. seviyede açılır.','#ffbd84');return false}return old(t,q)}}
{const old=kdTasiDus;kdTasiDus=function(t,q){if(kdBagli(t.it)){log('Karakterine bağlı eşya yere bırakılamaz. Silebilirsin.','#ffbd84');return false}return old(t,q)}}
{const old=kdTrItem;kdTrItem=function(i){return i?.bound?null:old(i)}}
{const old=kdItemTip;kdItemTip=function(it,...a){const h=old(it,...a);return kdBagli(it)?h.replace(/<\/div>$/,kdTipRow('Karaktere bağlı · satılamaz, takas edilemez','kir')+'</div>'):h}}
/* ---- sınama kancası: kısa denge denetimi (tests ve tarayıcı denemesi) ---- */
window.__denge={kullan:id=>useMat(id),
 kukla(can=1e9,lvl=P.lvl){const t=Object.keys(YELKOR_STARTERS).find(k=>STARTER_MODELS.has(k)&&!/^(sk|ay|zn)_/.test(k)),e=spawnMob(t,false,P.x+1.6,P.z);if(!e)return null;e.kdCfg=undefined;e.chief={...CFG.monsters[t],lvl,def:kdMobDef(lvl),atk:0,hp:can};e.hp=e.maxhp=can;e.passive=true;e.slamAt=1e9;return e},
 duz(){return Math.max(1,kdDengeVerilen(kdDn(),S.atk*kdDuzBirim(),kdMobDef(P.lvl)))},
 // her becerinin tek hedefe toplam hasarı, düz vuruş cinsinden (kritik kapalı)
 beceri(lv=1){god=true;const o={},e=this.kukla();if(!e)return 'kukla yok';const cal=calc;for(const i in SKILLS()){specState().a[i]=lv}calc();
  for(const i in SKILLS()){const b=SKILLS()[i];if(!(b.mult>0))continue;e.hp=e.maxhp;e.stun=0;e.dots=[];cds.fill(0);castT=0;if(me)me.an.lock=0;ATK.on=false;cancelCmd();setTarget(e);P.x=e.x-1.4;P.z=e.z;faceTo(e);S.crit=0;S.pierce=0;P.mp=S.mp;const h0=e.hp;skill(+i);for(let k=0;k<(b.t==='ates'?130:260);k++){S.crit=0;S.pierce=0;ATK.on=false;P.mp=S.mp;__fast(1,33);if(b.t==='ates')e.hp=Math.min(e.hp,h0)}o[b.n]=+((h0-e.hp)/this.duz()).toFixed(2)}
  removeEnt(e);return JSON.stringify(o)},
 cek(tip,n=20000){const o={},s=kdGanimetSatir({kind:'mob',type:tip});for(let i=0;i<n;i++)for(const x of kdGanimetCek(kdDn(),s)){const k=x.tur==='esya'?'esya'+x.r+(x.plus?'+'+x.plus:''):x.id||x.tur;o[k]=(o[k]||0)+x.q}return JSON.stringify(Object.fromEntries(Object.entries(o).map(([k,v])=>[k,+(100*v/n).toFixed(2)])))},
 ac(id,n=50){const c='chest_'+id,o={};P.mats[c]=n+1;for(let i=0;i<n;i++){P.inv.length=0;kdSandikAn=-1e9;for(const d of openChest(id)||[]){const k=d.kind==='item'?'eşya'+d.it.r:d.id||d.kind;o[k]=(o[k]||0)+d.q}}kdSandikAn=-1e9;openChest(id);openChest(id);return JSON.stringify([P.mats[c],o])},
 cikis(){return JSON.stringify([kdDn().surum,CFG.dengeGoc,JSON.stringify(newPlayer()),kdKitaplar().length])},
 binek(){const o={};P.lvl=Math.max(P.lvl,30);const e=this.kukla();god=true;const ol=basicAttack;let n=0;setTarget(e);S.aspd=60;const t=[];for(let i=0;i<600;i++){const a=ATK.start;P.x=e.x-1.6;P.z=e.z;S.aspd=60;basicAttack();if(ATK.start!==a)t.push(now);__fast(1,1000/60)}removeEnt(e);return JSON.stringify([!!mount,atkInterval(),t.length,t.slice(1,9).map((q,i)=>+(q-t[i]).toFixed(3))])},
 forge(p,tier=0,tur='silah'){const it=makeItem(tur,KD_KADEME[tier],0,0);it.plus=p;it.gearClass=P.cls;return JSON.stringify([kdForgeUcret(it,p),kdForgeChance(p,false),upNeed(it,p),itemStat(it),itemStat({...it,plus:p+1})])},
 git(k){tab='denge';KD_DP.sekme=k;$('#wAdm').hidden=false;renderAdm();return $('#admBd').innerHTML.length}};
