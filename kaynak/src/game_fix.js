/* =================== KAMERA AYARLARI + SEVİYE SINIRI =================== */
// ---------- sabit kamera mesafesi (Yakın / Normal / Uzak / Çok Uzak), tekerlek yakınlaştırma varsayılan kapalı ----------
const CAMP={yakin:{n:'Yakın',d:7.5,p:.36},normal:{n:'Normal',d:11.5,p:.5},uzak:{n:'Uzak',d:16.5,p:.62},cokuzak:{n:'Çok Uzak',d:23,p:.74}};
const CAMS=(()=>{try{return Object.assign({k:'normal',free:false},JSON.parse(localStorage.getItem('kut_cam')||'{}'))}catch(_){return{k:'normal',free:false}}})();
const camSave=()=>{try{localStorage.setItem('kut_cam',JSON.stringify(CAMS))}catch(_){}};
// serbest yakınlaştırma kapalıyken tekerlek kamerayı değiştirmez (yakalama aşamasında durdurulur)
addEventListener('wheel',e=>{if(!CAMS.free&&e.target===cv)e.stopImmediatePropagation()},{capture:true,passive:true});
let camPT=(CAMP[CAMS.k]||CAMP.normal).p;
{const _u=update;update=function(dt){if(!CAMS.free){const c=CAMP[CAMS.k]||CAMP.normal;distT=c.d;if(camPT!=null){if(MDY||(typeof drag!=='undefined'&&drag&&drag.moved>5))camPT=null;else{pitch+=(camPT-pitch)*Math.min(1,dt*8);if(Math.abs(camPT-pitch)<.005)camPT=null}}}_u(dt)}}
{const _r=renderEsc;renderEsc=function(){_r();if(escView!=='gfx')return;const f=ESC.querySelector('.k-form');if(!f)return;const d=document.createElement('div');
  d.innerHTML=`<p class="k-note">Kamera mesafesi (seçim kaydedilir)</p><div class="k-seg">${Object.entries(CAMP).map(([k,c])=>`<button class="k-btn ${CAMS.k===k?'on':''}" data-cam="${k}">${c.n}</button>`).join('')}</div>
  <label class="chk"><input type="checkbox" data-fz ${CAMS.free?'checked':''}> Serbest yakınlaştırma (fare tekerleği ve dikey sürükleme)</label>`;f.appendChild(d)}}
ESC.addEventListener('click',e=>{const b=e.target.closest('[data-cam]');if(!b)return;CAMS.k=b.dataset.cam;camPT=(CAMP[CAMS.k]||CAMP.normal).p;camSave();renderEsc()});
ESC.addEventListener('change',e=>{if(e.target.matches('[data-fz]')){CAMS.free=e.target.checked;camSave()}});
// ---------- en yüksek seviye 100 ----------
const MAXLV=100;
{const _g=gainExp;gainExp=function(x){if(P.lvl>=MAXLV){P.lvl=MAXLV;P.exp=0;return}_g(x);if(P.lvl>=MAXLV){P.lvl=MAXLV;P.exp=0;calc()}}}
{const _e=enterWorld;enterWorld=async function(...a){const r=await _e.apply(this,a);if(P&&P.lvl>MAXLV){const old=P.lvl;P.lvl=MAXLV;P.exp=0;P.sp=Math.min(P.sp||0,MAXLV);calc();P.hp=S.hp;P.mp=S.mp;save();log(`Seviye ${old} → ${MAXLV} olarak düzeltildi (en yüksek seviye ${MAXLV}).`,'#f3d36a')}return r}}

// ── Karakter/canavar ölçeği: bütün canlı modeller %20 büyük (heykeller h>=6 hariç), binek oturma yüksekliği de aynı oranda ──
const KCH_S=1.2;
{const _mc=makeChar;makeChar=function(g,h,f){return _mc(g,h<6?h*KCH_S:h,f)}}
try{for(const m of Object.values(MOUNTS))if(m.seat)m.seat*=KCH_S}catch(e){}
