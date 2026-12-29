/* =================== IRMAK (265) ===================
   uKanal: ırmak yatağıyla birlikte kıvrılan küçük bir doku. R derinlik, G engel köpüğü (kaya, köprü ayağı, iskele direği),
   BA akışın engel çevresindeki sapması. Dünya kurulduktan sonra bir kez üretilir. */
const KD_KANAL={w:128,h:2048,en:72,t:null};
function kdKanalEngel(){
 const L=[],su=(x,z)=>Math.abs(x-riverX(z))<30&&H(x,z)<waterY(z)-.05;
 for(const c of COL)if(c.r&&c.r<9&&su(c.x,c.z))L.push([c.x,c.z,Math.min(3.4,c.r)]);
 // Köprü ayakları güvertenin altındadır, çarpışma listesinde yer almaz.
 for(const b of YELKOR_BRIDGES)for(const s of [-1,1])for(const k of [-.62,0,.62])L.push([b.cx+s*9.6,b.z+k*b.w,1.25]);
 for(let x=YELKOR_DOCK.cx+YELKOR_DOCK.inner+.35;x<YELKOR_DOCK.cx+YELKOR_DOCK.outer;x+=3.3)for(const s of [-1,1])if(su(x,YELKOR_DOCK.z+s*2.35))L.push([x,YELKOR_DOCK.z+s*2.35,.30]);
 return L}
function kdKanalKur(){
 const {w,h,en}=KD_KANAL,A=new Uint8Array(w*h*4),dz=SIZE/h,dx=en/w,L=kdKanalEngel();
 for(let j=0;j<h;j++){const z=-HALF+(j+.5)*dz,y=waterY(z),cx=riverX(z);for(let i=0;i<w;i++){const x=cx+((i+.5)/w-.5)*en,k=(j*w+i)*4;A[k]=clamp((y-H(x,z))/4*255,0,255);A[k+1]=0;A[k+2]=A[k+3]=128}}
 for(const [ox,oz,r] of L){const R=r*2.2+1.6,U=r*4.5+5;
  for(let j=Math.max(0,Math.floor((oz-R+HALF)/dz));j<=Math.min(h-1,(oz+U+HALF)/dz);j++){const z=-HALF+(j+.5)*dz,cx=riverX(z);
   for(let i=Math.max(0,Math.floor((ox-R*1.2-cx)/dx+w/2));i<=Math.min(w-1,(ox+R*1.2-cx)/dx+w/2);i++){
    const x=cx+((i+.5)/w-.5)*en,px=x-ox,pz=z-oz,d=Math.hypot(px,pz),k=(j*w+i)*4;
    // önde ve yanlarda sıkışan köpük, arkada V biçiminde açılan iz
    const cevre=Math.max(0,1-Math.max(0,d-r)/(R-r)),iz=pz>0?Math.max(0,1-Math.abs(Math.abs(px)-r*.75-pz*.16)/(.35+pz*.10))*(1-pz/U)*.75:0,f=Math.min(1,Math.max(cevre*cevre,iz));
    A[k+1]=Math.max(A[k+1],f*255);const q=cevre*Math.sign(px||1)*(pz<r?1:-.6);A[k+2]=clamp(A[k+2]+q*70,0,255)}}}
 const t=KD_KANAL.t=new THREE.DataTexture(A,w,h,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.needsUpdate=true;
 for(const m of waterMats)if(m.uniforms?.uKanal)m.uniforms.uKanal.value=t;KD_KANAL.n=L.length;return t}
{const old=buildPost;buildPost=function(){kdKanalKur();return old.apply(this,arguments)}}
function kdSuTick(){
 const a=kdAir;for(const m of waterMats){const U=m.uniforms;if(!U?.uGv)continue;U.uGok.value=kdGok.rt?.texture||null;U.uGv.value.copy(sunOff).normalize();
  U.uGun.value.copy(a.sun).multiplyScalar(a.day*1.05+a.dusk*.85);U.uGece.value=Math.min(1,a.night+.4*a.blue);U.uRain.value=Math.min(1,a.rain)}}
