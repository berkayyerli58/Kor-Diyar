/* Grafik: gölge zamanlaması, ışık efektleri, otomatik akıcılık ve ayar ekranı. */
// Yakın gölge her karede, uzak gölgeler seyrek yenilenir; kamera hızlı dönerse hepsi yenilenir.
const kdShCam={x:0,z:0,a:0,far:[]};
function kdShadowPlan(n){
 if(!csm)return n===1||n%Math.max(1,Q.shEvery||1)===0;
 const L=csm.lights;
 L.forEach((l,i)=>{const s=l.shadow;s.autoUpdate=false;const p=kdShCam.far[i]??={a:1e9,x:1e9,z:1e9},turn=Math.abs(Math.atan2(Math.sin(yaw-p.a),Math.cos(yaw-p.a))),run=Math.hypot(camera.position.x-p.x,camera.position.z-p.z);
  const due=i===0||n===1||n%(i===1?2:5)===i||turn>.05||run>(i===1?1.5:4);
  if(due){s.needsUpdate=true;p.a=yaw;p.x=camera.position.x;p.z=camera.position.z}});
 return true;
}
{const _bl=buildLighting;buildLighting=async function(){const r=await _bl.apply(this,arguments);if(csm&&Q.near)csm.lights[0].shadow.mapSize.set(Q.near,Q.near);return r}}

/* ---- ışık efektleri: parlama, güneş huzmesi, renk ve keskinlik ---- */
const kdFxP={cam:new THREE.OrthographicCamera(-1,1,1,-1,0,1),scene:new THREE.Scene(),v:new THREE.Vector3(),copy:null,rt:[],w:0,h:0,ms:0};
kdFxP.quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));kdFxP.quad.frustumCulled=false;kdFxP.scene.add(kdFxP.quad);
const kdFxM=(u,f)=>new THREE.ShaderMaterial({uniforms:Object.fromEntries(Object.entries(u).map(([k,v])=>[k,{value:v}])),depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+f});
const kdFxBright=kdFxM({t:null,px:new THREE.Vector2()},`uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i-(i/2)*2)*2.-1.,float(i/2)*2.-1.);c+=texture2D(t,u+o*px).rgb;}c*=.25;float l=max(c.r,max(c.g,c.b)),m=min(c.r,min(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.70,.98,l)*(.55+.45*smoothstep(0.,.35,l-m)),smoothstep(.62,.95,dot(c,vec3(.3,.59,.11))));}`);
const kdFxBlur=kdFxM({t:null,d:new THREE.Vector2()},`uniform sampler2D t;uniform vec2 d;void main(){vec4 c=texture2D(t,u)*.227;c+=(texture2D(t,u+d*1.385)+texture2D(t,u-d*1.385))*.316;c+=(texture2D(t,u+d*3.231)+texture2D(t,u-d*3.231))*.0703;gl_FragColor=c;}`);
const kdFxRay=kdFxM({t:null,s:new THREE.Vector2(),k:0},`uniform sampler2D t;uniform vec2 s;uniform float k;void main(){vec2 p=u,d=(s-u)*(.82/24.);float w=1.,a=0.;for(int i=0;i<24;i++){p+=d;vec2 e=step(vec2(0.),p)*step(p,vec2(1.));a+=texture2D(t,p).a*w*e.x*e.y*(1.-smoothstep(0.,.55,length((p-s)*vec2(1.6,1.))));w*=.945;}gl_FragColor=vec4(vec3(a/11.*k),1.);}`);
function kdFxSize(){if(!Q.fxq)return;const v=renderer.getDrawingBufferSize(kdFxP.size??=new THREE.Vector2()),w=v.x,h=v.y,rays=Q.fxq>1;if(kdFxP.w===w&&kdFxP.h===h&&!!kdFxP.rt[1]===rays)return;kdFxFree();kdFxP.w=w;kdFxP.h=h;
 const o={depthBuffer:false,stencilBuffer:false,generateMipmaps:false},W=Math.max(8,w>>2),H=Math.max(8,h>>2);
 kdFxP.rt=[new THREE.WebGLRenderTarget(W,H,o),rays?new THREE.WebGLRenderTarget(W,H,o):null,new THREE.WebGLRenderTarget(W>>1,H>>1,o),new THREE.WebGLRenderTarget(W>>1,H>>1,o)]}
function kdFxFree(){kdFxP.copy?.dispose();kdFxP.rt.forEach(r=>r?.dispose());kdFxP.copy=null;kdFxP.rt=[];kdFxP.w=0}
function kdFxDraw(m,to){kdFxP.quad.material=m;renderer.setRenderTarget(to);renderer.render(kdFxP.scene,kdFxP.cam)}

/* ---- otomatik akıcılık: kare hızı düşünce önce çözünürlük, sonra ayrıntı azalır ---- */
const KD_AUTO=[[1,1],[.92,.95],[.85,.88],[.78,.8],[.71,.72],[.64,.64]];
function kdAutoStep(s,ms,cap){ // s:{lv,good,bad,wait}
 const goal=1000/Math.min(60,cap||60);
 if(s.wait>0){s.wait--;return s.lv}
 if(ms>goal*1.16){s.bad++;s.good=0;if(s.bad>=2&&s.lv<KD_AUTO.length-1){s.lv++;s.bad=0;s.wait=1;s.hold=Math.min(90,(s.hold||12)*(s.up?2:1));s.up=0}}
 else{s.bad=0;s.good=ms<goal*1.06?s.good+1:0;if(s.lv&&s.good>=(s.hold||12)){s.lv--;s.good=0;s.wait=1;s.up=1}}
 return s.lv;
}
const kdAuto={s:{lv:0,good:0,bad:0,wait:3},t:0,n:0,last:0,base:null};
function kdAutoApply(lv){const [r,d]=KD_AUTO[lv],b=kdAuto.base??={lod:Q.lod,grassR:Q.grassR,vis:VISD};kdAutoScale=r;Q.lod=b.lod*d;Q.grassR=b.grassR*d;VISD=b.vis*Math.max(.75,d);renderer.setPixelRatio(kdWorldPixelRatio())}
{const old=renderWorldFrame;renderWorldFrame=function(){const t=performance.now(),dt=t-kdAuto.last;kdAuto.last=t;old();
 if(!Q.auto||!started||PAUSED||PAUSED_LD||document.hidden||dt>400)return;kdAuto.t+=dt;if(++kdAuto.n<20||kdAuto.t<2000)return;
 const ms=kdAuto.t/kdAuto.n,o=kdAuto.s.lv;kdAuto.t=kdAuto.n=0;const lv=kdAutoStep(kdAuto.s,ms,FPSCAP);if(lv!==o)kdAutoApply(lv)}}

/* ---- ayar ekranı ---- */
const kdSeg=(attr,list,on)=>list.map(([k,l])=>'<button class="k-btn '+(k===on?'on':'')+'" '+attr+'="'+k+'">'+l+'</button>').join('');
function kdGfxForm(){const {preset,values}=kdGfxRead(),pend=JSON.stringify(values)!==JSON.stringify(kdGfxLive)||preset!==qk;
 return '<div class="k-seg">'+kdSeg('data-gq',Object.entries(KD_GFX_PRESETS).map(([k,v])=>[k,v[0]]),preset)+'</div><p class="k-note k-center">'+KD_GFX_PRESETS[preset][1]+'</p>'+
 kdWinRows()+KD_GFX_OPTIONS.map(([k,n,list])=>'<div class="kd-gx"><span>'+n+'</span><div>'+kdSeg('data-gx="'+k+'" data-v',list,values[k])+'</div></div>').join('')+
 '<div class="kd-gx"><span>Kare sınırı</span><div>'+[30,60,120].map(f=>'<button class="k-btn '+(FPSCAP===f?'on':'')+'" data-fps="'+f+'">'+f+'</button>').join('')+'</div></div>'+
 '<p class="k-note k-center">'+(window.__fps||0)+' FPS · '+kdFxDim()+(kdAuto.s.lv?' · kalite geçici olarak düşürüldü':'')+'</p>'+(pend?'<div class="k-row"><button class="k-btn k-gold" data-gxapply>Uygula</button></div>':'')}
/* ---- kendi oyun penceresi (başlatıcı 6) ---- */
let kdWinCfg=null;const kdWin=(op,a='')=>window.korPencere?window.korPencere(op,a).then(r=>kdWinCfg=JSON.parse(r)).catch(()=>null):Promise.resolve(null);
if(typeof window!=='undefined'&&window.korPencere)kdWin('oku');
function kdWinRows(){if(!kdWinCfg)return '';const c=kdWinCfg.cfg,[w,h]=kdWinCfg.ekran,S=[[1920,1080],[1600,900],[1366,768],[1280,720]].filter(s=>s[0]<=w&&s[1]<=h);
 return '<div class="kd-gx"><span>Ekran</span><div>'+kdSeg('data-win="mode" data-v',[['tam','Tam ekran'],['cerceve','Pencere']],c.mode)+'</div></div>'+(c.mode==='cerceve'?'<div class="kd-gx"><span>Pencere boyu</span><div>'+kdSeg('data-win="boy" data-v',S.map(([a,b])=>[a+'x'+b,a+'×'+b]),c.w+'x'+c.h)+'</div></div>':'')}
ESC.addEventListener('click',e=>{const b=e.target.closest('[data-win]');if(!b)return;const [w,h]=b.dataset.v.split('x').map(Number);kdWin('yaz',JSON.stringify(b.dataset.win==='mode'?{mode:b.dataset.v}:{w,h})).then(()=>renderEsc())});
// Kayıt yedeği: tarayıcı verisi silinse de karakterler başlatıcı klasöründe durur.
async function kdBackup(){try{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^(kut_|kd_)/.test(k))o[k]=localStorage.getItem(k)}if(o.kut_accounts)await fetch('/__kor_kayit__',{method:'POST',body:JSON.stringify(o)})}catch(_){}}
if(typeof setInterval==='function')setInterval(()=>{if(started&&kdAuth.managed)kdBackup()},60000);
const kdFxDim=()=>{const v=renderer.getDrawingBufferSize(new THREE.Vector2());return v.x+'×'+v.y};
let kdGfxLive=kdGfxRead().values;
function kdGfxSet(preset,values){
 kdGfxWrite(preset,values);let reload=preset!==qk&&(PRESETS[preset].tex!==PRESETS[qk].tex||PRESETS[preset].lights!==PRESETS[qk].lights);
 for(const [k,,,r] of KD_GFX_OPTIONS)if(values[k]!==kdGfxLive[k]){if(r)reload=true;else{kdGfxLive={...kdGfxLive,[k]:values[k]};if(k==='res')Q.pr=values.res;if(k==='fxq'){Q.fxq=values.fxq;if(!Q.fxq)kdFxFree()}if(k==='ao'){Q.ao=values.ao;kdHdFree()}if(k==='auto'){Q.auto=values.auto;kdAuto.s={lv:0,good:0,bad:0,wait:3};kdAutoApply(0)}}}
 resetWorldFramebuffer();return reload}
function kdGfxPreset(q){if(!KD_GFX_BASE[q])return;kdGfxSet(q,{...KD_GFX_BASE[q]});renderEsc()}
ESC.addEventListener('click',e=>{const b=e.target.closest('[data-gx],[data-gxapply]');if(!b)return;if(b.dataset.gxapply!==undefined){kdReloadHere();return}
 const {preset,values}=kdGfxRead();values[b.dataset.gx]=+b.dataset.v;kdGfxSet(preset,values);renderEsc()});
window.__gfx={hd:()=>kdHd,q:()=>({...Q}),auto:kdAuto,post:kdFxP};
