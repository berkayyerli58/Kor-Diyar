/* =================== ŞAFAK SIRTI: başlangıç meydanı, güvenli alan, ilk giriş sinematiği, gece ışıkları ve sis (265) =================== */
const KD_ULU=[58.2,.6],KD_SAFAK_FENER=[[69.2,3.6],[69.2,12.4]];
const kdOdak=()=>kdKamSabit?.odak?kdKamSabit.p:P;
{const old=inSafe;inSafe=function(){return old()||navRegion(P.x,P.z)==='yelkor'&&!DGS.on&&Math.hypot(P.x-YELKOR_SAFAK.x,P.z-YELKOR_SAFAK.z)<YELKOR_SAFAK.guven}}
{const old=yelkorLandName;yelkorLandName=function(x,z){return Math.hypot(x-YELKOR_SAFAK.x,z-YELKOR_SAFAK.z)<YELKOR_SAFAK.guven?'Şafak Sırtı · Güvenli Bölge':old(x,z)}}

/* ---- arma: özgün altın bronz Kor Diyar işareti ---- */
function kdArmaCiz(c,S,kabart){
 const R=S/2,g=(a,b,d)=>{if(kabart)return d;const q=c.createLinearGradient(0,0,S,S);q.addColorStop(0,a);q.addColorStop(.45,b);q.addColorStop(1,a);return q},ALT=g('#b5853a','#f3cd7c','#fff'),KOY=kabart?'#3a3a3a':'#4c3a24';
 c.fillStyle=kabart?'#555':'#6a5232';c.fillRect(0,0,S,S);c.save();c.translate(R,R);
 const halka=(r,w,f)=>{c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,7);c.stroke()};
 halka(R*.955,R*.07,ALT);halka(R*.80,R*.20,KOY);halka(R*.675,R*.032,ALT);
 for(let i=0;i<48;i++){c.save();c.rotate(i/48*6.2832);c.fillStyle=ALT;c.fillRect(-R*.006,-R*.905,R*.012,R*.03);c.restore()}
 c.fillStyle=ALT;c.font='700 '+Math.round(R*.135)+'px KCinzel,Georgia,serif';c.textAlign='center';c.textBaseline='middle';
 const yaz=(t,a0,ters)=>{const ad=R*.128/(R*.80);[...t].forEach((h,i)=>{c.save();const a=a0+(i-(t.length-1)/2)*ad*(ters?-1:1);c.rotate(a);c.translate(0,ters?R*.80:-R*.80);c.fillText(h,0,0);c.restore()})};yaz('KOR DİYAR',0,false);yaz('YELKOR',0,true);
 for(const s of [-1,1]){c.save();c.rotate(s*1.5708);c.translate(0,-R*.80);c.rotate(.785);c.fillRect(-R*.035,-R*.035,R*.07,R*.07);c.restore()}
 // sekiz kollu güneş, içinde kor alevi ve dağ sırtı
 for(let i=0;i<8;i++){c.save();c.rotate(i*.7854);const L=i%2?.47:.635;c.beginPath();c.moveTo(0,-R*L);c.lineTo(R*.085,-R*.27);c.lineTo(0,-R*.20);c.lineTo(-R*.085,-R*.27);c.closePath();c.fillStyle=ALT;c.fill();c.beginPath();c.moveTo(0,-R*L);c.lineTo(R*.085,-R*.27);c.lineTo(0,-R*.20);c.closePath();c.fillStyle=kabart?'#8a8a8a':'#6d4c1d';c.fill();c.restore()}
 c.beginPath();c.arc(0,0,R*.30,0,7);c.fillStyle=KOY;c.fill();halka(R*.30,R*.028,ALT);
 c.fillStyle=ALT;c.beginPath();c.moveTo(0,-R*.235);c.bezierCurveTo(R*.02,-R*.12,R*.145,-R*.08,R*.115,R*.045);c.bezierCurveTo(R*.10,R*.11,R*.05,R*.13,0,R*.13);c.bezierCurveTo(-R*.05,R*.13,-R*.11,R*.11,-R*.12,R*.03);c.bezierCurveTo(-R*.125,-R*.03,-R*.07,-R*.06,-R*.06,-R*.125);c.bezierCurveTo(-R*.02,-R*.10,-R*.015,-R*.17,0,-R*.235);c.fill();
 c.fillStyle=KOY;c.beginPath();c.moveTo(R*.005,-R*.075);c.bezierCurveTo(R*.02,-R*.02,R*.06,0,R*.045,R*.055);c.bezierCurveTo(R*.03,R*.10,-R*.035,R*.10,-R*.045,R*.05);c.bezierCurveTo(-R*.05,R*.01,0,-R*.01,R*.005,-R*.075);c.fill();
 c.fillStyle=ALT;c.beginPath();c.moveTo(-R*.225,R*.185);c.lineTo(-R*.10,R*.135);c.lineTo(-R*.05,R*.165);c.lineTo(R*.045,R*.125);c.lineTo(R*.12,R*.16);c.lineTo(R*.215,R*.18);c.quadraticCurveTo(0,R*.31,-R*.225,R*.185);c.fill();
 c.restore();
 // aşınma
 let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<2600;i++){c.fillStyle=r()<.5?'rgba(0,0,0,.10)':'rgba(255,240,200,.07)';c.fillRect(r()*S,r()*S,1+r()*3,1+r()*2)}for(let i=0;i<60;i++){c.strokeStyle='rgba(20,14,8,.22)';c.lineWidth=.7+r();c.beginPath();const x=r()*S,y=r()*S,a=r()*6.3;c.moveTo(x,y);c.lineTo(x+Math.cos(a)*S*.09*r(),y+Math.sin(a)*S*.09*r());c.stroke()}}
/* ---- aşınmış doğal taş döşeme: halka halka, her taş ayrı boyda, aralarında çim payı ---- */
function kdSafakTaslar(){
 let s=4417;const r=(a=0,b=1)=>{s=(s*16807)%2147483647;return a+(b-a)*s/2147483647},K=YELKOR_SAFAK,p=[],u=[],c=[],I=[];let y0=K.h;
 const tas=(kose,h,ton)=>{// kose: dış çizgi (x,z); üst yüz hafif içeride, kenarı pahlı
  const m=kose.length,cx=kose.reduce((a,q)=>a+q[0],0)/m,cz=kose.reduce((a,q)=>a+q[1],0)/m,ex=r(-.018,.018),ez=r(-.018,.018),rot=r(0,6.28),co=Math.cos(rot),si=Math.sin(rot),ou=r(0,9),ov=r(0,9),
   ek=(x,y,z,k)=>{p.push(x,y,z);u.push((x*co-z*si)/1.9+ou,(x*si+z*co)/1.9+ov);c.push(ton[0]*k,ton[1]*k,ton[2]*k)},b=p.length/3;
  ek(cx,y0+h,cz,1);for(const [x,z] of kose){const X=cx+(x-cx)*.93,Z=cz+(z-cz)*.93;ek(X,y0+h+(X-cx)*ex+(Z-cz)*ez,Z,.97)}for(const [x,z] of kose)ek(x,y0+h-.028,z,.80);for(const [x,z] of kose)ek(x,y0-.12,z,.50);
  for(let i=0;i<m;i++){const j=(i+1)%m;I.push(b,b+1+j,b+1+i,b+1+i,b+1+j,b+1+m+i,b+1+j,b+1+m+j,b+1+m+i,b+1+m+i,b+1+m+j,b+1+2*m+i,b+1+m+j,b+1+2*m+j,b+1+2*m+i)}
  // Üst yüz yukarı baksın: çizgi yönü hangi taraftaysa ona göre çevrilir.
  const q=I.length-m*15,[ax,az]=kose[0],[bx,bz]=kose[1];if((ax-cx)*(bz-cz)-(az-cz)*(bx-cx)<0)for(let i=q;i<I.length;i+=3)[I[i+1],I[i+2]]=[I[i+2],I[i+1]]};
 const HAL=[2.04,2.86,3.66,4.46,5.2,5.86];
 for(let k=0;k<HAL.length-1;k++){const a=HAL[k],b=HAL[k+1],N=Math.round(6.2832*(a+b)/2/r(1.0,1.35)),kay=r(0,1),ac=Array.from({length:N},(_,i)=>(i+kay+r(-.17,.17))/N*6.2832);
  for(let i=0;i<N;i++){const t0=ac[i],t1=i+1<N?ac[i+1]:ac[0]+6.2832,q=.034/((a+b)/2);if(k===4&&r()<.20)continue;if(k===3&&r()<.03)continue;const L=[],e=()=>r(-.035,.035);for(let j=0;j<=3;j++){const t=lerp(t0+q,t1-q,j/3),R=a+.035+e();L.push([K.x+Math.cos(t)*R,K.z+Math.sin(t)*R])}for(let j=3;j>=0;j--){const t=lerp(t0+q,t1-q,j/3),R=b-.035+e()-(k===4?r(0,.30):0);L.push([K.x+Math.cos(t)*R,K.z+Math.sin(t)*R])}
   const g=r(.80,1.12),yo=k>2&&r()<.35?.86:1;tas(L,.045+r(0,.035)-(k===4?.012:0),[g*yo,g*(yo<1?.98:.985),g*(yo<1?.78:.95)])}}
 // Patikaya karışan basamak taşları
 for(const [x,z,b] of [[62.7,13.9,.62],[61.4,15.5,.5],[61.6,17.2,.56],[60,18.6,.52],[59.4,20.4,.46],[58,22,.5],[57.2,23.9,.42],[70.9,10.9,.48],[71.2,5.6,.42],[59.1,5.2,.5]]){const m=7+Math.floor(r()*3),L=Array.from({length:m},(_,i)=>{const t=i/m*6.2832,R=b*r(.80,1.12);return [x+Math.cos(t)*R*1.15,z+Math.sin(t)*R]});const o=y0;y0=H(x,z);tas(L,.035,[.92,.92,.84]);y0=o}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('uv1',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(I);const d=g.toNonIndexed();d.computeVertexNormals();return d}
function kdFenerGeo(){
 const L=(a,s=10)=>new THREE.LatheGeometry(a.map(([x,y])=>new THREE.Vector2(x,y)),s),k=(w,h,d,x,y,z,ry=0)=>{const g=new THREE.BoxGeometry(w,h,d,2,2,2);g.rotateY(ry);g.translate(x,y,z);return g},T=[];
 T.push(L([[0,-.4],[.60,-.4],[.60,.10],[.56,.16],[.46,.18],[.44,.26],[.30,.34],[.235,.46],[.215,.80],[.225,1.12],[.31,1.24],[.47,1.31],[.50,1.41],[.46,1.45],[0,1.45]],12));
 for(const a of [-1,1])for(const b of [-1,1])T.push(k(.115,.52,.115,a*.215,1.70,b*.215));T.push(k(.60,.07,.60,0,1.965,0));for(let i=0;i<4;i++)T.push((()=>{const g=k(.045,.44,.045,0,1.71,.235);g.rotateY(i*1.5708);return g})());
 const c=new THREE.CylinderGeometry(.10,.74,.36,6,3);const q=c.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i),R=Math.hypot(x,z);if(R>.35)q.setY(i,q.getY(i)+.16*((R-.35)/.4)**2)}c.translate(0,2.16,0);T.push(c);T.push(L([[0,2.30],[.13,2.32],[.10,2.40],[.155,2.50],[.12,2.61],[.03,2.70],[0,2.74]],10));
 const g=mergeGeometries(T.map(t=>{const n=t.index?t.toNonIndexed():t;for(const a of Object.keys(n.attributes))if(!['position','normal','uv'].includes(a))n.deleteAttribute(a);return n}));g.setAttribute('uv1',g.attributes.uv.clone());g.computeVertexNormals();return g}
let kdSafakAlev=null;
function kdSafakKur(){
 const K=YELKOR_SAFAK,tasM=pbr('mossy_rock',1,{mat:{roughness:.95,color:0xe9e5da,envMapIntensity:.8}});tasM.vertexColors=true;
 const d=new THREE.Mesh(kdSafakTaslar(),reg(tasM));d.name='Safak Sirti Meydani';d.receiveShadow=true;d.castShadow=false;scene.add(d);
 const S=Q.tex>1?1024:512,A=canvasT(S,S,(c,w)=>kdArmaCiz(c,w,0)),B=canvasT(S,S,(c,w)=>kdArmaCiz(c,w,1),false),am=reg(new THREE.MeshStandardMaterial({map:A,bumpMap:B,bumpScale:2.2,roughness:.42,metalness:.72,envMapIntensity:1.25}));
 const ag=new THREE.CylinderGeometry(1.97,2.02,.17,64),uv=ag.attributes.uv,ap=ag.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,.5+ap.getZ(i)/3.94,.5+ap.getX(i)/3.94);const a=new THREE.Mesh(ag,am);a.position.set(K.x,K.h+.005,K.z);a.receiveShadow=true;a.name='Kor Diyar Armasi';scene.add(a);
 const fm=reg(pbr('mossy_rock',1,{mat:{roughness:.95,color:0xc9c5b8}})),fg=kdFenerGeo();kdSafakAlev=new THREE.MeshBasicMaterial({color:0xffb45e,fog:true});
 for(const [x,z] of KD_SAFAK_FENER){const y=H(x,z),f=new THREE.Mesh(fg,fm);f.position.set(x,y-.03,z);f.rotation.y=.35;f.castShadow=f.receiveShadow=true;scene.add(f);const e=new THREE.Mesh(new THREE.BoxGeometry(.37,.40,.37),kdSafakAlev);e.position.set(x,y+1.69,z);e.rotation.y=.35;scene.add(e);COL.push({x,z,r:.62});
  const l=new THREE.PointLight(0xffa552,9,11,2);l.position.set(x-.3,y+1.9,z);scene.add(l);FIRES.push(l)}
 // köprü başlarında gece ışığı
 for(const b of YELKOR_BRIDGES)for(const e of [-1,1]){const l=new THREE.PointLight(0xffa552,8,13,2);l.position.set(b.cx+e*(b.half-1),7.6,b.z);scene.add(l);FIRES.push(l)}}
{const old=scatter;scatter=async function(){kdSafakKur();const r=await old.apply(this,arguments);
 try{const [k1,k2,e1,c1]=await Promise.all([modelLOD('rock_moss_set_01',[45,150]),modelLOD('rock_moss_set_02',[45,150]),modelLOD('fern_02',[34,80]),modelLOD('shrub_02',[34,80])]);
  // Meydanın kenarı: yosunlu kaya öbekleri, eğrelti ve çalı. Irmak yönü (doğu) alçak kalır.
  for(const [x,z,s,g] of [[60.2,.9,.95,0],[57.4,3.6,.6,1],[62.8,-.6,.55,1],[66.4,-.2,.7,0],[71.6,.9,.5,1],[73,3.4,.34,0],[73.4,12.6,.38,1],[71.4,15.2,.6,0],[67.6,16.9,.75,1],[64.9,16.4,.42,0],[57.2,11.2,.62,0],[56.2,8.4,.45,1]]){(g?k2:k1).add(M4(x,H(x,z)-.2*s,z,x*3+z,s));if(s>.5)COL.push({x,z,r:.8*s})}
  for(const [x,z,s] of [[59.2,3,.8],[61.4,-1.4,.9],[65,-1.4,.7],[72.6,1.9,.6],[72.8,14.2,.7],[69.4,17.2,.9],[56.4,10,.8],[58.6,13.6,.7],[63.4,17.6,.6]])e1.add(M4(x,H(x,z)-.05,z,x*7,s));
  for(const [x,z,s] of [[55.6,5.6,.7],[68.8,18.6,.75],[63.8,-2.6,.6]])c1.add(M4(x,H(x,z)-.05,z,x*5,s));kdKayaOturt(k1);kdKayaOturt(k2);for(const g of [e1,c1])g.finalize()}catch(e){console.warn('Şafak Sırtı kayaları',e)}return r}}

/* ---- gece: ateş böcekleri, fener haleleri; sabah: ırmak buğusu; çağlayan: su dumanı. Dört küçük nokta kümesi, tek malzeme ---- */
const KD_NOKTA={g:null};
function kdNoktaKur(){
 const F=[...KD_SAFAK_FENER.map(([x,z])=>[x,H(x,z)+1.75,z,1]),...LSRC.filter(l=>!l.userData.kdHearth).map(l=>[l.position.x,l.position.y,l.position.z,.8])],D=[],r=kdOrmanRast;
 for(const [z,n] of [[-186,16],[-170,16],[-150,26],[-141,20]])for(let i=0;i<n;i++)D.push([riverX(z)+(r()-.5)*19,waterY(z+4)+.3,z+(r()-.5)*5,r()]);
 {const K=YELKOR_KAYNAK;for(const b of [...K.bas.map(v=>v+3),K.L-2])for(let i=0;i<8;i++){const s=b+(r()-.5)*2,q=(r()-.5)*5;D.push([K.a[0]+(K.b[0]-K.a[0])/K.L*s-(K.b[1]-K.a[1])/K.L*q,yelkorKaynakY(clamp(s,0,K.L))+.2,K.a[1]+(K.b[1]-K.a[1])/K.L*s+(K.b[0]-K.a[0])/K.L*q,r()*.55])}}
 const kur=(L,tur,n)=>{const g=new THREE.BufferGeometry(),a=new Float32Array((L?L.length:n)*3),s=new Float32Array(L?L.length:n);if(L)L.forEach((q,i)=>{a.set(q.slice(0,3),i*3);s[i]=q[3]});else for(let i=0;i<n;i++)s[i]=r();g.setAttribute('position',new THREE.BufferAttribute(a,3));g.setAttribute('s',new THREE.BufferAttribute(s,1));
  const m=new THREE.ShaderMaterial({uniforms:{t:{value:0},g:{value:0},H:{value:innerHeight},r:{value:new THREE.Color(1,1,1)}},transparent:true,depthWrite:false,fog:false,toneMapped:false,blending:tur===2?THREE.NormalBlending:THREE.AdditiveBlending,
   vertexShader:`attribute float s;uniform float t,H;varying float a;varying float vs;void main(){vec3 p=position;vs=s;a=1.;float b=1.;
    ${tur===0?'p+=vec3(sin(t*.7+s*40.),sin(t*1.1+s*70.)*.45,cos(t*.6+s*55.))*.8;a=smoothstep(.1,.9,.5+.5*sin(t*(1.6+s*1.9)+s*60.));b=.34;':tur===1?'a=.86+.14*sin(t*7.+s*30.)*sin(t*3.1+position.x);b=2.9*s+.8;':'float k=fract(t*(.10+.07*s)+s*7.3);p+=vec3(sin(s*50.)*1.8*k,.4+k*(2.2+3.4*s),1.6*k);a=smoothstep(0.,.18,k)*(1.-smoothstep(.45,1.,k));b=2.4+4.6*k+2.*s;'}
    vec4 m=modelViewMatrix*vec4(p,1.);a*=${tur===2?'smoothstep(2.,9.,-m.z)*(1.-smoothstep(190.,300.,-m.z))':tur===1?'(1.-smoothstep(150.,330.,-m.z))':'(1.-smoothstep(20.,34.,-m.z))'};gl_Position=projectionMatrix*m;gl_PointSize=clamp(b*H*projectionMatrix[1][1]*.5/max(.5,-m.z),1.,${tur===2?'420.':'260.'});}`,
   fragmentShader:`uniform float g,t;uniform vec3 r;varying float a,vs;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
    void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;${tur===2?'float k=n(q*2.2+vs*30.)*.6+n(q*5.1-vs*17.+t*.2)*.4;gl_FragColor=vec4(r,g*a*(1.-d)*(1.-d)*smoothstep(.18,.75,k)*.60);':tur===1?'gl_FragColor=vec4(r*(exp(-d*7.)*.62+exp(-d*60.)*.5)*(1.-d)*g*a,1.);':'gl_FragColor=vec4(r*(exp(-d*9.)*.55+exp(-d*70.)*1.3)*g*a,1.);'}}`});
  const o=new THREE.Points(g,m);o.frustumCulled=false;o.renderOrder=6;scene.add(o);return o};
 KD_NOKTA.g={bocek:kur(null,0,Q.fxq?84:40),hale:kur(F,1),duman:kur(D,2)};KD_NOKTA.g.bocek.material.uniforms.r.value.setRGB(.86,1,.42);KD_NOKTA.g.hale.material.uniforms.r.value.setRGB(1,.62,.26)}
{const old=buildPost;buildPost=function(){const r=old.apply(this,arguments);return r}}
let kdBocekT=0;
function kdNoktaTick(dt){
 if(!KD_NOKTA.g){if(!LPOOL.length&&Q.lights)return;kdNoktaKur()}const G=KD_NOKTA.g,yel=kdHdYel(),a=kdAir,gece=Math.min(1,a.night+.6*a.blue);for(const k in G){const o=G[k],U=o.material.uniforms;U.t.value=now%3600;U.H.value=kdHd.h||renderer.domElement.height;o.visible=yel}
 if(!yel)return;const gb=Math.max(0,gece-.25)*1.33*(1-a.rain);G.bocek.visible=gb>.02;G.bocek.material.uniforms.g.value=gb;G.hale.visible=gece>.03||a.dusk>.4;G.hale.material.uniforms.g.value=Math.min(1,gece+.35*a.dusk);
 const L=.16+.84*a.day+.50*a.dusk;G.duman.material.uniforms.g.value=1;G.duman.material.uniforms.r.value.setRGB(.93*L,.96*L,.99*L).lerp(a.haze,.18);
 kdSafakAlev?.color.setRGB(1,.66,.32).multiplyScalar(.42+.75*Math.min(1,gece+.3*a.dusk));
 if(G.bocek.visible&&(kdBocekT-=dt)<=0){kdBocekT=.25;const p=G.bocek.geometry.attributes.position,o=kdOdak();let d=0;for(let i=0;i<p.count;i++){if(Math.hypot(p.getX(i)-o.x,p.getZ(i)-o.z)<27)continue;const q=Math.random()*6.283,R_=6+Math.sqrt(Math.random())*20,x=o.x+Math.cos(q)*R_,z=o.z+Math.sin(q)*R_,y=H(x,z);p.setXYZ(i,x,Math.hypot(x-VILLAGE.x,z-VILLAGE.z)<VILLAGE.r||y<waterY(z)-.5?-90:y+.4+Math.random()*1.5,z);d=1}if(d)p.needsUpdate=true}}

/* ---- çağlayan sesi: iki şelaleye uzaklıkla ---- */
{const old=tickAmb;tickAmb=function(dt){old(dt);if(!AC||!AMB.on||!AMB.g.water||DGS.on||navRegion(P.x,P.z)!=='yelkor')return;const K=YELKOR_KAYNAK,s=clamp(((P.x-K.a[0])*(K.b[0]-K.a[0])+(P.z-K.a[1])*(K.b[1]-K.a[1]))/K.L/K.L,0,1),d1=Math.hypot(P.x-lerp(K.a[0],K.b[0],s),P.z-lerp(K.a[1],K.b[1],s)),z=clamp(P.z,-198,-148),d2=Math.hypot(P.x-riverX(z),P.z-z),v=Math.max(clamp(1-d1/48,0,1)*.55,clamp(1-d2/85,0,1)*.85);if(v>0){const g=AMB.g.water.gain;g.value+=(Math.max(g.value,v*v*VOL.master*VOL.sfx)-g.value)*Math.min(1,dt*1.6)}}}

/* ---- yeni karakter burada doğar; ilk girişte bir kez kısa sinematik oynar ---- */
{const old=newChar;newChar=function(){const p=old.apply(this,arguments);if(p)p.safak=1;return p}}
{const old=enterWorld;enterWorld=async function(){const r=await old.apply(this,arguments);if(started&&P?.safak===1){P.safak=0;kdSafakBasla();save()}return r}}
function kdSafakBasla(){
 clearMoveState();P.x=YELKOR_SAFAK.x-.4;P.z=YELKOR_SAFAK.z;P.y=gY(P.x,P.z);face=Math.PI/2;if(me?.obj){me.obj.rotation.y=face;me.obj.position.set(P.x,P.y,P.z)}yaw=face+Math.PI;
 const koy=typeof atlasPoint==='function'&&atlasPoint('koy');if(koy)atlasWay=koy;log('Şafak Sırtı güvenli bölgedir. İlk görevin için patikadan kaleye in, meydanda Muhtar Tolun’u bul.','#f3d36a');
 kdSinemaBaslat()}
// [saniye, x, y, z, bakış x, y, z]; y mutlak yükseklik
const KD_SINEMA_YOL=[[0,182,3.1,104,176,3.6,40],[1.2,180,2.7,84,174,4.6,31],[2.3,177.5,4.6,62,171,6.4,25],[3.3,172,13.5,43,140,13,6],[4.3,159,25,27,92,33,8],[5.5,131,37,17,66,38.6,8],[6.7,100,42.4,12.5,64.6,39.2,8],[7.9,78.5,41.2,13.6,64.6,39.3,8],[8.8,69,41.4,18.4,64.6,39.5,8]];
const kdSinema={on:false,t:0,el:null,bek:0};
function kdSinemaBaslat(){
 if(kdSinema.on)return;const el=document.createElement('div');el.id='kd-sinema';el.innerHTML='<i class="ust"></i><i class="alt"></i><div class="y1"><b>KOR DİYAR</b></div><div class="y2"><b>YELKOR</b><span>Şafak Sırtı</span></div><div class="y3"><span>Her efsanenin bir başlangıcı vardır.</span></div><small>ESC · Geç</small>';document.body.append(el);
 Object.assign(kdSinema,{on:true,t:0,el,bek:26,fov:camera.fov});document.documentElement.classList.add('kd-sinemada');
 kdSinema.p??=new THREE.CatmullRomCurve3(KD_SINEMA_YOL.map(q=>new THREE.Vector3(q[1],q[2],q[3])),false,'centripetal');kdSinema.b??=new THREE.CatmullRomCurve3(KD_SINEMA_YOL.map(q=>new THREE.Vector3(q[4],q[5],q[6])),false,'centripetal')}
function kdSinemaBitir(){if(!kdSinema.on)return;kdSinema.on=false;kdKamSabit=null;camera.fov=kdSinema.fov;camera.updateProjectionMatrix();csm?.updateFrustums?.();document.documentElement.classList.remove('kd-sinemada');kdSinema.el?.remove();kdSinema.el=null;clearMoveState()}
for(const t of ['keydown','keyup','pointerdown','pointerup','mousedown','click','contextmenu','wheel','dblclick'])addEventListener(t,e=>{if(!kdSinema.on)return;e.stopImmediatePropagation();if(e.cancelable&&t!=='wheel')e.preventDefault();if(t==='keydown'&&(e.code==='Escape'||e.key==='Escape'))kdSinemaBitir()},{capture:true,passive:false});
function kdSinemaTick(dt){
 const s=kdSinema;if(!s.on)return;if(!started||dead){kdSinemaBitir();return}
 // Sahne hazır olmadan sayaç yürümez: gökyüzü haritası, ilk kareler ve yakın bitki örtüsü beklenir.
 if(s.bek>0&&(kdGok.rt||!kdHdYel()))s.bek--;else if(s.bek<=0)s.t+=Math.min(dt,.05);
 const Y=KD_SINEMA_YOL,n=Y.length-1,t=s.t;let i=0;while(i<n-1&&t>Y[i+1][0])i++;const f=clamp((t-Y[i][0])/(Y[i+1][0]-Y[i][0]),0,1),k=(i+f)/n,p=s.p.getPoint(k,s.v1??=new THREE.Vector3()),b=s.b.getPoint(k,s.v2??=new THREE.Vector3());
 let fov=lerp(58,46,sm(t/8));const g=sm((t-8.3)/1.7);
 if(g>0){// kahramanın çevresinden dolanıp oyun kamerasına oturur
  const c=camera.position,dx=c.x-P.x,dz=c.z-P.z,R=Math.hypot(dx,dz),a1=Math.atan2(dx,dz),qx=p.x-P.x,qz=p.z-P.z,a0=Math.atan2(qx,qz),d=Math.atan2(Math.sin(a1-a0),Math.cos(a1-a0)),a=a0+d*g,r=lerp(Math.hypot(qx,qz),R,g);p.set(P.x+Math.sin(a)*r,lerp(p.y,c.y,g),P.z+Math.cos(a)*r);
  camera.getWorldDirection(s.v3??=new THREE.Vector3());b.lerp(s.v3.multiplyScalar(R*1.05).add(c),g);fov=lerp(fov,s.fov,g)}
 const y=Math.max(gY(p.x,p.z),Math.abs(p.x-riverX(p.z))<30?waterY(p.z):-1e9)+(g>0?1.1:1.25);if(p.y<y)p.y=y;
 kdKamSabit={p:p.clone(),t:b.clone(),f:fov,odak:g<.4};
 const o=(a,b,c,d)=>clamp(Math.min((t-a)/(b-a),(d-t)/(d-c)),0,1),E=s.el;if(E){E.children[2].style.opacity=o(.5,1.5,3.1,3.9);E.children[3].style.opacity=o(4.1,4.9,6.4,7.1);E.children[4].style.opacity=o(7.2,8,9,9.8);E.children[0].style.transform=E.children[1].style.transform='scaleY('+(1-g).toFixed(3)+')'}
 if(t>=10)kdSinemaBitir()}
{const old=update;update=function(dt){old(dt);kdNoktaTick(dt);kdSinemaTick(dt);if(kdKamSabit)kdKamUygula();kdOrmanTick()}}
window.__safak={basla:()=>kdSafakBasla(),t:v=>{kdSinema.bek=0;kdSinema.t=v},on:()=>kdSinema.on,git:()=>{P.x=YELKOR_SAFAK.x-.4;P.z=YELKOR_SAFAK.z;P.y=gY(P.x,P.z)}};
