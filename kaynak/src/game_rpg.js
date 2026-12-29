/* =================== EŞYA BİLGİSİ, RUH TAŞLARI, STATÜLER, BİNEK MÜHÜRLERİ =================== */
/* ---- ruh taşları: Kor Taşlarından düşer, silah ve zırhın üç yuvasına takılır ---- */
const KD_GEM={// yuva, ad, etki, değerler (+0 … +4), renk
 avci:{t:'silah',n:'Avcı Taşı',k:'vsmon',v:[2,4,6,9,13],c:'#ff7a4a'},
 kirici:{t:'silah',n:'Kırıcı Taş',k:'vsstone',v:[3,6,9,13,18],c:'#ffc04a'},
 bey:{t:'silah',n:'Bey Taşı',k:'vsboss',v:[2,4,7,10,14],c:'#c46bff'},
 keskin:{t:'silah',n:'Keskin Taş',k:'crit',v:[1,2,3,5,7],c:'#ff4868'},
 delici:{t:'silah',n:'Delici Taş',k:'pierce',v:[1,2,3,5,7],c:'#7fe0ff'},
 yasam:{t:'zirh',n:'Yaşam Taşı',k:'hp',v:[40,90,160,260,400],c:'#ff5a4a'},
 ruh:{t:'zirh',n:'Ruh Taşı',k:'mp',v:[20,45,80,130,200],c:'#5a9bff'},
 siper:{t:'zirh',n:'Siper Taşı',k:'defv',v:[3,7,12,19,28],c:'#8fd06a'},
 ruzgar:{t:'zirh',n:'Rüzgâr Taşı',k:'mspd',v:[1,2,4,6,9],c:'#9ff0d0'},
 kaya:{t:'zirh',n:'Kaya Taşı',k:'reduce',v:[1,2,3,4,6],c:'#c9b48a'}
};
const KD_SOCKETS=3,kdGemOf=id=>{const m=/^gem_([a-z]+)_([0-4])$/.exec(id||'');return m&&KD_GEM[m[1]]?{kind:m[1],p:+m[2],...KD_GEM[m[1]]}:null};
const KD_GEM_TEXT={vsmon:'Canavarlara karşı güç',vsstone:'Kor Taşlarına karşı güç',vsboss:'Patronlara karşı güç',crit:'Kritik vuruş şansı',pierce:'Delici vuruş şansı',hp:'Maks. HP',mp:'Maks. SP',defv:'Savunma',mspd:'Hareket hızı',reduce:'Hasar azaltma'};
const kdGemEffect=g=>KD_GEM_TEXT[g.k]+' +'+(['hp','mp','defv'].includes(g.k)?'':'%')+g.v[g.p];
const kdGemName=g=>g.n+' +'+g.p;
function kdGemArt(g){
 const id='g'+g.kind+g.p,k=.80+.05*g.p,shapes=['28,6 44,18 40,42 22,50 10,30','28,5 46,20 38,46 18,48 9,24','28,4 45,15 47,36 28,52 9,36 11,15','28,3 47,18 41,44 28,53 15,44 9,18','28,2 40,12 50,28 40,44 28,54 16,44 6,28 16,12'][g.p],pts=shapes.split(' ').map(p=>p.split(',').map(Number)),c=[28,27],inn=pts.map(p=>[c[0]+(p[0]-c[0])*.52,c[1]+(p[1]-c[1])*.52]);
 const f=pts.map((p,i)=>{const j=(i+1)%pts.length,a=Math.atan2((p[1]+pts[j][1])/2-c[1],(p[0]+pts[j][0])/2-c[0]),l=.5-.5*Math.sin(a+.5);return '<path d="M'+p+'L'+pts[j]+'L'+inn[j]+'L'+inn[i]+'z" fill="'+(l>.5?'#fff':'#000')+'" opacity="'+(Math.abs(l-.5)*.95).toFixed(2)+'"/>'}).join('');
 return '<svg class="kd-gem" viewBox="0 0 56 56" aria-hidden="true"><defs><radialGradient id="'+id+'" cx=".4" cy=".32" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".28" stop-color="'+g.c+'"/><stop offset="1" stop-color="#120a0a"/></radialGradient></defs>'+(g.p>2?'<circle cx="28" cy="28" r="27" fill="'+g.c+'" opacity="'+(.10+.07*(g.p-2))+'"/>':'')+'<g transform="translate(28 28) scale('+k+') translate(-28 -28)"><polygon points="'+shapes+'" fill="url(#'+id+')" stroke="#1a100c" stroke-width="2"/>'+f+'<polygon points="'+inn.map(p=>p.join()).join(' ')+'" fill="'+g.c+'" opacity=".55"/><path d="M20 16l7-5 3 3-8 6z" fill="#fff" opacity=".85"/></g></svg>'}
for(const [k,g] of Object.entries(KD_GEM))for(let p=0;p<5;p++)MATDEF['gem_'+k+'_'+p]={n:g.n+' +'+p,c:g.c,d:(g.t==='silah'?'Silaha':'Zırha')+' basılır. '+kdGemEffect({...g,p})+'.',gem:k,act:'Tak',group:'loot'};
function kdSocketAdd(it,s){if(!Array.isArray(it?.s))return;for(const id of it.s){const g=kdGemOf(id);if(!g||g.t!==it.type)continue;const k=g.k==='defv'?'def':g.k;s[k]=(s[k]||0)+g.v[g.p]}}
function kdGemPut(it,id){
 const g=kdGemOf(id);if(!g||!it||!(P.mats[id]>0))return false;if(it.type!==g.t){log(g.n+' yalnızca '+(g.t==='silah'?'silaha':'zırha')+' takılır.','#ff8a70');return false}
 it.s=(Array.isArray(it.s)?it.s:[]).filter(kdGemOf).slice(0,KD_SOCKETS);const same=it.s.findIndex(x=>kdGemOf(x).kind===g.kind);
 if(same>=0){if(kdGemOf(it.s[same]).p>=g.p){log('Bu eşyada zaten '+kdGemName(kdGemOf(it.s[same]))+' var.','#ffbd84');return false}it.s[same]=id}
 else if(it.s.length>=KD_SOCKETS){log('Taş yuvaları dolu. Shift + sağ tık ile bir taşı sök.','#ffbd84');return false}else it.s.push(id);
 P.mats[id]--;log(kdGemName(g)+' takıldı: '+itemName(it),g.c);sfx.ef();calc();refreshWins();save();return true}
let kdGemUse=()=>{};// game_pencere.js: taş, pencereden onaylanarak basılır
let kdGemOutKey='';
function kdGemOut(j){const it=getSel();if(!it?.s?.[j])return;const key=it.u+':'+j;if(kdGemOutKey!==key){kdGemOutKey=key;log('Taş sökülünce kırılır. Onaylamak için bir kez daha tıkla.','#ffbd84');return}kdGemOutKey='';const g=kdGemOf(it.s[j]);it.s.splice(j,1);log((g?kdGemName(g):'Taş')+' söküldü ve kırıldı.','#c9b48a');kdSorKapat();calc();refreshWins();save()}
function kdGemMerge(id){const g=kdGemOf(id);if(!g||g.p>3||!(P.mats[id]>=3))return;P.mats[id]-=3;const n='gem_'+g.kind+'_'+(g.p+1);P.mats[n]=(P.mats[n]||0)+1;kdSelected=P.mats[id]>0?id:n;log('Üç taş birleşti: '+MATDEF[n].n,g.c);sfx.up();refreshWins();save()}
// Düşme: yüksek seviyeli taş daha iyi ruh taşı bırakır.
const KD_GEM_DROP=[[8,[66,26,8,0,0]],[14,[48,32,15,5,0]],[20,[34,32,21,10,3]],[999,[22,28,26,16,8]]];
function kdGemRoll(lvl,r=Math.random){const w=KD_GEM_DROP.find(x=>lvl<=x[0])[1];let q=r()*100,p=0;while(p<4&&(q-=w[p])>=0)p++;const ks=Object.keys(KD_GEM);return 'gem_'+ks[Math.floor(r()*ks.length)%ks.length]+'_'+p}
{const old=kill;kill=function(e){if(e.dead)return;old(e);if(e.korKey&&!kdReplay){const l=cfgOf(e).lvl,n=1+(l>=15&&Math.random()<.35?1:0);for(let i=0;i<n;i++)spawnDrop({kind:'mat',id:kdGemRoll(l),q:1},e.x+(i?1.2:-.2),e.z+1.3)}}}
/* ---- bilgi penceresi ---- */
const KD_CLS_TR={nin:'Ninja',war:'Savaşçı',mag:'Kara Büyücü',spi:'Ay Işığı',asn:'Suikastçı'};
const kdTipRow=(t,c='')=>'<div class="ti '+c+'">'+t+'</div>';
const kdTipFiyat=(f,n)=>kdTipRow('Fiyat: '+fmt(f)+' akçe'+(n>1?' ('+n+' adet)':''),P.gold<f?'kir':'sat');
// yalin: pencere içi kullanım, fiyat ve karşılaştırma yazılmaz; eski: artan değerler yeşil gösterilir
function kdItemTip(it,yalin=false,eski=null){
 if(it.rod)return kdOltaTip(it,yalin);
 const need=it.type==='kanat'?1:KD_TIER_LV[it.tier],cls=it.gearClass,p=it.plus||0;let h='<div class="ti-ad" style="color:'+(p>=7?plusCol(p):it.r?rarOf(it).c:'#ffe3a4')+'">'+esc(itemName(it))+'</div>';
 if(it.type==='kanat')return '<div class="kd-tip">'+h+(it.fiyat?kdTipFiyat(it.fiyat,1):'')+kdTipRow('Seviye: 1')+kdTipRow('Görünüm eşyası, savaş bonusu vermez','sol')+kdTipRow('[ Giyilebilir ]','gri')+kdTipRow('Bütün sınıflar')+'</div>';
 if(it.r)h+='<div class="ti nad" style="color:'+rarOf(it).c+'">'+rarOf(it).n+'</div>';h+=kdTipRow('Seviye: '+need,(P.lvl||1)<need?'kir':'');const v=itemStat(it);
 const yk=eski&&v>itemStat(eski)?'efs':'';if(it.type==='silah')h+=kdTipRow((cls==='mag'||cls==='spi'?'Büyülü saldırı değeri ':'Saldırı değeri ')+Math.round(v),yk);else h+=kdTipRow((TYPES[it.type].sl||'Savunma')+' '+(TYPES[it.type].pct?'+%':it.type==='zirh'||it.type==='kask'?'':'+')+v,yk);
 if(it.type==='zirh')h+=kdTipRow('Maks. can +'+fmt(kdArmorHp(it)),yk);
 h+=kdOsSatir(it);for(const b of it.b||[])h+=kdTipRow(esc(bText(b,it)),'efs');const bos=CFG.efsun.max-(it.b?.length||0);if(bos>0)h+=kdTipRow(bos+' efsun yuvası boş','sol');
 h+=kdTipRow('[ Giyilebilir ]','gri')+kdTipRow(KD_CLS_TR[cls]||'Bütün sınıflar',cls&&cls!==P.cls?'kir':'');
 if(kdCiftEl(it))h+=kdTipRow('Çift el · Zihinsel Savaşçı becerileri','gri');
 if(it.type==='silah'||it.type==='zirh'){h+='<div class="ti-tas">';for(let i=0;i<KD_SOCKETS;i++){const g=kdGemOf(it.s?.[i]);h+='<div><i>'+(g?kdGemArt(g):'')+'</i>'+(g?'<span><b style="color:'+g.c+'">'+kdGemName(g)+'</b><em>'+kdGemEffect(g)+'</em></span>':'<span class="bos">Boş taş yuvası</span>')+'</div>'}h+='</div>';if(!yalin&&it.s?.some(kdGemOf))h+=kdTipRow('Shift + sağ tık: taş sök','sol')}
 const eq=P.eq?.[it.type];if(!yalin&&eq&&eq!==it&&(!cls||cls===P.cls)){const d=v-itemStat(eq);h+=kdTipRow('Kuşanılana göre '+(d>0?'+':'')+d,d>0?'efs':d<0?'kir':'sol')}
 return '<div class="kd-tip">'+h+(yalin?'':it.fiyat?kdTipFiyat(it.fiyat,1):kdTipRow('Satış: '+fmt(sellPrice(it))+' akçe','sat'))+'</div>'}
function kdStackTip(st){
 const pt=/^pet_(.+)$/.exec(st.id),mt=/^mnt_(.+)$/.exec(st.id),g=kdGemOf(st.id);let h='<div class="ti-ad" style="color:'+st.color+'">'+esc(st.name)+'</div>';
 if(pt&&PETS[pt[1]]){const d=kdPetData(pt[1]);h+=kdTipRow(KD_PET_EVRE[kdPetStage(d.lvl)][1]+' · Seviye '+d.lvl);for(const b of PETS[pt[1]].b)h+=kdTipRow(esc(b[1])+' +%'+kdPetVal(b,d.lvl).toLocaleString('tr-TR'),'efs');h+=kdTipRow('Sağ tık: çağır ya da geri gönder','sol')}
 else if(mt&&MOUNTS[mt[1]]){const m=MOUNTS[mt[1]];h+=kdTipRow('Binek','gri')+kdTipRow('Gerekli Seviye: '+m.lvl,P.lvl<m.lvl?'kir':'')+kdTipRow('Hareket Hızı: +%'+m.spd,'efs')+kdTipRow('Kullanım Süresi: Süresiz')+(st.fiyat?'':kdTipRow(st.kusanili?'Sağ tık ile çıkar.':'Sağ tık ile kuşan.','sol')+(st.kusanili?kdTipRow('CTRL + G ile bin veya in.','sol'):''))}
 else if(g)h+=kdTipRow(kdGemEffect(g),'efs')+kdTipRow(g.t==='silah'?'Silaha basılır':'Zırha basılır')+kdTipRow('Sürükleyip çantandaki eşyanın üstüne bırak','sol')+kdTipRow(g.p<4?'Aynısından 3 tane birleşir'+(st.count>=3?': sağ tıkla':''):'En yüksek kademe','sol')+kdTipRow('Adet: '+fmt(st.count),'sat');
 else h+=kdTipRow(esc(st.desc||''),'acik')+(st.action?kdTipRow('Sağ tık: '+st.action.toLocaleLowerCase('tr-TR'),'sol'):'')+kdTipRow('Adet: '+fmt(st.count),'sat');
 if(st.fiyat)h+=kdTipFiyat(st.fiyat,st.adet);
 return '<div class="kd-tip">'+h+'</div>'}
tipHTML=function(it){if(it.bos)return '<div class="kd-tip"><div class="ti-ad">'+(KD_EQUIP_LABEL[it.bos]||it.bos)+'</div>'+kdTipRow('Yuva boş','sol')+'</div>';return it.kdStack?kdStackTip(it.kdStack):kdItemTip(it)};
// Fare hangi hücredeyse onun eşyası; çanta, kuşanılanlar, market, depo ve geliştirme penceresi.
function kdTipTarget(t){
 const bl=t?.closest?.('[data-blk-tip],[data-blk-olta]');if(bl){if(bl.dataset.blkOlta!==undefined)return [P.eq.silah,...P.inv].filter(i=>i?.rod)[+bl.dataset.blkOlta]||null;const k=bl.dataset.blkTip,st=kdStBul(k);return st?{kdStack:st}:null}
 const bk=t?.closest?.('[data-binek]');if(bk)return kdBinekIpucu();
 const s=t?.closest?.('[data-eq],[data-i],[data-tipsel],[data-kd-stack],[data-tipshop],[data-tipinv],[data-kd-storage-pick]');if(!s)return null;const d=s.dataset;
 if(d.tipsel!==undefined)return getSel();if(d.eq)return P.eq[d.eq]||{bos:d.eq};if(d.i!==undefined)return P.inv[+d.i];if(d.tipinv!==undefined)return P.inv[+d.tipinv];
 if(d.kdStack){const st=kdStBul(d.kdStack);return st?{kdStack:st}:null}
 if(d.tipshop){const r=Object.values(kdCatalog()).flat().find(r=>r.sku===d.tipshop);if(!r)return null;if(r.type)return {type:r.type,tier:r.t,plus:0,r:0,b:[],gearClass:r.gearClass,yay:r.yay,fiyat:r.price};const m=r.mount?null:r.st==='hp'?kdHp:MATDEF[r.st];return {kdStack:{id:r.mount?'mnt_'+r.mount:r.st,name:r.name,color:m?.color||m?.c||'#ffd27a',desc:m?.desc||m?.d||'',count:r.mount?1:kdQuickCount(r.st),fiyat:r.price*(r.st?kdShopQty:1),adet:r.st?kdShopQty:1}}}
 if(d.kdStoragePick){const [side,...q]=d.kdStoragePick.split(':'),id=q.join(':');if(kdDepotTab==='gear')return (side==='bag'?P.inv:P.depot)[+id];const st=kdStacks(side==='bag'?P:kdDepotState()).find(x=>x.id===id);return st?{kdStack:st}:null}
 return null}
/* ---- sağ tık: kuşan, çıkar, kullan ---- */
document.addEventListener('contextmenu',e=>{
 const s=e.target.closest?.('#wInv [data-eq],#wInv [data-i],#wInv [data-kd-stack]');if(!s){if(e.target.closest?.('#wInv'))e.preventDefault();return}e.preventDefault();if(!started||dead)return;const d=s.dataset;$('#tip').hidden=true;
 if(d.kdStack){kdUseStack(d.kdStack);return}sel=d.eq?{src:'eq',slot:d.eq}:{src:'inv',i:+d.i};kdSelected=null;if(e.shiftKey&&getSel()?.s?.some(kdGemOf)){kdSelectVisual();kdTasSokPencere(getSel());return}if(getSel())equipSel();else sel=null});
function kdUseStack(id){const st=kdStacks().find(x=>x.id===id);if(!st?.action)return;if(id==='hp')potion();else useMat(id)}
{const old=useMat;useMat=function(id){const m=MATDEF[id];if(m&&P.mats[id]>0){if(m.mount){kdMountCall(m.mount);return}if(m.pet){kdPetToggle(m.pet);return}if(m.gem){kdGemUse(id);return}}return old(id)}}
/* ---- binekler çantada eşyadır; kuşanma ve binme game_envanter.js'te ---- */
for(const [id,m] of Object.entries(MOUNTS))MATDEF['mnt_'+id]={n:m.n,c:'#ffd27a',d:'Binek. Hareket hızı +%'+m.spd+'. Kuşanıp Ctrl+G ile binersin.',mount:id,img:'ic_mnt_'+id+'.webp',act:'Kuşan',group:'beast'};
const kdMountOwn=id=>!!MOUNTS[id]&&(P.mats?.['mnt_'+id]||0)>0;
// kısayoldaki binek: kuşanılıysa bin ya da in, değilse kuşan
function kdMountCall(id){if(!MOUNTS[id]||!started||dead)return;if(P.binek===id)kdBinekTusu();else kdBinekKusan(id)}
{const old=migrateP;migrateP=function(){old();for(const id of Array.isArray(P.mounts)?P.mounts:[])if(MOUNTS[id])P.mats['mnt_'+id]=1;P.mounts=[]}}
function kdMountBuy(id){const m=MOUNTS[id];if(!m||kdMountHas(id)||P.gold<m.price||P.lvl<m.lvl||dead)return false;if(!kdCantaBos()){log('Envanterinde yeterli boş alan yok.','#ff8a70');return false}P.gold-=m.price;P.mats['mnt_'+id]=(P.mats['mnt_'+id]||0)+1;log(m.n+' çantanda. Sağ tıkla kuşan, Ctrl+G ile bin.','#ffd27a');tone(990,.06,'sine',.03);refreshWins();save();return true}
{const old=renderSysBody;renderSysBody=function(){if(sysKind!=='stable')return old();if($('#wSys').hidden)return;$('#sysT').textContent='Ahır';
 $('#sysBd').innerHTML='<div class="kd-market-head"><b>'+fmt(P.gold)+' akçe</b><span>Çantadan sağ tıkla kuşan, Ctrl+G ile bin</span></div><div class="kd-pet-pazar">'+Object.entries(MOUNTS).map(([id,m])=>'<article style="--pc:#ffd27a"><img src="assets/ui/ic_mnt_'+id+'.webp" alt=""><div><b>'+esc(m.n)+'</b><small>Sv. '+m.lvl+'+</small><p>Hareket hızı +%'+m.spd+'</p></div>'+(kdMountHas(id)?'<button class="mb" disabled>'+(P.binek===id?'Kuşanılı':'Sende var')+'</button>':'<button class="mb" data-mntal="'+id+'" '+(P.lvl<m.lvl||P.gold<m.price?'disabled':'')+'>'+fmt(m.price)+' akçe</button>')+'</article>').join('')+'</div><p class="note">Modeller (CC BY 4.0): Eşek, Ayı: WildMesh 3D; Afrika Mandası ve Sancak Mandası: voltairevillela; Anka: norberto3d; Orman Geyiği ve Sedef Geyiği: chemchamroeun1988 (Sketchfab).</p>'}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-mntal],[data-kd-gem-out],[data-kd-gem-merge],[data-stat-reset]');if(!b)return;const d=b.dataset;
 if(d.mntal&&sysKind==='stable')kdMountBuy(d.mntal);if(d.kdGemOut!==undefined)kdGemOut(+d.kdGemOut);if(d.kdGemMerge)kdGemMerge(d.kdGemMerge);if(d.statReset!==undefined)kdStatReset()});
/* ---- statü puanları ---- */
function kdStatCost(p=P){return p.lvl*300}
let kdStatAsk=0;
function kdStatReset(){const j=kdJournal(P);if(!j.stats.some(n=>n))return;if(performance.now()-kdStatAsk>5000){kdStatAsk=performance.now();log('Puanlar '+fmt(kdStatCost())+' akçeye sıfırlanır. Onaylamak için bir kez daha tıkla.','#ffbd84');return}kdStatAsk=0;if(P.gold<kdStatCost()){log('Yeterli akçen yok.','#ff8a70');return}P.gold-=kdStatCost();j.stats=[0,0,0,0,0,0];calc();save();kdRenderCharacter(true);updHud();log('Statü puanların iade edildi.','#9fe08a')}
{const old=hurtEnt;hurtEnt=function(e,mult,kind){return old(e,castT>0&&!SKHIT&&kind!=='normal'&&kind!=='finisher'&&kind!=='secondary'&&S.skillp?mult*(1+S.skillp/100):mult,kind)}}
/* ---- can ve SP çubuğu ----
   Hesap sırasında tavan geçici olarak düşüyor, can buna kırpılıyordu. Değer artık yalnız son tavana göre kırpılır:
   HP ya da SP vermeyen eşya çubuğu oynatmaz. */
{const old=calc;calc=function(){const h=P?.hp,m=P?.mp;old();if(!S||!P||!Number.isFinite(h)||!Number.isFinite(m))return;P.hp=Math.min(h,S.hp);P.mp=Math.min(m,S.mp)}}
