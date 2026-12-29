/* =================== TECRÜBE KÜRELERİ (258) ===================
   Alt çubuğa gömülü dört küre: her biri seviyenin dörtte biridir. Değer yalnız P.exp ve need() ile gelir; burada hiçbir şey kazanılmaz.
   Tek küçük tuval kullanılır ve yalnız doluluk ya da ışık değişirken çizilir; duran küre hiç iş yapmaz. */
const KD_ORB={w:132,h:58,ust:16,cap:27,ara:5,r:9.55,omur:.65,artis:.38};
const kdOrbDolu=f=>[0,1,2,3].map(i=>Math.max(0,Math.min(1,f*4-i)));
/* Saf durum: {f, isik[4], sev, dalga}. Küre yalnız doluluk yükselirken ve çeyrek geçilince parlar. */
function kdOrbAdim(o,v,dt){
 const f=v.fill,yeni=!o||o.kim!==v.identity;if(yeni)return {kim:v.identity,f,level:v.level,isik:[-1,-1,-1,-1],sev:-1,dalga:0,ses:0,degis:true};
 const s={kim:o.kim,f,level:v.level,isik:o.isik.map(t=>t<0?-1:t+dt>=KD_ORB.omur?-1:t+dt),sev:o.sev<0?-1:o.sev+dt>=1.05?-1:o.sev+dt,dalga:Math.max(0,o.dalga-dt),ses:0,degis:false};
 if(v.level>o.level){s.sev=0;s.isik=[-1,-1,-1,-1]}
 if(Math.abs(f-o.f)>1e-5){if(f>o.f)s.dalga=.45;const a=kdOrbDolu(o.f),b=kdOrbDolu(f);if(f>o.f&&s.sev<0)for(let i=0;i<4;i++)if(a[i]<.9999&&b[i]>=.9999&&!(i===3&&v.level<100&&f<.9999)){s.isik[i]=0;s.ses=1}}
 s.degis=s.f!==o.f||s.dalga>0||o.dalga>0||s.sev>=0||o.sev>=0||s.isik.some(t=>t>=0)||o.isik.some(t=>t>=0);return s}
let kdOrbS=null,kdOrbZ=0,kdOrbYaz='';const kdOrbC=$('#kdKure canvas'),kdOrbTip=$('#kdKureTip'),KD_ORB_IM=['altin','ust','isik'].map(k=>{const i=new Image();i.src='assets/ui/klasik/kure_'+k+'.webp';i.onload=()=>{kdOrbZ=0};return i});
function kdOrbCiz(s,t){
 const K=KD_ORB,[AL,US,IS]=KD_ORB_IM;if(!AL.naturalWidth||!US.naturalWidth)return false;const z=Math.min(4,Math.max(1,Math.ceil((typeof kdUi==='number'?kdUi:1)*(devicePixelRatio||1)*4)/4)),W=Math.round(K.w*z),H=Math.round(K.h*z);
 if(kdOrbC.width!==W||kdOrbC.height!==H){kdOrbC.width=W;kdOrbC.height=H}const c=kdOrbC.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.setTransform(W/K.w,0,0,H/K.h,0,0);c.imageSmoothingQuality='high';
 const D=kdOrbDolu(s.f),x0=(K.w-4*K.cap-3*K.ara)/2,cy=K.ust+21,bas=(a,b,q)=>{q=Math.max(0,Math.min(1,(q-a)/(b-a)));return q*q*(3-2*q)};
 for(let i=0;i<4;i++){
  const x=x0+i*(K.cap+K.ara),cx=x+K.cap/2,d=D[i],y=cy-K.cap/2;
  // seviye atlarken ışık soldan sağa yürür
  const q=s.sev>=0?s.sev-i*.09:s.isik[i],on=q>=0&&q<K.omur;
  if(d>.002){const tam=d>.999,yz=cy+K.r-2*K.r*d,a=tam?0:.35+1.1*Math.min(1,s.dalga/.45);
   c.save();c.beginPath();if(tam)c.arc(cx,cy,K.r+.6,0,7);else{c.moveTo(cx-K.r-1,cy+K.r+1);for(let k=0;k<=12;k++){const u=k/12;c.lineTo(cx-K.r-1+(2*K.r+2)*u,yz+a*(s.dalga>0?Math.sin(u*8+t*17+i)*.7+Math.sin(u*13-t*23)*.3:Math.sin(u*6+i*2)*.5))}c.lineTo(cx+K.r+1,cy+K.r+1);c.closePath()}c.clip();c.drawImage(AL,x,y,K.cap,K.cap);
   if(!tam){const g=c.createLinearGradient(0,yz-1,0,yz+5.5);g.addColorStop(0,'#fff1b0e0');g.addColorStop(.22,'#ffdb6890');g.addColorStop(1,'#f4bd3200');c.fillStyle=g;c.beginPath();c.arc(cx,cy,K.r,0,7);c.fill()}
   if(s.dalga>0){c.globalCompositeOperation='lighter';c.globalAlpha=.30*Math.sin(Math.min(1,s.dalga/.45)*Math.PI);c.drawImage(IS,cx-K.r,cy-K.r,2*K.r,2*K.r)}c.restore()}
  c.drawImage(US,x,y,K.cap,K.cap);
  if(on){c.save();c.globalCompositeOperation='lighter';const ic=bas(0,.10,q)*(1-bas(.12,.55,q)),don=bas(.10,.27,q),sn=1-bas(.45,.65,q);
   if(ic>0){c.globalAlpha=.85*ic;const r=K.r*(1.05+.35*ic);c.drawImage(IS,cx-r,cy-r,2*r,2*r)}
   if(q>.08){c.globalAlpha=.9*sn*bas(.08,.13,q)*(1-.65*bas(.27,.5,q));c.strokeStyle='#ffe2a0';c.lineWidth=1.1;c.lineCap='round';const a0=-2.4+don*6.28;for(let k=0;k<5;k++){c.globalAlpha*=.72;c.beginPath();c.arc(cx,cy,K.r+2.0,a0-k*.32-.34,a0-k*.32);c.stroke()}}
   if(q>.22){const u=(q-.22)/.43;for(let k=0;k<5;k++){const h=Math.sin((k+1)*12.9+i*7.7)*.5+.5,e=Math.max(0,Math.min(1,u*(1.1+.5*h))),px=cx+(k-2)*3.1+Math.sin(u*5+k*2)*1.3,py=cy-K.r*.7-e*(9+9*h),r=1.0+1.1*(1-e);c.globalAlpha=(1-e)*sn;c.drawImage(IS,px-r*1.6,py-r*1.6,r*3.2,r*3.2);c.fillStyle='#fff1b0';c.fillRect(px-.35,py-.35,.7,.7)}}
   c.restore()}
  else if(s.dalga>0&&d>0&&d<1){c.save();c.globalCompositeOperation='lighter';for(let k=0;k<3;k++){const u=(1-s.dalga/.45+k*.33)%1,yz=cy+K.r-2*K.r*d;c.globalAlpha=(1-u)*.8*Math.min(1,s.dalga*6);const px=cx+Math.sin(k*4.1+i)*K.r*.5,py=yz-u*4;if(py>cy-K.r)c.drawImage(IS,px-1.3,py-1.3,2.6,2.6)}c.restore()}
 }return true}
const kdOrbSayi=(e,n,max)=>{const f=max?100:Math.floor(Math.max(0,Math.min(1,e/Math.max(1,n)))*1e4)/100;return {oran:'%'+f.toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2}),kalan:max?0:Math.max(0,Math.ceil(n-e))}};
function kdOrbBilgi(){const n=need(P.lvl),max=P.lvl>=100,b=kdOrbSayi(P.exp,n,max),r=(a,v)=>'<div><dt>'+a+'</dt><dd>'+v+'</dd></div>';
 return '<b>TECRÜBE PUANI</b><p>Seviye '+P.lvl+(max?' · En yüksek seviye':'')+'</p><dl>'+(max?r('İlerleme','%100'):r('Mevcut EXP',fmtTR(Math.floor(P.exp)))+r('Gereken EXP',fmtTR(n))+r('Kalan EXP',fmtTR(b.kalan))+r('İlerleme',b.oran))+'</dl>'}
let kdOrbT=0;
function kdOrbTick(v,dt){
 kdOrbT=(kdOrbT+dt)%1000;const s=kdOrbS=kdOrbAdim(kdOrbS,v,dt),z=(typeof kdUi==='number'?kdUi:1)*(devicePixelRatio||1);
 if(s.degis||kdOrbZ!==z){if(kdOrbCiz(s,kdOrbT))kdOrbZ=z}
 if(s.ses)playSnd('ui_kure',undefined,undefined,.34);
 if(!kdOrbTip.hidden){const h=kdOrbBilgi();if(h!==kdOrbYaz)kdOrbTip.innerHTML=kdOrbYaz=h}
 const l='Seviye '+P.lvl+', tecrübe '+kdOrbSayi(P.exp,need(P.lvl),P.lvl>=100).oran+'. Karakter bilgileri (C)',b=kdOrbC.parentElement;if(b.kdL!==l){b.kdL=l;b.setAttribute('aria-label',l)}}
{const b=kdOrbC.parentElement,ac=()=>{if(!started)return;kdOrbTip.innerHTML=kdOrbYaz=kdOrbBilgi();kdOrbTip.hidden=false},kap=()=>{kdOrbTip.hidden=true};b.addEventListener('pointerenter',ac);b.addEventListener('pointerleave',kap);b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))ac()});b.addEventListener('blur',kap)}
window.__exp={durum:()=>kdOrbS,gerek:()=>need(P.lvl)};
