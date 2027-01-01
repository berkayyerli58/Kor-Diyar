/* =================== BECERİ ARASI: her karakterde aynı kural (297) ===================
   Bir beceri başlayınca sıradaki beceri, o anki beceri hareketinin büyük bölümünü bekler. Süre hareketin kendi uzunluğundan okunur;
   bütün sınıflarda aynı alt ve üst sınır geçerlidir. Erken basılan beceri unutulmaz, hareket bitince kendiliğinden çıkar.
   Yürümek, düz vuruş ve becerilerin kendi bekleme süreleri değişmez. */
const KD_SK_SURE={oran:.88,en:.55,cok:1.25,bas:0,bit:0,olc:false,son:[]};
const kdSkSureHesap=(sure,hiz)=>clamp((Number.isFinite(sure)&&sure>0?sure/Math.max(.2,Math.abs(hiz)||1):0)*KD_SK_SURE.oran,KD_SK_SURE.en,KD_SK_SURE.cok);
function kdSkSureKlip(){const a=me?.an?.cur;return a&&a.loop===THREE.LoopOnce?kdSkSureHesap(a.getClip().duration,a.getEffectiveTimeScale()):KD_SK_SURE.en}
function kdSkSureBas(){KD_SK_SURE.bas=now;KD_SK_SURE.bit=now+kdSkSureKlip();KD_SK_SURE.olc=true}
const kdSkSureKalan=()=>started&&!dead&&KD_SK_SURE.bit-now<=KD_SK_SURE.cok?Math.max(0,KD_SK_SURE.bit-now):0;
{const o=skill;skill=function(i){
 if(kdReplay)return o.apply(this,arguments);const k=kdSkSureKalan();
 if(k>0){if(SKILLS()[i]&&skOpen(i)&&!(cds[i]>k+.05)){KD_FLOW.i=i;KD_FLOW.until=KD_SK_SURE.bit+.35}return}
 const c=cds[i],r=o.apply(this,arguments);if(cds[i]>c+.2)kdSkSureBas();return r}}
{const o=kdAtbKullan;kdAtbKullan=function(){if(kdSkSureKalan()>0)return false;const r=o.apply(this,arguments);if(r){KD_SK_SURE.bas=now;KD_SK_SURE.bit=now+KD_SK_SURE.en;KD_SK_SURE.olc=false}return r}}
// Yere nişan alınan ya da koşarak yaklaşılan beceriler tuşa basınca değil sonra başlar: bekleme süresi dolduğu karede yakalanır.
{const o=update;update=function(dt){const r=o.apply(this,arguments);if(kdReplay||!started)return r;const S_=KD_SK_SURE;
 if(S_.olc&&now>S_.bas+.02){S_.olc=false;S_.bit=Math.max(S_.bit,S_.bas+kdSkSureKlip())}
 let n=0;for(let i=0;i<cds.length;i++)if(cds[i]>(S_.son[i]||0)+.2)n++;if(n===1&&now>S_.bas+.2)kdSkSureBas();for(let i=0;i<cds.length;i++)S_.son[i]=cds[i];return r}}
// Bekleme, beceri yuvalarında ince bir örtüyle görünür.
{const o=kdTickQuick;kdTickQuick=function(){const r=o.apply(this,arguments),k=kdSkSureKalan(),E=$('#kslots').children;if(!(k>0)&&!KD_SK_SURE.ortu)return r;KD_SK_SURE.ortu=k>0;const y=100*k/Math.max(.1,KD_SK_SURE.bit-KD_SK_SURE.bas);
 kdQuickSlots().forEach((a,i)=>{const el=E[i+1];if(el&&a?.kind==='skill'&&!(cds[a.id]>k))el.style.setProperty('--cd',k>0?y:0)});return r}}
window.__sure=()=>({kalan:+kdSkSureKalan().toFixed(2),sure:+(KD_SK_SURE.bit-KD_SK_SURE.bas).toFixed(2),klip:me?.an?.cur?.getClip().name,sira:KD_FLOW.i});
// Sınama: kendi yayınımı n ayrı oyuncudan geliyormuş gibi geri okur; kostüm, binek, pet ve efektin karşı ekranda çizildiği yol denenir.
window.__ayna=(n=1,ara=3.2)=>{
 clearInterval(window.__aynaT);const L=Array.from({length:n},(_,i)=>({id:'n'+i,name:'Ayna '+(i+1),build:GAME_BUILD,last:Date.now()+1e12})),yer=i=>[(i%2?-1:1)*ara*(1+(i>>1)),-(i>>1)*1.5];kdNet.peers.clear();for(const p of L)kdNet.peers.set(p.id,p);
 Object.defineProperty(kdNet,'live',{value:n>0,configurable:true});kdRoomId=n?'ben':'';kdNet.send=(to,m)=>{if(to||!'lfe'.includes(m.t))return;L.forEach((p,i)=>{const c=JSON.parse(JSON.stringify(m)),[a,b]=yer(i);c.r='s'+i;if(c.t==='f'){c.x+=a;c.z+=b}kdNet.on[c.t]?.(c,p)})};
 const tik=()=>kdWorldReply({peers:L.map((p,i)=>({id:'s'+i,name:p.name,cls:P.cls,lvl:P.lvl,x:P.x+yer(i)[0],z:P.z+yer(i)[1],face,hp:1,mp:1})),state:[],time:Date.now()});tik();if(n)window.__aynaT=setInterval(tik,700);return n};
