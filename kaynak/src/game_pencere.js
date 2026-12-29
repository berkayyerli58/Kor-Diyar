/* =================== SORU PENCERELERİ, TAŞ BASMA VE DEMİRCİ =================== */
// Tek soru penceresi: Esc ya da Hayır kapatır, aynı anda bir tane açık olur.
// Düğmeye odak verilmez: Boşluk saldırı tuşudur, yanlışlıkla Evet'e basmasın
function kdSorKapat(){const d=document.getElementById('kd-sor');if(d)d.remove();return !!d}
function kdSor({baslik='',html,evet='Evet',hayir='Hayır',ok,sinif=''}){
 kdSorKapat();const d=document.createElement('div');d.id='kd-sor';d.className='win '+sinif;d.setAttribute('role','dialog');d.setAttribute('aria-label',baslik||'Soru');
 d.innerHTML=(baslik?'<h3>'+esc(baslik)+'<button class="x" type="button" data-sor="h" aria-label="Kapat">✕</button></h3>':'')+'<div class="bd"><div class="kd-sor-ic">'+html+'</div><div class="kd-sor-alt"><button type="button" class="k-btn" data-sor="e">'+evet+'</button>'+(hayir?'<button type="button" class="k-btn" data-sor="h">'+hayir+'</button>':'')+'</div></div>';
 d.addEventListener('click',e=>{const b=e.target.closest('[data-sor]');if(!b)return;e.stopPropagation();kdSorKapat();if(b.dataset.sor==='e')ok?.()});
 document.body.appendChild(d);$('#tip').hidden=true;d.tabIndex=-1;d.focus({preventScroll:true});return d}
const kdBilgi=(html,baslik='',sinif='dar')=>kdSor({baslik,html,evet:'Tamam',hayir:'',sinif});
{const _c=closeAll;closeAll=function(){if(kdSorKapat()&&!dead)return;_c.apply(this,arguments)}}

/* ---- ruh taşı basma: taşı çantadaki silah ya da zırhın üstüne bırak ---- */
const kdTasGiyili=it=>SLOTS.some(s=>P.eq[s]===it);
function kdTasNeden(it,id){const g=kdGemOf(id);if(!g||!it||!(P.mats[id]>0))return 'Bu taş artık çantanda yok.';
 if(it.type!==g.t)return kdGemName(g)+' yalnızca '+(g.t==='silah'?'silaha':'zırha')+' basılır.';if(kdTasGiyili(it))return 'Giyili eşyaya taş basılamaz. Önce eşyayı çıkar.';
 const s=(Array.isArray(it.s)?it.s:[]).filter(kdGemOf),a=s.findIndex(x=>kdGemOf(x).kind===g.kind);
 if(a>=0&&kdGemOf(s[a]).p>=g.p)return 'Bu eşyada zaten '+kdGemName(kdGemOf(s[a]))+' var.';if(a<0&&s.length>=KD_SOCKETS)return 'Taş yuvaları dolu. Shift + sağ tık ile bir taşı sök.';return ''}
function kdTasSonra(it,id){const s=(Array.isArray(it.s)?it.s:[]).filter(kdGemOf).slice(0,KD_SOCKETS),a=s.findIndex(x=>kdGemOf(x).kind===kdGemOf(id).kind);if(a>=0)s[a]=id;else s.push(id);return {...it,s}}
function kdTasPencere(it,id){
 const neden=kdTasNeden(it,id);if(neden){log(neden,'#ff8a70');tone(160,.16,'sawtooth',.03);kdBilgi('<p class="kd-sor-hata">'+esc(neden)+'</p>','Ruh Taşı');return false}
 const g=kdGemOf(id);kdSor({baslik:'Ruh Taşı Bas',sinif:'kd-tas',ok:()=>{const n=kdTasNeden(it,id);if(n||!P.inv.includes(it)){kdBilgi('<p class="kd-sor-hata">'+esc(n||'Eşya artık çantanda değil.')+'</p>','Ruh Taşı');return}if(kdGemPut(it,id)){kdBilgi('<p class="kd-sor-iyi">Taş başarıyla basıldı.</p><p><b style="color:'+g.c+'">'+kdGemName(g)+'</b><br>'+kdGemEffect(g)+'</p>','Ruh Taşı');sfx.up()}},
  html:'<div class="kd-tas-iki"><section>'+kdItemTip(it,true)+'</section><div class="kd-tas-ok"><i>'+kdGemArt(g)+'</i><svg viewBox="0 0 40 24" aria-hidden="true"><path d="M2 2l14 10L2 22M20 2l14 10-14 10"/></svg></div><section class="yeni">'+kdItemTip(kdTasSonra(it,id),true)+'</section></div><p>Ruh taşını eklemek istiyor musun?</p>'});return true}
kdGemUse=function(id){const g=kdGemOf(id);if(!g)return;const s=typeof getSel==='function'?getSel():null;if(s?.type===g.t){kdTasPencere(s,id);return}
 if(g.p<4&&P.mats[id]>=3){const y='gem_'+g.kind+'_'+(g.p+1);kdSor({baslik:'Ruh Taşı Birleştir',sinif:'dar',html:'<p>3 adet <b style="color:'+g.c+'">'+kdGemName(g)+'</b> birleşir ve 1 adet <b style="color:'+g.c+'">'+esc(MATDEF[y].n)+'</b> olur.</p><p>Birleştirmek istiyor musun?</p>',ok:()=>kdGemMerge(id)});return}
 log(kdGemName(g)+': taşı sürükleyip çantandaki bir '+(g.t==='silah'?'silahın':'zırhın')+' üstüne bırak.','#ffe3a4')};
// Taş sökme: Shift + sağ tık. Bilgi ipucundadır; burada yalnız sökülecek taş seçilir.
function kdTasSokPencere(it){kdBilgi('<p>Sökmek istediğin taşa iki kez tıkla. Sökülen taş kırılır.</p><div class="kd-sok">'+(it.s||[]).map((id,j)=>{const g=kdGemOf(id);return g?'<button type="button" class="k-btn" data-kd-gem-out="'+j+'"><i>'+kdGemArt(g)+'</i>'+esc(kdGemName(g))+'</button>':''}).join('')+'</div>','Taş Sök')}
let kdTasDrag=null;const kdTasHedef=t=>t?.closest?.('#wInv [data-i],#wInv [data-eq]'),kdTasIt=el=>el&&(el.dataset.eq?P.eq[el.dataset.eq]:P.inv[+el.dataset.i]);
const kdTasBoya=el=>{for(const x of document.querySelectorAll('.kd-tas-ust'))if(x!==el)x.classList.remove('kd-tas-ust','kd-tas-yok');if(el){el.classList.add('kd-tas-ust');el.classList.toggle('kd-tas-yok',!!kdTasNeden(kdTasIt(el),kdTasDrag))}};
document.addEventListener('dragstart',e=>{const el=e.target.closest?.('#wInv [data-kd-stack]'),id=el?.dataset.kdStack;if(!id||!kdGemOf(id)||dead)return;kdTasDrag=id;e.dataTransfer.setData('text/plain','Kor Diyar ruh taşı');e.dataTransfer.effectAllowed='move';$('#tip').hidden=true});
document.addEventListener('dragover',e=>{if(!kdTasDrag)return;const el=kdTasHedef(e.target),it=kdTasIt(el);if(it){e.preventDefault();e.dataTransfer.dropEffect='move'}kdTasBoya(it?el:null)});
document.addEventListener('drop',e=>{if(!kdTasDrag)return;const id=kdTasDrag,it=kdTasIt(kdTasHedef(e.target));kdTasDrag=null;kdTasBoya(null);if(!it)return;e.preventDefault();kdTasPencere(it,id)});
document.addEventListener('dragend',()=>{kdTasDrag=null;kdTasBoya(null)});

/* ---- demirci: gelecek kademenin bilgisi, istenen malzeme, onay sorusu ve sonuç penceresi ---- */
const kdForgeRisk=(p,luck,prot)=>{const c=kdForgeChance(p,luck);return c>=100?'yok':p+1>CFG.upgrade.burnFrom&&!prot?'yanar':p+1<=CFG.upgrade.burnFrom?'kalir':prot?'tilsim':'kalir'};
let kdForgeKeep={it:null,luck:false,prot:false};
renderUp=function(){
 const it=getSel(),B=$('#upBd'),U=CFG.upgrade;if(it?.rod){B.innerHTML='<p class="kd-yk-bos">Oltayı demirci değil, Balıkçı Ustası geliştirir.</p>';return}if(it?.type==='kanat'){B.innerHTML='<p class="kd-yk-bos">Kanatlar görünüm eşyasıdır, geliştirilemez.</p>';return}
 if(!it){B.innerHTML='<p class="kd-yk-bos">Geliştirmek istediğin eşyayı çantandan seç ya da sürükleyip buraya bırak.</p><button class="mb" data-w="wInv">Çantayı aç</button><div id="upRes"></div>';return}
 const p=it.plus|0,son=p>=kdForgeLimit();if(kdForgeKeep.it!==it)kdForgeKeep={it,luck:false,prot:false};
 if(son){B.innerHTML='<div class="kd-yk"><div class="kd-yk-sol"><div class="slot big" id="upSlot">'+slotHTML(it)+'</div></div><div class="kd-yk-bilgi">'+kdItemTip(it,true)+'</div></div><p class="kd-yk-bos">Bu eşya en yüksek seviyede.</p><div id="upRes"></div>';return}
 const need=Object.entries(upNeed(it,p)),ucret=kdForgeUcret(it,p),hak=kdForgeHak(it,p),para=P.gold>=ucret,tam=para&&upHas(it,p),risky=p+1>U.burnFrom&&U.chance[p]<100&&!hak,lk=P.mats.luck||0,pr=P.mats.protect||0;
 B.innerHTML='<div class="kd-yk"><div class="kd-yk-sol"><div class="slot big" id="upSlot" data-tipsel>'+slotHTML(it)+'</div><small>+'+p+'</small><svg viewBox="0 0 24 20" aria-hidden="true"><path d="M3 2l9 7 9-7M3 10l9 7 9-7"/></svg><b style="color:'+plusCol(p+1)+'">+'+(p+1)+'</b></div><div class="kd-yk-bilgi">'+kdItemTip({...it,plus:p+1},true,it)+'</div></div>'+
  '<div class="kd-yk-mal">'+(need.length?need.map(([k,v])=>{const n=P.mats[k]||0;return '<div class="'+(n>=v?'yeter':'eksik')+'" data-kd-malz="'+k+'"><i>'+kdMatIcon(k)+'</i><span>'+esc(MATDEF[k].n)+'</span><em>'+fmt(n)+' / '+v+'</em><button type="button" data-kd-malz-yer="'+k+'" aria-label="'+esc(MATDEF[k].n)+' kaynağını haritada göster" title="Haritada göster"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 18S4 11.500 4 7.500a6 6 0 0 1 12 0C16 11.500 10 18 10 18zM10 5.300a2.200 2.200 0 1 0 0 4.400a2.200 2.200 0 0 0 0-4.400z"/></svg></button></div>'}).join(''):'<p>+6’ya kadar yalnızca akçe gerekir, malzeme istenmez.</p>')+'</div>'+
  '<div class="kd-yk-para"><span>'+(TYPES[it.type].sl||'Değer')+'</span><b>'+(TYPES[it.type].pct?'%':'')+fmt(itemStat(it))+' → '+(TYPES[it.type].pct?'%':'')+fmt(itemStat({...it,plus:p+1}))+'</b></div>'+(it.type==='zirh'?'<div class="kd-yk-para"><span>Maks. can</span><b>'+fmt(kdArmorHp(it))+' → '+fmt(kdArmorHp({...it,plus:p+1}))+'</b></div>':'')+
  '<div class="kd-yk-para'+(para?'':' eksik')+'"><span>Yükseltme bedeli</span><b>'+fmt(ucret)+' akçe</b></div><div class="kd-yk-para"><span>Başarı şansı</span><b id="upOdds"></b></div><div class="kd-yk-para"><span>Başarısız olursa</span><b id="upRiskY"></b></div>'+
  '<label class="chk"><input type="checkbox" id="upLuck" '+(lk&&U.chance[p]<100?kdForgeKeep.luck?'checked':'':'disabled')+'> Kut Tılsımı: şans +%10 (sende '+lk+')</label><label class="chk"><input type="checkbox" id="upProt" '+(pr&&risky?kdForgeKeep.prot?'checked':'':'disabled')+'> Koruma Tılsımı: başarısız olursa eşya yanmaz (sende '+pr+')</label>'+
  '<div id="upRes"></div><div class="kd-sor-alt"><button type="button" class="k-btn" id="upGo" '+(tam?'':'disabled')+'>'+(tam?'Tamam':para?'Malzeme eksik':'Akçe eksik')+'</button><button type="button" class="k-btn" id="upNo">İptal</button></div>';
 const luck=$('#upLuck'),prot=$('#upProt'),view=()=>{kdForgeKeep.luck=luck.checked;kdForgeKeep.prot=prot.checked;$('#upOdds').textContent='%'+kdForgeChance(p,luck.checked);const q=$('#upRiskY'),z=kdForgeRisk(p,luck.checked,prot.checked||hak);q.textContent={yok:'Başarı kesin',yanar:'Eşya yanar',tilsim:hak?'Başlangıç koruması: eşya kalır':'Tılsım korur, eşya kalır',kalir:'Yalnız akçe gider, eşya kalır'}[z];q.className=z==='yanar'?'kotu':'iyi'};luck.onchange=prot.onchange=view;view();
 $('#upNo').onclick=()=>{$('#wUp').hidden=true};$('#upGo').onclick=()=>kdForgeSor(it,p)};
function kdForgeSor(it,p){
 if(getSel()!==it||it.plus!==p){renderUp();return}if(!nearNpc('demirci')){log('Demirciye yaklaş.','#ff8a70');return}
 const hak=kdForgeHak(it,p),r=kdForgeRisk(p,kdForgeKeep.luck&&P.mats.luck>0,hak||kdForgeKeep.prot&&P.mats.protect>0);
 const m={yanar:'<p class="kd-sor-hata">Eşya geliştirilirken yok olabilir.</p>',tilsim:hak?'<p>Başlangıç eşyanın ilk +7 denemesi ücretsiz korunur. Bu hak bir kez kullanılır.</p>':'<p>Başarısız olursa eşya kalır. Koruma Tılsımı her denemede harcanır.</p>',kalir:'<p>Başarısız olursa yalnız akçe gider. Eşya ve artısı kalır.</p>',yok:'<p>Bu geliştirme kesin başarılı olur.</p>'}[r];
 kdSor({baslik:'Demirci',sinif:'dar',html:'<p><b>'+esc(itemName(it))+'</b> → <b style="color:'+plusCol(p+1)+'">+'+(p+1)+'</b></p>'+m+'<p>Devam etmek istiyor musun?</p>',ok:()=>kdForgeYap(it,p)})}
function kdForgeYap(it,p){
 if(getSel()!==it||it.plus!==p||!upHas(it,p)||P.gold<kdForgeUcret(it,p)){renderUp();return}
 const ad=itemName(it),altin=P.gold;doUp();if(P.gold===altin)return;const var_=P.inv.includes(it)||SLOTS.some(s=>P.eq[s]===it),ok=it.plus>p;renderUp();
 kdBilgi(ok?'<div class="kd-sonuc iyi"><div class="slot big shine">'+slotHTML(it)+'</div><p class="kd-sor-iyi">Eşya başarıyla geliştirildi.</p><p><b style="color:'+plusCol(it.plus)+'">'+esc(itemName(it))+'</b></p></div>':'<div class="kd-sonuc"><p class="kd-sor-hata">Başaramadın.</p><p>'+(var_?esc(ad)+' sende kaldı.':esc(ad)+' yandı ve yok oldu.')+'</p></div>','Demirci',ok?'dar iyi':'dar kotu')}
// sınama: pencereleri gerçek düğmelerle açar
window.__pen=a=>{const git=id=>{const n=NPCS.find(n=>n.id===id);P.x=n.x+1;P.z=n.z+1;NPC_OPEN=n},mk=(t,p,l=20)=>{const it=makeItem(t,l,0,0);it.gearClass=P.cls;it.plus=p;return it};closeAll();closeAll();P.gold=5e5;for(const k in MATDEF)P.mats[k]=9;
 if(a==='dukkan'){git('silahci');SHOPF='w';openSys('shop');return}
 if(['demirci','sor','sonuc','yandi'].includes(a)){git('demirci');P.inv=[mk('zirh',a==='sonuc'?3:6)];P.inv[0].s=['gem_yasam_3'];sel={src:'inv',i:0};$('#wUp').hidden=false;renderUp();if(a==='demirci')return;$('#upGo').click();if(a==='sor')return;const r=Math.random;Math.random=()=>a==='sonuc'?0:.999;$('#kd-sor [data-sor=e]').click();Math.random=r;return P.inv.map(i=>i.plus)}
 P.inv=[mk('silah',7),mk('zirh',2)];P.inv[0].s=['gem_avci_4','gem_keskin_3'];$('#wInv').hidden=false;renderInv();const dt=new DataTransfer(),el=q=>$('#wInv '+q),ev=(n,t)=>t.dispatchEvent(new DragEvent(n,{bubbles:true,cancelable:true,dataTransfer:dt}));let src=null;for(kdBagPage=0;kdBagPage<4&&!src;kdBagPage++){renderInv();src=el('[data-kd-stack="gem_bey_4"]')}if(!src)return 'taş hücresi yok';ev('dragstart',src);kdBagPage=0;renderInv();
 const h=a==='tashata'?el('[data-eq="silah"]'):el('[data-i="0"]');if(!h)return 'hedef yok';ev('dragover',h);ev('drop',h);if(a==='tasbas'){$('#kd-sor [data-sor=e]').click();return [P.inv[0].s,P.mats.gem_bey_4]}return !!$('#kd-sor')};
window.__sec=()=>{save();return backToSelect()};
