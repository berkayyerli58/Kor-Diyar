/* =================== BALIKÇILIK: OYUN AKIŞI, EŞYALAR, SEPET, OLTA GELİŞİMİ ===================
   Boşluk: oltayı at, balık simgesi çıkınca yeniden bas. Her atış tek bir kayıttır (KB.is);
   sonucu yalnız bir kez yazılır ve aynı anda diske kaydedilir. Oranlar balik_veri.js'tedir. */
const blkOltaVar=()=>!!P?.eq?.silah?.rod;
function blkD(p=P){
 const b=p.balik&&typeof p.balik==='object'?p.balik:p.balik={};if(!Object.hasOwn(BLK.yem,b.yem))b.yem='yem_hamur';for(const k of ['f','k','gor','say'])if(!b[k]||typeof b[k]!=='object'||Array.isArray(b[k]))b[k]={};for(const k of ['od','unvan'])if(!Array.isArray(b[k]))b[k]=[];
 for(const id of Object.keys(b.f)){const l=Array.isArray(b.f[id])?b.f[id].filter(g=>Number.isSafeInteger(g)&&g>0):[];if(!blkBalik(id)||!l.length)delete b.f[id];else if(l.length!==b.f[id].length)b.f[id]=l}return b}
const blkSepetSay=()=>Object.values(blkD().f).reduce((a,l)=>a+l.length,0);
const blkKg=g=>(g/1000).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})+' kg';
const blkResim=id=>'<img src="assets/balik/i_'+id+'.webp" alt="" draggable="false" class="blk-im">';
/* ---- malzeme tanımları ---- */
{const M=(id,n,c,d,o={})=>{MATDEF[id]={n,c,d,balik:1,group:'balik',...o}};
 const yem=(id,n,c,d)=>{const y=BLK.yem[id];M(id,n,c,d+(y.sans?' Tutma şansı +'+y.sans+'.':'')+(y.nadir?' Nadir balık ağırlığı +%'+y.nadir+'.':''),{act:'Yemi seç',yem:1})};
 yem('yem_hamur','Hamur','#e8d6ac','Un ve suyla yoğrulmuş başlangıç yemi.');yem('yem_solucan','Solucan','#d98a72','Balıkların kolay kolay geçemediği canlı yem.');yem('yem_karides','Karides','#ff9a72','Taze ırmak karidesi.');yem('yem_ozel','Özel Balık Yemi','#8fd06a','Balıkçı ustalarının gizli karışımı.');yem('yem_altin','Altın Yem','#ffd24a','Suda altın gibi parlar, iri balıkları çeker.');yem('yem_ejder','Ejderha Yemi','#ff6a3a','Görev ve sandıklardan çıkar. Efsaneleri bile uyandırır.');
 M('istiridye','İstiridye','#d8c8d0','İçinden inci çıkabilir.',{act:'Aç'});M('inci_toz','İnci Tozu','#f0e8f4','Ezilmiş inci. İleride üretim ve geliştirmede kullanılır.');M('inci_beyaz','Beyaz İnci','#fbf6ee','Yumuşak parıltılı inci. İleride zırh ve silah işlerinde kullanılır.');M('inci_mavi','Mavi İnci','#7fb8ff','Derin suların incisi. İleride takı üretiminde kullanılır.');M('inci_kirmizi','Kırmızı İnci','#ff7a7a','Kor rengi, ender bir inci. İleride silah işlerinde kullanılır.');M('inci_siyah','Siyah İnci','#a8a0c0','Usta demircilerin aradığı inci.');M('inci_altin','Altın İnci','#ffd24a','Efsanelerde adı geçen inci.');
 const cop=[['cizme','Eski Çizme','Teki kayıp.'],['konserve','Paslı Konserve','İçi boş.'],['olta','Kırık Olta','Büyük bir balığın anısı.'],['odun','Islak Odun','Yakmak için fazla ıslak.'],['kumas','Yırtık Kumaş','Bir yelkenden kopmuş.'],['anahtar','Paslı Anahtar','Artık hiçbir kilidi açmaz.'],['sise','Kırık Şişe','Mektubu çoktan silinmiş.'],['yosun','Deniz Yosunu','Kaygan ve tuzlu.']];for(const [k,n,d] of cop)M('cop_'+k,n,'#a99b86','Değersiz eşya. '+d);
 M('kor_parca','Kor Parçası','#ff8a4a','İçinde hâlâ köz taşıyan taş. Üretim malzemesi.');M('demir_cevher','Demir Cevheri','#c0a898','Üretim malzemesi.');M('gumus_cevher','Gümüş Cevheri','#e4ecf4','Üretim malzemesi.');M('altin_cevher','Altın Cevheri','#ffd24a','Üretim malzemesi.');M('kristal_parca','Kristal Parçası','#c99aff','Üretim malzemesi.');
 M('balik_kese','Balıkçı Kesesi','#7fc4d0','İçinden yem ve biraz akçe çıkar.',{act:'Aç'});M('balik_tilsim','Şans Tılsımı','#ffd88a','15 dakika nadir balık ağırlığını %25 artırır.',{act:'Kullan'});M('balik_yuzuk','Denizci Yüzüğü','#9fd0ff','Çantanda durduğu sürece tutma şansını 2 artırır. Birden fazlası etkiyi büyütmez.');M('su_kristali','Su Kristali','#5fd8ff','Takılı oltana 25 olta tecrübesi verir.',{act:'Kullan'});M('yem_nadir','Nadir Yem Kesesi','#c99aff','İçinden 5–15 değerli yem çıkar.',{act:'Aç'});M('olta_tas','Olta Güçlendirme Taşı','#7fe0d8','Olta geliştirmede başarı şansını 10 artırır. Geliştirme penceresinde seçilir.');M('batik_anahtar','Batık Hazine Anahtarı','#ffd24a','Batık Hazine Sandığı’nı açar.');M('harita_parca','Eski Hazine Haritası Parçası','#e8d09a','Beş parça birleşince bir Batık Hazine Sandığı’nın yerini gösterir.',{act:'Birleştir'});
 M('batik_sandik','Batık Hazine Sandığı','#5fe0d0','Açmak için Batık Hazine Anahtarı gerekir.',{act:'Aç'});M('balik_sandik','Balıkçı Sandığı','#ffb84a','Anahtarsız açılır. İçinden değerli yemler ve inciler çıkar.',{act:'Aç'});M('balik_ates','Balıkçı Kamp Ateşi','#ff9a4a','Yere kurulur, 3 dakika yanar. Balık Temizleme Bıçağı ile yanında balık pişirilir.',{act:'Kur'});M('balik_bicak','Balık Temizleme Bıçağı','#d0d8e0','Kamp ateşinde balık pişirmek için gerekir. Harcanmaz.');
 for(const [id,y] of Object.entries(BLK_YEMEK))M(id,y.n,'#ffc48a',y.d+'. Aynı anda tek yemek etkisi olur.',{act:'Ye'});
}
{const eski=kdMatIcon;kdMatIcon=function(id){return MATDEF[id]?.balik?blkResim(id):eski(id)}}
FXN.yemek='Yemek';FXN.balikSans='Şans Tılsımı';
const blkVer=(id,n=1)=>{P.mats[id]=(P.mats[id]||0)+n};
/* ---- sepet yığını: balıklar türüne göre, ağırlıkları kaybolmadan ---- */
function blkYigin(id){const b=blkBalik(id),l=blkD().f[id];if(!b||!l?.length)return null;return {id:'blk:'+id,count:l.length,name:b.ad,desc:b.ac+' Toplam '+blkKg(l.reduce((a,g)=>a+g,0))+', en irisi '+blkKg(Math.max(...l))+'.',color:BLK_NADIR[b.n][1],art:()=>blkResim(id),action:'',group:'balik',balik:b,liste:l}}
const blkYiginlar=()=>BLK_BALIK.map(b=>blkYigin(b.id)).filter(Boolean);
const kdStBul=id=>typeof id==='string'&&id.startsWith('blk:')?blkYigin(id.slice(4)):kdStacks().find(x=>x.id===id)||null;
/* ---- olta eşyası ---- */
const blkYap=(plus=0)=>({u:uid++,type:'silah',tier:0,plus,r:0,b:[],rod:1,o:blkOltaYeni()});
const blkOltaSay=()=>[P.eq?.silah,...P.inv,...(P.depot||[])].filter(i=>i?.rod);
function kdOltaTip(it,yalin){const o=it.o=blkOltaTemiz(it.o),p=clamp(it.plus|0,0,9),g=blkGerek(p),T=o.n+o.k;let h='<div class="kd-tip blk-tip"><div class="ti-ad" style="color:'+plusCol(p)+'">'+esc(BLK_OLTA[p])+' +'+p+'</div>'+kdTipRow('Ekipman türü: Olta')+kdTipRow('Sınıf: Tümü')+kdTipRow('Balık tutma şansı %'+BLK.sans[p],'efs')+kdTipRow('Nadir balık ağırlığı x'+BLK.nadirCarpan[p].toFixed(2).replace('.',','),'efs');
 h+=p<9?'<div class="blk-tp"><span>Olta tecrübesi</span><b>'+fmtTR(o.tp)+' / '+fmtTR(g)+'</b><i><u style="width:'+Math.min(100,100*o.tp/g)+'%"></u></i></div>':kdTipRow('En yüksek seviye','sat');
 h+=kdTipRow('Yakalanan balık: '+fmtTR(o.n))+kdTipRow('Kaçırılan balık: '+fmtTR(o.k))+kdTipRow('Başarı oranı: '+(T?'%'+Math.round(100*o.n/T):'—'));if(o.kg)h+=kdTipRow('En ağır balık: '+blkKg(o.kg)+(o.kgB?' '+blkBalik(o.kgB).ad:''));if(o.nad)h+='<div class="ti" style="color:'+BLK_NADIR[blkBalik(o.nad).n][1]+'">En nadir balık: '+esc(blkBalik(o.nad).ad)+'</div>';
 if(p<9)h+=kdTipRow('Geliştirme: '+fmtTR(BLK.gelUcret[p])+' akçe · %'+BLK.gelSans[p],blkHazir(p,o)?'sat':'sol')+(blkHazir(p,o)?kdTipRow('Geliştirmeye hazır','efs'):'');
 return h+(yalin?'':kdTipRow('Boşluk: oltayı at. Balık simgesi çıkınca yeniden bas.','sol'))+'</div>'}
function blkSatisDegeri(it){return Math.round(BLK.dukkan.olta*.3)+(it.plus|0)*1000}
/* ---- su yüzeyi ---- */
const BLK_YER=[]; // iskeleler: {x0,x1,z0,z1,y}
{const eski=deckY;deckY=function(x,z){let y=eski(x,z);for(const d of BLK_YER)if(x>=d.x0&&x<=d.x1&&z>=d.z0&&z<=d.z1)y=Math.max(y,d.y);return y}}
function kdBlkSu(x,z){ // geçerli su noktası: {y, bolge} ya da null
 if(deckY(x,z)>-1e8)return null;const r=navRegion(x,z);
 if(r==='yelkor'){if(Math.abs(x-riverX(z))>30||yelkorCascadeFactor(z)>.02)return null;const y=waterY(z);return H(x,z)<y-.55?{y,bolge:'yelkor'}:null}
 if(r==='sakura'&&skRoot){const lx=x-SKO,y=skWaterAt(lx,z);if(y<-1e8||skGround(lx,z)>y-.5)return null;for(const [a,b] of [[2.5,0],[-2.5,0],[0,2.5],[0,-2.5]]){const q=skWaterAt(lx+a,z+b);if(q>-1e8&&Math.abs(q-y)>.45)return null}for(const b of SK_BRIDGES){const dx=lx-b.x,dz=z-b.z;if(Math.abs(dx*b.dx+dz*b.dz)<=b.half+1&&Math.abs(dx*b.dz-dz*b.dx)<=b.w+1)return null}if(skDeck(lx,z)>-1e8)return null;const l=skLakeAt(lx,z);return {y,bolge:l?.l.id==='golbasi'&&l.q<1.05?'aygolu':'sakura'}}
 return null}
const blkEngel=(x,z,m=.25)=>{for(const c of COL){const dx=x-c.x,dz=z-c.z;if(Math.abs(dx)>14||Math.abs(dz)>14)continue;if(c.hw!=null){const co=Math.cos(c.ry||0),si=Math.sin(c.ry||0);if(Math.abs(co*dx-si*dz)<c.hw+m&&Math.abs(si*dx+co*dz)<c.hd+m&&!(c.hw<.5&&c.hd<1)&&!c.blk)return true}else if(!c.npc&&!c.blk&&c.r>.55&&dx*dx+dz*dz<(c.r+m)**2)return true}return false};
function kdBlkHedef(aci){ // o yönde şamandıranın düşeceği yer
 for(const da of [0,.10,-.10,.22,-.22])for(const d of [8,7,9,6,5,10,4.2]){const a=aci+da,x=P.x+Math.sin(a)*d,z=P.z+Math.cos(a)*d,s=kdBlkSu(x,z);if(!s||P.y-s.y>7||P.y<s.y-.15||blkEngel(x,z))continue;let ok=kdBlkSu(x+Math.sin(a)*.7,z+Math.cos(a)*.7)&&kdBlkSu(x+Math.cos(a)*.6,z-Math.sin(a)*.6)&&kdBlkSu(x-Math.cos(a)*.6,z+Math.sin(a)*.6);
  for(let k=1;ok&&k<8;k++){const t=k/8,px=P.x+(x-P.x)*t,pz=P.z+(z-P.z)*t,h=P.y+1.9+(s.y-P.y-1.9)*t+Math.sin(Math.PI*t)*.8;if(gY(px,pz)>h||k>1&&blkEngel(px,pz,-.1)&&h<gY(px,pz)+2.2)ok=false}if(ok)return {x,y:s.y,z,bolge:s.bolge,a}}return null}
/* ---- atış akışı ---- */
const KB={st:'yok',t:0,is:null,x:0,z:0,anim:0};
const blkSohbet=(s,c='#9fd8e8')=>log(s,c);
const blkGece=()=>Math.sin(kdDayPhase()*Math.PI*2)<-.05;
const blkEkSans=()=>P.mats.balik_yuzuk>0?2:0;
const blkEkNadir=y=>(BLK.yem[y]?.nadir||0)+(P.fx?.balikSans?.t>0?25:0);
function kdBlkIptal(neden){if(KB.st==='yok')return false;KB.st='yok';KB.is=null;blkBalon(null,0);kdOltaDurum('hazir');if(neden)blkSohbet(neden,'#b9a98a');return true}
function kdBlkTus(){ // Boşluk: yalnız yeni basışta çağrılır
 if(!blkOltaVar())return false;if(!started||dead||PAUSED||PAUSED_LD||document.getElementById('kd-sor')||!me?.kdOlta)return true;
 if(KB.st==='yok'){if(KB.anim<=0)kdBlkAt();return true}
 if(KB.st==='atis')return true; // şamandıra daha havada
 if(KB.st==='bekle'){KB.st='yok';const b=KB.is;KB.is=null;KB.anim=1.05;kdOltaDurum('bos');blkSohbet('Çok erken çektin. Oltan boş geldi, yem gitti.','#ffbd84');return true}
 if(KB.st==='vurdu')kdBlkCek();return true}
function kdBlkAt(){
 const h=(s)=>{blkSohbet(s,'#ffbd84');tone(180,.10,'sine',.02)};
 if(!BLK.acik)return h('Balıkçılık şu an kapalı.');if(mount)return h('Binek üzerinde balık tutulmaz. Önce in.');if(DGS.on||navRegion(P.x,P.z)==='zindan')return h('Burada balık tutulmaz.');if(CMD||moving||isMoveKey()||dash)return;
 const it=P.eq.silah,d=blkD(),y=d.yem;if(!(P.mats[y]>0)){const v=Object.keys(BLK.yem).filter(k=>P.mats[k]>0);return h('Yemin kalmadı.'+(v.length?' Çantanda '+MATDEF[v[0]].n+' var, sağ tıkla seçebilirsin.':' Balıkçı Ustası’ndan alabilirsin.'))}
 if(blkSepetSay()>=BLK.sepet)return h('Balık sepetin dolu ('+BLK.sepet+'). Önce balıklarını sat.');
 const q=kdBlkHedef(face);if(!q){for(let i=0;i<16;i++)if(kdBlkHedef(face+i*Math.PI/8))return h('Oltanı suya doğru çevirmelisin.');return h('Balık tutmak için suya yaklaşmalısın.')}
 it.o=blkOltaTemiz(it.o);const p=clamp(it.plus|0,0,9),gece=blkGece(),b=blkBalikSec(q.bolge,p,blkEkNadir(y),gece);if(!b)return h('Bu suda balık görünmüyor.');
 if(--P.mats[y]<=0)delete P.mats[y];const s=BLK.sure,bos=Math.random()*100<s.bosPay;
 KB.is={it,plus:p,yem:y,bolge:q.bolge,balik:b,gram:blkAgirlik(b),bos,sure:R(s.enAz,s.enCok)};KB.st='atis';KB.t=0;KB.hat=0;KB.x=P.x;KB.z=P.z;KB.hed=q;cancelCmd();if(target)setTarget(null);face=q.a;me.an.lock=0;me.kdGuardUntil=0;
 kdOltaDurum('at',q.x,q.y,q.z);blkSohbet('Oltanı suya attın.');save();refreshWins()}
function kdBlkCek(){
 const b=KB.is,z=blkZaman(KB.t),o=b.it.o;KB.is=null;KB.st='yok';if(!b)return;const guc=clamp(.04+b.balik.n*.135+.22*Math.min(1,b.gram/30000),0,1),S=kdOltaCekSure(guc);blkBalon(null,0);
 const kacti=m=>{o.k++;kdOltaDurum('cek',undefined,undefined,undefined,guc*.6,0,'');KB.anim=kdOltaCekSure(guc*.6)+1.1;save();later(kdOltaCekSure(guc*.6),()=>blkSohbet(m,'#ff9a8a'))};
 if(z==='erken')return kacti('Çok erken çektin, balık kaçtı.');if(z==='gec')return kacti('Geç kaldın, balık kaçtı.');
 const s=blkSans(b.plus,b.balik.n,b.yem,z,blkEkSans());if(Math.random()*100>=s)return kacti('Balık oltadan kurtuldu.');
 const tur=blkOdulTuru(),son=blkOdulYaz(b,tur);kdOltaDurum('cek',undefined,undefined,undefined,guc,1,son.simge);KB.anim=S+(guc>.55?2.2:1.5);save();
 later(S+.25,()=>{for(const [m,c] of son.yazi)blkSohbet(m,c);if(son.pop)pop(P.x,P.y+3.1,P.z,son.pop,'sk');if(son.nadir>=3){const u=me?.kdOlta?.uc;if(u)flash(u.x,u.y-.4,u.z,0xffd27a,1.1,.5);sparkFx(P.x,P.y+2,P.z,0xffd890,10)}son.sonra?.();refreshWins()})}
// Ödül burada, tek seferde yazılır; hareket ve yazılar yalnız gösterir.
function blkOdulYaz(b,tur){
 const d=blkD(),o=b.it.o,out={yazi:[],simge:b.balik.id,nadir:0};
 if(tur!=='balik'){let id;if(tur==='cop')id=BLK_COP[RI(0,BLK_COP.length-1)];else if(tur==='istiridye')id='istiridye';else if(tur==='sandik')id='batik_sandik';else id=blkSec(tur==='malzeme'?BLK_MALZEME:BLK_OZEL,Math.random);blkVer(id);if(id==='istiridye')blkGorevSay('istiridye');out.simge=id==='upstone'?'demir_cevher':id;out.nadir=tur==='sandik'?5:0;const m=MATDEF[id];out.yazi.push([(tur==='istiridye'?'Bir istiridye yakaladın!':tur==='cop'?'Oltana '+m.n+' takıldı.':'Sudan '+m.n+' çıkardın!'),tur==='cop'?'#b9a98a':'#ffe3a4']);out.pop=m.n;return out}
 const f=b.balik,g=b.gram;(d.f[f.id]??=[]).push(g);const yeni=!d.k[f.id],k=d.k[f.id]??={n:0,m:0,t:Date.now(),y:b.bolge};k.n++;const rek=!yeni&&g>k.m;k.m=Math.max(k.m,g);d.say.n=(d.say.n||0)+1;
 o.n++;if(g>o.kg){o.kg=g;o.kgB=f.id}if(!o.nad||f.n>blkBalik(o.nad).n)o.nad=f.id;const tp=Math.round(BLK.tp[f.n]*(1+BLK.etkinlik.tp/100)),hz=blkTpVer(b.plus,o,tp);
 out.nadir=f.n;out.yazi.push([blkKg(g)+' '+f.ad+' yakaladın.'+(b.plus<9?' Olta tecrübesi +'+tp:''),BLK_NADIR[f.n][1]]);if(yeni)out.yazi.push(['Koleksiyona yeni tür eklendi: '+f.ad+' ('+Object.keys(d.k).length+' / '+BLK_BALIK.length+')','#ffe3a4']);else if(rek)out.yazi.push(['Yeni rekorun: '+blkKg(g)+' '+f.ad,'#ffe3a4']);if(hz)out.yazi.push(['Oltan geliştirmeye hazır! Balıkçı Ustası’na giderek oltanı geliştirebilirsin.','#8fe8d0']);out.pop=f.ad;
 blkGorevSay('balik');if(['sazan'].includes(f.id))blkGorevSay('sazan');if(f.n===5)blkGorevSay('efsane');blkGorevTaze();blkYarisYaz(f,g,b.plus);if(f.n>=5)out.sonra=()=>blkDuyur(f,g,b.bolge);if(hz)out.sonra=(s=>()=>{s?.();banner('Oltan geliştirmeye hazır')})(out.sonra);return out}
{const eski=update;update=function(dt){eski(dt);kdSuTik(dt);blkNpcTik(dt);if(!started)return;if(KB.anim>0)KB.anim-=dt;blkBalonTik();blkAtesTik(dt);if(PAUSED||KB.st==='yok')return;
 if(dead||mount||!blkOltaVar()||KB.is?.it!==P.eq.silah||!me?.kdOlta)return void kdBlkIptal(dead?'':'Balık tutmayı bıraktın.');if(CMD||moving||dash||isMoveKey()||Math.hypot(P.x-KB.x,P.z-KB.z)>.12)return void kdBlkIptal('Hareket edince balık tutmayı bıraktın.');
 KB.t+=dt;if(KB.st==='atis'&&KB.t>=KD_OLTA_AT){KB.st='bekle';KB.t=0;KB.hat=3}
 else if(KB.st==='bekle'){if((KB.hat-=dt)<=0){KB.hat=4;kdOltaDurum('bekle',KB.hed.x,KB.hed.y,KB.hed.z)}if(KB.t>=KB.is.sure){if(KB.is.bos){KB.st='yok';KB.is=null;KB.anim=1.05;kdOltaDurum('bos');blkSohbet('Balık vurmadı, yem suda dağıldı.','#b9a98a')}else{KB.st='vurdu';KB.t=0;kdOltaDurum('vur');blkBalonAc(1);blkSohbet('Bir balık yemi yuttu!','#ffe3a4')}}}
 else if(KB.st==='vurdu'&&KB.t>BLK.zaman.gec+.05){KB.t=99;kdBlkCek()}}}
/* ---- baş üstü simgesi ---- */
const BLK_BALON=new Map();
function blkBalon(id,on){let b=BLK_BALON.get(id);if(!on){if(b){b.el.classList.add('git');b.bit=performance.now()+180}return}if(b)b.el.remove();const el=document.createElement('div');el.className='blk-balon';el.innerHTML='<i>'+blkResim('vurdu')+'</i>';$('#hud').appendChild(el);BLK_BALON.set(id,{el,bit:performance.now()+(BLK.zaman.gec+.4)*1000})}
function blkBalonAc(on){blkBalon(kdReplay&&kdCur?kdCur.v.id:null,on)}
function blkBalonTik(){for(const [id,b] of BLK_BALON){if(performance.now()>b.bit){b.el.remove();BLK_BALON.delete(id);continue}let o=null,ust=0;if(id===null){o=me?.obj;const r=MYNP.style.display!=='none'&&MYNP.getBoundingClientRect();if(r)ust=r.top}else{const a=kdPeers.get(id);o=a?.ch?.obj;const r=a?.label&&a.label.style.display!=='none'&&a.label.getBoundingClientRect();if(r)ust=r.top}if(!o){b.el.style.display='none';continue}
  tv.set(o.position.x,o.position.y+(o.userData.kdPickBounds?.[4]??2.05)+.25,o.position.z).project(camera);if(tv.z>1){b.el.style.display='none';continue}const uz=camera.position.distanceTo(o.position),s=clamp(56-uz*.55,44,56);b.el.style.display='';b.el.style.width=b.el.style.height=s+'px';const y=(-tv.y*.5+.5)*innerHeight;b.el.style.transform='translate('+Math.round((tv.x*.5+.5)*innerWidth-s/2)+'px,'+Math.round((ust>0&&ust<y?ust:y)-s-10)+'px)'}}
/* ---- savaş kapalı, iptal yolları ---- */
let blkUyT=0;const blkUyar=s=>{if(performance.now()-blkUyT<2500)return;blkUyT=performance.now();log(s,'#ffbd84')};
{const e=basicAttack;basicAttack=function(){if(blkOltaVar())return;return e.apply(this,arguments)}}
{const e=skill;skill=function(i){if(blkOltaVar()){if(!dead&&!PAUSED)blkUyar('Elinde olta varken yetenek kullanamazsın. Silahını kuşan.');return}return e.apply(this,arguments)}}
{const e=cmdAttack;cmdAttack=function(t){if(blkOltaVar()){setTarget(t);blkUyar('Oltayla saldıramazsın. Silahını kuşan.');return}return e.apply(this,arguments)}}
{const e=hurtMe;hurtMe=function(){const d=e.apply(this,arguments);if(d>0)kdBlkIptal('Hasar aldın, balık tutmayı bıraktın.');return d}}
{const e=closeAll;closeAll=function(){if(!dead&&kdBlkIptal('Balık tutmayı bıraktın.'))return;return e.apply(this,arguments)}}
/* ---- kullanım: yem, istiridye, kese, sandık, yemek ---- */
function blkYemSec(id){blkD().yem=id;log('Aktif yem: '+MATDEF[id].n+' ('+fmt(P.mats[id]||0)+' adet)','#9fe08a');tone(620,.06,'sine',.03);save();refreshWins();blkYemHud()}
const blkHarca=(id,n=1)=>{if(!(P.mats[id]>=n))return false;P.mats[id]-=n;if(P.mats[id]<=0)delete P.mats[id];return true};
function blkGetir(L){ // [id, adet] ya da ['akce', miktar]
 const y=[];for(const [id,n] of L){if(id==='akce'){P.gold+=n;y.push(fmt(n)+' akçe')}else{blkVer(id,n);if(id==='inci_beyaz')blkGorevSay('inci_beyaz',n);y.push(MATDEF[id].n+(n>1?' ×'+n:''))}}save();refreshWins();return y.join(', ')}
const blkSandikIc=batik=>{const L=[['akce',RI(...(batik?[12000,30000]:[4000,9000]))],[blkSec([['yem_altin',5],['yem_ejder',batik?4:3]],Math.random),RI(3,8)],['yem_ozel',RI(10,25)]];const i=blkSec([['inci_beyaz',50],['inci_mavi',26],['inci_kirmizi',16],['inci_siyah',6],['inci_altin',2]],Math.random);L.push([i,1]);if(batik)L.push(['upstone',RI(2,5)],['olta_tas',1]);else if(Math.random()<.5)L.push(['su_kristali',RI(1,3)]);return L};
{const e=useMat;useMat=function(id){const m=MATDEF[id];if(!m?.balik)return e(id);if(dead||!(P.mats[id]>0))return;
 if(m.yem)return blkYemSec(id);if(BLK_YEMEK[id])return blkYe(id);
 if(id==='istiridye'){blkHarca(id);const i=blkInci();playSnd('gem',undefined,undefined,.5);if(i==='bos'){log('İstiridyenin içi boş çıktı.','#b9a98a');save();refreshWins();return}log('İstiridyeden '+blkGetir([['inci_'+i,1]])+' çıktı!',MATDEF['inci_'+i].c);return}
 if(id==='balik_kese'){blkHarca(id);log('Balıkçı Kesesi: '+blkGetir([['akce',RI(400,1800)],[blkSec([['yem_solucan',5],['yem_karides',3],['yem_ozel',2]],Math.random),RI(8,20)]]),'#ffe3a4');playSnd('chest');return}
 if(id==='yem_nadir'){blkHarca(id);log('Nadir Yem Kesesi: '+blkGetir([[blkSec([['yem_karides',4],['yem_ozel',4],['yem_altin',2]],Math.random),RI(5,15)]]),'#ffe3a4');playSnd('chest');return}
 if(id==='balik_tilsim'){blkHarca(id);P.fx.balikSans={v:25,t:900};log('Şans Tılsımı: 15 dakika nadir balık ağırlığı +%25.','#ffd88a');tone(784,.2,'sine',.04);save();refreshWins();return}
 if(id==='su_kristali'){const it=P.eq.silah;if(!it?.rod||it.plus>=9){log(it?.rod?'Oltan zaten en yüksek seviyede.':'Su Kristali için önce oltanı kuşan.','#ffbd84');return}blkHarca(id);it.o=blkOltaTemiz(it.o);const h=blkTpVer(it.plus,it.o,25);log('Olta tecrübesi +25','#7fe0ff');if(h)log('Oltan geliştirmeye hazır! Balıkçı Ustası’na giderek oltanı geliştirebilirsin.','#8fe8d0');save();refreshWins();return}
 if(id==='harita_parca'){if(!blkHarca(id,5)){log('Haritayı birleştirmek için 5 parça gerekir ('+P.mats[id]+' / 5).','#ffbd84');return}log('Harita tamamlandı: '+blkGetir([['batik_sandik',1]])+' buldun!','#8fe8d0');playSnd('book');return}
 if(id==='batik_sandik'||id==='balik_sandik'){const bt=id==='batik_sandik';if(bt&&!(P.mats.batik_anahtar>0)){log('Bu sandık için Batık Hazine Anahtarı gerekir.','#ffbd84');return}if(bt)blkHarca('batik_anahtar');blkHarca(id);log(m.n+': '+blkGetir(blkSandikIc(bt)),'#ffd27a');playSnd('chest');return}
 if(id==='balik_ates')return blkAtesKur()}}
/* ---- yemek ---- */
function blkYe(id){const y=BLK_YEMEK[id];if(!y||!blkHarca(id))return;const eski=P.fx.yemek;P.fx.yemek={v:0,t:y.t,id};calc();log(y.n+': '+y.d+(eski&&eski.id!==id?'. Önceki yemeğin etkisi bitti.':''),'#ffc48a');[523,659].forEach((f,i)=>tone(f,.2,'sine',.04,i*.1));save();refreshWins()}
{const e=calc;calc=function(){e();const y=S&&!kdReplay&&P?.fx?.yemek?.t>0&&BLK_YEMEK[P.fx.yemek.id];if(!y)return;for(const [k,v] of Object.entries(y.et)){if(k==='hpp')S.hp=Math.round(S.hp*(1+v/100));else if(k==='mpp')S.mp=Math.round(S.mp*(1+v/100));else if(k==='atkp')S.atk=Math.round(S.atk*(1+v/100));else if(k==='defp')S.def=Math.round(S.def*(1+v/100));else S[k]=(S[k]||0)+v}}}
function blkPisir(id,n=1){const y=BLK_YEMEK[id],d=blkD();if(!y)return 0;let k=0;for(;k<n;k++){let en=null;for(const b of y.k)for(const g of d.f[b]||[])if(!en||(blkBalik(b).n<blkBalik(en[0]).n||blkBalik(b).n===blkBalik(en[0]).n&&g<en[1]))en=[b,g];if(!en)break;const l=d.f[en[0]];l.splice(l.indexOf(en[1]),1);if(!l.length)delete d.f[en[0]];blkVer(id)}if(k){log(y.n+(k>1?' ×'+k:'')+' pişti.','#ffc48a');playSnd('fire',undefined,undefined,.35);save();refreshWins()}return k}
/* ---- satış ---- */
const blkKoru=()=>blkD().koru!==0; // Nadir ve üstü, kapatılmadıkça toplu satışa girmez
function blkSat(idler,koru=true){const d=blkD();let g=0,n=0;for(const id of idler){const b=blkBalik(id),l=d.f[id];if(!b||!l||koru&&b.n>=3)continue;for(const x of l){g+=blkFiyat(b,x);n++}delete d.f[id]}if(n){P.gold+=g;log(n+' balık satıldı: '+fmt(g)+' akçe','#f3d36a');playSnd('coin2',undefined,undefined,.6);save();refreshWins()}return g}
function blkSatEsya(idler){let g=0,n=0;for(const id of idler){const q=P.mats[id]||0,v=BLK_DEGER[id];if(!q||!v)continue;g+=q*v;n+=q;delete P.mats[id]}if(n){P.gold+=g;log(n+' eşya satıldı: '+fmt(g)+' akçe','#f3d36a');playSnd('coin2',undefined,undefined,.6);save();refreshWins()}return g}
/* ---- görevler: ilerleme koşullara göre ayrı sayılır, görev panelinde toplam görünür ---- */
for(const q of BLK_GOREV)QUEST_DEF.push({id:q.id,name:q.name,d:q.d+' Balıkçı Ustası’na dön.',ev:'balik',t:q.id,n:blkTop(q.h),lvl:1,npc:'balikci',rw:q.rw});QUEST_DEF.sort((a,b)=>a.lvl-b.lvl);
const blkGorevDurum=id=>{const q=BLK_GOREV.find(x=>x.id===id),g=blkD().gor[id]||{};return Object.entries(q.h).map(([k,n])=>[k,Math.min(n,g[k]||0),n])};
function blkGorevYaz(id){const q=qDef(id),v=blkGorevDurum(id).reduce((a,x)=>a+x[1],0),o=P.q.act[id];if(v===o)return;P.q.act[id]=v;if(v>=q.n&&o<q.n){banner('Görev tamamlandı: '+q.name);log('Görev hazır: '+q.name+'. Balıkçı Ustası’na teslim et.','#f3d36a');sfx.lvl()}renderQT()}
function blkGorevSay(k,n=1){for(const q of BLK_GOREV)if(P.q.act[q.id]!==undefined&&q.h[k]){const g=blkD().gor[q.id]??={};g[k]=Math.min(q.h[k],(g[k]||0)+n);blkGorevYaz(q.id)}}
function blkGorevTaze(){const L=blkOltaSay(),en=L.reduce((a,i)=>Math.max(a,i.plus|0),-1),v={olta:en>=0?1:0,olta5:en>=5?1:0,olta9:en>=9?1:0,tur:Object.keys(blkD().k).filter(blkBalik).length};for(const q of BLK_GOREV)if(P.q.act[q.id]!==undefined){const g=blkD().gor[q.id]??={};for(const k in q.h)if(k in v)g[k]=Math.max(g[k]||0,Math.min(q.h[k],v[k]));blkGorevYaz(q.id)}}
{const e=qAccept;qAccept=function(id){e(id);if(BLK_GOREV.some(q=>q.id===id)&&P.q.act[id]!==undefined){blkGorevTaze();refreshWins()}}}
function blkUnvanVer(u){const d=blkD();if(!d.unvan.includes(u))d.unvan.push(u);P.title=P.titleBy=u;banner('Yeni unvan: '+u);log('“'+u+'” unvanını kazandın. Unvanlarını Balık Koleksiyonu’ndan değiştirebilirsin.','#ffd27a')}
{const e=qTurn;qTurn=function(id){const q=BLK_GOREV.find(x=>x.id===id),v=P.q.done.includes(id);e(id);if(q&&!v&&P.q.done.includes(id)){delete blkD().gor[id];if(q.rw.unvan)blkUnvanVer(q.rw.unvan);if(q.rw.efekt)blkD().efekt=1;save();refreshWins()}}}
function blkKolOdul(i){const d=blkD(),[n,r]=BLK_KOL_ODUL[i]||[];if(!r||d.od.includes(i)||Object.keys(d.k).filter(blkBalik).length<n)return;d.od.push(i);if(r.unvan)blkUnvanVer(r.unvan);else log('Koleksiyon ödülü: '+blkGetir([...(r.gold?[['akce',r.gold]]:[]),...Object.entries(r.mats||{})]),'#ffd27a');sfx.up();save();refreshWins()}
/* ---- geliştirme ---- */
function blkGelYap(it,tas){if(!it?.rod||!(P.eq.silah===it||P.inv.includes(it))||!blkNpcYakin())return null;const p=it.plus|0,u=BLK.gelUcret[p];it.o=blkOltaTemiz(it.o);if(p>=9||!blkHazir(p,it.o)||P.gold<u)return null;const ek=tas&&BLK.gelSans[p]<100&&blkHarca('olta_tas')?10:0;P.gold-=u;const ok=blkGelistir(it,ek);if(ok&&P.eq.silah===it){wKey='~';updWeapon()}blkGorevTaze();save();refreshWins();return ok}
/* ---- hızlı çubuk: oltayı tak, tekrar basınca önceki silaha dön ---- */
function blkHizli(){if(dead)return false;const e=P.eq.silah;if(e?.rod){let i=P.inv.findIndex(x=>x.u===P.balik?.onceki&&x.type==='silah'&&!x.rod);if(i<0)i=P.inv.findIndex(x=>x.type==='silah'&&!x.rod&&kdGearAllowed(x));if(i<0){log('Çantanda takılacak silah yok.','#ffbd84');return false}sel={src:'inv',i};equipSel();return true}
 const L=P.inv.map((x,i)=>[x,i]).filter(x=>x[0].rod).sort((a,b)=>b[0].plus-a[0].plus);if(!L.length){log('Çantanda olta yok.','#ffbd84');return false}sel={src:'inv',i:L[0][1]};equipSel();return true}
{const e=equipSel;equipSel=function(){const o=P.eq?.silah;if(kdBlkIptal('Balık tutmayı bıraktın.'));const r=e.apply(this,arguments),y=P.eq?.silah;if(o!==y){if(y?.rod){y.o=blkOltaTemiz(y.o);if(o&&!o.rod)blkD().onceki=o.u;setTarget(null);cancelCmd();log('Olta elinde. Suya dönüp Boşluk ile at. Aktif yem: '+MATDEF[blkD().yem].n+' ('+fmt(P.mats[blkD().yem]||0)+')','#9fd8e8')}wKey='~';updWeapon();blkYemHud()}return r}}
/* ---- aktif yem göstergesi: yalnız olta takılıyken ---- */
let BLK_YH=null;function blkYemHud(){const on=started&&blkOltaVar();if(!on){if(BLK_YH)BLK_YH.hidden=true;return}if(!BLK_YH){BLK_YH=document.createElement('button');BLK_YH.type='button';BLK_YH.className='blk-yem';BLK_YH.title='Aktif yem. Değiştirmek için tıkla';BLK_YH.onclick=()=>{BLK_YH.blur();const v=Object.keys(BLK.yem).filter(k=>P.mats[k]>0);if(!v.length)return log('Çantanda yem yok.','#ffbd84');blkYemSec(v[(v.indexOf(blkD().yem)+1)%v.length])};$('#hud').appendChild(BLK_YH)}const y=blkD().yem,h=blkResim(y)+'<b>'+fmt(P.mats[y]||0)+'</b>';BLK_YH.hidden=false;BLK_YH.classList.toggle('yok',!(P.mats[y]>0));if(BLK_YH.innerHTML!==h)BLK_YH.innerHTML=h}
setInterval(()=>{if(window.__ready)blkYemHud()},400);
/* ---- kamp ateşi ---- */
let BLK_ATES=[];const blkAtesYakin=()=>BLK_ATES.some(a=>Math.hypot(P.x-a.x,P.z-a.z)<4.5);
const BLK_ALEV=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false,uniforms:{t:{value:Math.random()*9}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec2 q=v;float k=n(vec2(q.x*4.,q.y*3.-t*2.6))*.6+n(vec2(q.x*9.,q.y*7.-t*4.4))*.4;q.x+=(k-.5)*.34*q.y;float w=.40*(1.-q.y)*(.55+.45*sin(3.14*min(1.,q.y*1.4+.25)));float a=smoothstep(w,w*.25,abs(q.x-.5))*smoothstep(0.,.10,q.y)*smoothstep(1.,.35,q.y+k*.35);vec3 c=mix(vec3(1.,.20,.03),vec3(1.,.72,.24),smoothstep(.25,.95,a));gl_FragColor=vec4(c*1.5,a*.9);}`});
function blkAtesMesh(grup,x,y,z){const g=new THREE.Group(),K=[],M=aMats();for(let i=0;i<9;i++){const a=i/9*6.283,s=new THREE.Mesh(new THREE.DodecahedronGeometry(.15+.03*(i%3),0),M.granite);s.position.set(Math.cos(a)*.52,.05,Math.sin(a)*.52);s.rotation.set(i,i*2,0);g.add(s)}for(let i=0;i<5;i++){const a=i/5*6.283,l=new THREE.Mesh(new THREE.CylinderGeometry(.055,.075,.85,7),M.dark);l.position.set(Math.cos(a)*.20,.24,Math.sin(a)*.20);l.rotation.set(Math.sin(a)*.95,0,-Math.cos(a)*-.95);g.add(l)}const m=BLK_ALEV();for(let i=0;i<3;i++){const p=new THREE.Mesh(new THREE.PlaneGeometry(1.0,1.45),m);p.position.y=.78;p.rotation.y=i*Math.PI/3;p.renderOrder=7;g.add(p)}g.position.set(x,y,z);grup.add(g);K.push(m);return {g,m,x,z}}
function blkAtesKur(){if(mount||navRegion(P.x,P.z)==='zindan')return log('Kamp ateşi burada kurulmaz.','#ffbd84');const x=P.x+Math.sin(face)*1.7,z=P.z+Math.cos(face)*1.7;if(!walkable(x,z)||deckY(x,z)>-1e8)return log('Kamp ateşi için düz bir toprak seç.','#ffbd84');if(!blkHarca('balik_ates'))return;for(const a of BLK_ATES.filter(a=>a.ben))a.t=0;const a=blkAtesMesh(scene,x,gY(x,z),z);BLK_ATES.push({...a,t:180,ben:1});playSnd('fire',x,z,.6);log('Kamp ateşi kuruldu. E ile balık pişirebilirsin.','#ffc48a');save();refreshWins()}
function blkAtesTik(dt){for(let i=BLK_ATES.length-1;i>=0;i--){const a=BLK_ATES[i];a.m.uniforms.t.value+=dt;if(a.t===undefined)continue;a.t-=dt;if(a.t<=0){a.g.removeFromParent();a.m.dispose();BLK_ATES.splice(i,1)}}}
{const e=talkNear;talkNear=function(){const a=BLK_ATES.find(a=>Math.hypot(P.x-a.x,P.z-a.z)<3.2);if(a&&!NPCS.some(n=>Math.hypot(P.x-n.x,P.z-n.z)<3.2)){if(!(P.mats.balik_bicak>0)&&!blkNpcYakin())return log('Balık pişirmek için Balık Temizleme Bıçağı gerekir.','#ffbd84');NPC_OPEN=null;return openSys('blk_pisir')}return e.apply(this,arguments)}}
