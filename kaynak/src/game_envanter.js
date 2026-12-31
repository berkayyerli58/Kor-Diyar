/* =================== ENVANTER (263): eşyayı istenen hücreye koyma, binek yuvası, simge parıltısı, beceri yuvası tepkisi =================== */

/* ---- simge: her pencerede aynı kap; genişlik × yükseklik oranı kdCellSpan'dan gelir ---- */
// Parıltı yalnız CSS'tir: çapraz ışık simgenin siluetiyle maskelenir, yıldızlar metalin parlak noktalarında durur.
// Gecikme eşyaya özeldir ve gerçek saate bağlıdır; çanta yeniden çizilince parıltı baştan başlamaz.
const KD_ISIL_SEV={7:[2,.55,5.6],8:[3,.75,4.8],9:[5,.95,4.1],10:[6,1,3.8]};
function kdIsil(it,p,h){
 const ad=/assets\/ui\/([\w]+)\.webp/.exec(h)?.[1];if(!ad)return '';const [n,g,t0]=KD_ISIL_SEV[p],u=(it.u|0)*1.618+(it.tier|0)*.77+ad.length,t=t0+(u*7%13)/8,s=performance.now()/1000,
  c=it.type==='silah'?'#'+KD_FORGE_LOOK[Math.min(9,p)].c.toString(16).padStart(6,'0'):'#ffe2a0',N=KD_ISIL_NOKTA[ad]||'',d=(k,T)=>(-((s+u*1.37+k)%T)).toFixed(2)+'s';let y='';
 for(let i=0;i<n&&N.length>=(i+1)*4;i++){const q=(i+(it.u|0))%(N.length/4),T=(2.6+((u*3+i*5)%7)*.31).toFixed(2);y+='<i style="left:'+(+N.substr(q*4,2))+'%;top:'+(+N.substr(q*4+2,2))+'%;--t:'+T+'s;--d:'+d(i*.83,+T)+';--b:'+(8+((it.u|0)+i*3)%4+(p-7))+'px"></i>'}
 return '<span class="kd-isil" style="--c:'+c+';--g:'+g+';--t:'+t.toFixed(2)+'s;--d:'+d(0,t)+'"><s style="-webkit-mask-image:url(assets/ui/'+ad+'.webp);mask-image:url(assets/ui/'+ad+'.webp)"><b></b></s>'+y+'</span>'}
{const old=kdItemIcon;kdItemIcon=function(it){const h=old(it),p=it.type==='kanat'||it.rod?0:Math.min(10,it.plus|0);
 return '<span class="kd-es e'+kdCellSpan(it)+(p>=7?' p'+p:'')+'">'+h+(p>=7?kdIsil(it,p,h):'')+'</span>'}}

/* ---- çantada yer: P.canta eşyanın hücresini tutar, eşyanın kendisi eskisi gibi P.inv / P.mats içindedir ---- */
const KD_CANTA_HUCRE=KD_PAGE_SIZE*KD_BAG_PAGES;
function kdCanta(){
 const list=kdPackCells(kdBagEntries(),KD_BAG_COLUMNS,KD_PAGE_SIZE,P.canta&&typeof P.canta==='object'?P.canta:{}),yer={};
 list.forEach((e,i)=>{if(e&&e!==true&&i<KD_CANTA_HUCRE)yer[kdCellKey(e)]??=i});P.canta=yer;return list}
function kdCantaBos(){const l=kdCanta();for(let i=0;i<KD_CANTA_HUCRE;i++)if(!l[i])return true;return false}
// Eşyayı hedef hücreye koyar. Hedefte duran eşyalar eskinin yerine sığıyorsa yer değişir; sığmıyorsa hiçbir şey oynamaz.
function kdCantaPlan(key,span,hedef){
 const C=KD_BAG_COLUMNS,N=KD_PAGE_SIZE,sat=Math.floor(hedef%N/C),tas=sat+span-N/C;if(tas>0)hedef-=tas*C;if(hedef<0||hedef>=KD_CANTA_HUCRE)return null;
 const L=[];kdCanta().forEach((e,i)=>{if(e&&e!==true)L.push({k:kdCellKey(e),i,s:e.span})});const ben=L.find(x=>x.k===key),kapla=(i,s)=>Array.from({length:s},(_,r)=>i+r*C),alan=kapla(hedef,span),
  eng=L.filter(x=>x!==ben&&kapla(x.i,x.s).some(c=>alan.includes(c)));if(!eng.length)return {hedef,yer:{[key]:hedef}};if(!ben)return null;
 const cells=[],koy=(i,s)=>{if(i<0||i>=KD_CANTA_HUCRE||i%N+(s-1)*C>=N||!kdCellFree(cells,i,s,C))return false;for(const c of kapla(i,s))cells[c]=1;return true};
 for(const x of L)if(x!==ben&&!eng.includes(x))koy(x.i,x.s);if(!koy(hedef,span))return null;const yer={[key]:hedef};
 for(const x of eng){const i=[ben.i+(x.i-hedef),ben.i].find(i=>koy(i,x.s));if(i===undefined)return null;yer[x.k]=i}return {hedef,yer}}
function kdCantaKoy(key,span,hedef){const p=kdCantaPlan(key,span,hedef);if(!p)return false;Object.assign(P.canta,p.yer);return true}
// Kuşanınca çıkan eşya, giyilenin boşalttığı hücreye gelir.
{const old=equipSel;equipSel=function(){const it=getSel(),i=it&&sel.src==='inv'?P.canta?.['i'+it.u]:undefined,once=it&&P.eq[it.type],r=old.apply(this,arguments);if(i!==undefined&&once&&once!==it&&P.eq[it.type]===it&&P.inv.includes(once)){P.canta['i'+once.u]=i;delete P.canta['i'+it.u];if(!$('#wInv').hidden)renderInv()}return r}}

/* ---- sürükleme: tutulan hücre hesaba katılır, bırakılacak yer önceden gösterilir ---- */
let kdYerT=null;
const kdYerGrid=e=>{const g=e.target.closest?.('#wInv #grid');if(!g||!kdYerT)return -1;const r=g.getBoundingClientRect(),y=(e.clientY-r.top)*g.offsetHeight/r.height+g.scrollTop,h=(g.scrollHeight>g.clientHeight+2?g.querySelector('.kd-bag-cell')?.offsetHeight||g.clientHeight/10:g.clientHeight/10),
 c=clamp(Math.floor((e.clientX-r.left)/r.width*KD_BAG_COLUMNS),0,KD_BAG_COLUMNS-1),s=clamp(Math.floor(y/h)-kdYerT.satir,0,KD_PAGE_SIZE/KD_BAG_COLUMNS-1);return kdBagPage*KD_PAGE_SIZE+s*KD_BAG_COLUMNS+c};
function kdYerGolge(i){let g=document.getElementById('kdYer');if(i<0||!kdYerT){g?.remove();return}
 const plan=kdYerT.key===null?null:kdCantaPlan(kdYerT.key,kdYerT.span,i),h=(plan?.hedef??i)%KD_PAGE_SIZE,k=h+':'+!!plan;if(g?.dataset.k===k&&g.isConnected)return;if(!g){g=document.createElement('div');g.id='kdYer'}
 g.dataset.k=k;g.className=plan?'iyi':'kotu';g.style.gridArea=(1+Math.floor(h/KD_BAG_COLUMNS))+'/'+(1+h%KD_BAG_COLUMNS)+'/span '+Math.min(kdYerT.span,KD_PAGE_SIZE/KD_BAG_COLUMNS-Math.floor(h/KD_BAG_COLUMNS))+'/span 1';$('#grid').append(g)}
const kdYerTas=e=>kdTasDrag&&kdTasIt(kdTasHedef(e.target));
document.addEventListener('dragstart',e=>{kdYerT=null;document.getElementById('kdTasinan')?.replaceChildren();const el=e.target.closest?.('#wInv [data-i],#wInv [data-eq],#wInv [data-kd-stack],#wInv [data-binek]'),t=kdTasi;if(!el||!t||t.akce)return;
 const span=t.it?kdCellSpan(t.it):1,r=el.getBoundingClientRect(),giy=t.giyili||t.binek;kdYerT={el,span,key:t.it?'i'+t.it.u:'s'+t.id,giy,satir:giy?0:clamp(Math.floor((e.clientY-r.top)/r.height*span),0,span-1),id:t.id};
 if(t.binek)e.dataTransfer.setData('text/plain','Kor Diyar binek')});
let kdYerSay=0,kdYerNo=-1;
document.addEventListener('dragover',e=>{if(!kdYerT)return;const s=e.target.closest?.('#wInv [data-kd-page]');
 if(s){e.preventDefault();const n=+s.dataset.kdPage;if(n!==kdYerNo){kdYerNo=n;clearTimeout(kdYerSay);kdYerSay=setTimeout(()=>{if(!kdYerT||kdYerNo!==n||n===kdBagPage)return;
   // sürüklenen öğe sayfadan silinirse tarayıcı sürüklemeyi bitirme olayını kaybeder: gizli kapta bekler
   let k=document.getElementById('kdTasinan');if(!k){k=document.createElement('div');k.id='kdTasinan';k.hidden=true;document.body.append(k)}k.append(kdYerT.el);kdBagPage=n;renderInv()},350)}kdYerGolge(-1);return}
 kdYerNo=-1;clearTimeout(kdYerSay);const b=e.target.closest?.('#wInv [data-binek]');
 if(b&&MATDEF[kdYerT.id]?.mount&&!kdYerT.giy){e.preventDefault();b.classList.add('kd-iyi');kdYerGolge(-1);return}
 const i=kdYerTas(e)?-1:kdYerGrid(e);kdYerT.son=i;if(i>=0){e.preventDefault();e.dataTransfer.dropEffect=e.dataTransfer.effectAllowed==='copy'?'copy':'move'}kdYerGolge(i)});
document.addEventListener('drop',e=>{const t=kdYerT;if(!t)return;// giyili eşya bırakılınca çanta yeniden çizilir ve hedef öğe sayfadan silinir: son gösterilen hücre kullanılır
 const i=e.defaultPrevented&&!t.giy||kdYerTas(e)?-1:t.giy?t.son??-1:kdYerGrid(e),b=e.target.closest?.('#wInv [data-binek]');kdYerGolge(-1);clearTimeout(kdYerSay);kdYerNo=-1;kdYerT=null;
 if(dead)return;if(b&&MATDEF[t.id]?.mount){e.preventDefault();if(!t.giy)kdBinekKusan(MATDEF[t.id].mount);return}if(i<0)return;e.preventDefault();
 if(t.giy&&t.id){kdBinekCikar(i);return}if(kdCantaKoy(t.key,t.span,i)){renderInv();save()}});
document.addEventListener('dragend',()=>{kdYerGolge(-1);kdYerT=null;kdYerNo=-1;clearTimeout(kdYerSay);document.getElementById('kdTasinan')?.replaceChildren()});

/* ---- binek: P.binek kuşanılı olan, P.ride üstüne binilen. Kuşanılı binek çantada yer tutmaz. ---- */
KD_EQUIP_LABEL.binek='Binek';
const kdMountHas=id=>!!MOUNTS[id]&&(P.binek===id||kdMountOwn(id)||(P.depotStacks?.mats?.['mnt_'+id]||0)>0),KD_BINEK_YOK='Envanterinde yeterli boş alan yok.';
const KD_BINEK_BOS='<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="#cbb894" d="M11 36c0-6 3-9 5-13l-5 2-3 3c-2 1-5-1-4-3l3-6 4-8c2-3 5-5 9-6l1-4 3 4c7 2 12 9 12 18 0 5-1 9-2 13h-5c2-9 1-16-4-21 3 7 2 14-1 21z"/><path fill="#1b130d" d="M14 13.6l3-1-1 2.4z"/><path fill="none" stroke="#5a4730" stroke-width="1.3" d="M8 22l7-3 4-8M15 19l5 5"/></svg>';
function kdBinekYuva(){const id=MOUNTS[P.binek]?P.binek:'',m=MOUNTS[id];
 return '<button type="button" class="kd-eq-cell kd-eq-binek'+(m?' kd-equipped':'')+(m&&mount?.id===id?' binili':'')+'" data-binek="'+id+'" draggable="'+!!m+'" aria-label="Binek'+(m?': '+esc(m.n):' yuvası boş')+'"><span class="kd-eq-icon">'+(m?kdGearArt('ic_mnt_'+id+'.webp'):'<span class="kd-ghost">'+KD_BINEK_BOS+'</span>')+'</span></button>'}
function kdBinekIpucu(){const m=MOUNTS[P.binek];return m?{kdStack:{id:'mnt_'+P.binek,name:m.n,color:'#ffd27a',count:1,kusanili:true}}:{bos:'binek'}}
const kdBinekBitir=()=>{P.mnt=P.binek;kdSelected=null;calc();refreshWins();renderHot();save()};
const kdBinekAl=id=>{const k='mnt_'+id;if((P.mats[k]|0)>1)P.mats[k]--;else delete P.mats[k]},kdBinekVer=id=>{const k='mnt_'+id;P.mats[k]=(P.mats[k]|0)+1};
function kdBinekKusan(id){
 const D=MOUNTS[id],k='mnt_'+id;if(!started||dead||!D||!kdMountOwn(id))return false;if(P.binek===id){log('Bu binek zaten kuşanılı.','#ffbd84');return false}
 if(P.lvl<D.lvl){log(D.n+' için seviye '+D.lvl+' gerekir.','#ff8a70');return false}if(kdTrade?.my?.mt?.[k]){log('Bu binek ticaret teklifinde.','#ff8a70');return false}
 const eski=MOUNTS[P.binek]?P.binek:null;if(eski&&P.mats[k]>1&&!kdMountOwn(eski)&&!kdCantaBos()){log(KD_BINEK_YOK,'#ff8a70');return false}
 kdCanta();const yer=P.canta['s'+k];rideMount(null);kdBinekAl(id);P.binek=id;if(eski){kdBinekVer(eski);if(!kdMountOwn(id)&&P.canta['smnt_'+eski]===undefined)P.canta['smnt_'+eski]=yer}
 log(id==='at'?'Madalyon Binek yuvasına takıldı. Yuvaya sol tıkla, atın gelsin.':D.n+' kuşanıldı. Ctrl+G ile bin.','#ffd27a');tone(760,.06,'sine',.03);kdBinekBitir();return true}
function kdBinekCikar(hedef){
 const id=P.binek;if(dead||!MOUNTS[id])return false;if(!kdMountOwn(id)&&!kdCantaBos()){log(KD_BINEK_YOK,'#ff8a70');return false}
 rideMount(null);P.binek=null;kdBinekVer(id);kdCanta();if(Number.isInteger(hedef))kdCantaKoy('smnt_'+id,1,hedef);log((id==='at'?'Madalyon':MOUNTS[id].n)+' çıkarıldı.','#c9b48a');kdBinekBitir();return true}
document.addEventListener('contextmenu',e=>{if(!e.target.closest?.('#wInv [data-binek]'))return;e.preventDefault();$('#tip').hidden=true;if(started)kdBinekCikar()});
document.addEventListener('dblclick',e=>{if(e.button===0&&started&&e.target.closest?.('#wInv [data-binek]'))kdBinekCikar()});
// Yere bırakma ve silme: yalnız çantadaki binek. Kuşanılı olan önce çıkarılır.
function kdBinekBirak(t){
 const m=MATDEF[t.id]?.mount,D=MOUNTS[m];if(!D||dead||!(kdTasiSay(t)>0))return;t.ad=D.n;const res='<div class="slot big">'+kdMatIcon(t.id)+'</div><p><b>'+esc(D.n)+'</b></p>',bit=ok=>{if(ok){calc();refreshWins();renderHot();save()}};
 const d=kdSor({baslik:'Bineği Bırak',sinif:'dar kd-birak',evet:'EVET',hayir:'HAYIR',html:res+'<p>Bu bineği yere bırakmak istiyor musun?</p>',ok:()=>bit(kdTasiDus(t,1))}),sil=document.createElement('button');
 sil.type='button';sil.className='k-btn kd-sil';sil.textContent='Sil';d.querySelector('.kd-sor-alt').append(sil);
 sil.onclick=()=>kdSor({baslik:'Bineği Sil',sinif:'dar',evet:'EVET',hayir:'HAYIR',html:res+'<p class="kd-sor-hata">Bu bineği kalıcı olarak silmek istiyor musun? Bu işlem geri alınamaz.</p>',ok:()=>bit(kdTasiSil(t,1))})}
// Eski kayıt: en son binilen binek bir kez yuvaya geçer, ötekiler çantada kalır. Hiçbiri silinmez, çoğalmaz.
{const old=migrateP;migrateP=function(){old.apply(this,arguments);if(P.binek===undefined){const id=P.mnt;P.binek=null;if(MOUNTS[id]&&kdMountOwn(id)){kdBinekAl(id);P.binek=id}}else if(!MOUNTS[P.binek])P.binek=null;if(P.binek)P.mnt=P.binek}}
// Bin ve in durumu yuvada da görünsün
{let son=null;const old=calc;calc=function(){const r=old.apply(this,arguments),k=mount?.id||null;if(k!==son){son=k;document.querySelector('#wInv [data-binek]')?.classList.toggle('binili',!!k&&k===P.binek)}return r}}

/* ---- beceri yuvası: basınca içeri çökme, hazır olunca tek altın geçiş, süren etkide dönen ince çerçeve ---- */
const KD_SURER={fury:'fury',weaponAura:'weaponAura',blessing:'ayBlessing',guardRing:'runHalka',ates:'atesHayalet'},kdBekler=[];
const kdSurer=(i,b)=>{const f=P.fx||{};return !!(f[KD_SURER[b.t]]||b.zh==='irade'&&f.irade||b.bs==='keskin'&&f.bsKeskin||b.bs==='dehset'&&f.bsDehset||b.bs==='zirh'&&f.bsZirh)};
{const o=kdTickQuick;kdTickQuick=function(){o.apply(this,arguments);const E=$('#kslots').children;kdQuickSlots().forEach((a,i)=>{const el=E[i+1];if(!el)return;const s=a?.kind==='skill'?SKILLS()[a.id]:null,cd=s?cds[a.id]||0:0,b=kdBekler[i];
  if(b?.id===a?.id&&b?.cd>0&&!(cd>0)&&s){el.classList.add('kd-hazir');setTimeout(()=>el.classList.remove('kd-hazir'),280)}kdBekler[i]={id:a?.id,cd};const on=!!s&&kdSurer(a.id,s);if(el.classList.contains('kd-surer')!==on)el.classList.toggle('kd-surer',on)});
  if(!$('#wChar').hidden&&kdCharTab==='skills')for(const el of document.querySelectorAll('#skBd [data-kd-skill]')){const i=+el.dataset.kdSkill,s=SKILLS()[i],k=el.parentElement,on=!!s&&kdSurer(i,s),cd=s?100*Math.max(0,cds[i]||0)/Math.max(.1,skStat(i).cd):0;if(k.classList.contains('kd-surer')!==on)k.classList.toggle('kd-surer',on);const v=cd>0?Math.min(100,cd).toFixed(1):'0';if(k.dataset.cd!==v){k.dataset.cd=v;k.style.setProperty('--cd',v)}}
  kdMenuBoya()}}
{const o=kdQuickUse;kdQuickUse=function(i){const r=o.apply(this,arguments),el=r&&$('#kslots').children[i+1];if(el?.classList){el.classList.add('kd-bas');setTimeout(()=>el.classList.remove('kd-bas'),130)}return r}}
window.__env={canta:kdCanta,plan:kdCantaPlan,koy:kdCantaKoy,kusan:kdBinekKusan,cikar:kdBinekCikar,birak:kdBinekBirak,bos:kdCantaBos,sure:(i,t)=>{cds[i]=t},yenile:()=>{calc();refreshWins();renderHot()}};
