/* =================== DEPO VE SÜRÜKLEME SİMGESİ (284) ===================
   Depo tek ızgaradır: ekipman, iksir ve malzeme birlikte durur. Ayrı çanta bölümü yoktur, oyuncunun kendi envanteri yanda açılır.
   Sağ tık karşı tarafa geçirir, Shift + sağ tık adet sorar, sürükleyip bırakmak da aynı işi yapar.
   Aktarım kuralları (yakınlık, kapasite, adet) kdDepotTransfer içindedir ve değişmedi. */
const kdDepoAcik=()=>started&&!dead&&sysKind==='depot'&&!$('#wSys').hidden;
const kdDepoHepsi=()=>{const s=kdDepotState();return [...P.depot.map((it,i)=>({it,i})),...kdStacks(s).map((st,i)=>({st,i}))]};
function kdRenderDepot(){
 const L=kdDepoHepsi(),C=8,cells=kdPackCells(L,C,C*1000),n=Math.max(80,(Math.ceil(cells.length/C)+1)*C),kutu=$('#sysBd .kd-depo-ic'),sc=kutu?kutu.scrollTop:0;
 $('#sysT').textContent='Depo';
 $('#sysBd').innerHTML='<div class="kd-depo"><header><span>Ekipman <b>'+P.depot.length+' / '+KD_DEPOT_CAP+'</b></span><span>Diğer <b>'+(L.length-P.depot.length)+' / '+KD_DEPOT_CAP+'</b></span></header><div class="kd-depo-ic"><div class="kd-depot-grid">'+Array.from({length:n},(_,k)=>{
  const e=cells[k],yer='grid-area:'+(1+Math.floor(k/C))+'/'+(k%C+1);if(e===true)return '';if(!e)return '<div class="kd-tile kd-blank" style="'+yer+'"></div>';
  const it=e.it,ad=it?itemName(it):e.st.name;
  return '<button type="button" class="kd-tile" draggable="true" style="'+yer+'/span '+e.span+'" data-kd-depo="'+(it?'e:'+it.u:'s:'+esc(e.st.id))+'" aria-label="'+esc(ad)+'">'+(it?kdItemIcon(it)+(it.type==='kanat'?'':'<span class="kd-count">+'+(it.plus||0)+'</span>'):e.st.art()+'<span class="kd-count">'+fmt(e.st.count)+'</span>')+'</button>'}).join('')
  +'</div></div><p class="note">Sağ tık: koy ya da al · Shift + sağ tık: adet seç</p></div>';
 const y=$('#sysBd .kd-depo-ic');if(y)y.scrollTop=sc}
// 'e:kimlik' ekipman, 's:kimlik' iksir, malzeme ve kristal
const kdDepoBul=k=>{const id=k.slice(2);if(k[0]==='e'){const it=(P.depot||[]).find(q=>String(q.u)===id);return it?{it}:null}const st=kdStacks(kdDepotState()).find(q=>q.id===id);return st?{st}:null};
{const o=kdTipTarget;kdTipTarget=function(t){const s=t?.closest?.('[data-kd-depo]');if(!s)return o(t);const e=kdDepoBul(s.dataset.kdDepo);return e?e.it||{kdStack:e.st}:null}}
{const o=openSys;openSys=function(k,...a){const r=o.call(this,k,...a);if(k==='depot'&&$('#wInv').hidden){$('#wInv').hidden=false;renderInv()}return r}}
/* Karşı tarafa geçirir. t: {it} ya da {st}. */
function kdDepoGecir(yon,t,q='all'){
 if(!kdDepoAcik())return false;$('#tip').hidden=true;
 if(!nearNpc('depocu')){log('Depocudan uzaklaştın.','#ff8a70');return false}
 const koy=yon==='koy',s=kdDepotState();
 if(t.it){const L=koy?P.inv:P.depot,i=L.indexOf(t.it);if(i<0)return false;if(koy?P.depot.length>=KD_DEPOT_CAP:invFree()<1||!kdCantaBos()){log(koy?'Depoda ekipman yeri kalmadı.':'Envanterinde yeterli boş alan yok.','#ff8a70');return false}
  return kdDepotTransfer(koy?'bag':'depot',String(i),'gear','all')}
 const yeni=!kdStacks(koy?s:P).some(q=>q.id===t.st.id);
 if(yeni&&(koy?kdStacks(s).length>=KD_DEPOT_CAP:!kdCantaBos())){log(koy?'Depoda yer kalmadı.':'Envanterinde yeterli boş alan yok.','#ff8a70');return false}
 return kdDepotTransfer(koy?'bag':'depot',t.st.id,'stack',q)}
function kdDepoAdet(yon,t){
 const n=t.st?.count||1;if(n<2)return kdDepoGecir(yon,t);let q=n;
 const d=kdSor({baslik:yon==='koy'?'Depoya Koy':'Depodan Al',sinif:'dar',evet:yon==='koy'?'Koy':'Al',hayir:'Vazgeç',html:'<div class="slot big">'+t.st.art()+'</div><p><b>'+esc(t.st.name)+'</b></p>'+kdTasiAdet(n,'Kaç tane'),ok:()=>kdDepoGecir(yon,t,q)});
 d.addEventListener('click',()=>q=kdTasiOku(d,n),true);d.querySelector('input')?.addEventListener('keydown',e=>e.stopPropagation())}
const kdDepoCanta=el=>{const d=el?.dataset;if(!d)return null;if(d.i!==undefined){const it=P.inv[+d.i];return it?{it}:null}const st=d.kdStack&&kdStacks().find(q=>q.id===d.kdStack);return st?{st}:null};
// Depo açıkken sağ tık kuşanmaz ya da içmez, karşı tarafa geçirir.
document.addEventListener('contextmenu',e=>{
 if(!kdDepoAcik())return;const a=e.target.closest?.('[data-kd-depo]'),b=a?null:e.target.closest?.('#wInv [data-i],#wInv [data-kd-stack]');
 if(!a&&!b){if(e.target.closest?.('#wSys'))e.preventDefault();return}
 const t=a?kdDepoBul(a.dataset.kdDepo):kdDepoCanta(b);if(!t)return;e.preventDefault();e.stopImmediatePropagation();
 e.shiftKey?kdDepoAdet(a?'al':'koy',t):kdDepoGecir(a?'al':'koy',t)},true);
/* ---- sürükleyip bırakma ---- */
let kdDepoT=null;
document.addEventListener('dragstart',e=>{kdDepoT=null;const el=e.target.closest?.('[data-kd-depo]');if(!el||!kdDepoAcik())return;const t=kdDepoBul(el.dataset.kdDepo);if(!t)return;
 kdDepoT=t;e.dataTransfer.setData('text/plain','Kor Diyar depo');e.dataTransfer.effectAllowed='move';$('#tip').hidden=true;
 // Envanterin kendi hücre gölgesi kullanılır: bırakılacak yer önceden görünür.
 kdYerT={el,span:t.it?kdCellSpan(t.it):1,key:t.it?'i'+t.it.u:'s'+t.st.id,giy:false,satir:0,id:t.st?.id}});
const kdDepoHedef=e=>!kdDepoAcik()?'':kdDepoT?(e.target.closest?.('#wInv')?'al':''):kdTasi&&!kdTasi.akce&&e.target.closest?.('#wSys')?'koy':'';
const kdDepoIsik=v=>$('#sysBd .kd-depo')?.classList.toggle('kd-al',v);
document.addEventListener('dragover',e=>{const y=kdDepoHedef(e);kdDepoIsik(y==='koy');if(!y)return;e.preventDefault();e.dataTransfer.dropEffect=e.dataTransfer.effectAllowed==='copy'?'copy':'move'});
document.addEventListener('drop',e=>{
 const y=kdDepoHedef(e),t=kdDepoT,k=kdTasi;kdDepoT=null;kdDepoIsik(false);if(!y)return;
 const hucre=y==='al'?kdYerGrid(e):-1;e.preventDefault();e.stopImmediatePropagation();kdYerGolge(-1);kdYerT=null;kdTasi=null;kdTemizle();
 if(y==='koy'){if(k.giyili||k.binek){log('Önce üzerinden çıkarmalısın.','#ff8a70');return}const s=k.it?{it:k.it}:{st:kdStacks().find(q=>q.id===k.id)};if(s.it||s.st)kdDepoGecir('koy',s);return}
 const key=t.it?'i'+t.it.u:'s'+t.st.id,yeni=t.it||!kdStacks().some(q=>q.id===t.st.id);
 if(kdDepoGecir('al',t)&&yeni&&hucre>=0&&kdCantaKoy(key,t.it?kdCellSpan(t.it):1,hucre)){renderInv();save()}},true);
document.addEventListener('dragend',()=>{kdDepoT=null;kdDepoIsik(false)});

/* ---- sürüklenen simge ----
   Tarayıcının kendi sürükleme resmi yakınlaştırılmış pencerede ekranın bir parçasını kopyalıyordu. Yerine boş resim verilir,
   imleci yalnız eşyanın simgesi izler. */
const KD_TASI_BOS=new Image();KD_TASI_BOS.src='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
let kdTasiG=null;const kdTasiGSil=()=>{kdTasiG?.remove();kdTasiG=null},kdTasiGYer=e=>{if(kdTasiG&&(e.clientX||e.clientY))kdTasiG.style.transform='translate('+(e.clientX-kdTasiG.w/2)+'px,'+(e.clientY-kdTasiG.h/2)+'px)'};
function kdTasiGolge(el,e){
 kdTasiGSil();const ic=el.querySelector('.kd-es')||[...el.children].find(c=>!c.matches('.kd-count,.k-key,b,u,small')&&c.getBoundingClientRect().width>8)||el,r=ic.getBoundingClientRect();if(!(r.width>4&&r.height>4))return false;
 const w=ic.offsetWidth||r.width,h=ic.offsetHeight||r.height,g=document.createElement('div'),c=ic.cloneNode(true);c.removeAttribute?.('id');c.removeAttribute?.('draggable');
 if(ic.tagName==='CANVAS')c.getContext('2d').drawImage(ic,0,0);
 const s=getComputedStyle(ic);if(s.backgroundImage!=='none'){c.style.backgroundImage=s.backgroundImage;c.style.backgroundPosition=s.backgroundPosition;c.style.backgroundSize=s.backgroundSize;c.style.backgroundRepeat=s.backgroundRepeat}
 c.style.width=w+'px';c.style.height=h+'px';c.style.position='static';c.style.margin='0';g.id='kdTasiG';g.setAttribute('aria-hidden','true');const ich=document.createElement('div');ich.style.cssText='transform-origin:0 0;width:'+w+'px;height:'+h+'px;transform:scale('+(r.width/w)+','+(r.height/h)+')';ich.append(c);g.append(ich);
 g.w=r.width;g.h=r.height;g.style.width=r.width+'px';g.style.height=r.height+'px';document.body.append(g);kdTasiG=g;kdTasiGYer(e);return true}
document.addEventListener('dragstart',e=>{const el=e.target.closest?.('[draggable=true]');if(!el||!e.dataTransfer||e.defaultPrevented||!KD_TASI_BOS.complete)return;if(kdTasiGolge(el,e))e.dataTransfer.setDragImage(KD_TASI_BOS,0,0)});
for(const t of ['drag','dragover'])addEventListener(t,kdTasiGYer,true);
for(const t of ['dragend','drop','pointerdown','pointermove'])addEventListener(t,kdTasiGSil,true);
