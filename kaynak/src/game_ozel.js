/* =================== ÖZEL SİLAH, KADER PARŞÖMENİ VE DEMİRCİ ÜRETİMİ =================== */
{const M=(id,n,c,d,x={})=>MATDEF[id]={n,c,d,img:'mz_'+id+'.webp',...x};
 M('kader','Kader Parşömeni','#ff9a7a','70. seviye özel silahın ortalama ve beceri hasarını yeniden belirler. Artı, efsun ve taşlar kalır. Silahın üstüne bırak.',{act:'Kullan'});
 M('kader_kutsal','Kutsal Kader Parşömeni','#ffe08a','Kader Parşömeni gibi çalışır, ancak eski ve yeni değer arasında seçim yaptırır. Silahın üstüne bırak.',{act:'Kullan'});
 M('buz_kristal','Buz Kralı Kristali','#a8dcff','Buz Kralı Aerkon, Ayaz patronları ve şövalyelerinden düşer. 70. seviye ekipman üretiminde kullanılır.');M('mamut_dis','Kadim Mamut Dişi','#e8dcc0','Kadim Mamut ve Thormak’tan düşer. 65. seviye ekipman üretiminde kullanılır.');
 M('buzul_cekirdek','Buzul Çekirdeği','#7cc4ff','Buz Golemi, Grumar ve Ayaz Kor Taşlarından düşer. 65 ve 70. seviye ekipman üretiminde kullanılır.');M('orumcek_parca','Örümcek Kraliçesi Parçası','#f0b850','Arkhelya’dan düşer. 70. seviye ekipman üretiminde kullanılır.');
 M('saf_kor','Saf Kor Cevheri','#ff9a4a','65 ve 70. seviye ekipman üretiminde kullanılır.');M('kader_muhur','Kader Mührü','#c08aff','70. seviye ekipman üretiminin son parçası. Çok nadirdir.')}
DEF.ozel=JSON.parse(JSON.stringify(KD_OZ_VARS));CFG.ozel=merge(DEF.ozel,CFG.ozel||{});
/* ---- oluşturma: 70. seviye her silah değerini ve kimliğini doğarken alır ---- */
const kdOzKimlik=()=>'oz'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
function kdOzKur(it){if(kdOzMu(it)&&!kdOsVar(it)){it.os=kdOzAt(Math.random,CFG.ozel)}if(kdOzMu(it)&&!it.kim)it.kim=kdOzKimlik();return it}
{const old=newItem;newItem=function(...a){return kdOzKur(old(...a))}}
{const old=kdTagClassGear;kdTagClassGear=function(p){old(p);for(const it of [...Object.values(p?.eq||{}),...(p?.inv||[]),...(p?.depot||[])])if(it)kdOzKur(it)}}
/* ---- ipucu ---- */
const kdOzYuz=v=>(v>0?'+':v<0?'−':'')+'%'+Math.abs(v);
function kdOzDeger(L,ad,v){const q=kdOzRenk(L,v);return '<div class="ti oz oz-'+q[1]+'">'+ad+' '+kdOzYuz(v)+(q[2]?' <em>'+q[2]+'</em>':'')+'</div>'}
function kdOzSatir(it){const v=kdOs(it);return v?kdOzDeger(KD_OZ_RENK_ORT,'Ortalama Hasarı',v[0])+kdOzDeger(KD_OZ_RENK_BEC,'Beceri Hasarı',v[1]):''}
/* ---- çok nadir değer duyurusu ---- */
const kdOzDuyT=new Map();
function kdOzDuyGoster(ad,cls,os){const n=KD_GEAR_MODELS.find(d=>d.cls===cls&&d.type==='silah'&&d.tier===KD_OZ_TIER)?.name;if(!n)return;const o=os[0]>=50,s=ad+', %'+(o?os[0]:os[1])+(o?' Ortalama':' Beceri')+' Hasarına sahip '+n+' elde etti!';banner(s);log('[DUYURU] '+s,'#ffd24a')}
function kdOzDuyur(it){const os=kdOs(it);if(!os||!kdOzNadir(os))return;kdOzDuyGoster(P.name,it.gearClass||P.cls,os);if(kdNet.live)kdNet.send(null,{t:'oz',c:it.gearClass||P.cls,o:os})}
kdNet.on.oz=(m,p)=>{if(!started||!KD_PLAYABLE_CLASSES.includes(m.c)||!Array.isArray(m.o)||m.o.length!==2||!m.o.every(Number.isInteger)||!kdOzNadir(m.o)||m.o.join()!==kdOzDuz(m.o).join()||Date.now()-(kdOzDuyT.get(p.id)||0)<10000)return;kdOzDuyT.set(p.id,Date.now());kdOzDuyGoster(String(p.name).slice(0,16),m.c,m.o)};
/* ---- Kader Parşömeni ---- */
const kdOzSahip=it=>P.inv.includes(it)||SLOTS.some(s=>P.eq[s]===it);
function kdKaderNeden(it,id){if(!(P.mats[id]>0))return MATDEF[id].n+' kalmadı.';if(!it||!kdOzSahip(it))return 'Eşya artık çantanda değil.';return kdOzMu(it)?'':'Bu parşömen yalnız 70. seviye özel silahlarda kullanılır.'}
const kdKaderKart=(b,os)=>'<section><h4>'+b+'</h4>'+kdOzDeger(KD_OZ_RENK_ORT,'Ortalama Hasarı',os[0])+kdOzDeger(KD_OZ_RENK_BEC,'Beceri Hasarı',os[1])+'</section>';
function kdKaderBitir(it){calc();refreshWins();save();sfx.ef?.();kdOzDuyur(it)}
function kdKaderYap(it,id){if(kdKaderNeden(it,id))return null;P.mats[id]--;const eski=kdOs(it),yeni=kdOzAt(Math.random,CFG.ozel);
 if(id==='kader'){it.os=yeni;kdKaderBitir(it)}else{refreshWins();save()} // kutsal: parşömen harcanır, seçim yapılana kadar eski değer durur
 return {eski,yeni}}
function kdKaderPencere(it,id){
 const neden=kdKaderNeden(it,id);if(neden){log(neden,'#ff8a70');tone(160,.16,'sawtooth',.03);kdBilgi('<p class="kd-sor-hata">'+esc(neden)+'</p>',MATDEF[id].n);return false}
 const os=kdOs(it),kut=id==='kader_kutsal';
 kdSor({baslik:MATDEF[id].n,sinif:'kd-kader',evet:'Devam Et',hayir:'Vazgeç',html:'<p><b>'+esc(itemName(it))+'</b></p><p>Mevcut Ortalama Hasarı: <b>'+kdOzYuz(os[0])+'</b><br>Mevcut Beceri Hasarı: <b>'+kdOzYuz(os[1])+'</b></p><p>Bu işlem silahının ortalama ve beceri hasarını yeniden belirleyecektir.</p>'+(kut?'<p>Yeni değerleri gördükten sonra eskisiyle arasında seçim yaparsın.</p>':'<p class="kd-sor-hata">Mevcut değerlerini kaybedebilirsin.</p>')+'<p>Kalan '+esc(MATDEF[id].n)+': <b>'+fmt(P.mats[id])+'</b></p>',
  ok:()=>{const r=kdKaderYap(it,id);if(!r){kdKaderPencere(it,id);return}const iki='<div class="kd-kader-iki">'+kdKaderKart('Eski',r.eski)+kdKaderKart('Yeni',r.yeni)+'</div>';
   if(kut)kdSor({baslik:MATDEF[id].n,sinif:'kd-kader',evet:'Yeniyi Al',hayir:'Eskiyi Koru',html:iki+'<p>Pencereyi kapatırsan eski değerler kalır.</p>',ok:()=>{if(!kdOzSahip(it))return;it.os=r.yeni;kdKaderBitir(it)}});
   else if(P.mats[id]>0)kdSor({baslik:MATDEF[id].n,sinif:'kd-kader',evet:'Yeniden Dene',hayir:'Kapat',html:iki,ok:()=>kdKaderPencere(it,id)});else kdBilgi(iki,MATDEF[id].n,'kd-kader')}});return true}
{const old=useMat;useMat=function(id){if(id!=='kader'&&id!=='kader_kutsal')return old(id);if(dead||!(P.mats[id]>0))return;const s=typeof getSel==='function'?getSel():null;if(kdOzMu(s))return kdKaderPencere(s,id);log(MATDEF[id].n+': sürükleyip 70. seviye silahının üstüne bırak.','#ffe3a4')}}
let kdKaderDrag=null;const kdKaderBoya=el=>{for(const x of document.querySelectorAll('.kd-tas-ust'))if(x!==el)x.classList.remove('kd-tas-ust','kd-tas-yok');if(el){el.classList.add('kd-tas-ust');el.classList.toggle('kd-tas-yok',!!kdKaderNeden(kdTasIt(el),kdKaderDrag))}};
document.addEventListener('dragstart',e=>{const id=e.target.closest?.('#wInv [data-kd-stack]')?.dataset.kdStack;if((id!=='kader'&&id!=='kader_kutsal')||dead)return;kdKaderDrag=id;e.dataTransfer.setData('text/plain','Kor Diyar parşömen');e.dataTransfer.effectAllowed='move';$('#tip').hidden=true});
document.addEventListener('dragover',e=>{if(!kdKaderDrag)return;const el=kdTasHedef(e.target),it=kdTasIt(el);if(it){e.preventDefault();e.dataTransfer.dropEffect='move'}kdKaderBoya(it?el:null)});
document.addEventListener('drop',e=>{if(!kdKaderDrag)return;const id=kdKaderDrag,it=kdTasIt(kdTasHedef(e.target));kdKaderDrag=null;kdKaderBoya(null);if(!it)return;e.preventDefault();kdKaderPencere(it,id)});
document.addEventListener('dragend',()=>{if(!kdKaderDrag)return;kdKaderDrag=null;kdKaderBoya(null)});
/* ---- demirci üretimi: geliştirme penceresinin ikinci sekmesi ---- */
let kdUpSekme='gel',kdUrSec='silah65',kdUrKay=null;
const kdUrAday=r=>P.inv.filter(it=>it.type===r.type&&!it.rod&&it.tier===r.kay.tier&&(it.gearClass||P.cls)===P.cls&&(it.plus|0)>=r.kay.plus).sort((a,b)=>(a.plus|0)-(b.plus|0));
// Ninja'nın yayından yay, hançerinden hançer çıkar.
const kdUrYay=()=>P.cls==='nin'&&!!(kdUrKay?kdUrKay.yay:P.ninDal==='nin_gok')||P.cls==='war'&&!!(kdUrKay?kdUrKay.yay:P.spec==='war_zihin');
const kdUrAd=(type,tier)=>KD_GEAR_MODELS.find(d=>d.cls===P.cls&&d.type===type&&d.tier===tier&&!!d.yay===(type==='silah'&&kdUrYay()))?.name||'';
function kdUrEksik(r,it){if(!r)return 'Tarif yok.';if(!nearNpc('demirci'))return 'Demirciye yaklaş.';if(!it||!kdUrAday(r).includes(it))return 'Çantanda en az +'+r.kay.plus+' '+kdUrAd(r.type,r.kay.tier)+' olmalı.';for(const [k,v] of Object.entries(r.need))if((P.mats[k]||0)<v)return MATDEF[k].n+' eksik.';return P.gold<r.gold?'Akçe eksik.':''}
// Denetim ve harcama tek adımda: biri eksikse hiçbir şey azalmaz. Eski eşyanın yeri yenisine kalır.
function kdUrYap(id,it){const r=KD_URETIM.find(q=>q.id===id);if(kdUrEksik(r,it))return null;const y=makeItem(r.type,KD_TIER_LV[r.tier],3,0);y.tier=r.tier;y.gearClass=P.cls;delete y.yay;if(it.yay)y.yay=1;kdOzKur(y);const i=P.inv.indexOf(it);if(i<0)return null;
 P.gold-=r.gold;for(const [k,v] of Object.entries(r.need))P.mats[k]-=v;P.inv.splice(i,1,y);sel=null;kdUrKay=null;calc();save();return y}
function kdUrCiz(){
 const B=$('#upBd'),r=KD_URETIM.find(q=>q.id===kdUrSec)||KD_URETIM[0],A=kdUrAday(r);if(!A.includes(kdUrKay))kdUrKay=A[0]||null;const neden=kdUrEksik(r,kdUrKay),para=P.gold>=r.gold,o={type:r.type,tier:r.tier,plus:0,b:[],r:0,gearClass:P.cls,yay:r.type==='silah'&&kdUrYay()};
 B.innerHTML='<div class="kd-ur-list">'+KD_URETIM.map(q=>'<button type="button" class="'+(q===r?'on':'')+'" data-ur="'+q.id+'"><i>'+kdItemIcon({type:q.type,tier:q.tier,plus:0,gearClass:P.cls,yay:q.type==='silah'&&kdUrYay()})+'</i><span>'+esc(kdUrAd(q.type,q.tier))+'<small>Sv. '+KD_TIER_LV[q.tier]+'</small></span></button>').join('')+'</div>'+
  '<div class="kd-yk-mal"><div class="'+(kdUrKay?'':'eksik')+'"><i>'+kdItemIcon({type:r.type,tier:r.kay.tier,plus:kdUrKay?.plus||r.kay.plus,gearClass:P.cls,yay:r.type==='silah'&&kdUrYay()})+'</i><span>'+esc(kdUrAd(r.type,r.kay.tier))+' (en az +'+r.kay.plus+')</span><em>'+(A.length>1?'<select id="urKay">'+A.map((x,i)=>'<option value="'+i+'"'+(x===kdUrKay?' selected':'')+'>+'+(x.plus|0)+(x.yay?P.cls==='war'?' çift el':P.cls==='mag'?' kılıç':' yay':'')+(x.b?.length?', '+x.b.length+' efsun':'')+'</option>').join('')+'</select>':A.length?'+'+(A[0].plus|0):'Sende yok')+'</em></div>'+
  Object.entries(r.need).map(([k,v])=>{const n=P.mats[k]||0;return '<div class="'+(n>=v?'':'eksik')+'" title="'+esc(MATDEF[k].d||'')+'"><i>'+kdMatIcon(k)+'</i><span>'+esc(MATDEF[k].n)+' × '+v+'</span><em>Sende '+fmt(n)+'</em></div>'}).join('')+'</div>'+
  '<div class="kd-yk-para'+(para?'':' eksik')+'"><span>Üretim bedeli</span><b>'+fmt(r.gold)+' akçe</b></div><div class="kd-yk-para"><span>Başarı şansı</span><b>%100</b></div>'+(kdOzMu(o)?'<p class="kd-yk-bos">Ortalama ve beceri hasarı üretim anında belirlenir.</p>':'')+
  '<div class="kd-sor-alt"><button type="button" class="k-btn" id="urGo" '+(neden?'disabled title="'+esc(neden)+'"':'')+'>Üret</button><button type="button" class="k-btn" id="upNo">Kapat</button></div>'+(neden?'<p class="kd-yk-bos">'+esc(neden)+'</p>':'');
 for(const b of B.querySelectorAll('[data-ur]'))b.onclick=()=>{kdUrSec=b.dataset.ur;kdUrKay=null;renderUp()};const s=$('#urKay');if(s)s.onchange=()=>{kdUrKay=A[+s.value]};$('#upNo').onclick=()=>{$('#wUp').hidden=true};
 $('#urGo').onclick=()=>{const it=kdUrKay,dolu=(it.b?.length||0)+(it.s?.length||0);kdSor({baslik:'Demirci',sinif:'dar',evet:'Üret',hayir:'Vazgeç',html:'<p><b>'+esc(itemName(it))+'</b> ve malzemeler harcanacak, karşılığında <b>'+esc(itemName(o))+'</b> üretilecek.</p>'+(dolu?'<p class="kd-sor-hata">Harcanan eşyanın efsun ve taşları yenisine geçmez.</p>':'')+'<p>Bedel: <b>'+fmt(r.gold)+' akçe</b></p>',
  ok:()=>{const y=kdUrYap(r.id,it);renderUp();refreshWins();if(!y){kdBilgi('<p class="kd-sor-hata">'+esc(kdUrEksik(r,it)||'Üretim yapılamadı.')+'</p>','Demirci');return}sfx.up();kdOzDuyur(y);kdBilgi('<div class="kd-ef-tek"><section>'+kdItemTip(y,true)+'</section></div>','Üretildi','kd-tas')}})}}
{const old=renderUp;renderUp=function(){if(kdUpSekme==='uret')kdUrCiz();else old.apply(this,arguments)}}
/* ---- düşenler: hepsi CFG.ozel tablosundan ---- */
function kdOzDusen(e,r=Math.random){const L=[],C=CFG.ozel,M=C.mal,s=(id,yuzde,q=1)=>{if(r()*100<yuzde)L.push([id,q])},c=cfgOf(e);
 if(e.type==='zn_kralice'){s('orumcek_parca',M.kralice_parca,1+Math.floor(r()*2));s('kader_muhur',M.kralice_muhur);s('kader',C.kader.kralice);s('kader_kutsal',C.kutsal.kralice)}
 // Ayaz: malzemeler asıl kaynağından düşer; Gülçan patronları yalnız cevher ve Kader Parşömeni verir.
 else if(e.chief&&/^ay_/.test(e.type)){const kral=e.type==='ay_aerkon';s('saf_kor',M.ayaz_cevher,1+Math.floor(r()*2));if(kral){s('buz_kristal',M.kral_kristal,1+Math.floor(r()*2));s('kader_kutsal',C.kutsal.kral)}else s('buz_kristal',M.ayaz_kristal);if(e.type==='ay_thormak')s('mamut_dis',M.thormak_dis,2+Math.floor(r()*2));if(e.type==='ay_grumar')s('buzul_cekirdek',M.grumar_cekirdek,1+Math.floor(r()*2));s('kader',kral?C.kader.kral:C.kader.ayaz)}
 else if(e.chief&&KD_HYD_TIP.has(e.type)){s('saf_kor',M.haydut_cevher);if(c.lvl>=40||e.chief.lvl>=40)s('kader',C.kader.haydut)}
 else if(e.kind==='stone'&&e.korKey&&c.lvl>=45){const z=1+(c.lvl-45)/20;s('buzul_cekirdek',M.kor_cekirdek*z);s('saf_kor',M.kor_cevher*z);s('buz_kristal',M.kor_kristal*z);s('kader',C.kader.kor*z)}
 else if(/^ay_\d/.test(e.type)&&!e.guard){if(/h$/.test(e.type)){s('saf_kor',M.hakim_cevher);s(c.lvl>=56?'buz_kristal':'buzul_cekirdek',M.hakim_malzeme);if(e.type==='ay_56h')s('mamut_dis',100);s('kader',C.kader.hakim)}else if(e.type==='ay_56')s('mamut_dis',M.mamut_dis);else if(e.type==='ay_55')s('mamut_dis',M.mamut_dis*.25);else if(e.type==='ay_57')s('buzul_cekirdek',M.golem_cekirdek);else if(e.type==='ay_60')s('buz_kristal',M.sovalye_kristal);if(e.elite&&c.lvl>=55)s('kader',C.kader.elit)}
 return L}
{const old=kill;kill=function(e){const v=e.dead;const r=old.apply(this,arguments);if(v||kdReplay||!e.dead)return r;kdOzDusen(e).forEach(([id,q],i)=>{const a=1.1*i+.6;spawnDrop({kind:'mat',id,q},e.x+Math.cos(a)*1.7,e.z+Math.sin(a)*1.7)});return r}}
// Kader Parşömeni kendi sisteminde kalır: 45. seviye ve üstü sandıklar açılırken ayrıca denenir, genel sandık tablosuna yazılmaz.
{const old=openChest;openChest=function(id){const r=old.apply(this,arguments);if(r&&KD_SANDIK[id]?.[2]>=45&&P.lvl>=45&&Math.random()*100<CFG.ozel.kader.sandik){P.mats.kader=(P.mats.kader||0)+1;log('Sandıktan Kader Parşömeni çıktı!','#ff9a7a');refreshWins();save()}return r}}
/* ---- yönetim paneli ---- */
TABS.push(['ozel','Özel Silah']);TABPERM.ozel='economy';kdAdmTabs.push('ozel');
{const old=admExtra;admExtra=function(t){if(t!=='ozel')return old(t);const C=CFG.ozel,tb=(k,ad)=>'<h4>'+ad+'</h4><div class="scroll"><table><tr><th>Aralık</th><th>Şans %</th></tr>'+C[k].map((w,i)=>'<tr><td>'+w[0]+(w[1]>w[0]?'–'+w[1]:'')+'</td><td>'+inp('ozel.'+k+'.'+i+'.2',N(),w[2])+'</td></tr>').join('')+'</table></div>',nr=(k,ad,F)=>'<h4>'+ad+'</h4>'+objRow('ozel.'+k,C[k],F.map(([a,b])=>N(a,b)));
 return '<p class="note">70. seviye silahın ortalama değeri −30 ile +60, beceri değeri −30 ile +30 arasındadır. Değişiklik yalnız bu cihazdaki yeni çekilişlere işler; var olan silahlar değişmez.</p>'+nr('tip','Silah tipi payı',[['ort','Ortalama'],['bec','Beceri'],['den','Dengeli']])+tb('ort','Ortalama dağılımı')+tb('bec','Beceri dağılımı')+
  nr('kader','Kader Parşömeni %',[['kralice','Arkhelya'],['haydut','Köy patronu'],['ayaz','Ayaz patronu'],['kral','Buz Kralı'],['kor','Kor Taşı 45+'],['elit','Ayaz seçkini'],['hakim','Bölge hâkimi'],['sandik','Sandık']])+nr('kutsal','Kutsal Kader Parşömeni %',[['kralice','Arkhelya'],['kral','Buz Kralı']])+nr('mal','Üretim malzemesi %',[['kralice_parca','Kraliçe parçası'],['kralice_muhur','Kader Mührü'],['kor_cekirdek','Taş: çekirdek'],['kor_cevher','Taş: cevher'],['kor_kristal','Taş: kristal'],['haydut_cevher','Patron: cevher'],['ayaz_cevher','Ayaz patronu: cevher'],['ayaz_kristal','Ayaz patronu: kristal'],['kral_kristal','Buz Kralı: kristal'],['thormak_dis','Thormak: diş'],['grumar_cekirdek','Grumar: çekirdek'],['hakim_cevher','Hâkim: cevher'],['hakim_malzeme','Hâkim: kristal/çekirdek'],['mamut_dis','Kadim Mamut: diş'],['golem_cekirdek','Golem: çekirdek'],['sovalye_kristal','Şövalye: kristal']])}}
/* sınama */
window.__oz={ver(o,b,p=0){const it=makeItem('silah',70,3,p);it.gearClass=P.cls;if(o!==undefined)it.os=[o,b];P.lvl=Math.max(P.lvl,70);P.inv.push(it);return itemName(it)+' '+it.os.join('/')},
 stok(){for(const r of KD_URETIM){for(const k in r.need)P.mats[k]=20;const it=makeItem(r.type,KD_TIER_LV[r.kay.tier],3,r.kay.plus);it.tier=r.kay.tier;it.gearClass=P.cls;P.inv.push(it)}P.mats.kader=9;P.mats.kader_kutsal=5;P.gold=2e7;P.lvl=Math.max(P.lvl,70)},
 uret(id='silah70'){const n=NPCS.find(n=>n.id==='demirci');P.x=n.x+1;P.z=n.z+1;NPC_OPEN=n;kdUpSekme='uret';kdUrSec=id;kdUrKay=null;$('#wUp').hidden=false;renderUp()},yap(id){const r=KD_URETIM.find(q=>q.id===id),g=P.gold,n=P.inv.length,y=kdUrYap(id,kdUrAday(r)[0]);return y?itemName(y)+' '+(y.os||'')+' '+(g-P.gold)+' '+(P.inv.length-n):'olmadı: '+kdUrEksik(r,kdUrAday(r)[0])},
 pen(id='kader'){return kdKaderPencere(P.inv.findLast(kdOzMu),id)},tip(){return kdBilgi('<div class="kd-ef-tek"><section>'+kdItemTip(P.inv.findLast(kdOzMu),true)+'</section></div>','Eşya','kd-tas')},tus(k='e'){document.querySelector('#kd-sor [data-sor="'+k+'"]')?.click()},giy(){const it=P.inv.findLast(kdOzMu);P.inv.splice(P.inv.indexOf(it),1);P.eq.silah=it;calc();updWeapon();return JSON.stringify([S.ort,S.skillp,S.atk])},dus:kdOzDusen,kapat(){closeAll();closeAll();NPC_OPEN=null},canta(){closeAll();closeAll();$('#wInv').hidden=false;refreshWins()},kus(t,p){P.lvl=Math.max(P.lvl,70);window.__plus=p;__eq(t);wKey='';updWeapon();return itemName(P.eq.silah)+' / '+itemName(P.eq.zirh)},say(n){const o={};for(const t of ['zn_kralice']){const e={type:t,kind:'mob'};for(let i=0;i<n;i++)for(const [id,q] of kdOzDusen(e))o[id]=(o[id]||0)+q}return JSON.stringify(o)}};
