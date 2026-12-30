/* =================== GÖREV DEFTERİ (280) ===================
   Bütün görevler tek pencerede: av zinciri, at, köy, keşif, balıkçılık ve lonca. Solda açılır kapanır başlıklar ve satırlar,
   altta seçilen görevin mektubu (anlatım, hedefler, ödüller, düğmeler). Yeni görev türü eklemek için kdGorevler() içine satır eklemek yeter:
   {id, grup, ad, lvl, durum:'hazir'|'aktif'|'yeni'|'kilit'|'bitti', d, hedef:[[ad, var, gereken, simge]], odul:[[simge, adet, ad]], dugme:[[yazı, veri]], not} */
const KD_GV_GRUP=[['av','Av Görevleri'],['at','At Görevleri'],['yan','Köy Görevleri'],['kesif','Keşif Görevleri'],['balik','Balıkçılık Görevleri'],['lonca','Lonca Görevleri'],['bitti','Tamamlananlar']];
let kdGvSec='',kdGvKapali=new Set(['bitti']);
const KD_GV_BALIK={olta:'Olta al',balik:'Balık yakala',sazan:'Sazan yakala',istiridye:'İstiridye bul',inci_beyaz:'Beyaz İnci elde et',olta5:'Oltanı +5 yap',olta9:'Oltanı +9 yap',efsane:'Efsanevi balık yakala',tur:'Balık türü keşfet'};
const kdGvSeyis=()=>NPCS.filter(n=>/^Ahır Ustası/.test(n.n)).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];
const kdGvNpc=q=>q.npc==='balikci'?NPCS.filter(n=>n.id==='balikci'||/Balıkçı/.test(n.n)).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0]:NPCS.find(n=>n.id==='muhtar');
function kdGvOdul(q){
 const L=[];if(q.rw.gold)L.push([KD_AKCE_SIM,fmt(q.rw.gold),'Akçe']);if(q.rw.exp)L.push(['<b class="kd-gv-tp">TP</b>',fmt(q.rw.exp),'Tecrübe']);if(q.rw.pot)L.push([kdSprite(0),q.rw.pot,'Can İksiri (Küçük)']);
 for(const [k,n] of Object.entries(q.rw.mats||{}))L.push([kdMatIcon(k),n,MATDEF[k]?.n||k]);
 const e=KD_GOREV_ESYA[q.id];if(e)L.push([kdItemIcon({type:e[0],tier:Math.min(kdTierOf(q.lvl),(TYPES[e[0]]?.base?.length||KD_GEAR_TIERS)-1),plus:e[1],b:[],gearClass:['silah','zirh'].includes(e[0])?P.cls:undefined}),'+'+e[1],KD_TUR_AD[e[0]]]);
 if(q.rw.unvan)L.push(['<b class="kd-gv-tp">Ad</b>','','“'+q.rw.unvan+'” unvanı']);return L}
function kdGorevler(){
 const L=[],hedefAd=q=>q.ev==='collect'?(MATDEF[q.t]?.n||q.t)+' topla':q.yelkorStarter?kdAvAdlari(q)+' avla':q.ev==='visit'?atlasPoint(q.t).name+' bölgesine git':q.ev==='upg'?'Bir eşyayı +'+q.n+' yap':q.ev==='book'?'Beceri kitabı ya da parşömeni oku':q.name;
 const sonraki=starterNext();
 for(const q of QUEST_DEF){
  const a=P.q.act[q.id],bit=P.q.done.includes(q.id),av=!!q.yelkorStarter,visit=q.ev==='visit',balik=q.npc==='balikci';
  if(!bit&&a===undefined&&(av&&q!==sonraki||visit&&!atlasPrerequisite(P,q.id)||yelkorQuestPaused(q)))continue;
  const say=q.ev==='collect'?Math.min(q.n,P.mats[q.t]||0):a||0,durum=bit?'bitti':a!==undefined?(say>=q.n?'hazir':'aktif'):P.lvl<q.lvl?'kilit':'yeni';
  const o={id:q.id,grup:av?'av':visit?'kesif':balik?'balik':'yan',ad:q.name,lvl:q.lvl,durum,d:q.d,odul:kdGvOdul(q),dugme:[],
   hedef:balik?blkGorevDurum(q.id).map(([k,v,n])=>[KD_GV_BALIK[k]||k,bit?n:v,n]):[[hedefAd(q),bit?q.n:say,q.n,q.ev==='collect'?kdMatIcon(q.t):'']]};
  const n=av?null:kdGvNpc(q),yakin=!n||nearNpc(q.npc||'muhtar'),git=()=>o.dugme.push([n.n.replace('Köy Muhtarı ','Muhtar ')+' · yanına git','data-gv-npc="'+n.id+'"']);
  if(durum==='hazir'){if(yakin)o.dugme.push([av?'Ödülü al':'Teslim et','data-qt="'+q.id+'"']);else git()}
  else if(durum==='yeni'&&!av){if(visit&&!yakin)git();else o.dugme.push(['Görevi al','data-qa="'+q.id+'"'])}
  else if(durum==='aktif'){if(av&&starterVisible())o.dugme.push(['Ava git','data-gv-av="1"']);else if(visit)o.dugme.push(['Haritada göster','data-gv-yer="'+q.t+'"'])}
  L.push(o)}
 // at: kazanma görevi ve eğitim
 const g=P.at?.gorev,seyis=kdGvSeyis(),sg=['Ahır Ustası Gül · yanına git','data-gv-npc="'+(seyis?.id||'')+'"'],at={grup:'at',lvl:KD_AT.seviye,odul:[[kdMatIcon('mnt_at'),1,'At Çağırma Madalyonu']],dugme:[]};
 const kos=[['Yaban domuzu avla',g?.domuz||0,10],['Kızıl tilki avla',g?.tilki||0,5],['Yaban Domuzu Dişi topla',P.mats.mz_domuz||0,3,kdMatIcon('mz_domuz')],['At Yemi bul ya da ahırdan al',P.mats.at_yemi||0,5,kdMatIcon('at_yemi')],['Eğitim bedeli (akçe)',P.gold,kdAtA().bedel,KD_AKCE_SIM]];
 if(!kdAtVar()){const h=kdAtGorevTamam(),k=P.lvl<KD_AT.seviye;L.push({...at,id:'at1',ad:'Bozkırın Yol Arkadaşı',durum:k?'kilit':!g?'yeni':h?'hazir':'aktif',d:'Yelkor’un yolları uzundur; bir savaşçının en sadık dostu atıdır. Ahır Ustası Gül’den görevi al, istediklerini getir ve kendi atını kazan.',hedef:kos,dugme:k?[]:g&&!h?[['Domuzları göster','data-gv-malz="mz_domuz"'],sg]:[sg]})}
 else{L.push({...at,id:'at1',ad:'Bozkırın Yol Arkadaşı',durum:'bitti',d:'Kendi atını kazandın.',hedef:[],dugme:[]});
  const E=kdAtEgitim(),s=P.at.say||{};if(E)L.push({grup:'at',id:'at2',ad:'At Eğitimi: '+KD_AT_KADEME[kdAtKademe(E[0])][1],lvl:KD_AT.seviye,durum:kdAtEgitimHazir()?'hazir':'aktif',d:kdAtEgitimAcik()?'Atın yeni kademeye hazır. İstenenleri tamamlayıp Ahır Ustası Gül’e dön.':'Atın Sv. '+(E[0]-1)+' olup tecrübesini doldurunca eğitim açılır. İstenenleri şimdiden biriktirebilirsin.',
   hedef:[['At tecrübesi',P.at.lv<E[0]-1?0:Math.floor(P.at.exp),kdAtGerek(E[0]-1)],...(E[1]?[['Seviyene uygun yaratık avla',s.av||0,E[1]]]:[]),...(E[2]?[['Kor Taşı kır',s.tas||0,E[2]]]:[]),...(E[3]?[['Patron yen',s.patron||0,E[3]]]:[]),...Object.entries(E[4]).map(([k,n])=>[MATDEF[k].n,P.mats[k]||0,n,kdMatIcon(k)]),['Akçe',P.gold,E[5],KD_AKCE_SIM]],
   odul:[['<b class="kd-gv-tp">At</b>','Sv. '+E[0],KD_AT_KADEME[kdAtKademe(E[0])][1]]],dugme:[sg]})}
 // lonca: günlük ortak görevler (alım ve ödül lonca penceresindedir)
 const G=kdLonG();if(G){const od=kdLon().od.g===kdLonGunu()?kdLon().od.l:[],o=kdLonOdul();KD_LC.gorev.forEach((q,i)=>{const v=kdLonIlerle(G,q[3]),t=v>=q[1];L.push({grup:'lonca',id:'lon'+i,ad:q[2],lvl:0,durum:od.includes(i)?'bitti':t&&kdLon().gk[q[3]]>0?'hazir':'aktif',d:'Günlük lonca görevi. Üyelerin toplamıyla ilerler ve her gün yenilenir.',hedef:[[q[2],v,q[1]]],odul:[[KD_AKCE_SIM,fmt(o.akce),'Akçe'],['<b class="kd-gv-tp">TP</b>',fmt(o.exp),'Tecrübe']],dugme:[['Lonca penceresi','data-gv-lonca="1"']]})})}
 return L}
// Pencere yalnız görünen bir şey değişince yeniden çizilir.
function kdGorevKey(){const E=kdAtEgitim();return [P.q,P.at?.gorev,P.at?.say,P.at?.lv,Math.floor(P.at?.exp||0),['mz_domuz','at_yemi','hide',...Object.keys(E?.[4]||{})].map(k=>P.mats[k]||0),Math.min(P.gold,E?E[5]:kdAtA().bedel),P.lon?.gk,P.lon?.od,kdGvSec,[...kdGvKapali],nearNpc('muhtar'),nearNpc('balikci'),starterVisible()]}
const KD_GV_SIRA={hazir:0,aktif:1,yeni:2,kilit:3,bitti:4},KD_GV_DURUM={hazir:'Ödül hazır',yeni:'Yeni',bitti:'Bitti'};
function kdGorevCiz(body){
 const L=kdGorevler().sort((a,b)=>KD_GV_SIRA[a.durum]-KD_GV_SIRA[b.durum]||a.lvl-b.lvl),lonca=q=>q.grup==='lonca',yer=q=>q.durum==='bitti'&&!lonca(q)?'bitti':q.grup;
 let sec=L.find(q=>q.id===kdGvSec);if(!sec||sec.durum==='bitti'&&!lonca(sec)&&kdGvKapali.has('bitti')){sec=L.find(q=>q.durum==='hazir')||L.find(q=>q.durum==='aktif'&&!lonca(q))||L[0]}
 const kay=body.querySelector?.('.kd-gv-liste')?.scrollTop||0,yuzde=q=>q.hedef.length?q.hedef.reduce((a,h)=>a+Math.min(1,h[1]/Math.max(1,h[2])),0)/q.hedef.length:1;
 const satir=q=>'<button type="button" class="kd-gv-sat '+q.durum+(q===sec?' on':'')+'" data-gv-sec="'+q.id+'">'+kdSimge('gorev')+'<span>'+esc(q.ad)+'</span><em>'+(KD_GV_DURUM[q.durum]||(q.durum==='kilit'?'Sv. '+q.lvl:q.hedef.length===1?fmt(Math.min(q.hedef[0][1],q.hedef[0][2]))+' / '+fmt(q.hedef[0][2]):'%'+Math.floor(yuzde(q)*100)))+'</em></button>';
 let h='<div class="kd-gv"><div class="kd-gv-liste">';
 for(const [id,ad] of KD_GV_GRUP){const l=L.filter(q=>yer(q)===id);if(!l.length)continue;const kap=kdGvKapali.has(id),hz=l.filter(q=>q.durum==='hazir').length;
  h+='<button type="button" class="kd-gv-kat" data-gv-kat="'+id+'" aria-expanded="'+!kap+'"><i>'+(kap?'+':'−')+'</i>'+ad+'<small'+(hz?' class="hazir"':'')+'>'+l.length+'</small></button>'+(kap?'':l.map(satir).join(''))}
 h+='</div>';
 if(sec){const bit=sec.durum==='bitti';h+='<section class="kd-gv-mektup"><h4>'+esc(sec.ad)+(sec.lvl?'<small>Sv. '+sec.lvl+'</small>':'')+'</h4><p>'+esc(sec.d)+'</p>'+
  (sec.hedef.length?'<ul>'+sec.hedef.map(([ad,v,n,ik])=>'<li class="'+(bit||v>=n?'tamam':'')+'">'+(ik?'<i>'+ik+'</i>':'')+'<span>'+esc(ad)+'</span><b>'+fmt(Math.min(v,n))+' / '+fmt(n)+'</b></li>').join('')+'</ul>':'')+
  (sec.odul.length?'<div class="kd-gv-odul"><strong>Ödül</strong>'+sec.odul.map(([ik,n,ad])=>'<span title="'+esc(ad)+'"><i>'+ik+'</i><b>'+n+'</b><small>'+esc(ad)+'</small></span>').join('')+'</div>':'')+
  (sec.durum==='kilit'?'<footer class="kilit">'+sec.lvl+'. seviyede açılır</footer>':sec.dugme.length?'<footer>'+sec.dugme.map(([ad,v])=>'<button type="button" class="mb" '+v+'>'+esc(ad)+'</button>').join('')+'</footer>':'')+'</section>'}
 body.innerHTML=h+'</div>';const l=body.querySelector?.('.kd-gv-liste');if(l)l.scrollTop=kay}
function kdGorevTik(b){
 const d=b.dataset;
 if(d.gvSec)kdGvSec=d.gvSec;
 else if(d.gvKat){kdGvKapali.has(d.gvKat)?kdGvKapali.delete(d.gvKat):kdGvKapali.add(d.gvKat)}
 else if(d.gvAv){$('#wChar').hidden=true;starterWalk();return}
 else if(d.gvMalz)kdMalzHarita(d.gvMalz);
 else if(d.gvYer){atlasWay=atlasPoint(d.gvYer);atlasSelected=d.gvYer;starterPin=null;log(atlasWay.name+' haritada işaretlendi.','#f1cf91')}
 else if(d.gvLonca){$('#wChar').hidden=true;kdLonSekme='gorev';openSys('lonca');return}
 else if(d.gvNpc!==undefined){const n=NPCS.find(n=>n.id===d.gvNpc);if(!n||navRegion(n.x,n.z)!==navRegion(P.x,P.z)){log('Bu kişi '+(n?KD_BOLGE_AD[navRegion(n.x,n.z)==='sakura'?'gulcan':navRegion(n.x,n.z)]||'başka bir köy':'başka bir köy')+' tarafında.','#ffbd84');return}$('#wChar').hidden=true;setTarget(null);cmdNpc(n);return}
 else return;// data-qa / data-qt genel dinleyicide işlenir
 kdRenderCharacter(true)}
/* Ekrandaki takip listesi: av görevinin kendi kartı vardır, ötekiler burada durur. */
renderQT=function(){
 const el=$('#qtrack'),L=[];
 for(const [id,c] of Object.entries(P.q.act)){const q=qDef(id);if(q&&!q.yelkorStarter)L.push([q.name,c>=q.n?'Ödül hazır':fmt(c)+' / '+fmt(q.n),c>=q.n])}
 const g=P.at?.gorev;if(g&&!kdAtVar()){const h=kdAtGorevTamam(),y=(P.mats.mz_domuz||0);L.push(['Bozkırın Yol Arkadaşı',h?'Ahır Ustası Gül’e dön':[['Domuz',g.domuz,10],['Tilki',g.tilki,5],['Diş',y,3],['At Yemi',P.mats.at_yemi||0,5]].filter(k=>k[1]<k[2]).map(k=>k[0]+' '+k[1]+'/'+k[2]).join(' · ')||'Bedel: '+fmt(kdAtA().bedel)+' akçe',h])}
 const h=L.map(([ad,v,ok])=>'<div class="'+(ok?'ok':'')+'"><b>'+esc(ad)+'</b> '+v+'</div>').join('');if(el.dataset.h!==h){el.dataset.h=h;el.innerHTML=h}el.hidden=!h};
{const o=renderTut;renderTut=function(){if(started&&!kdReplay)starterAl();o.apply(this,arguments);if(started)renderQT()}}
/* Eski 13 görevlik zincirden yenisine geçiş: oyuncu kaldığı seviyeden sürer, verilen eşyalar durur, ödül ikinci kez verilmez. */
const KD_ESKI_AV=[1,2,4,6,8,10,12,14,16,18,20,23,25];
function kdGorevGoc(p){
 const q=p?.q;if(!q||q.rev===280)return;q.act??={};q.done??=[];
 const n=KD_ESKI_AV.findIndex((_,i)=>!q.done.includes('ys'+(i+1))),sv=n<0?99:n===0?0:KD_ESKI_AV[n];
 q.done=q.done.filter(id=>!/^ys\d+$/.test(id));for(const id of Object.keys(q.act))if(/^ys\d+$/.test(id))delete q.act[id];
 for(const s of KD_AV_ZINCIR)if(s.lvl<sv)q.done.push(s.id);q.rev=280}
{const o=migrateP;migrateP=function(){const r=o.apply(this,arguments);kdGorevGoc(P);kdGvSec='';return r}}
window.__gorev={L:()=>kdGorevler().map(q=>[q.id,q.grup,q.ad,q.durum,q.hedef.map(h=>h.slice(0,3).join(' ')).join('|')]),P:()=>P,ac:()=>{closeAll();openSys('quest')},al:id=>qTurn(id),say:(t,n)=>qEvent('kill',t,n),kur:o=>{Object.assign(P,o);calc();updHud();renderQT();renderTut()},yeni:()=>{const p=newChar('Deneme',P.cls);Object.assign(P,{...p,cls:P.cls,name:P.name});delete P.at;kdGorevGoc(P);calc();P.hp=S.hp;updHud();return [P.gold,P.pot,JSON.stringify(P.mats),Object.keys(P.eq),P.inv.length]}};
