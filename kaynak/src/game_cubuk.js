/* =================== İKİ SEKMELİ BECERİ ÇUBUĞU (297) ===================
   Her sekmede 1-9 ve Q vardır. Sağdaki 1/2 kutusu sekmeyi değiştirir; Alt basılıyken tuşlar öteki sekmenin yuvasını kullanır, görünen sekme değişmez.
   Hiçbir şey kendiliğinden eklenmez: at becerileri Atım penceresinden, iksirler çantadan oyuncu tarafından konur; sağ tık ya da çubuğun dışına sürüklemek kaldırır.
   Birinci sekme eski kayıttır (P.quickSlots, yol değişince onunla değişir); ikincisi her yol için P.quick2 içinde durur. */
let kdSekme=0;const KD_SEK_ALT=1;
function kdSekIkinci(p=P){
 const B=p.quick2&&typeof p.quick2==='object'&&!Array.isArray(p.quick2)?p.quick2:(p.quick2={}),k=p.spec||p.cls||'-';
 if(!Array.isArray(B[k])){const e=Object.values(B).find(Array.isArray);B[k]=KD_KEYS.map((_,i)=>e?.[i]&&e[i].kind!=='skill'?{...e[i]}:null)}
 const q=B[k];if(q.length!==KD_KEYS.length||q.some(a=>a!==null&&!kdValidQuick(a)))B[k]=KD_KEYS.map((_,i)=>kdValidQuick(q[i])?q[i]:null);return B[k]}
// Yol değişince çubuk yeniden kurulur; oyuncunun kaldırdığı iksir geri gelmez, koyduğu eşya yerinde kalır.
const kdSekEsya=q=>q.map(a=>a&&a.kind!=='skill'?{...a}:null);
{const o=kdQuickSlots;kdQuickSlots=function(){
 const bos=!Array.isArray(P.quickSlots),q=o.apply(this,arguments);
 if(bos&&Array.isArray(P.quickEsya)){for(let i=0;i<q.length;i++)if(q[i]&&q[i].kind!=='skill')q[i]=null;P.quickEsya.forEach((a,i)=>{if(!kdValidQuick(a))return;const y=q[i]?q.indexOf(null):i;if(y>=0)q[y]={...a}})}
 return kdSekme?kdSekIkinci():q}}
{const o=kdQuickAssign;kdQuickAssign=function(){const r=o.apply(this,arguments);if(r&&!kdSekme&&Array.isArray(P.quickSlots)){P.quickEsya=kdSekEsya(P.quickSlots);save()}return r}}
function kdSekmeSec(n){n=n?1:0;if(kdSekme===n)return;kdSekme=n;P.sekme=n;renderHot();if(typeof kdUiSes==='function')kdUiSes('ui',.4)}
// Alt + tuş: öteki sekmenin yuvası
function kdSekmeKullan(i){const e=kdSekme;kdSekme=e^1;let r=false;try{r=kdQuickUse(i)}finally{kdSekme=e}
 const el=document.querySelector('#kslots .kd-sekme button[data-sekme="'+(e^1)+'"]');if(r&&el){el.classList.add('kd-bas');setTimeout(()=>el.classList.remove('kd-bas'),160)}$('#kslots').children[i+1]?.classList.remove('kd-bas');return r}
const kdSekTus=c=>/^Digit[1-9]$/.test(c)?+c[5]-1:c==='KeyQ'?KD_KEYS.length-1:-1;
addEventListener('keydown',e=>{
 if(!started||typing(e))return;if(e.code==='AltLeft'){e.preventDefault();return}
 if(!e.altKey||e.ctrlKey||e.metaKey)return;const i=kdSekTus(e.code);if(i<0)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat||PAUSED||PAUSED_LD||dead)return;kdSekmeKullan(i)},true);
addEventListener('keyup',e=>{if(started&&e.code==='AltLeft'&&!typing(e))e.preventDefault()},true);

/* ---- at becerisi yuvası: her zaman görünür, atın sırtında çalışır ---- */
{const o=kdQuickUse;kdQuickUse=function(i){const a=started&&!dead&&kdQuickSlots()[i];if(a?.kind!=='atb')return o.apply(this,arguments);if(!kdAtbAcik()){kdUyar('atby',KD_ATB[a.id].n+' için atına bin. Ctrl+G');return false}return kdAtbKullan(a.id)}}
{const o=kdRenderQuick;kdRenderQuick=function(){const r=o.apply(this,arguments),K=$('#kslots'),E=K.children,lv=kdAtbLv(),acik=kdAtbAcik();
 kdQuickSlots().forEach((a,i)=>{const el=E[i+1];if(a?.kind!=='atb'||!el)return;const b=KD_ATB[a.id],kapali=lv<b.at;el.className='k-slot kd-quick kd-atb'+(kapali?' lock':'')+(acik?'':' yaya');el.title=b.n+'\n'+b.d+'\n'+(kapali?'At seviyesi '+b.at+' olunca açılır':kdAtbSayi(b,lv))+(acik?'':'\nAtın sırtında çalışır.')+' · Sürükleyerek değiştir, sağ tıkla kaldır';
  el.innerHTML=kdAtbIkon(a.id,46,lv)+'<b class="k-key">'+KD_KEYS[i]+'</b><s class="k-cd"></s><u class="k-cdt"></u><u class="k-cnt">'+(kapali?'Sv. '+b.at:'')+'</u>'});
 K.insertAdjacentHTML('beforeend','<div class="kd-sekme" role="group" aria-label="Çubuk sekmesi">'+[0,1].map(n=>'<button type="button" data-sekme="'+n+'" class="'+(kdSekme===n?'on':'')+'" aria-pressed="'+(kdSekme===n)+'" title="'+(kdSekme===n?(n+1)+'. sekme açık':(n+1)+'. sekmeye geç · Alt+tuş bu sekmeyi kullanır')+'">'+(n+1)+'</button>').join('')+'</div>');return r}}
{const o=kdTickQuick;kdTickQuick=function(){const r=o.apply(this,arguments),E=$('#kslots').children,lv=kdAtbLv();
 kdQuickSlots().forEach((a,i)=>{const el=E[i+1];if(a?.kind!=='atb'||!el?.classList.contains('kd-atb'))return;const b=KD_ATB[a.id],c=kdAtbCd[a.id];el.style.setProperty('--cd',Math.min(100,100*c/b.cd));el.querySelector('.k-cdt').textContent=c>0?(c>=1?Math.ceil(c):c.toFixed(1)):'';el.querySelector('.k-cnt').textContent=lv<b.at?'Sv. '+b.at:'';el.classList.toggle('nomp',lv>=b.at&&P.mp<kdAtbSp(b))});return r}}
$('#kslots').addEventListener('click',e=>{const b=e.target.closest('[data-sekme]');if(b)kdSekmeSec(+b.dataset.sekme)});

/* ---- sürükleme: at becerisi Atım penceresinden, sekmeler arası taşıma, dışarı bırakınca kaldırma ---- */
let kdSekKaynak=0;
document.addEventListener('dragstart',e=>{
 const el=e.target.closest?.('[data-atb-sur]');if(el){const id=+el.dataset.atbSur;kdDragQuick={a:{kind:'atb',id},from:null};e.dataTransfer.setData('text/plain','Kor Diyar kısayol');e.dataTransfer.effectAllowed='copy'}
 if(kdDragQuick)kdSekKaynak=kdSekme});
// Sürüklerken sekme kutusunun üstüne gelmek o sekmeyi açar.
document.addEventListener('dragover',e=>{if(!kdDragQuick)return;const b=e.target.closest?.('[data-sekme]');if(b){e.preventDefault();kdSekmeSec(+b.dataset.sekme);return}if(kdDragQuick.from!==null&&!kdTasi&&kdTasiBos(e)){e.preventDefault();e.dataTransfer.dropEffect='move'}});
document.addEventListener('drop',e=>{const d=kdDragQuick;if(!d||d.from===null)return;const el=e.target.closest?.('[data-qslot]');
 const cikar=()=>{const s=kdSekme;kdSekme=kdSekKaynak;kdQuickAssign(d.from,null);kdSekme=s};
 if(el){if(kdSekKaynak===kdSekme)return;e.preventDefault();e.stopImmediatePropagation();kdDragQuick=null;const i=+el.dataset.qslot,eski=kdQuickSlots()[i];kdQuickAssign(i,d.a);const s=kdSekme;kdSekme=kdSekKaynak;kdQuickAssign(d.from,eski||null);kdSekme=s;renderHot();return}
 if(!kdTasi&&kdTasiBos(e)){e.preventDefault();kdDragQuick=null;cikar();renderHot()}},true);
// Çift tık: görünen sekmenin ilk boş yuvasına koyar.
document.addEventListener('dblclick',e=>{const el=e.target.closest?.('[data-atb-sur]');if(!el)return;const i=kdQuickSlots().indexOf(null);if(i<0){kdUyar('sekd','Bu sekmede boş yuva yok.');return}kdQuickAssign(i,{kind:'atb',id:+el.dataset.atbSur})});
{const o=migrateP;migrateP=function(){const r=o.apply(this,arguments);if(Array.isArray(P.quickSlots))P.quickSlots=kdQuickOn(P.quickSlots);for(const f of ['ayQuick','magQuick','warQuick'])if(P[f]&&typeof P[f]==='object')for(const k in P[f])P[f][k]=kdQuickOn(P[f][k]);kdSekme=P.sekme===1?1:0;return r}}
window.__sek={sec:kdSekmeSec,kullan:kdSekmeKullan,koy:kdQuickAssign,ne:()=>[kdSekme,kdQuickSlots().map(a=>a&&a.kind+':'+a.id).join(' ')]};

/* ---- yönetim paneli > Oyuncular: pet seviyesi. At seviyesiyle aynı imzalı yol; oyuncunun kendi bilgisayarında uygulanır.
   Pet seçilmezse yanındaki (yoksa ilk) pet; seçilen pet yoksa verilir. ---- */
KD_GIVE.pet=v=>{
 v=v&&typeof v==='object'?v:{lv:v};P.mats??={};const sahip=Object.keys(PETS).filter(kdPetOwn),id=v.id&&Object.hasOwn(PETS,v.id)?v.id:P.pet&&kdPetOwn(P.pet)?P.pet:sahip[0];if(!id)return 'Peti yok. Listeden bir pet seçersen verilir.';
 const yeni=!kdPetOwn(id);if(yeni){P.mats['pet_'+id]=1;if(P.petb)delete P.petb[id]}const d=kdPetData(id),c=d.lvl;if(!yeni&&v.art&&c>=KD_PET_MAX)return kdPetName(id)+' zaten en yüksek seviyede: '+c;
 d.lvl=v.art?Math.min(KD_PET_MAX,c+kdInt(v.art,1,KD_PET_MAX)):kdInt(v.lv,1,KD_PET_MAX);d.exp=0;if(pet?.id===id){pet.level(d.lvl);pet.an.once('joy');kdPetPuff(pet.x,gY(pet.x,pet.z),pet.z,PETS[id].col,1,pet.size*2)}kdLookKey='';kdPetRefresh();
 return (yeni?'Yeni pet: ':'')+kdPetName(id)+' seviye '+d.lvl+' · '+KD_PET_EVRE[kdPetStage(d.lvl)][1]};
kdDraft.pet=10;kdDraft.petId='';
{const o=kdPlayersTab;kdPlayersTab=function(){const h=o.apply(this,arguments),i=h.indexOf('<div class="kd-ar"><span>Akçe</span>');if(i<0)return h;
 const L=kdPick==='ben'?null:kdFast.get(kdPick)?.look,id=kdPick==='ben'?P.pet:L?.pet,lv=kdPick==='ben'?(id?kdPetData(id).lvl:0):L?.petLv|0,var_=id&&Object.hasOwn(PETS,id);
 return h.slice(0,i)+'<div class="kd-ar"><span>Pet seviyesi</span><select data-pd="petId"><option value="">Yanındaki pet</option>'+Object.entries(PETS).map(([k,p])=>'<option value="'+k+'"'+(kdDraft.petId===k?' selected':'')+'>'+esc(p.n)+'</option>').join('')+'</select><input type="number" min="1" max="'+KD_PET_MAX+'" value="'+kdDraft.pet+'" data-pd="pet"><button class="k-btn" data-pet-pl="yap">Yap</button><button class="k-btn" data-pet-pl="art">+1 Seviye</button><small>'+(var_?'Yanında: '+esc(PETS[id].n)+' · Sv. '+lv:'Yanında pet yok; seçtiğin pet yoksa verilir')+'</small></div>'+h.slice(i)}}
document.addEventListener('click',e=>{const b=e.target.closest?.('#admBd [data-pet-pl]');if(!b||!staffCan('players')||!started)return;const n=kdOnline().find(x=>x[0]===kdPick)?.[1]||'Oyuncu',id=Object.hasOwn(PETS,kdDraft.petId)?kdDraft.petId:undefined;
 kdAdminDo(kdPick,'pet',{id,...(b.dataset.petPl==='art'?{art:1}:{lv:kdInt(kdDraft.pet,1,KD_PET_MAX)})},n).then(()=>kdAtAdmTazele())});
