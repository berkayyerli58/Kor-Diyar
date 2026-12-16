/* =================== KAMERA AYARLARI + SEVİYE SINIRI =================== */
const CAMP={yakin:{n:'Yakın',d:7.8,p:.60},normal:{n:'Normal',d:12,p:.66},uzak:{n:'Uzak',d:16,p:.70},cokuzak:{n:'Çok Uzak',d:21,p:.74}};
function readCameraSettings(raw){try{const c=JSON.parse(raw||'{}')||{};return {v:2,k:Object.hasOwn(CAMP,c.k)?c.k:'normal',free:c.v===2?c.free!==false:true}}catch(_){return {v:2,k:'normal',free:true}}}
const CAMS=(()=>{try{return readCameraSettings(localStorage.getItem('kut_cam'))}catch(_){return readCameraSettings(null)}})();
const camSave=()=>{try{localStorage.setItem('kut_cam',JSON.stringify(CAMS))}catch(_){}};
camSave();
addEventListener('wheel',e=>{if(!CAMS.free&&e.target===cv)e.stopImmediatePropagation()},{capture:true,passive:true});
let camPT=null;
function applyCameraPreset(k,immediate=false){if(!Object.hasOwn(CAMP,k))return;CAMS.k=k;const c=CAMP[k];distT=c.d;camPitchRemainder=0;MDY=0;if(immediate){dist=c.d;pitch=c.p;camPT=null}else camPT=c.p;}
applyCameraPreset(CAMS.k,true);
{const _u=update;update=function(dt){if(!CAMS.free)distT=CAMP[CAMS.k].d;if(MDY||(drag&&drag.b===2&&drag.moved>5))camPT=null;if(camPT!=null){pitch+=(camPT-pitch)*(1-Math.exp(-dt*10));if(Math.abs(camPT-pitch)<.002){pitch=camPT;camPT=null}}_u(dt)}}
{const _r=renderEsc;renderEsc=function(){_r();if(escView!=='gfx')return;const f=ESC.querySelector('.k-form');if(!f)return;const d=document.createElement('div');
  d.innerHTML=`<p class="k-note">Kamera mesafesi (seçim kaydedilir)</p><div class="k-seg">${Object.entries(CAMP).map(([k,c])=>`<button class="k-btn ${CAMS.k===k?'on':''}" data-cam="${k}">${c.n}</button>`).join('')}</div>
  <label class="chk"><input type="checkbox" data-fz ${CAMS.free?'checked':''}> Fare tekerleğiyle serbest yakınlaştırma</label>`;f.appendChild(d)}}
ESC.addEventListener('click',e=>{const b=e.target.closest('[data-cam]');if(!b)return;applyCameraPreset(b.dataset.cam);camSave();renderEsc()});
ESC.addEventListener('change',e=>{if(e.target.matches('[data-fz]')){CAMS.free=e.target.checked;if(!CAMS.free)applyCameraPreset(CAMS.k);camSave()}});
window.__cameraAudit=()=>({fov:camera.fov,pitch,dist,distT,yaw,settings:{...CAMS}});
// ---------- en yüksek seviye 100 ----------
const MAXLV=100;
{const _g=gainExp;gainExp=function(x){if(P.lvl>=MAXLV){P.lvl=MAXLV;P.exp=0;return}_g(x);if(P.lvl>=MAXLV){P.lvl=MAXLV;P.exp=0;calc()}}}
{const _e=enterWorld;enterWorld=async function(...a){const r=await _e.apply(this,a);if(P&&P.lvl>MAXLV){const old=P.lvl;P.lvl=MAXLV;P.exp=0;P.sp=Math.min(P.sp||0,MAXLV);calc();P.hp=S.hp;P.mp=S.mp;save();log(`Seviye ${old} → ${MAXLV} olarak düzeltildi (en yüksek seviye ${MAXLV}).`,'#f3d36a')}return r}}

// ── Karakter/canavar ölçeği: bütün canlı modeller %20 büyük (heykeller h>=6 hariç), binek oturma yüksekliği de aynı oranda ──
const KCH_S=1.2;
{const _mc=makeChar;makeChar=function(g,h,f){return _mc(g,h<6?h*KCH_S:h,f)}}
try{for(const m of Object.values(MOUNTS))if(m.seat)m.seat*=KCH_S}catch(e){}
