/* =================== EŞYAYI SÜRÜKLEME: yere bırak, sil, oyuncuya ver, ticarete ekle =================== */
const KD_BIRAK=Object.freeze({maks:99999});let kdTasi=null,kdTasiBekle=null;
const kdTasiAd=t=>t.it?itemName(t.it):(kdStacks().find(s=>s.id===t.id)?.name||''),kdTasiSimge=t=>t.it?kdItemIcon(t.it):(kdStacks().find(s=>s.id===t.id)?.art()||'');
const kdTasiSay=t=>t.it?(P.inv.includes(t.it)?1:0):Math.max(0,kdDepotStackRef(P,t.id)?.reduce((o,k)=>o?.[k]||0)||0);
// yerden, tezgâhtan ya da pencereden bağımsız: ekranın boş yeri oyun tuvalidir
const kdTasiBos=e=>e.target===renderer.domElement||e.target===document.body||e.target.id==='hud';
function kdTasiOyuncu(x,y){let en=Infinity,id='';for(const [k,a] of kdPeers){if(!a.ch||a.v.dead||Math.hypot(a.v.x-P.x,a.v.z-P.z)>50)continue;const n=kdPickScore(kdPickRect({obj:a.ch.obj}),x,y);if(n<en){en=n;id=k}}return id}
function kdTasiDus(t,q){// çantadan düşer, birkaç adım önüne konur
 const a=face+R(-.35,.35);let x=P.x+Math.sin(a)*2.6,z=P.z+Math.cos(a)*2.6;if(!walkable(x,z)){x=P.x+Math.sin(a)*.9;z=P.z+Math.cos(a)*.9}
 if(t.it){const i=P.inv.indexOf(t.it);if(i<0)return false;P.inv.splice(i,1);sel=null;spawnDrop({kind:'item',it:t.it,eski:1},x,z)}
 else{const r=kdDepotStackRef(P,t.id);q=Math.min(q,kdTasiSay(t));if(!r||!(q>0))return false;r[0][r[1]]-=q;kdSelected=null;spawnDrop(t.id==='hp'?{kind:'pot',q,eski:1}:t.id.startsWith('cry:')?{kind:'cry',id:t.id.slice(4),q,eski:1}:{kind:'mat',id:t.id,q,eski:1},x,z)}
 const s=Math.round(loot().despawn);log('Yere bıraktın: '+esc(t.ad)+(q>1?' ×'+fmt(q):'')+'. '+s+' saniye içinde almazsan kaybolur.','#ffbd84');return true}
function kdTasiSil(t,q){if(t.it){const i=P.inv.indexOf(t.it);if(i<0)return false;P.inv.splice(i,1);sel=null}else{const r=kdDepotStackRef(P,t.id);q=Math.min(q,kdTasiSay(t));if(!r||!(q>0))return false;r[0][r[1]]-=q;kdSelected=null}log('Silindi: '+esc(t.ad)+(q>1?' ×'+fmt(q):''),'#c9b48a');return true}
const kdTasiDegerli=t=>t.it&&(t.it.plus>=3||t.it.r>=2||t.it.s?.length>0);
const kdTasiAdet=(n,ad)=>n>1?'<label class="kd-adet"><span>'+ad+'</span><input type="number" min="1" max="'+n+'" value="'+n+'" inputmode="numeric"><small>/ '+fmt(n)+'</small></label>':'';
const kdTasiOku=(d,n)=>n>1?clamp(Math.floor(+d.querySelector('.kd-adet input')?.value)||1,1,n):1;
// Üç seçenek: yere bırak, sil, vazgeç. Değerli eşya silinirken bir kez daha sorulur.
function kdTasiSor(t){
 const binek=MATDEF[t.id]?.mount;if(binek){kdBinekBirak(t);return}if(MATDEF[t.id]?.pet){log('Pet yere bırakılamaz.','#ffbd84');return}
 const n=kdTasiSay(t);if(!n||dead)return;t.ad=kdTasiAd(t);let q=1;
 const d=kdSor({baslik:'Eşyayı Bırak',sinif:'dar kd-birak',evet:'Yere bırak',hayir:'Vazgeç',html:'<div class="slot big">'+kdTasiSimge(t)+'</div><p><b>'+esc(t.ad)+'</b></p>'+kdTasiAdet(n,'Adet')+'<p class="kd-kucuk">Yere bıraktığını Z ile geri alabilirsin. Sildiğin geri gelmez.</p>',ok:()=>{if(kdTasiDus(t,q)){calc();refreshWins();save()}}});
 const oku=()=>q=kdTasiOku(d,n);d.addEventListener('click',oku,true);d.querySelector('input')?.addEventListener('keydown',e=>e.stopPropagation());
 const sil=document.createElement('button');sil.type='button';sil.className='k-btn kd-sil';sil.textContent='Sil';d.querySelector('.kd-sor-alt').insertBefore(sil,d.querySelector('.kd-sor-alt [data-sor=h]'));
 sil.onclick=()=>{oku();const yap=()=>{if(kdTasiSil(t,q)){calc();refreshWins();save()}};kdSorKapat();if(kdTasiDegerli(t))kdSor({baslik:'Kalıcı Olarak Sil',sinif:'dar',evet:'Evet, sil',html:'<p><b>'+esc(t.ad)+'</b></p><p class="kd-sor-hata">Bu değerli bir eşya. Silersen geri gelmez.</p><p>Emin misin?</p>',ok:yap});else yap()}}
/* ---- ticaret ---- */
function kdTasiTeklif(t,q){const T=kdTrade;if(!T||T.busy)return false;if(t.binek){log('Önce bineği üzerinden çıkarmalısın.','#ff8a70');return false}if(t.akce)return kdAkceSor();
 // güncellenmemiş oyun 12'den fazla eşyayı okuyamaz: fazlası konmaz, eşya yolda kaybolmaz
 if(kdNet.peers?.get(kdNetOf(T.id))&&kdNet.peers.get(kdNetOf(T.id)).build!==GAME_BUILD&&T.my.it.length+Object.keys(T.my.mt).length>=12){log('Karşı taraf eski sürümde, daha fazla eşya konulamaz.','#ffbd84');return false}

 if(t.it){if(!P.inv.includes(t.it)){log('Giyili eşya verilemez, önce çıkar.','#ff8a70');return false}if(T.my.it.includes(t.it))return false;if(!kdTrSigar(T.my,t.it)){log('Teklif dolu.','#ffbd84');return false}kdTradeEdit(o=>o.it.push(t.it));return true}
 if(t.id!=='hp'&&!MATDEF[t.id]){log('Bu eşya ticarette verilemez.','#ffbd84');return false}const sol=kdTasiSay(t)-(T.my.mt[t.id]||0);if(sol<1)return false;if(!T.my.mt[t.id]&&!kdTrSigar(T.my)){log('Teklif dolu.','#ffbd84');return false}
 const ekle=k=>{if(kdTrade===T)kdTradeEdit(o=>o.mt[t.id]=(o.mt[t.id]||0)+k)};if(q||sol===1){ekle(Math.min(q||1,sol));return true}
 let k=1;const d=kdSor({baslik:'Ticarete Ekle',sinif:'dar',evet:'Ekle',hayir:'Vazgeç',html:'<div class="slot big">'+kdTasiSimge(t)+'</div><p><b>'+esc(kdTasiAd(t))+'</b></p>'+kdTasiAdet(sol,'Kaç tane'),ok:()=>ekle(k)});d.addEventListener('click',()=>k=kdTasiOku(d,sol),true);d.querySelector('input')?.addEventListener('keydown',e=>e.stopPropagation());return true}
{const _o=kdTradeOpen;kdTradeOpen=function(id,...a){_o(id,...a);if($('#wInv').hidden){$('#wInv').hidden=false;renderInv()}const b=kdTasiBekle;kdTasiBekle=null;if(b&&b.oyuncu===id&&performance.now()-b.at<40000)kdTasiTeklif(b)}}
/* ---- sürükleme ---- */
document.addEventListener('dragstart',e=>{const el=e.target.closest?.('#wInv [data-kd-akce],#wInv [data-i],#wInv [data-eq],#wInv [data-binek],#wInv [data-kd-stack]');if(!el||dead||e.defaultPrevented)return;const d=el.dataset;
 kdTasi=d.kdAkce!==undefined?{akce:1}:d.binek?{id:'mnt_'+d.binek,binek:1}:d.kdStack?{id:d.kdStack}:d.i!==undefined?{it:P.inv[+d.i]}:d.eq?{it:P.eq[d.eq],giyili:1}:null;if(!kdTasi||!kdTasi.it&&!kdTasi.id&&!kdTasi.akce){kdTasi=null;return}
 if(!d.kdStack&&d.i===undefined&&!d.eq)e.dataTransfer.setData('text/plain','Kor Diyar eşya');e.dataTransfer.effectAllowed='copyMove';$('#tip').hidden=true});
const kdTasiYer=e=>!kdTasi?'':kdTasi.it&&!kdTasi.giyili&&e.target.closest?.('#wSys .kd-dk')?'dukkan':e.target.closest?.('#kd-ticaret')?'ticaret':kdTasiBos(e)?'yer':'';
document.addEventListener('dragover',e=>{const y=kdTasiYer(e);document.getElementById('kd-ticaret')?.classList.toggle('kd-al',y==='ticaret');if(!y||e.defaultPrevented)return;e.preventDefault();e.dataTransfer.dropEffect=e.dataTransfer.effectAllowed==='copy'?'copy':'move'});
document.addEventListener('drop',e=>{const y=kdTasiYer(e),t=kdTasi,once=e.defaultPrevented;kdTasi=null;document.getElementById('kd-ticaret')?.classList.remove('kd-al');if(!y||!t||once)return;e.preventDefault();if(y==='dukkan'){kdCounterSell(P.inv.indexOf(t.it));return}
 if(y==='ticaret'){kdTasiTeklif(t);return}
 if(t.binek){log('Önce bineği üzerinden çıkarmalısın.','#ff8a70');return}if(t.giyili){log('Giyili eşya bırakılamaz. Önce çıkar.','#ff8a70');return}
 const id=kdTasiOyuncu(e.clientX,e.clientY);if(id){kdTasiBekle={...t,oyuncu:id,at:performance.now()};if(kdTrade?.id===id)kdTasiTeklif(t);else kdTradeAsk(id);return}
 if(t.akce){log('Akçe yere bırakılmaz. Bir oyuncunun ya da ticaret penceresinin üstüne bırak.','#ffbd84');return}
 if(kdTrade){log('Ticaret açıkken yere eşya bırakılamaz.','#ffbd84');return}kdTasiSor(t)});
document.addEventListener('dragend',()=>{kdTasi=null;document.getElementById('kd-ticaret')?.classList.remove('kd-al')});
window.__tasi={ac:(id,ad,i)=>{kdTasiBekle={it:P.inv[i],oyuncu:id,at:performance.now()};kdTradeOpen(id,'sinama',ad)},sor:t=>kdTasiSor(t),teklif:kdTasiTeklif,bekle:()=>kdTasiBekle};
