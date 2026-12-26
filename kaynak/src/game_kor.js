/* =================== KOR TAŞLARI: yontulmuş kaya, oyma yazıt, damar damar kor ===================
   Bütün biçimler kodla üretilir. Gövde düzlem kesikleriyle yontulur; yazıt ve çatlak tek dokudan okunur.
   Çatlaklar taşın canı azaldıkça açılır. Görünüm katmanıdır; can, ödül ve dalga kuralları değişmez. */
const kdKorU={t:{value:0}};
let KD_KOR_TILE=null;
// R: yazıt · G: çatlak kenarına uzaklık · B: gürültü. Döşenebilir 512 px doku.
function kdKorTile(){
 if(KD_KOR_TILE)return KD_KOR_TILE;
 const N=512,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true});let s=4117;const r=(a=0,b=1)=>{s=s*16807%2147483647;return a+(b-a)*s/2147483647};
 x.fillStyle='#000';x.fillRect(0,0,N,N);x.strokeStyle='#fff';x.lineCap='square';x.lineJoin='miter';
 // Kendi yazımız: dikme, çengel, çatal ve noktalardan kurulan 24 işaret.
 for(let q=0;q<4;q++)for(let k=0;k<6;k++){
  const cx=q*128+64,cy=k*(N/6)+N/12,h=27,w=19,p=(a,b)=>[cx+a*w,cy+b*h],L=(...P)=>{x.beginPath();P.forEach((v,i)=>i?x.lineTo(...p(...v)):x.moveTo(...p(...v)));x.stroke()};
  x.lineWidth=6.5;const t=(q*5+k*7)%8;L([t%2?-.55:0,-1],[t%2?-.55:0,1]);
  if(t===0)L([0,-.5],[.95,-1],[.95,.1]);if(t===1){L([-.55,-1],[.8,-.35],[-.55,.2]);L([-.1,.4],[.85,1])}if(t===2)L([-.9,-.2],[0,.35],[.9,-.2]);if(t===3){L([-.55,0],[.8,0],[.8,-.9]);L([.2,.5],[.8,1])}
  if(t===4){L([-.9,-1],[.9,-.2]);L([-.9,1],[.9,.2])}if(t===5)L([-.55,-1],[.85,-1],[.3,0],[.85,1]);if(t===6){L([-.9,.1],[-.9,-.7],[0,-.1],[.9,-.7],[.9,.1])}if(t===7){L([-.55,-.6],[.8,-1]);L([-.55,.1],[.8,-.3]);L([.8,.35],[.8,1])}
  x.lineWidth=3;if(k%2){x.beginPath();x.arc(cx+(t%2?14:-15),cy+30,3.2,0,7);x.stroke()}
 }
 const D=x.getImageData(0,0,N,N),d=D.data,G=7,P=[];for(let j=0;j<G;j++)for(let i=0;i<G;i++)P.push([(i+r(.12,.88))/G,(j+r(.12,.88))/G]);
 const wob=(u,v)=>.012*Math.sin(u*37.7+Math.sin(v*25.1)*2)+.007*Math.sin(v*81.7+u*50.3);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const u=i/N+wob(i/N,j/N),v=j/N+wob(j/N+.37,i/N),a=Math.floor(u*G),b=Math.floor(v*G);let f1=9,f2=9;
  for(let m=-1;m<=1;m++)for(let n=-1;n<=1;n++){const A=a+m,B=b+n,q=P[((B%G+G)%G)*G+(A%G+G)%G],dx=q[0]+Math.floor(A/G)-u,dy=q[1]+Math.floor(B/G)-v,e=Math.hypot(dx,dy);if(e<f1){f2=f1;f1=e}else if(e<f2)f2=e}
  const o=(j*N+i)*4,T=Math.PI*2/N;d[o+1]=Math.min(255,(f2-f1)*G*255);d[o+2]=128+42*Math.sin(i*T*3+2*Math.sin(j*T*2))+42*Math.sin(j*T*5+2.4*Math.sin(i*T*4+1))+30*Math.sin((i+j)*T*9);d[o+3]=255}
 x.putImageData(D,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;return KD_KOR_TILE=t;
}
/* ---- yontulmuş kaya ---- */
function kdKorRock({h,r,sides=6,taper=.42,twist=0,lean=0,seed=1,cuts=12,nu=46,nv=54,at=[0,0,0],rot=0,tip=.80,flat=1}){
 let s=seed*9176+13;const R=(a=0,b=1)=>{s=s*16807%2147483647;return a+(b-a)*s/2147483647},P=[],U=[],I=[],planes=[];
 for(let i=0;i<cuts;i++){const a=i*2.4+R(-.4,.4),y=R(.15,1),q=R(-.35,.55);const n=new THREE.Vector3(Math.cos(a)*Math.cos(q),Math.sin(q),Math.sin(a)*Math.cos(q)),w=r*(1-taper*y);planes.push([n,n.dot(new THREE.Vector3(Math.cos(a)*w*R(.72,.93),y*h,Math.sin(a)*w*R(.72,.93)))])}
 // Tepe: tek yana kırılmış, keskin.
 for(let i=0;i<4;i++){const a=R(0,6.28),n=new THREE.Vector3(Math.cos(a)*.72,R(.45,.95),Math.sin(a)*.72).normalize();planes.push([n,n.dot(new THREE.Vector3(0,h*(i?R(.90,1.02):R(tip,.93)),0))])}
 const v=new THREE.Vector3(),step=Math.PI*2/sides,per=Math.max(1,Math.round(r*Math.PI*2/2.1));
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
  const t=j/nv,a=i/nu*Math.PI*2,f=((a+twist*t+seed)%step+step)%step-step/2,poly=Math.cos(step/2)/Math.cos(f),R0=r*(1-taper*Math.pow(t,1.15))*(.18+.82*poly)*(1+.20*Math.pow(1-t,7));
  v.set(Math.cos(a)*R0,t*h-.35*(1-t),Math.sin(a)*R0*flat);
  for(const [n,d] of planes){const e=v.dot(n)-d;if(e>0)v.addScaledVector(n,-e*(.12+.88*Math.min(1,t/.42)))}
  const nz=(fbm(v.x*1.7+seed*3+20+v.z,v.y*1.4+v.z*1.7+9,3)-.5)*.17*r+(fbm(v.x*6+40+v.z*3,v.y*6+seed,2)-.5)*.045*r,l=Math.hypot(v.x,v.z)||1;v.x+=v.x/l*nz;v.z+=v.z/l*nz;v.x+=lean*v.y;
  const c=Math.cos(rot),q=Math.sin(rot),X=v.x*c+v.z*q,Z=-v.x*q+v.z*c;P.push(X+at[0],v.y+at[1],Z+at[2]);U.push(i/nu*per,v.y/2.1);
  if(i<nu&&j<nv){const k=j*(nu+1)+i;I.push(k,k+nu+1,k+1,k+1,k+nu+1,k+nu+2)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
 {const n=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu;for(const k of ['X','Y','Z']){const m=(n['get'+k](a)+n['get'+k](b))/2;n['set'+k](a,m);n['set'+k](b,m)}}}
 return g}
// Her taşın kendi görünüşü: boy, köşe sayısı, burulma, yan parçalar.
const KD_KOR_LOOK={ // numara: boy, yarıçap, köşe, burulma, tür
 8:[3.3,.92,5,.25,'dik'],1:[3.8,1.02,6,.35,'boynuz'],9:[4.0,1.04,4,.55,'dik'],2:[4.4,1.10,6,.15,'yarik'],10:[4.6,1.10,5,.8,'boynuz'],4:[4.9,1.20,7,.3,'tac'],11:[5.1,1.16,4,.35,'yarik'],3:[5.5,1.26,6,.6,'boynuz'],5:[6.0,1.34,5,.45,'tac'],6:[5.4,1.2,6,.7,'tac'],7:[5.6,1.22,5,.5,'yarik']};
const kdKorNo=t=>+(/^kor(\d+)/.exec(t)?.[1]||1),KD_KOR_GEO=new Map();
// Preserve the authored region colours and the collision envelope for each ID.
function kdMineral(type){
 const n=kdKorNo(type);
 return n===3||n===11?1:n===5?2:n===1||n===9?3:0;
}
function kdKorGeo(type){
 if(KD_KOR_GEO.has(type))return KD_KOR_GEO.get(type);
 const no=kdKorNo(type),v=/a$/.test(type)?1:/b$/.test(type)?2:0,[h0,r0,n,tw,kind0]=KD_KOR_LOOK[no]||KD_KOR_LOOK[1],h=h0*1.12,r=r0*1.32,family=kdMineral(type),kind=v===1?'yarik':v===2?'tac':kind0,sd=no*7+v*3,p=[],c=[];
 const small=(H,R,a,D,le,i)=>p.push(kdKorRock({h:H,r:R,sides:4+i%3,taper:.62,lean:le,seed:sd+i+5,cuts:6,nu:20,nv:18,at:[Math.cos(a)*D,-.1,Math.sin(a)*D],rot:-a}));
 if(family===3){
  // Two unequal pillars bend inward around an open mineral window.
  for(const sign of [-1,1])p.push(kdKorRock({h:h*(sign===1?.87:1),r:r*.49,sides:5,twist:sign*.28,lean:-sign*.055,seed:sd+(sign+1),at:[sign*r*.63,0,0],nu:30,nv:36}));
  p.push(kdKorRock({h:h*.23,r:r*.67,sides:6,flat:.68,seed:sd+24,at:[0,h*.68,0],nu:24,nv:14}));
 }else if(family===2){
  p.push(kdKorRock({h,r:r*.83,sides:6,taper:.19,twist:.08,lean:.045,seed:sd,cuts:7,tip:.77}));
  for(let i=0;i<4;i++)small(h*(.50+.055*i),r*.29,i*1.57+.2,r*.91,.16,i+31);
 }else if(family===1){
  p.push(kdKorRock({h,r,sides:7,taper:.34,twist:tw,seed:sd,cuts:19,flat:.91}));
  for(let i=0;i<3;i++)small(h*(.24+.09*i),r*.48,i*2.1,r*.87,.08,i+25);
 }else if(kind==='yarik'){p.push(kdKorRock({h,r:r*.74,sides:n,twist:tw,lean:-.055,seed:sd,flat:.86,at:[-r*.42,0,0]}),kdKorRock({h:h*.80,r:r*.60,sides:n,twist:-tw,lean:.13,seed:sd+1,flat:.9,at:[r*.52,0,.1]}))}
 else p.push(kdKorRock({h,r,sides:n,twist:tw,lean:.03*(no%3-1),seed:sd,flat:.84}));
 if(!family&&kind==='boynuz')for(let i=0;i<3;i++)small(h*(.46-.08*i),r*.42,.6+i*2.2,r*1.02,.22,i);
 if((!family&&kind==='tac')||family===2)for(let i=0;i<6;i++)small(h*(.30+.14*(i%2)),r*.34,i*1.047+.3,r*1.42,.30,i);
 for(let i=0;i<7;i++)small(.35+.3*(i*37%10)/10,.26+.12*(i%3),i*.93+1.1,r*(1.25+.5*(i%2)),.12*(i%2),i+10);
 const m=5;for(let i=0;i<m;i++){const a=i/m*6.283+no,D=r*(1.35+.35*(i%3)),y=h*.38+(i*.618%1)*(h*.6);c.push(kdKorRock({h:.42+.32*(i*29%10)/10,r:.13+.05*(i%3),sides:4,taper:.55,seed:sd+i+30,cuts:5,nu:10,nv:8,at:[Math.cos(a)*D,y,Math.sin(a)*D],rot:a}))}
 // Yazıt yalnız ana gövdede: yan ve uçan parçaların dokusu yazıtsız sütuna sığdırılır.
 const plain=g=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)%1.0001*.48);return g};p.slice(family===3||(!family&&kind==='yarik')?2:1).forEach(plain);
 p.slice(-7).forEach(g=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,-.02-u.getX(i))});// moloz: ışımaz
 c.forEach(plain);
 const out={body:mergeGeometries(p),orbit:mergeGeometries(c),h,r};p.forEach(g=>g.dispose());c.forEach(g=>g.dispose());KD_KOR_GEO.set(type,out);return out}
function kdKorMat(color,family=0){
 const col=new THREE.Color(color),u={kFamily:{value:family},kDmg:{value:0},kFlash:{value:0},kTile:{value:kdKorTile()},kT:kdKorU.t};
 const m=new THREE.MeshStandardMaterial({map:tex('cliff_side','diff',1,true),normalMap:tex('cliff_side','nor',1),roughness:[.62,.46,.32,.61][family],metalness:[.12,.08,.16,.24][family],color:[0x8f8b99,0x665956,0x648198,0xab9063][family],emissive:col,emissiveIntensity:1,envMapIntensity:1.15});m.normalScale.set(1.25,1.25);
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 kP;varying vec2 kUv;').replace('#include <begin_vertex>','#include <begin_vertex>\nkP=position;kUv=uv;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 kP;varying vec2 kUv;uniform sampler2D kTile;uniform float kFamily,kDmg,kFlash,kT;')
  .replace('#include <map_fragment>',`#include <map_fragment>
   vec3 kA=texture2D(kTile,kUv*vec2(.5,.5)).rgb,kB=texture2D(kTile,kUv*vec2(.31,.43)+.37).rgb;
   float kPan=smoothstep(.45,.75,kP.y)*(1.-smoothstep(4.6,5.6,kP.y));
   float kRune=smoothstep(.25,.7,kA.r)*kPan*step(.5,fract(floor(kUv.x*2.)*.5+.25));
   float kW=.018+.156*kDmg+.022*step(.5,kFamily),kL=(1.-smoothstep(kW*.24,kW,kB.g))*mix(.26,1.,smoothstep(.04,.8,kDmg)),kDeep=exp(-kB.g*7.)*(.12+kDmg);
   if(kFamily>1.5&&kFamily<2.5){
    float ice=smoothstep(.72,.97,kB.b+.11*sin(kP.y*17.+kA.b*2.));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.58,.68),ice*.48);
   }
   float kLum=dot(diffuseColor.rgb,vec3(.33));diffuseColor.rgb=mix(vec3(kLum),diffuseColor.rgb,.35)*(.50+.55*kB.b)*mix(1.,.30,max(kRune,kL));`)
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {vec3 kN=normalize(vNormal),kV=normalize(vViewPosition);float kF=pow(1.-clamp(abs(dot(kN,kV)),0.,1.),3.);
   float kS=.5+.5*sin(kP.y*1.9-kT*1.7+kB.b*4.),kPulse=.5+.5*sin(kT*2.3+kP.x*2.);
   float kE=kRune*(.38+.72*kS*kS)+kL*(.18+.32*kS+(.62+.40*kPulse)*kDmg)+kDeep*(.05+.34*kDmg)+kF*(.10+.22*kDmg)+exp(-max(0.,kP.y)*2.3)*.07;
   if(kFamily>.5)kE+=kL*(.56+.22*kPulse)+kDeep*.23;
   vec3 mineral=kFamily==1.?vec3(1.,.105,.012):kFamily==2.?vec3(.023,.65,1.):kFamily==3.?vec3(1.,.49,.065):emissive;
   vec3 kC=mix(mineral,mix(emissive,vec3(1.),.62),clamp(kRune*kS*.55+kL*kDmg*.30,0.,1.));
   totalEmissiveRadiance=kC*kE*1.45*step(0.,kUv.x)+mix(emissive,vec3(1.),.4)*kFlash*(.22+kF);}`)};
 m.customProgramCacheKey=()=>'kd-kor-1';m.userData.kor=u;return reg(m)}
{const old=buildStone;buildStone=function(c,type){
 if(!/^kor\d/.test(type||''))return old(c,type);
 const g=new THREE.Group(),geo=kdKorGeo(type),mat=kdKorMat(c.color,kdMineral(type)),body=new THREE.Mesh(geo.body,mat),orbit=new THREE.Mesh(geo.orbit,mat);body.castShadow=body.receiveShadow=true;orbit.castShadow=true;body.name='kd_kor_govde';
 g.add(body,orbit);const rune=new THREE.Mesh(new THREE.PlaneGeometry(.01,.01),new THREE.MeshBasicMaterial({transparent:true,opacity:0}));rune.visible=false;g.add(rune);
 g.userData={kdMineral:kdMineral(type),cr:orbit,rune,mat,mats:[mat],shape:'kor',body,kor:mat.userData.kor,h:geo.h,r:geo.r,kdPickBounds:[-geo.r*1.25,0,-geo.r*1.25,geo.r*1.25,geo.h,geo.r*1.25]};return g}}
/* ---- zemin: yanık krater ve dönen yazıt halkası · gökyüzüne uzanan ışık ---- */
const KD_KOR_GROUND_FS=`varying vec2 vP;uniform sampler2D kTile;uniform vec3 c;uniform float kT,d,f;
void main(){float r=length(vP)/6.4,a=atan(vP.y,vP.x);if(r>1.)discard;vec3 A=texture2D(kTile,vP*.105+.2).rgb;float burn=(1.-smoothstep(.30,.92,r+(A.b-.5)*.34));
 float w=.04+.08*d*(1.-r),L=(1.-smoothstep(w*.2,w,A.g))*(1.-smoothstep(.32+.4*d,.62+.36*d,r));
 float q=a/6.28318*3.+kT*.035,b=smoothstep(.585,.60,r)*(1.-smoothstep(.735,.75,r));float g=texture2D(kTile,vec2((r-.6)/.14*.21+.02,q)).r*b;
 float ring=exp(-pow((r-.585)/.0055,2.))+exp(-pow((r-.75)/.0055,2.))+.6*exp(-pow((r-.80)/.003,2.))*step(.5,fract(a*7.64-kT*.12));
 float p=.7+.3*sin(kT*2.+r*9.);float e=(g*.85+ring*.75)*p*(.55+.45*d)+L*(.30+.55*d);
 vec3 k=mix(vec3(.035,.026,.024),c*1.35,clamp(e,0.,1.))+c*L*d*.2;float al=max(burn*.80,clamp(e,0.,1.)*.92)*f;gl_FragColor=vec4(k,al);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const KD_KOR_BEAM_FS='varying vec2 vUv;uniform vec3 c;uniform float kT,f,d,family;void main(){float x=abs(vUv.x*2.-1.),y=vUv.y;float a=exp(-x*x*9.)*(1.-y)*(1.-y)*smoothstep(0.,.06,y);a*=.62+.38*sin(y*17.-kT*3.+x*3.);a+=exp(-x*x*90.)*pow(1.-y,3.)*.55;if(family==1.){vec2 q=vec2(vUv.x*11.,(y-kT*.071)*30.);q.x+=.32*sin(q.y+kT);float b=fract(sin(dot(floor(q),vec2(13.5,31.7)))*4593.);a+=step(.79,b)*exp(-dot(fract(q)-.5,fract(q)-.5)*135.)*(1.-smoothstep(.15,.38,y))*2.4;}if(family==2.)a+=exp(-x*x*2.8-y*12.)*(.75+.35*sin(x*8.+kT));gl_FragColor=vec4(mix(c,vec3(1.),exp(-x*x*120.)*.5),a*f*(.17+.34*d));}';
function kdKorGround(e,c){
 const u=e.obj.userData,P=[],V=[],I=[],n=56,m=9,H0=e.obj.position.y;
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const r=6.4*j/m,a=i/n*Math.PI*2,X=Math.cos(a)*r,Z=Math.sin(a)*r;P.push(X,H(e.x+X,e.z+Z)-H0+.09,Z);V.push(X,Z);if(i<n&&j<m){const k=j*(n+1)+i;I.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(V,2));g.setIndex(I);
 const U=()=>({family:{value:u.kdMineral||0},kT:kdKorU.t,kTile:{value:kdKorTile()},c:{value:new THREE.Color(c.color)},d:{value:0},f:{value:0}});
 u.korGround=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U(),vertexShader:'varying vec2 vP;void main(){vP=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:KD_KOR_GROUND_FS,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:THREE.DoubleSide}));u.korGround.renderOrder=1;
 u.korBeam=new THREE.Mesh(new THREE.PlaneGeometry(4.4,15),new THREE.ShaderMaterial({uniforms:U(),vertexShader:KD_FX_VS,fragmentShader:KD_KOR_BEAM_FS,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false}));u.korBeam.position.y=7.4;u.korBeam.renderOrder=5;
 e.obj.add(u.korGround,u.korBeam)}
{const old=kdKorVisual;kdKorVisual=function(e,c,dt,dist){
 const u=e.obj.userData;
 if(e.dead){kdKorHide(e);return}
 old(e,c,dt,dist);if(!u.body)return;
 const d=clamp(1-e.hp/e.maxhp,0,1);u.kor.kDmg.value+=(d-u.kor.kDmg.value)*Math.min(1,dt*5);u.kor.kFlash.value=Math.max(0,Math.min(1,(e.flash||0)*11));u.mat.emissiveIntensity=1;
 // Vurulunca taş titrer; doğarken yerden yükselir.
 const j=e.flash>0?.030:0;u.body.rotation.set(Math.sin(now*71)*j,0,Math.cos(now*83)*j);
 if(u.rise===undefined||u.wasDead){u.rise=u.wasDead?0:1;u.wasDead=false;if(!u.rise&&dist<60){ringFx(e.x,H(e.x,e.z)+.3,e.z,7,new THREE.Color(c.color).getHex(),1.1);playSnd('stonehit',e.x,e.z,.7,.7)}}
 if(u.rise<1)u.rise=Math.min(1,u.rise+dt/1.5);const k=u.rise*u.rise*(3-2*u.rise);u.body.position.y=(k-1)*(u.h+.6);u.cr.position.y=Math.sin(now*1.1+e.x)*.16+(k-1)*u.h;u.cr.scale.setScalar(k*(1+.22*d));u.cr.rotation.y+=dt*(.10+.7*d);
 if(dist>120){if(u.korGround)u.korGround.visible=u.korBeam.visible=false;return}
 if(!u.korGround)kdKorGround(e,c);u.korGround.visible=dist<80;u.korBeam.visible=true;
 u.korBeam.rotation.y=Math.atan2(camera.position.x-e.x,camera.position.z-e.z)-e.obj.rotation.y;const G=u.korGround.material.uniforms,B=u.korBeam.material.uniforms;G.d.value=B.d.value=u.kor.kDmg.value;G.f.value=clamp((80-dist)/20,0,1)*k;B.f.value=clamp((120-dist)/30,0,1)*k*(dead?.6:1)}}
{const old=removeEnt;removeEnt=function(e){const u=e.obj?.userData;if(u?.body){for(const m of [u.korGround,u.korBeam])if(m){m.removeFromParent();m.geometry.dispose();m.material.dispose()}u.korGround=u.korBeam=null;const i=csmMats.indexOf(u.mat);if(i>=0)csmMats.splice(i,1);u.mat.dispose();u.rune.geometry.dispose();u.rune.material.dispose()}return old(e)}}
/* Keep all attached visuals hidden on destruction, even when a debug or
   multiplayer shatter arrives outside the normal kill path. Loot is separate. */
function kdKorHide(e){
 const o=e.obj,u=o.userData;o.visible=false;
 for(const m of [u.korGround,u.korBeam,u.korMist,u.korWarning])if(m)m.visible=false;
}
/* ---- kırılış: gövdeden kopan kayalar, toz ve son parlama ---- */
let KD_KOR_CHIPS=null;const kdChips=()=>KD_KOR_CHIPS??=[1,2,3,4].map(i=>{const g=kdKorRock({h:.7,r:.34,sides:3+i,taper:.35,seed:60+i,cuts:7,nu:12,nv:9});g.translate(0,-.35,0);return g});
{const old=sealShatter;sealShatter=function(e){
 const u=e.obj.userData;if(!u.body)return old(e);kdKorHide(e);if(u.wasDead)return;u.wasDead=true;const co=typeof kdDepth==='number';if(co)kdDepth++;try{const c=cfgOf(e),col=new THREE.Color(c.color),hex=col.getHex(),G=kdChips(),y0=H(e.x,e.z),mat=kdKorMat(c.color);mat.userData.kor.kDmg.value=.6;mat.transparent=true;const n=Q.fxq===0?5:Q.fxq===1?8:12;let left=n;
 for(let i=0;i<n;i++){const m=new THREE.Mesh(G[i%4],mat),a=R(0,6.28),q=R(.1,1),s=R(.55,1.75)*(1.25-.5*q);m.position.set(e.x+Math.cos(a)*u.r*.6,y0+q*u.h,e.z+Math.sin(a)*u.r*.6);m.scale.setScalar(s);m.castShadow=false;
  const v=new THREE.Vector3(Math.cos(a)*R(1.6,4.8),R(1.4,5.5),Math.sin(a)*R(1.6,4.8)),w=[R(-7,7),R(-7,7),R(-7,7)];
  addFx(m,1.18,(f,k)=>{const dt=f.t-(f.prevT||0);f.prevT=f.t;m.position.addScaledVector(v,dt);v.y-=19*dt;const gy=H(m.position.x,m.position.z)+.16*s;if(m.position.y<gy){m.position.y=gy;v.x*=.45;v.z*=.45;v.y=Math.abs(v.y)*.28;w[0]*=.4;w[1]*=.4;w[2]*=.4}
   m.rotation.x+=w[0]*dt;m.rotation.y+=w[1]*dt;m.rotation.z+=w[2]*dt;if(k>.75)m.scale.setScalar(s*(1-(k-.75)/.25));if(i===0)mat.userData.kor.kDmg.value=Math.max(0,.6-k);if(k>=1&&--left===0){const q=csmMats.indexOf(mat);if(q>=0)csmMats.splice(q,1);mat.dispose()}})}
 if(typeof kdHitFx==='function'){kdHitFx('meteor',18,e.x,y0+1.3,e.z,0,.95)}
 lightBurst(e.x,y0+2,e.z,hex,17,.31);decal(e.x,e.z,TX.crack,0x1c1412,9,7,.8);if(d2(e)<26)kdImpactKick('rankPerfect');playSnd('shatter',e.x,e.z,1);playSnd('stonehit',e.x,e.z,.9,.6)}finally{if(co)kdDepth--}}}
{const old=update;update=function(dt){kdKorU.t.value+=dt;old(dt)}}
window.__korPlan=()=>{let h=0;const n=v=>h=(h*31+Math.round(v*100))|0;for(const s of HUNT_SLOTS){n(s.pos[0]);n(s.pos[1])}const a=h;h=0;for(const p of KD_KOR_PLAN.values()){n(p[0]);n(p[1])}for(const p of KD_BOSS_POS.values())if(p){n(p[0]);n(p[1])}return [qk,HUNT_SLOTS.length,a,KD_KOR_PLAN.size,h]};
window.__kor=(k=0)=>{const l=ents.filter(e=>e.korKey&&!(e.x>1150)).sort((a,b)=>cfgOf(a).lvl-cfgOf(b).lvl||a.korKey.localeCompare(b.korKey)),e=l[k];if(!e)return l.length;P.x=e.x+2.6;P.z=e.z-1.1;P.y=gY(P.x,P.z);yaw=.785;pitch=.24;distT=dist=10.5;return [e.korKey,cfgOf(e).name,cfgOf(e).lvl,l.length]};
window.__korCan=(k,f)=>{const e=ents.filter(e=>e.korKey&&d2(e)<14)[0];if(!e)return 'yok';if(f<=0){sealShatter(e);return 'kirildi'}e.hp=Math.round(e.maxhp*f);return e.hp};
window.__korSt=()=>{const e=ents.filter(e=>e.korKey).sort((a,b)=>d2(a)-d2(b))[0];return e&&[e.korKey,e.hp,e.dead,Math.atan2(e.x-P.x,e.z-P.z),Math.round(d2(e)*10)/10,!!e.obj.userData.wasDead,Math.round(e.rT)]};
window.__korSec=()=>{const e=ents.filter(e=>e.korKey&&!e.dead).sort((a,b)=>d2(a)-d2(b))[0];if(e)setTarget(e);return !!e};
/* ---- taş gövdesi katıdır: oyuncu ve binek içinden geçemez, yanından kayar ---- */
const kdKorSolid=e=>e.obj.userData.r*1.12+(mount?.95:.45);
function kdKorPush(){
 for(const e of ents){if(!e.korKey||e.dead||!e.obj.userData.body||Math.abs(e.x-P.x)>5||Math.abs(e.z-P.z)>5)continue;
  const r=kdKorSolid(e);if(CMD?.path&&CMD.k!=='attack'){const w=CMD.path[CMD.i];if(w&&Math.hypot(w[0]-e.x,w[1]-e.z)<r+.25){if(CMD.i<CMD.path.length-1)CMD.i++;else if(Math.hypot(P.x-e.x,P.z-e.z)<r+.4){cancelCmd()}}}
  let dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz);if(d>=r)continue;if(d<.05){dx=-Math.sin(face);dz=-Math.cos(face);d=1}
  dx/=d;dz/=d;const s=moving?(Math.sin(face)*dz-Math.cos(face)*dx>=0?1:-1)*.05:0,x=e.x+dx*r+dz*s,z=e.z+dz*r-dx*s;if(walkable(x,z)){P.x=x;P.z=z}}}
