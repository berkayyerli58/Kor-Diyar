/* =================== ORTALAMA / BECERİ HASARI SİLAHI ve EFSUN PENCERESİ ===================
   Dağ Gövdeli Daigo'dan düşük şansla 30. seviye özel silah düşer. it.os=[ortalama, beceri]: biri artıysa öbürü mutlaka eksidir.
   Efsun değiştirince bu iki satır kaybolmaz, yalnız yönü ve oranları yeniden atılır. */
const KD_ORT_MAX=50,KD_BEC_MAX=20,KD_OS_LV=30,KD_OS_SANS=6; // düşme şansı %
const KD_ORT_W=[[1,10,45.8],[11,20,29],[21,30,16],[31,40,7],[41,47,1.8],[48,49,.25],[50,50,.15]]; // [alt, üst, yüzde]
const KD_BEC_W=[[1,5,46],[6,10,31],[11,15,17],[16,18,5],[19,19,.7],[20,20,.3]];
const KD_OS_YON=.6; // ortalamanın artı gelme payı; kalanında beceri artı gelir
const kdOsCek=(W,r)=>{let q=r()*100,s=W[0];for(const w of W){s=w;if((q-=w[2])<0)break}return s[0]+Math.min(s[1]-s[0],Math.floor(r()*(s[1]-s[0]+1)))};
// artı ne kadar yüksekse eksi de o kadar ağır: 50 ortalama en çok -20 beceri, 20 beceri en çok -30 ortalama götürür
function kdOsAt(r=Math.random){if(r()<KD_OS_YON){const o=kdOsCek(KD_ORT_W,r);return [o,-Math.max(1,Math.round(o*.4*(.6+.4*r())))]}const b=kdOsCek(KD_BEC_W,r);return [-Math.max(1,Math.round(b*1.5*(.6+.4*r()))),b]}
const kdOsVar=it=>it?.type==='silah'&&Array.isArray(it.os)&&it.os.length===2&&it.os.every(Number.isFinite);
const kdOs=it=>{if(!kdOsVar(it))return null;if(kdOzMu(it))return kdOzDuz(it.os);const o=clamp(Math.round(it.os[0]),-30,KD_ORT_MAX),b=clamp(Math.round(it.os[1]),-20,KD_BEC_MAX);return o>0?[o,b<0?b:-Math.max(1,Math.round(o*.4))]:b>0?[o<0?o:-Math.max(1,Math.round(b*1.5)),b]:[1,-1]};
const kdOsYaz=(ad,v)=>kdTipRow(ad+' '+(v>0?'+':'−')+'%'+Math.abs(v),v>0?'ort':'kir');
function kdOsSatir(it){if(kdOzMu(it))return kdOzSatir(it);const v=kdOs(it);return v?kdOsYaz('Ortalama Zarar',v[0])+kdOsYaz('Beceri Hasarı',v[1]):''}
function kdOsSilah(cls=P.cls){const it=makeItem('silah',KD_OS_LV,2,0);it.gearClass=cls;it.os=kdOsAt();return it}
{const _c=calc;calc=function(){_c();if(!S)return;const v=kdOs(P.eq?.silah);S.ort=(S.ort||0)+(v?v[0]:0);if(v)S.skillp=(S.skillp||0)+v[1]}}
{const old=kill;kill=function(e){const vardi=e.dead;old(e);if(vardi||kdReplay||!e.chief||KD_HYD_TIP.get(e.type)!=='daigo'||Math.random()*100>=KD_OS_SANS)return;const S_=KD_PLAYABLE_CLASSES,cls=Math.random()<.7&&S_.includes(P.cls)?P.cls:S_[Math.floor(Math.random()*3)];spawnDrop({kind:'item',it:kdOsSilah(cls)},e.x,e.z+1.4)}}
/* ---- efsun değiştirme ve ekleme: malzemeyi eşyanın üstüne bırak ya da eşyayı seçip Kullan'a bas ---- */
const kdEfTur=it=>['silah','zirh','kask','kalkan','kolye','bilezik','ayak'].includes(it?.type)&&!it.rod&&poolFor(it.type).length>0;
function kdEfNeden(it,id){if(!it||!(P.mats[id]>0))return MATDEF[id].n+' kalmadı.';if(!kdEfTur(it))return 'Bu eşyaya efsun basılmaz.';const n=it.b?.length||0;
 if(id==='change')return n||kdOsVar(it)&&!kdOzMu(it)?'':'Bu eşyada değişecek efsun yok. Önce Efsun Ekleme kullan.';return n>=CFG.efsun.max||n>=poolFor(it.type).length?'Efsun yuvaları dolu.':''}
function kdEfYap(it,id){if(kdEfNeden(it,id))return null;P.mats[id]--;let iyi=true;
 if(id==='change'){const n=it.b?.length||0,b=[];for(let i=0;i<n;i++){const x=rollBonus(it.type,b.map(q=>q.k),it.tier);if(x)b.push(x)}it.b=b;if(kdOsVar(it)&&!kdOzMu(it))it.os=kdOsAt()}
 else{iyi=Math.random()*100<CFG.efsun.addChance;if(iyi){it.b=it.b||[];const x=rollBonus(it.type,it.b.map(q=>q.k),it.tier);if(x)it.b.push(x)}}
 calc();refreshWins();save();return {iyi}}
function kdEfPencere(it,id,not=''){
 const neden=kdEfNeden(it,id),sahip=()=>P.inv.includes(it)||SLOTS.some(s=>P.eq[s]===it);if(neden&&!not){log(neden,'#ff8a70');kdBilgi('<p class="kd-sor-hata">'+esc(neden)+'</p>',MATDEF[id].n);return false}
 const deg=id==='change';kdSor({baslik:MATDEF[id].n,sinif:'kd-tas',evet:neden?'Tamam':deg?'Değiştir':'Ekle',hayir:neden?'':'Kapat',
  html:'<div class="kd-ef-tek"><section>'+kdItemTip(it,true)+'</section></div>'+not+'<p>Kalan '+esc(MATDEF[id].n)+': <b>'+fmt(P.mats[id]||0)+'</b></p>'+(neden?'<p class="kd-sor-hata">'+esc(neden)+'</p>':deg?'<p>Bütün efsunlar yeniden belirlenir.'+(kdOzMu(it)?' Ortalama ve beceri değeri değişmez; onları yalnız Kader Parşömeni değiştirir.':kdOsVar(it)?' Ortalama ve beceri satırı kalır, oranları değişir. Biri artı gelirse öbürü eksi gelir.':'')+'</p>':'<p>Yeni bir efsun ekler. Başarı şansı %'+CFG.efsun.addChance+'.</p>'),
  ok:neden?undefined:()=>{if(!sahip()){log('Eşya artık çantanda değil.','#ff8a70');return}const r=kdEfYap(it,id);if(!r)return;(r.iyi?sfx.ef:()=>tone(160,.16,'sawtooth',.03))();kdEfPencere(it,id,r.iyi?'<p class="kd-sor-iyi">'+(deg?'Efsunlar değişti.':'Efsun eklendi.')+'</p>':'<p class="kd-sor-hata">Ekleme tutmadı.</p>')}});return true}
for(const id of ['change','add'])MATDEF[id].act='Kullan';
MATDEF.change.d='Eşyanın efsunlarını yeniden belirler. Sürükleyip eşyanın üstüne bırak.';MATDEF.add.d='Boş yuvaya yeni efsun ekler. Sürükleyip eşyanın üstüne bırak.';
{const old=useMat;useMat=function(id){if(id!=='change'&&id!=='add')return old(id);if(!(P.mats[id]>0))return;const s=typeof getSel==='function'?getSel():null;if(s&&kdEfTur(s))return kdEfPencere(s,id);log(MATDEF[id].n+': sürükleyip çantandaki ya da üstündeki bir eşyaya bırak.','#ffe3a4')}}
let kdEfDrag=null;const kdEfBoya=el=>{for(const x of document.querySelectorAll('.kd-tas-ust'))if(x!==el)x.classList.remove('kd-tas-ust','kd-tas-yok');if(el){el.classList.add('kd-tas-ust');el.classList.toggle('kd-tas-yok',!!kdEfNeden(kdTasIt(el),kdEfDrag))}};
document.addEventListener('dragstart',e=>{const id=e.target.closest?.('#wInv [data-kd-stack]')?.dataset.kdStack;if((id!=='change'&&id!=='add')||dead)return;kdEfDrag=id;e.dataTransfer.setData('text/plain','Kor Diyar efsun');e.dataTransfer.effectAllowed='move';$('#tip').hidden=true});
document.addEventListener('dragover',e=>{if(!kdEfDrag)return;const el=kdTasHedef(e.target),it=kdTasIt(el);if(it){e.preventDefault();e.dataTransfer.dropEffect='move'}kdEfBoya(it?el:null)});
document.addEventListener('drop',e=>{if(!kdEfDrag)return;const id=kdEfDrag,it=kdTasIt(kdTasHedef(e.target));kdEfDrag=null;kdEfBoya(null);if(!it)return;e.preventDefault();kdEfPencere(it,id)});
document.addEventListener('dragend',()=>{if(!kdEfDrag)return;kdEfDrag=null;kdEfBoya(null)});
/* sınama: __ef.ver(ort,bec) çantaya özel silah koyar */
window.__ef={vur(n=60){const e=ents.filter(q=>q.kind==='mob'&&!q.dead&&!q.elite).sort((a,b)=>d2(a)-d2(b))[0]||(()=>{const t=Object.keys(CFG.monsters).find(k=>CFG.monsters[k].lvl<=3);const m={kind:'mob',type:t,x:P.x+1,z:P.z,hp:1,maxhp:1,obj:{visible:true,position:new THREE.Vector3()},state:'idle',hx:P.x,hz:P.z,deneme:1};ents.push(m);return m})();const o=[],w=P.eq.silah;if(!w)return 'silah yok';const eski=w.plus;e.x=P.x+1;e.z=P.z;
 for(const p of [0,1,2,3,5,7,9]){w.plus=p;calc();const L={duz:new Set(),ozel:new Set()},c=S.crit,d=S.pierce;for(let t=0;t<2;t++){if(!t)S.crit=S.pierce=0;else{S.crit=Math.max(c,20);S.pierce=Math.max(d,20)}for(let i=0;i<n;i++){e.hp=e.maxhp=1e7;landImpact(e,i%4===3,true,{dir:0,step:i%4,weight:1});L[t?'ozel':'duz'].add(1e7-e.hp)}}o.push('+'+p+' düz '+[...L.duz].join(',')+' | kritik ve delici açık '+[...L.ozel].sort((a,b)=>a-b).join(','))}
 w.plus=eski;calc();if(e.deneme)ents.splice(ents.indexOf(e),1);return cfgOf(e).name+' sv'+cfgOf(e).lvl+'\n'+o.join('\n')},kes(n){const e=ents.find(q=>q.chief&&KD_HYD_TIP.get(q.type)==='daigo');if(!e)return 'yok';let k=0,o=[];for(let i=0;i<n;i++){const a=DROPS.length;e.dead=false;kill(e);const y=DROPS.map(q=>q.d).filter(d=>d?.it&&kdOsVar(d.it));if(y.length){k+=y.length;o.push(itemName(y[0].it,y[0].it.gearClass)+' '+y[0].it.os.join('/'))}for(const q of DROPS.splice(0))freeDrop(q)}return n+' kesim, '+k+' silah: '+o.slice(0,6).join(' | ')},ver(o,b){const it=kdOsSilah();if(o)it.os=[o,b];it.b=[rollBonus('silah',[]),rollBonus('silah',['atkv'])].filter(Boolean);P.inv.push(it);P.mats.change=50;P.mats.add=9;return itemName(it)},ac(id='change'){const it=P.inv.at(-1);return kdEfPencere(it,id)},yap(n){const it=P.inv.at(-1),o=[];for(let i=0;i<n;i++){kdEfYap(it,'change');o.push(it.os.join('/')+'·'+it.b.length)}return o.join(' ')},giy(){P.lvl=Math.max(P.lvl,30);const it=P.inv.pop();P.eq.silah=it;calc();return JSON.stringify({ort:S.ort,skillp:S.skillp,atk:S.atk,tip:kdItemTip(it,true).replace(/<[^>]+>/g,'|').slice(0,260)})}};
