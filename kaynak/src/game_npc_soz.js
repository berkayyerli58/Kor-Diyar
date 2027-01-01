// Konuşma yalnızca gerçek NPC etkileşiminde açılır. Hizmetler kendi kontrollerini korur.
const KD_DUKKAN={zirhci:'Zırhçıyı Aç',silahci:'Silahçıyı Aç',tuccar:'Marketi Aç'};
const KD_SOZLER={
 demirci:['Ocağımın ateşi hiç sönmez, yolcu. Silahını ya da zırhını çantandan alıp üzerime bırak. Çekici vurmadan önce sana gerekenleri ve başarı şansını gösteririm.'],
 depocu:['Yolun uzun, yükün ağır görünüyor. Eşyalarını bana emanet etmek ister misin?','Depoyu Aç'],
 muhtar:['Hoş geldin, yolcu. Köyde yardımını bekleyenler var. İstersen önce seni dinleyeyim.'],
 bekci:['Kor Kulesi’nin kapısını ben beklerim. Dokuz kat, üç efendi. Yukarıdan inen ateşi gördüysen ne beklediğini biliyorsundur.','Kor Kulesi’ne Bak'],
 zn_kael:['Bu geçit Karanlık Ağ’a açılır. Hazırsan giriş koşullarını birlikte gözden geçirelim.','Zindan Girişini İncele'],
 kule_bekci:['Bu katın işini bitir, kule seni kendi yukarı alır. Aşağı inmek istersen yolu ben bilirim.','Aşağı İnmek İstiyorum'],
 zn_kael2:['Dönmek isteyenlere yol gösteririm. Ayrılmadan önce arkadaşlarının hazır olduğundan emin ol.','Çıkış Seçenekleri'],
 simyaci:['Kristalin içindeki ışığı görüyor musun? Doğru parçaları bir araya getirirsek gücünü açığa çıkarabiliriz.','Simyayı Aç'],
 ustasi:['Silahını iyi tanı. Bir darbeyi ne zaman vuracağını bilmek, gücün kadar önemlidir.','Yetenek Eğitimi'],
 seyis0:['Atın seni sesinden tanır. Önce güvenini kazan, sonra birlikte uzun yollara çıkarsınız.','Ahırı Aç'],
 terbiye:['Yol arkadaşının huyunu öğrenirsen savaşta da birbirinizi kollarsınız.','Evcil Hayvanlar'],
 sk_mina:['Yelkor’a mı dönmek istiyorsun? Sana yolu açabilirim.','Yolculuk Seçenekleri'],
 ay_isin:['Dağ yolları buz tuttu. Gideceğin yeri söyle, seni oraya ulaştırayım.','Yolculuk Seçenekleri']
};
function kdNpcRol(n){return n.blk?'balikci':n.svc||n.id}
function kdNpcSahibi(n,id){return n.id===id||kdNpcRol(n)===id}
function kdNpcGorevleri(n){
 const rol=kdNpcRol(n);
 if(!['muhtar','seyis0'].includes(rol)&&!QUEST_DEF.some(q=>q.npc&&kdNpcSahibi(n,q.npc)))return [];
 return kdGorevler().filter(g=>{
  if(!['yeni','aktif','hazir'].includes(g.durum))return false;
  if(g.grup==='at')return rol==='seyis0';
  const q=qDef(g.id);return q&&kdNpcSahibi(n,q.npc||'muhtar')
 }).sort((a,b)=>KD_GV_SIRA[a.durum]-KD_GV_SIRA[b.durum]||a.lvl-b.lvl)
}
const kdSoz=document.createElement('section');
kdSoz.id='kdNpcSoz';kdSoz.hidden=true;kdSoz.setAttribute('role','dialog');kdSoz.setAttribute('aria-labelledby','kdNpcAd');
kdSoz.innerHTML='<strong id="kdNpcAd"></strong><button type="button" id="kdNpcMetin" title="Yazıyı tamamla"></button><div id="kdNpcSec"></div><button type="button" id="kdNpcSon">Kapat</button>';
document.body.appendChild(kdSoz);
let kdKonusan=null,kdHarfTimer=0;
function kdNpcKapat(koru=false){
 if(!kdKonusan)return false;
 clearTimeout(kdHarfTimer);
 if(!koru&&NPC_OPEN===kdKonusan)NPC_OPEN=null;
 kdKonusan=null;kdSoz.hidden=true;$('#kdNpcSec').replaceChildren();$('#kdNpcMetin').onclick=null;return true
}
$('#kdNpcSon').onclick=()=>kdNpcKapat();
function kdNpcYakin(n){return started&&!dead&&NPC_OPEN===n&&NPCS.includes(n)&&Math.hypot(P.x-n.x,P.z-n.z)<6}
function kdNpcYaz(metin,soz,acik){
 clearTimeout(kdHarfTimer);
 metin.textContent='';metin.setAttribute('aria-label',soz);
 const bitir=()=>{clearTimeout(kdHarfTimer);metin.textContent=soz};
 metin.onclick=bitir;
 let i=0;
 function yaz(){
  if(!acik())return;
  metin.textContent=soz.slice(0,++i);
  if(i<soz.length)kdHarfTimer=setTimeout(yaz,/[.!?]/.test(soz[i-1])?240:soz[i-1]===','?115:34)
 }
 if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)bitir();else yaz();
}
function kdNpcSayfa(n,soz,secenekler){
 clearTimeout(kdHarfTimer);kdKonusan=n;kdSoz.hidden=false;
 const metin=$('#kdNpcMetin'),liste=$('#kdNpcSec');
 $('#kdNpcAd').textContent=n.n;
 kdNpcYaz(metin,soz,()=>kdKonusan===n);
 liste.replaceChildren();
 for(const [ad,fn] of secenekler){
  const b=document.createElement('button');b.type='button';b.textContent=ad;
  b.onclick=()=>{if(kdKonusan!==n||!b.isConnected)return;if(!kdNpcYakin(n)){kdNpcKapat();return}fn()};
  liste.appendChild(b)
 }
 liste.scrollTop=0
}
function kdNpcKonus(n){
 kdNpcKapat(true);NPC_OPEN=n;
 const rol=kdNpcRol(n);
 $('#wSys').hidden=true;$('#wUp').hidden=true;
 // Salih ve Hiro'nun kendi penceresinde karşılama, hizmetler ve görevler zaten var.
 if(rol==='balikci'){
  n.open();
  const panel=$('#sysBd'),soz=panel.querySelector('.blk-p-blk .blk-soz');
  panel.scrollTop=0;
  if(soz){
   soz.style.minHeight=soz.offsetHeight+'px';
   kdNpcYaz(soz,soz.textContent,()=>soz.isConnected&&!$('#wSys').hidden&&NPC_OPEN===n);
  }
  return
 }
 const magaza=KD_DUKKAN[rol],gorevler=kdNpcGorevleri(n);
 if(magaza&&!gorevler.length){n.open();return}
 const [soz,eylem]=KD_SOZLER[rol]||[n.open?.soz||'Selam, yolcu. Sana nasıl yardımcı olabilirim?',n.open?.soz?null:n.r||'Konuş'];
 const L=[],ac=fn=>()=>{kdNpcKapat(true);fn()};
 if(magaza||eylem)L.push([magaza||eylem,ac(()=>n.open())]);
 if(rol==='demirci'){
  L.push(['Çekiç vurulunca ne olur?',()=>kdNpcSayfa(n,'Her eşyanın bir sınırı vardır. Önce masrafı ve riski oku. Onayını vermeden ocağıma tek bir parça bile koymam.',[['Geri',()=>kdNpcKonus(n)]])]);
 }
 for(const g of gorevler){
  const durum={yeni:'Görev',aktif:'Devam ediyor',hazir:'Teslim et'}[g.durum];
  L.push([durum+' · '+g.ad,()=>{
   const simdi=kdNpcGorevleri(n).find(q=>q.id===g.id);
   if(!simdi)return kdNpcKonus(n);
   const alt=[];
   if(g.grup==='at')alt.push(['Ahırı Aç',ac(()=>n.open())]);
   else if(simdi.durum!=='aktif')alt.push([simdi.durum==='hazir'?'Ödülü Al':'Görevi Al',()=>{
    if(kdNpcGorevleri(n).some(q=>q.id===g.id&&q.durum===simdi.durum)){
     if(simdi.durum==='hazir')qTurn(g.id);else qAccept(g.id)
    }
    kdNpcKonus(n)
   }]);
   alt.push(['Görev Ayrıntıları',ac(()=>{kdGvSec=g.id;kdGvKapali.delete(g.grup);openSys('quest')})],['Geri',()=>kdNpcKonus(n)]);
   kdNpcSayfa(n,simdi.d||simdi.ad,alt)
  }])
 }
 if(rol==='muhtar')L.push(['Görevler',ac(()=>openSys('quest'))],['Lonca',ac(()=>document.dispatchEvent(new CustomEvent('kd-create-guild')))],['Yolculuk ve Zindanlar',ac(()=>sakuraMenu())]);
 kdNpcSayfa(n,magaza?'Hoş geldin. Mallarıma bakabilir ya da benimle iş hakkında konuşabilirsin.':soz,L)
}
{const once=npcWatch;npcWatch=function(){if(kdKonusan&&!kdNpcYakin(kdKonusan))kdNpcKapat();once()}}
{const once=closeAll;closeAll=function(){kdNpcKapat();return once.apply(this,arguments)}}
