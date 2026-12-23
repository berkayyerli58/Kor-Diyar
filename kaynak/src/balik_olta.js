/* =================== OLTA: MODEL, İKİ ELLE TUTUŞ, HAREKETLER, MİSİNA VE ŞAMANDIRA ===================
   Kendi oltamız: gövde, sargı, halka ve işlemeler kodla kurulur, dokusu tools/balik/doku.py ile üretilir.
   Hareket bütün sınıflarda aynı poz tablosundan gelir; eller iki eklemli çözümle oltanın sapına oturur.
   Aynı kod karşı oyuncuda ve Balıkçı Ustası'nda da çalışır (me yerine verilen oyuncuyu kullanır). */
const KD_OLTA=[ // gövde şeridi, gövde, sargı şeridi, sargı, metal, işleme, süs (0 yok, 1 iplik, 2 su, 3 ejder, 4 hükümdar), parıltı
 {g:0,gr:'#c9a158',s:3,sr:'#9a7a48',m:'#8d7446',k:'#b9a57e',su:0},
 {g:0,gr:'#b98a45',s:2,sr:'#7a4a28',m:'#a07c42',k:'#a78950',su:0},
 {g:1,gr:'#7a4c28',s:2,sr:'#8a5a34',m:'#cf7f45',k:'#cf7f45',su:0},
 {g:1,gr:'#86562c',s:2,sr:'#4a2e1c',m:'#c4923e',k:'#c4923e',su:1},
 {g:0,gr:'#d2ab66',s:3,sr:'#5c5d6a',m:'#e6ecf2',k:'#e6ecf2',su:1},
 {g:1,gr:'#5c3620',s:3,sr:'#2c62c4',m:'#dfe6ec',k:'#d3a850',su:1},
 {g:6,gr:'#27407a',s:3,sr:'#1b4478',m:'#c4daf0',k:'#58bcf0',su:2,p:[0x6fd0ff,.35,.35]},
 {g:6,gr:'#dbe4f6',s:3,sr:'#7e9ae0',m:'#f6f9ff',k:'#a4d4ff',su:2,p:[0xcfe6ff,.7,.55]},
 {g:6,gr:'#7e2212',s:2,sr:'#a8301a',m:'#ffcb48',k:'#ffcb48',su:3,p:[0xffcf6a,.7,.55]},
 {g:6,gr:'#16141c',s:2,sr:'#24222c',m:'#ffc742',k:'#ffc742',su:4,p:[0x3fe8d8,1,.8]}
];
let KD_OLTA_MAT=null;const KD_OLTA_GEO=new Map();
function kdOltaMat(){
 if(KD_OLTA_MAT)return KD_OLTA_MAT;const T=(n,srgb)=>{const t=lazyTex('assets/balik/'+n+'.webp');t.wrapS=THREE.RepeatWrapping;t.anisotropy=4;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t};
 const orm=T('olta_yuzey');return KD_OLTA_MAT=reg(new THREE.MeshStandardMaterial({map:T('olta_renk',1),normalMap:T('olta_kabar'),roughnessMap:orm,metalnessMap:orm,roughness:1,metalness:1,vertexColors:true,envMapIntensity:1.25}))}
/* ---- geometri: yerel +Y olta boyunca, 0 sağ elin tuttuğu yer; -Z suya bakan yüz ---- */
function kdOltaGeo(plus){
 if(KD_OLTA_GEO.has(plus))return KD_OLTA_GEO.get(plus);const D=KD_OLTA[plus],P_=[],N=[],U=[],C=[],I=[],col=new THREE.Color(),V=(x,y,z)=>new THREE.Vector3(x,y,z);
 // merkez çizgisi + yarıçap: her parça aynı fonksiyondan geçer
 function boru(L,r,strip,renk,rep,n=10,kap=true){col.set(renk);const m=L.length,b0=P_.length/3;let nx=V(1,0,0);
  for(let i=0;i<m;i++){const t=L[Math.min(m-1,i+1)].clone().sub(L[Math.max(0,i-1)]).normalize();nx.addScaledVector(t,-nx.dot(t));if(nx.lengthSq()<1e-6)nx.set(0,0,1).addScaledVector(t,-t.z);nx.normalize();const by=t.clone().cross(nx),R_=typeof r==='function'?r(i/(m-1)):r,R1=typeof r==='function'?(r(Math.min(1,(i+1)/(m-1)))-r(Math.max(0,(i-1)/(m-1)))):0,dl=L[Math.min(m-1,i+1)].distanceTo(L[Math.max(0,i-1)])||1;
   for(let k=0;k<=n;k++){const a=k/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a),d=nx.clone().multiplyScalar(c).addScaledVector(by,s),q=L[i].clone().addScaledVector(d,R_);P_.push(q.x,q.y,q.z);const nn=d.addScaledVector(t,-R1/dl).normalize();N.push(nn.x,nn.y,nn.z);U.push(i/(m-1)*rep,1-(strip+.06+.88*(k/n))/8);C.push(col.r,col.g,col.b)}}
  for(let i=0;i<m-1;i++)for(let k=0;k<n;k++){const a=b0+i*(n+1)+k,b=a+n+1;I.push(a,a+1,b,b,a+1,b+1)}
  if(kap)for(const e of [0,m-1]){const c=P_.length/3,q=L[e],t=L[e?m-1:1].clone().sub(L[e?m-2:0]).normalize().multiplyScalar(e?1:-1);P_.push(q.x,q.y,q.z);N.push(t.x,t.y,t.z);U.push(.5,1-(strip+.5)/8);C.push(col.r,col.g,col.b);const s=P_.length/3;for(let k=0;k<=n;k++){const j=(b0+e*(n+1)+k)*3;P_.push(P_[j],P_[j+1],P_[j+2]);N.push(t.x,t.y,t.z);U.push(.5,1-(strip+.5)/8);C.push(col.r,col.g,col.b)}for(let k=0;k<n;k++)e?I.push(c,s+k,s+k+1):I.push(c,s+k+1,s+k)}}
 const cizgi=(a,b,n)=>Array.from({length:n},(_,i)=>V(0,a+(b-a)*i/(n-1),0)),HL=1.5,KD=-.52,GR=y=>.021*Math.pow(Math.max(0,1-Math.max(0,(y-KD)/(HL*2.12))),.85)+.0035; // birim: metre, 3.2 m olta
 const TOP=2.68,bam=D.g===0;
 boru(cizgi(KD+.46,TOP,46),t=>{const y=KD+.46+(TOP-KD-.46)*t,b=(y*2.6)%1;return GR(y)*(1+(bam?.22*Math.exp(-(((b-.5)/.055)**2)):0))},D.g,D.gr,(TOP-KD)*1.1,10);
 // sap: dip topuzu, iki sargı, aralarda metal bilezik
 boru(cizgi(KD+.02,KD+.47,20),t=>.0265+.0022*Math.sin(t*Math.PI)+(D.s===2?.0008*Math.sin(t*90):0),D.s,D.sr,.42,12);
 boru([V(0,KD-.035,0),V(0,KD-.025,0),V(0,KD,0),V(0,KD+.02,0),V(0,KD+.035,0)],t=>[.012,.027,.033,.031,.027][Math.round(t*4)],4,D.m,.3,12);
 for(const [y,r,h] of [[KD+.47,.031,.030],[KD+.62,.0265,.018],[1.02,.0205,.050],[1.90,.0125,.040]])boru([V(0,y-h,0),V(0,y-h*.7,0),V(0,y,0),V(0,y+h*.7,0),V(0,y+h,0)],t=>r*[.86,1.08,1,1.08,.86][Math.round(t*4)],D.su?7:4,D.m,.5,12);
 // makara yerine geleneksel misina sarma çengelleri
 for(const y of [.17,.33])boru([V(0,y,-.018),V(0,y+(y<.2?-.012:.012),-.052),V(0,y+(y<.2?-.034:.034),-.062)],t=>.0052*(1-.4*t),4,D.m,.2,7);
 boru(Array.from({length:28},(_,i)=>{const a=i/27*Math.PI*6;return V(.004*Math.sin(a),.25+.082*Math.cos(a),-.045-.004*Math.cos(a*2))}),.0026,3,'#efeadb',1.5,5);
 // kılavuz halkalar: telkâri ayak, iplik bağı, halka
 const HA=[.62,1.10,1.52,1.88,2.18,2.42,2.60];for(let i=0;i<HA.length;i++){const y=HA[i],q=.024-.0026*i,g=GR(y);boru(Array.from({length:15},(_,k)=>{const a=k/14*Math.PI*2;return V(q*Math.cos(a),y,-g-q*1.12+q*Math.sin(a))}),.0033-.0002*i,4,D.m,.4,7,false);boru([V(0,y-.030,-g*.6),V(0,y-.014,-g-.003),V(0,y,-g-.004)],.0028,4,D.m,.1,6);boru(cizgi(y-.034,y-.006,5),g*1.16+.0012,3,D.k,.14,9)}
 boru([V(0,TOP-.012,0),V(0,TOP,0),V(0,TOP+.012,-.003)],t=>.0056-.001*t,4,D.m,.1,8);boru(Array.from({length:11},(_,k)=>{const a=k/10*Math.PI*2;return V(0,TOP+.020+.0095*Math.cos(a),-.004+.0095*Math.sin(a))}),.0022,4,D.m,.2,6,false);
 // işlemeler
 if(D.su===1||D.su===2){const n=D.su===2?2:1;for(let s=0;s<n;s++)boru(Array.from({length:70},(_,i)=>{const y=.02+.95*i/69,a=i*.42+s*Math.PI,g=GR(y)+.0018;return V(g*Math.cos(a),y,g*Math.sin(a))}),.0022,D.su===2?4:3,D.k,2,5)}
 if(D.su===2)for(let i=0;i<6;i++){const y=1.12+i*.06;boru(cizgi(y,y+.022,4),GR(y)*1.22,7,D.k,.12,10)}
 if(D.su>=3){ // gövdeye sarılan ejder: pullu beden, sırt dikenleri, başı, boynuzu, bıyığı
  const E=Array.from({length:120},(_,i)=>{const t=i/119,y=.98-1.02*t+.0,a=t*Math.PI*8.4+.3,g=GR(y)+.013*(1-.72*t);return V(g*Math.cos(a),y,g*Math.sin(a))});boru(E,t=>.0145*(1-.80*t)*(t<.06?.72+4.6*t:1),5,D.k,7,9);
  for(let i=6;i<104;i+=4){const p=E[i],o=V(p.x,0,p.z).normalize(),h=.020*(1-i/130);boru([p.clone().addScaledVector(o,.010),p.clone().addScaledVector(o,.012+h).add(V(0,h*.5,0))],t=>.0052*(1-.92*t),4,D.su===4?'#2fe0d0':D.m,.05,5)}
  const b=E[0],o=V(b.x,0,b.z).normalize(),y1=V(0,1,0),yn=o.clone().cross(y1);const Q=(a,c,d)=>b.clone().addScaledVector(o,a).addScaledVector(y1,c).addScaledVector(yn,d);
  boru([Q(0,-.012,0),Q(.006,.012,0),Q(.016,.034,0),Q(.024,.058,0),Q(.026,.076,0)],t=>[.013,.021,.0205,.0135,.0085][Math.round(t*4)],5,D.k,.5,10);boru([Q(-.002,.026,0),Q(.002,.050,0),Q(.004,.068,0)],t=>.009*(1-.45*t),5,D.k,.3,8);
  for(const s of [-1,1]){boru([Q(.010,.016,s*.010),Q(.022,.000,s*.020),Q(.020,-.030,s*.026),Q(.030,-.056,s*.024)],t=>.0052*(1-.85*t),4,D.m,.3,6);boru([Q(.030,.066,s*.006),Q(.046,.060,s*.022),Q(.046,.036,s*.036),Q(.056,.018,s*.040)],t=>.0021*(1-.6*t),4,D.m,.2,5);boru([Q(.027,.036,s*.013),Q(.030,.040,s*.0155)],.0045,4,D.su===4?'#40ffe8':'#ff4a28',.05,6)}
  for(let i=0;i<5;i++){const y=1.12+i*.075;boru(cizgi(y,y+.030,5),GR(y)*1.24,7,D.k,.16,11)}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeBoundingSphere();
 const o={g,HA:[...HA.map(y=>[0,y,-GR(y)-.024]),[0,TOP+.020,-.010]],top:TOP,dip:KD};KD_OLTA_GEO.set(plus,o);return o}
const kdOltaEgim=(o,y)=>{const s=Math.max(0,(y-.25)/(o.top-.25));return s*s*(1+.35*s)};
let KD_SAM_GEO=null;function kdSamGeo(){
 if(KD_SAM_GEO)return KD_SAM_GEO;const L=[],R_=(pr,c)=>{const g=new THREE.LatheGeometry(pr.map(([r,y])=>new THREE.Vector2(r,y)),14),k=new THREE.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));L.push(g)};
 R_([[0,.028],[.020,.026],[.035,.012],[.040,-.004]],'#d6311c');R_([[.040,-.004],[.038,-.022],[.028,-.044],[.014,-.062],[.007,-.074]],'#f4efe0');R_([[.041,-.001],[.0415,-.004],[.041,-.007]],'#1b1a1c');R_([[.007,-.072],[.004,-.120],[0,-.122]],'#2a2622');R_([[.0055,.026],[.0045,.085]],'#f2efe4');R_([[.0052,.085],[.0050,.115]],'#ffd21c');R_([[.0052,.115],[.0050,.145],[0,.147]],'#e8331a');
 return KD_SAM_GEO=mergeGeometries(L)}
let KD_KANCA_GEO=null;const kdKancaGeo=()=>KD_KANCA_GEO??=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0,.05,0],[0,.0,0],[.002,-.018,0],[.016,-.030,0],[.030,-.020,0],[.031,-.004,0]].map(v=>new THREE.Vector3(...v))),16,.0028,5);
const KD_SAM_M=reg(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.05,envMapIntensity:1})),KD_KANCA_M=reg(new THREE.MeshStandardMaterial({color:0xaab2ba,roughness:.3,metalness:.95})),KD_MIS_M=new THREE.LineBasicMaterial({color:0xf2f4f2,transparent:true,opacity:.72,depthWrite:false});
/* ---- su: halka, sıçrama damlası, köpük ---- */
const KD_SU={h:[],d:null,b:[],t:null};
function kdSuKur(){
 if(KD_SU.d)return;KD_SU.t=canvasTex(128,128,(x,w)=>{const g=x.createRadialGradient(64,64,30,64,64,63);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.62,'rgba(255,255,255,.10)');g.addColorStop(.80,'rgba(255,255,255,.95)');g.addColorStop(.88,'rgba(210,230,240,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,w)});
 const pg=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);for(let i=0;i<22;i++){const m=new THREE.Mesh(pg,new THREE.MeshBasicMaterial({map:KD_SU.t,transparent:true,depthWrite:false,opacity:0,color:0xdcecf2}));m.visible=false;m.renderOrder=5;scene.add(m);KD_SU.h.push({m,t:9,s:1,r:1,o:1})}
 KD_SU.d=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,5),reg(new THREE.MeshStandardMaterial({color:0xd8ecf4,roughness:.08,metalness:.1,transparent:true,opacity:.82,envMapIntensity:1.6})),90);KD_SU.d.frustumCulled=false;KD_SU.d.count=0;scene.add(KD_SU.d)}
function kdSuHalka(x,y,z,r=.8,s=1.1,o=.55,gec=0){kdSuKur();const h=KD_SU.h.find(q=>q.t>=q.s)||KD_SU.h[0];Object.assign(h,{t:-gec,s,r,o});h.m.position.set(x,y+.025,z)}
function kdSuSicra(x,y,z,g=1){kdSuKur();const n=Math.round(10+16*g);for(let i=0;i<n&&KD_SU.b.length<90;i++){const a=R(0,6.28),v=R(.3,1.3)*g;KD_SU.b.push({x:x+Math.cos(a)*.06,y:y+.03,z:z+Math.sin(a)*.06,vx:Math.cos(a)*v*.75,vy:R(1.4,3.1)*Math.sqrt(g),vz:Math.sin(a)*v*.75,r:R(.008,.022)*(.7+.4*g),su:y})}kdSuHalka(x,y,z,.7*g+.4,.9,.7);kdSuHalka(x,y,z,1.3*g+.5,1.5,.45,.18)}
function kdSuTik(dt){if(!KD_SU.d)return;for(const h of KD_SU.h){if(h.t>=h.s){if(h.m.visible)h.m.visible=false;continue}h.t+=dt;const k=h.t/h.s;h.m.visible=k>0;if(k>0){h.m.scale.setScalar(.12+h.r*2*(1-(1-k)**2));h.m.material.opacity=h.o*(1-k)**1.4}}
 const B=KD_SU.b,M=kdSuTik.m||=new THREE.Matrix4();for(let i=B.length-1;i>=0;i--){const b=B[i];b.vy-=9.8*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.y<b.su&&b.vy<0){if(b.r>.016)kdSuHalka(b.x,b.su,b.z,.12,.5,.35);B.splice(i,1)}}B.forEach((b,i)=>KD_SU.d.setMatrixAt(i,M.makeScale(b.r,b.r*(1+Math.min(1.2,Math.abs(b.vy)*.25)),b.r).setPosition(b.x,b.y,b.z)));KD_SU.d.count=B.length;if(B.length||KD_SU.son)KD_SU.d.instanceMatrix.needsUpdate=true;KD_SU.son=B.length}
/* ---- el çerçeveleri: kavrama noktası ve ekseni ele göre ---- */
function kdOltaEl(actor,yan){
 const root=actor.obj,s=yan<0?'Right':'Left',V=(x,y,z)=>new THREE.Vector3(x,y,z),b=n=>kdRigBone(root,s+n),hand=b('Hand'),upper=b('Arm'),elbow=b('ForeArm');if(!hand||!upper||!elbow)return null;
 let across,along,grip,par=null;const mid=b('HandMiddle1'),th=b('HandThumb1');
 if(actor.kavrama){const k=actor.kavrama[yan<0?'r':'l'],q=hand.getWorldQuaternion(new THREE.Quaternion()).invert(),w=root.getWorldQuaternion(new THREE.Quaternion()),don=v=>V(...v).applyQuaternion(w).applyQuaternion(q);across=don(k.g).normalize();along=don(k.d);grip=hand.worldToLocal(root.localToWorld(V(...k.c).multiplyScalar(actor.kavramaOlcek||1)))}
 else if(mid&&th){along=mid.position.clone().normalize();across=th.position.clone().sub(mid.position);const n=across.clone().addScaledVector(along,-across.dot(along)).normalize().cross(along);grip=mid.position.clone().multiplyScalar(.95).addScaledVector(n,.032*(yan<0?1:-1));par=['Middle','Thumb'].map(f=>[1,2,3].map(i=>b('Hand'+f+i)))}
 else if(P.cls==='spi'){along=V(0,1,0);across=V(-.73*-yan,0,.68);const n=V(-.73,0,.68).normalize().cross(along);n.x*=-yan;grip=V(0,8.9+1.4,-.65).addScaledVector(n,2.8)}
 else{along=V(0,1,0);across=KD_GRIP_ACROSS.clone().applyQuaternion(new THREE.Quaternion());across=V(0,1,0).applyQuaternion(KD_GRIP_ROT);across.x*=-yan;grip=KD_GRIP_POS.clone();grip.x*=-yan}
 across.normalize();along.addScaledVector(across,-along.dot(across)).normalize();const n=across.clone().cross(along).normalize(),cer=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(across,along,n)).invert();
 return {yan,hand,upper,elbow,across,along,n,grip,cer,par}}
// Parmak kemiği olmayan ellerde sol avuç da misafir şekille kapanır (sağ el oyunun kendi şeklini kullanır).
function kdOltaSolKavra(actor,el){if(el.par||actor.kavrama)return;const spi=P.cls==='spi',O=spi?new THREE.Vector3(0,8.9,-.65):KD_GRIP_ORIGIN.clone(),R_=spi?2.8:KD_GRIP_R,T=spi?1.4:KD_GRIP_T;O.x*=-1;
 const ax=el.across,al=el.along,nr=el.grip.clone().sub(O).addScaledVector(al,-T).multiplyScalar(-1).normalize();
 actor.obj.traverse(o=>{if(!o.isSkinnedMesh||o.userData.kdSolIdx!==undefined)return;const bi=o.skeleton.bones.indexOf(el.hand),g=o.geometry,p=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;if(bi<0||!p||!si||!sw)return;if(g.morphAttributes.position?.length&&!g.morphTargetsRelative)return;
  const to=o.skeleton.boneInverses[bi].clone().multiply(o.bindMatrix),back=to.clone().invert(),d=new Float32Array(p.count*3),v=new THREE.Vector3(),l=new THREE.Vector3();let c=0;
  for(let i=0;i<p.count;i++){let w=0;for(let k=0;k<4;k++)if(si.getComponent(i,k)===bi)w+=sw.getComponent(i,k);if(w<.55)continue;v.fromBufferAttribute(p,i);l.copy(v).applyMatrix4(to).sub(O);const a=l.dot(ax),t=l.dot(al),z=l.dot(nr),an=clamp((t-T)/R_,0,2.45),f=clamp((w-.55)/.35,0,1)*clamp((4.4-a)/1.4,0,1);if(an<.01||f<.01)continue;const q=Math.max(.65,R_+z);l.addScaledVector(al,(T+q*Math.sin(an)-t)*f).addScaledVector(nr,(-R_+q*Math.cos(an)-z)*f).add(O).applyMatrix4(back).sub(v);d.set([l.x,l.y,l.z],i*3);c++}
  if(c<30){o.userData.kdSolIdx=-1;return}const eski=o.morphTargetInfluences?.slice()||[],G=g.clone(),n=G.morphAttributes.position?.length||0;G.morphTargetsRelative=true;G.morphAttributes.position=[...(G.morphAttributes.position||[]),new THREE.BufferAttribute(d,3)];if(G.morphAttributes.normal)G.morphAttributes.normal=[...G.morphAttributes.normal,new THREE.BufferAttribute(new Float32Array(p.count*3),3)];o.geometry=G;o.updateMorphTargets();eski.forEach((x,i)=>o.morphTargetInfluences[i]=x);o.userData.kdSolIdx=n})}
function kdOltaKavraAc(actor,on){actor.obj.traverse(o=>{if(o.userData.kdSolIdx>=0&&o.morphTargetInfluences)o.morphTargetInfluences[o.userData.kdSolIdx]=on})}
function kdOltaParmak(r,el,sik=1){if(!el.par)return;const q=kdRigQuat(el.hand),s=el.yan<0?1:-1,nor=el.n.clone().multiplyScalar(s),dir=(a,n,t)=>el.across.clone().multiplyScalar(a).addScaledVector(nor,n).addScaledVector(el.along,t).normalize().applyQuaternion(q),bak=(b,d)=>{if(!b)return;kdRigSave(r.kat,b);const w=kdRigQuat(b);kdRigSetWorld(b,new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0).applyQuaternion(w),d).multiply(w))};
 [.45,1.98,3.20].forEach((a,i)=>{a*=sik;bak(el.par[0][i],dir(0,Math.sin(a),Math.cos(a)))});[[.18,.77,.52],[-.65,.32,.68],[-.86,-.20,.33]].forEach((v,i)=>bak(el.par[1][i],dir(...v)))}
/* ---- poz tablosu: konumlar karakter boyu birimidir; +x sol, +z ön ---- */
const OP=(o,a={})=>({g:[-.09,.545,.165],d:[-.14,.90,.41],l:-.15,sol:1,lf:[.20,.50,.10],eg:.02,don:0,yat:0,cok:.012,ky:0,ba:0,by:0,st:.0,B:.05,...a,...o});
const KD_OLTA_POZ={
 hazir:OP({}),yuru:OP({g:[-.150,.665,.085],d:[.10,.60,-.79],sol:0,eg:0,B:.03}),bekle:OP({g:[-.050,.560,.205],d:[.03,.47,.88],l:-.16,eg:.035,don:-.08,cok:.030,ba:.05,st:1,B:.07}),
 geri:{g:[-.150,.735,.030],d:[-.24,.70,-.67],eg:-.12,don:-.46,yat:.05,cok:.055,ky:-.035,ba:-.05,st:1,B:.10},tepe:{g:[-.120,.770,.130],d:[-.14,.98,.10],eg:.0,don:-.16,cok:.05,ky:.005,st:1,B:-.42},
 savur:{g:[-.055,.690,.290],d:[.0,.60,.80],eg:.15,don:.16,cok:.075,ky:.045,st:1,B:-.16},indi:{g:[-.050,.600,.290],d:[.02,.24,.97],eg:.13,don:.06,cok:.06,ky:.035,ba:.05,st:1,B:.22},
 vurdu:OP({g:[-.052,.555,.235],d:[.03,.33,.94],l:-.16,eg:.105,don:-.05,cok:.055,ky:.012,ba:.06,st:1,B:.30}),
 dal:OP({g:[-.052,.545,.255],d:[.03,.30,.95],l:-.16,eg:.135,cok:.070,ky:.02,st:1,B:.42}),cek:OP({g:[-.060,.615,.150],d:[-.05,.84,.54],l:-.16,eg:-.13,don:-.12,cok:.075,ky:-.045,ba:.10,st:1,B:.50}),
 kaldir:OP({g:[-.075,.700,.150],d:[-.05,.985,.10],l:-.16,eg:-.13,don:-.06,cok:.02,ky:-.02,ba:-.10,st:.8,B:.26}),goster:OP({g:[-.105,.640,.170],d:[-.10,.92,.38],l:-.15,eg:-.05,cok:.015,ba:-.04,st:.6,B:.14}),
 sevin:OP({g:[-.110,.645,.165],d:[-.13,.93,.34],sol:0,lf:[.235,.93,.10],eg:-.07,don:.12,cok:.012,ba:-.12,by:.06,st:.6,B:.10}),
 bosal:OP({g:[-.075,.690,.060],d:[-.08,.93,-.36],l:-.16,eg:-.21,don:-.10,cok:.045,ky:-.075,ba:-.06,st:1,B:-.30}),uzgun:OP({g:[-.080,.500,.195],d:[-.03,.62,.78],l:-.15,eg:.13,cok:.035,ba:.30,st:.6,B:.04})
};
const KD_OLTA_SAY=['l','sol','eg','don','yat','cok','ky','ba','by','st','B'];
const kdOltaAra=(a,b,k)=>{const o={};for(const n of KD_OLTA_SAY)o[n]=(a[n]??0)+((b[n]??a[n]??0)-(a[n]??0))*k;for(const n of ['g','d','lf'])o[n]=a[n].map((v,i)=>v+((b[n]||a[n])[i]-v)*k);return o};
function kdOltaKare(L,t){let i=1;while(i<L.length-1&&L[i][0]<t)i++;const a=L[i-1],b=L[i],v=clamp((t-a[0])/(b[0]-a[0]),0,1),e=b[2]==='h'?v*v*(1.8-.8*v):b[2]==='c'?1-(1-v)**2.4:v*v*(3-2*v);return kdOltaAra(a[1],b[1],e)}
const KD_OLTA_AT=1.30,KD_OLTA_BIRAK=.74,KD_OLTA_SUDA=1.24;
const kdOltaCekSure=g=>.85+1.75*g;
{const Z=KD_OLTA_POZ,b=Z.bekle,F=o=>({...b,...o});Z.K_at=[[0,b],[.12,F({d:[.03,.40,.91],eg:.06,cok:.045})],[.47,F(Z.geri)],[.57,F({...Z.geri,B:.16,cok:.065})],[.66,F(Z.tepe),'h'],[.76,F(Z.savur),'c'],[.92,F(Z.indi)],[1.30,b]]}
/* ---- kurma / sökme ---- */
function kdOltaKur(actor,plus){
 kdOltaSok(actor);const G=kdOltaGeo(plus),grp=new THREE.Group(),geo=G.g.clone(),mesh=new THREE.Mesh(geo,kdOltaMat());mesh.castShadow=Q.shadow!=='none';mesh.receiveShadow=true;mesh.frustumCulled=false;grp.name='kd_olta';grp.add(mesh);
 const R_=kdOltaEl(actor,-1),L_=kdOltaEl(actor,1);if(!R_||!L_)return null;if(!R_.par&&!actor.kavrama){if(P.cls==='spi'){kdPrepareSpiritGrip(actor.obj,R_.hand,new THREE.Vector3(-.73,0,.68).normalize(),R_.along,R_.n);kdSpiritGrip(actor.obj,true)}else{kdPrepareWarriorGrip(actor.obj,R_.hand);kdSetWarriorGrip(actor.obj,true)}}
 kdOltaSolKavra(actor,L_);const D=KD_OLTA[plus],N=30,lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));const line=new THREE.Line(lg,KD_MIS_M);line.frustumCulled=false;line.renderOrder=6;
 const sam=new THREE.Mesh(kdSamGeo(),KD_SAM_M),kan=new THREE.Mesh(kdKancaGeo(),KD_KANCA_M);sam.scale.setScalar(1.5);kan.scale.setScalar(1.35);sam.frustumCulled=kan.frustumCulled=false;sam.castShadow=true;scene.add(grp,line,sam,kan);
 let bas=0;const h=kdRigBone(actor.obj,'Head');if(h){actor.obj.updateMatrixWorld(true);bas=(h.getWorldPosition(new THREE.Vector3()).y-actor.obj.position.y)*1.135}
 const bone=n=>kdRigBone(actor.obj,n),o=actor.kdOlta={plus,G,grp,geo,mesh,line,sam,kan,R:R_,L:L_,boy:bas>.8?bas:2.1,kat:new Map(),st:'hazir',t:0,p:null,ub:0,bx:0,sB:9,uc:new THREE.Vector3(),e:null,ev:new THREE.Vector3(),hed:new THREE.Vector3(),taban:new Float32Array(G.g.attributes.position.array),govde:['Spine','Spine1','Spine2'].map(bone).filter(Boolean),hip:bone('Hips'),boyun:bone('Neck'),bas:h,ayak:['Left','Right'].map(s=>['UpLeg','Leg','Foot'].map(x=>bone(s+x))),n:0,ses:0,z:Math.random()*9};
 if(D.p&&Q.pr>.6){const n=[0,0,0,0,0,0,10,18,20,28][plus],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));const m=new THREE.PointsMaterial({color:D.p[0],size:.055*D.p[2],map:kdOltaIsik(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.75*D.p[1],toneMapped:false});o.par=new THREE.Points(g,m);o.par.frustumCulled=false;scene.add(o.par)}
 grp.scale.setScalar(o.boy*1.62/3.2);return o}
let KD_OLTA_IS=null;const kdOltaIsik=()=>KD_OLTA_IS??=canvasTex(32,32,(x)=>{const g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.35,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32)});
function kdOltaSok(actor){const o=actor?.kdOlta;if(!o)return;kdRigUndo(o.kat);for(const m of [o.grp,o.line,o.sam,o.kan,o.par,o.tut])m?.removeFromParent();o.geo.dispose();o.line.geometry.dispose();if(o.par){o.par.geometry.dispose();o.par.material.dispose()}if(o.tut)o.tut.material.dispose();kdOltaKavraAc(actor,0);if(!o.R.par&&!actor.kavrama)P.cls==='spi'?kdSpiritGrip(actor.obj,false):kdSetWarriorGrip(actor.obj,false);actor.kdOlta=null}
function kdOltaRestore(actor){const o=actor?.kdOlta;if(o?.kat.size)kdRigUndo(o.kat)}
/* ---- durum: 'at' x y z | 'bekle' x y z | 'vur' | 'cek' güç sonuç simge | 'bos' | 'hazir' ---- */
function kdOltaDurum(st,x,y,z,guc,sonuc,simge){const o=me?.kdOlta;if(!o)return;
 if(st==='bekle'&&['at','bekle'].includes(o.st)&&o.hed.distanceTo(new THREE.Vector3(x,y,z))<.5&&o.st!=='hazir')return; // hatırlatma: hareket baştan başlamaz
 o.st=st;o.t=0;o.ses=0;if(Number.isFinite(x))o.hed.set(x,y,z);o.guc=clamp(+guc||0,0,1);o.sonuc=sonuc?1:0;o.simge=typeof simge==='string'?simge:'';if(o.tut)o.tut.visible=false;if(st==='bekle'&&!o.e)o.e=o.hed.clone();if(st==='at')o.birak=null}
const kdOltaSes=(c,v=.7,r=1,p)=>{kdDepth++;try{playSnd(c,p?.x??P.x,p?.z??P.z,v,r)}finally{kdDepth--}};
const KV=()=>new THREE.Vector3();
function kdOltaPose(actor,dt){
 const o=actor?.kdOlta;if(!o)return;const an=actor.an?.cur?.getClip()?.name||'idle',Z=KD_OLTA_POZ,gizli=!!actor.kdPortrait||dead||an==='death'||actor.obj.visible===false;for(const m of [o.grp,o.line,o.sam,o.par])if(m)m.visible=!gizli;o.kan.visible=!gizli&&!o.suda;if(gizli){if(o.tut)o.tut.visible=false;return}
 dt=Math.min(dt,.1);o.t+=dt;o.z+=dt;const t=o.t,z=o.z,yurur=/run|walk|ride/.test(an)||moving&&actor===me,cls=P.cls,ak=cls==='spi'?.86:cls==='war'?1.05:1;let H_,hiz=cls==='spi'?13:18;
 /* 1. hedef poz */
 if(yurur&&!actor.balikci){H_=Z.yuru;if(o.st!=='hazir'){o.st='hazir';o.t=0}}
 else if(o.st==='at'){H_=kdOltaKare(Z.K_at,t);hiz=34;if(t>=KD_OLTA_AT){o.st='bekle';o.t=0}}
 else if(o.st==='bekle'){const n=Math.sin(z*1.55),w=Math.sin(z*.37),d=Math.max(0,Math.sin(z*.21-1))**6;H_=kdOltaAra(Z.bekle,{...Z.bekle,g:[-.050,.566,.202],d:[.05,.50,.86]},.5+.5*n);H_.yat=.022*w;H_.don+=.035*w;H_.cok+=.010*Math.abs(w);H_.eg+=.012*n;H_.l+=-.022*d;H_.ba+=.03*Math.sin(z*.5)+.05*d;H_.by=.05*w;hiz=8}
 else if(o.st==='vur'){const j=Math.max(0,Math.sin(t*15))*Math.exp(-((t%.9)*2.2));H_=kdOltaAra(Z.bekle,Z.vurdu,Math.min(1,t*5));H_.B+=.22*j;H_.d[1]-=.10*j;H_.eg+=.03*j;hiz=22}
 else if(o.st==='cek'){const S=kdOltaCekSure(o.guc),k=t/S,n=1+Math.round(o.guc*3),f=(k*n)%1;H_=k>=1?Z.cek:kdOltaKare([[0,Z.dal],[.30,Z.dal],[.80,Z.cek,'c'],[1,k*n>n-1?Z.cek:kdOltaAra(Z.cek,Z.dal,.65)]],f);H_=kdOltaAra(H_,H_,0);H_.B+=.34*o.guc+(.05+.06*o.guc)*Math.sin(t*(17+6*o.guc));H_.eg-=.07*o.guc;H_.cok+=.035*o.guc;H_.yat=.05*o.guc*Math.sin(t*3.1);H_.by=.16*o.guc*Math.sin(t*2.3);hiz=20;if(t>=S){o.st=o.sonuc?'tut':'kac';o.t=0;o.ses=0;o.bas0=(o.e||o.hed).clone()}}
 else if(o.st==='tut'){const L=o.guc>.55?2.7:2.0;H_=kdOltaKare([[0,Z.cek],[.34,Z.kaldir,'c'],[.72,Z.goster],[L*.52,Z.goster],[L*.66,Z.sevin,'c'],[L*.74,kdOltaAra(Z.sevin,Z.goster,.22)],[L*.82,Z.sevin],[L,Z.hazir]],t);hiz=18;if(t>=L){o.st='hazir';o.t=0}}
 else if(o.st==='kac'){H_=kdOltaKare([[0,Z.cek],[.13,Z.bosal,'c'],[.46,kdOltaAra(Z.bosal,Z.hazir,.45)],[.82,Z.uzgun],[1.35,Z.uzgun],[1.75,Z.hazir]],t);if(t>.72&&t<1.5)H_.by=.20*Math.sin((t-.72)*9)*Math.sin((t-.72)/.78*Math.PI);hiz=26;if(t>=1.75){o.st='hazir';o.t=0}}
 else if(o.st==='bos'){H_=kdOltaKare([[0,Z.bekle],[.30,Z.cek,'c'],[.60,Z.kaldir],[1.05,Z.hazir]],t);H_.B*=.35;hiz=20;if(t>=1.05){o.st='hazir';o.t=0}}
 else{const n=Math.sin(z*1.5),b=Math.max(0,Math.sin(z*.33))**8;H_=kdOltaAra(Z.hazir,{...Z.hazir,g:[-.090,.551,.165]},.5+.5*n);H_.ba=-.16*b;H_.by=-.10*b;H_.yat=.012*Math.sin(z*.41);hiz=10}
 if(ak!==1&&!yurur){H_.eg*=ak;H_.don*=ak;H_.B*=1+(1-ak)*.4}
 const k=o.p?1-Math.exp(-dt*hiz):1;o.p=o.p?kdOltaAra(o.p,H_,k):kdOltaAra(H_,H_,0);const p=o.p,U=o.boy*(actor.obj.scale?.y||1),rq=kdRigQuat(actor.obj),Q0=(x,y,zz)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,zz,'YXZ')),set=(b,q)=>{kdRigSave(o.kat,b);kdRigSetWorld(b,q)},cevir=(b,q)=>{if(b)set(b,rq.clone().multiply(q).multiply(rq.clone().invert()).multiply(kdRigQuat(b)))},yon=v=>KV().fromArray(v).applyQuaternion(rq);
 /* 2. gövde: kalça iner, ayaklar yerinde kalır */
 if(!yurur&&o.hip&&!mount){const fp=o.ayak.map(a=>a[2]&&[kdRigPoint(a[2]),kdRigQuat(a[2])]);kdRigSave(o.kat,o.hip);const w=kdRigPoint(o.hip).add(yon([.008*Math.sin(z*.37)*U,-p.cok*U,(p.ky-.4*p.eg*.10)*U]));o.hip.position.copy(o.hip.parent.worldToLocal(w));o.hip.updateWorldMatrix(false,true);cevir(o.hip,Q0(p.eg*.25,p.don*.30,p.yat*.5));
  o.ayak.forEach((a,i)=>{if(!a[0]||!a[1]||!a[2]||!fp[i])return;const s=i?-1:1,h=fp[i][0].add(yon([s*.022*p.st*U,0,(s>0?.062:-.058)*p.st*U]));if(typeof gY==='function'&&!actor.kdPortrait){const zemin=gY(h.x,h.z)-actor.obj.position.y;if(Math.abs(zemin)<.35)h.y+=zemin-(gY(fp[i][0].x-0,fp[i][0].z)-actor.obj.position.y)*0}kdSolveTwoBone(a[0],a[1],a[2],h,yon([s*.16,0,1]),set);set(a[2],rq.clone().multiply(Q0(0,s*.10*p.st,0)).multiply(rq.clone().invert()).multiply(fp[i][1]))})}
 const gv=yurur?.25:1;o.govde.forEach((b,i)=>cevir(b,Q0(p.eg*.33*gv,p.don*.27*gv,p.yat*.4*gv)));if(!yurur){cevir(o.boyun,Q0(p.ba*.4-p.eg*.3,p.by*.4-p.don*.35,-p.yat*.4));cevir(o.bas,Q0(p.ba*.6-p.eg*.4,p.by*.6-p.don*.35,-p.yat*.3))}
 /* 3. eller ve olta */
 const G0=actor.obj.getWorldPosition(KV()).add(yon(p.g).multiplyScalar(U)),d=yon(p.d).normalize(),kok=el=>{const s=el.hand.getWorldScale(KV()).x;return el.grip.clone().multiplyScalar(s)};
 const tut=(el,nok,ek,kutup)=>{const gr=kok(el);let q=null,hd=nok.clone();for(let i=0;i<3;i++){kdSolveTwoBone(el.upper,el.elbow,el.hand,hd,kutup,set);const f=kdRigPoint(el.hand).sub(kdRigPoint(el.elbow)).normalize(),a=f.addScaledVector(ek,-f.dot(ek));if(a.lengthSq()<.01)a.copy(yon([0,0,1])).addScaledVector(ek,-yon([0,0,1]).dot(ek));a.normalize();q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(ek,a,ek.clone().cross(a))).multiply(el.cer);hd=nok.clone().sub(gr.clone().applyQuaternion(q))}kdSolveTwoBone(el.upper,el.elbow,el.hand,hd,kutup,set);set(el.hand,q);return kdRigPoint(el.hand).add(gr.applyQuaternion(q))};
 const g=tut(o.R,G0,d,yon([-.85,-.55,-.42]));o.ucG=g;
 if(p.sol>.02){let yer=p.l*U*1.0;const so=kdRigPoint(o.L.upper),uz=(kdRigPoint(o.L.upper).distanceTo(kdRigPoint(o.L.elbow))+kdRigPoint(o.L.elbow).distanceTo(kdRigPoint(o.L.hand)))*.985;for(let i=0;i<7&&g.clone().addScaledVector(d,yer).distanceTo(so)>uz;i++)yer*=.78;const n=g.clone().addScaledVector(d,yer);if(p.sol<.98)n.lerp(actor.obj.getWorldPosition(KV()).add(yon(p.lf).multiplyScalar(U)),1-p.sol);tut(o.L,n,d,yon([.85,-.60,-.40]))}
 else if(!yurur)kdSolveTwoBone(o.L.upper,o.L.elbow,o.L.hand,actor.obj.getWorldPosition(KV()).add(yon(p.lf).multiplyScalar(U)),yon([.9,-.35,-.2]),set);
 kdOltaParmak(o,o.R);if(p.sol>.4||!yurur)kdOltaParmak(o,o.L);kdOltaKavraAc(actor,yurur?0:1);
 // olta ekseni: Y yön, -Z aşağı/öne bakar
 const zz=new THREE.Vector3(0,1,0).addScaledVector(d,-d.y);if(zz.lengthSq()<.02)zz.copy(yon([0,0,-1])).addScaledVector(d,-d.dot(yon([0,0,-1])));zz.normalize();if(yurur)zz.negate();const xx=d.clone().cross(zz).normalize();o.grp.position.copy(g);o.grp.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xx,d,zz));o.grp.updateMatrixWorld(true);const ol=o.grp.scale.x;
 /* 4. bükülme: yay gibi yaylanır, uçta en çok */
 const Bh=p.B;o.bv=(o.bv||0)+((Bh-o.ub)*260-(o.bv||0)*17)*Math.min(dt,.033);o.ub+=o.bv*Math.min(dt,.033);if(!Number.isFinite(o.ub))o.ub=o.bv=0;o.ub=clamp(o.ub,-.8,1.15);const B=o.ub*.78;
 let yanB=0;if(o.e){const v=o.e.clone().sub(o.uc).normalize();yanB=clamp(v.dot(xx),-1,1)*Math.abs(B)*.5}
 if(Math.abs(B-o.sB)>.003||Math.abs(yanB-o.bx)>.004){o.sB=B;o.bx=yanB;const a=o.geo.attributes.position.array,b=o.taban;for(let i=0;i<b.length;i+=3){const y=b[i+1];if(y<.26)continue;const s=kdOltaEgim(o.G,y);a[i]=b[i]+yanB*s;a[i+1]=y-(B*B+yanB*yanB)*.30*s*s*.9;a[i+2]=b[i+2]-B*s}o.geo.attributes.position.needsUpdate=true}
 const egri=([x,y,q])=>{const s=kdOltaEgim(o.G,y);return KV().set(x+yanB*s,y-(B*B+yanB*yanB)*.27*s*s,q-B*s).applyMatrix4(o.grp.matrixWorld)},uc=o.uc.copy(egri(o.G.HA.at(-1)));
 /* 5. şamandıra */
 const hd=o.hed;let gev=.05;o.suda=false;o.e??=uc.clone().add(new THREE.Vector3(0,-.5,0));
 const sark=(L,sert=1)=>{o.ev.y-=9.8*dt;o.ev.multiplyScalar(Math.exp(-dt*1.6*sert));o.e.addScaledVector(o.ev,dt);const v=o.e.clone().sub(uc),u=v.length()||1;if(u>L){v.multiplyScalar(1/u);const c=o.ev.dot(v);if(c>0)o.ev.addScaledVector(v,-c);o.e.copy(uc).addScaledVector(v,L+(u-L)*Math.exp(-dt*22))}if(o.ev.lengthSq()>400||!Number.isFinite(o.e.x)){o.e.copy(uc).y-=L;o.ev.set(0,0,0)}};
 const sesBir=(n,f)=>{if(o.ses<n){o.ses=n;f()}},yakin=actor===me;
 if(o.st==='at'){
  if(t>.40)sesBir(1,()=>kdOltaSes('olta_savur',.55,cls==='spi'?1.12:1));
  if(t<KD_OLTA_BIRAK)sark(.42*U);else{o.birak??=o.e.clone();sesBir(2,()=>kdOltaSes('olta_makara',.45));const v=clamp((t-KD_OLTA_BIRAK)/(KD_OLTA_SUDA-KD_OLTA_BIRAK),0,1);o.e.lerpVectors(o.birak,hd,v);o.e.y+=Math.sin(Math.PI*v)*(1.0+.10*o.birak.distanceTo(hd));o.ev.set(0,0,0);gev=.05+.06*v;if(v>=1){o.suda=true;o.e.copy(hd);sesBir(3,()=>{kdOltaSes('olta_suya',.8,1,hd);kdSuSicra(hd.x,hd.y,hd.z,.55)})}}}
 else if(o.st==='bekle'||o.st==='vur'){o.suda=true;const v=o.st==='vur',dal=v?-.10-.07*Math.max(0,Math.sin(t*15))*Math.exp(-((t%.9)*2)):0;o.e.set(hd.x+.05*Math.sin(z*.6),hd.y+.018*Math.sin(z*1.9)+dal,hd.z+.05*Math.cos(z*.47));gev=v?.035:.10;o.n-=dt;if(o.n<=0){o.n=v?.34:1.9;kdSuHalka(hd.x,hd.y,hd.z,v?.85:.38,v?.9:1.7,v?.6:.25);if(v&&Math.random()<.6)kdSuSicra(hd.x,hd.y,hd.z,.28)}if(v)sesBir(1,()=>{kdOltaSes('olta_vur',.95,1,hd);kdSuSicra(hd.x,hd.y,hd.z,.4)})}
 else if(o.st==='cek'){o.suda=true;const S=kdOltaCekSure(o.guc),v=clamp(t/S,0,1),kiyi=hd.clone().lerp(actor.obj.getWorldPosition(KV()).setY(hd.y),.42),zg=Math.sin(t*5.2)*(.25+.9*o.guc)*(1-v*.6);sesBir(1,()=>{kdOltaSes('olta_cek',.7,1,hd);if(o.guc>.3)kdOltaSes('olta_gergi',.45)});o.e.lerpVectors(hd,kiyi,v**1.6);const yv=xx.clone().setY(0).normalize();o.e.addScaledVector(yv,zg);o.e.y=hd.y-.10+.04*Math.sin(t*16);gev=.008;o.n-=dt;if(o.n<=0){o.n=.17;kdSuHalka(o.e.x,hd.y,o.e.z,.55+.5*o.guc,.8,.55);if(Math.random()<.5)kdSuSicra(o.e.x,hd.y,o.e.z,.35+.5*o.guc)}if(o.ses<2&&v>.55&&o.guc>.3)sesBir(2,()=>{kdOltaSes('olta_sicra',.6,1,o.e);kdOltaSes('olta_gergi',.4,1.1)})}
 else if(o.st==='tut'||o.st==='kac'||o.st==='bos'){const L=.40*U;if(t<.001+dt)o.bas0??=o.e.clone();sesBir(1,()=>{const s=o.st;if(s==='tut'){kdSuSicra(o.e.x,hd.y,o.e.z,.8+.6*o.guc);kdOltaSes(o.guc>.55?'olta_nadir':'olta_tuttu',.85)}else if(s==='kac'){kdSuSicra(o.e.x,hd.y,o.e.z,.6);kdOltaSes('olta_kacti',.75,1,o.e)}else{kdSuSicra(o.e.x,hd.y,o.e.z,.3);kdOltaSes('olta_cek',.4,1.2)}});
  if(t<.34){const v=t/.34,h=uc.clone();h.y-=L;o.e.lerpVectors(o.bas0||hd,h,v*v*(3-2*v));o.e.y+=Math.sin(Math.PI*v)*.5;o.ev.set(0,.6,0);if(o.st==='kac')gev=.16}else{o.bas0=null;sark(L,o.st==='tut'?2.4:1)}}
 else{o.bas0=null;sark((yurur?.30:.42)*U)}
 o.sam.position.copy(o.e);if(o.suda){o.sam.position.y+=.045*1.5;o.sam.rotation.set(.10*Math.sin(z*1.3),0,.10*Math.cos(z*1.1)+(o.st==='vur'?.35:0))}else{const v=uc.clone().sub(o.e).normalize();o.sam.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v);o.kan.position.copy(o.e).addScaledVector(v,-.30);o.kan.quaternion.copy(o.sam.quaternion)}
 if(o.st==='tut'&&o.simge){if(!o.tut){o.tut=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false}));o.tut.center.set(.86,.80);scene.add(o.tut)}const L=o.guc>.55?2.7:2.0;if(o.tutAd!==o.simge){o.tutAd=o.simge;const m=o.tut.material;m.map=kdOltaSimge(o.simge);m.needsUpdate=true}o.tut.visible=t>.06&&t<L-.12;const bal=!/^(cop|ist|yem|kor|dem|gum_|alt_|kri|batik|harita|balik_|upstone)/.test(o.simge);o.tut.center.set(bal?.86:.5,bal?.78:.95);o.tut.material.rotation=(bal?1.05:0)+.16*Math.sin(t*(t<1?24:9))*Math.exp(-t*.7);o.tut.scale.setScalar((.62+.75*o.guc)*(bal?1:.7));o.tut.position.copy(o.kan.position)}
 else if(o.tut)o.tut.visible=false;
 // misina: halkalardan geçer, uçtan şamandıraya doğal sarkar
 {const a=o.line.geometry.attributes.position,HA=o.G.HA;let i=0;const y=(v)=>a.setXYZ(i++,v.x,v.y,v.z);y(egri([0,.25,-.05]));for(const h of HA)y(egri(h));const n=a.count-i,b=o.e.clone();b.y+=o.suda?.18:.20;const L=uc.distanceTo(b),sg=o.suda||o.st==='at'?gev*L*(o.st==='bekle'?1+.12*Math.sin(z*.8):1):0;for(let j=1;j<=n;j++){const v=j/n,s=KV().lerpVectors(uc,b,v);s.y-=4*v*(1-v)*sg*(1.1-.2*v);if(o.suda&&s.y<hd.y+.01)s.y=hd.y+.01;y(s)}a.needsUpdate=true}
 if(o.par){const a=o.par.geometry.attributes.position,n=a.count,s4=KD_OLTA[o.plus].su;for(let i=0;i<n;i++){const f=(i/n+z*(s4===4?.10:.05))%1,y=.05+f*(o.G.top-.1),w=i*2.4+z*(s4===4?1.7:.8),r=(.030+.020*Math.sin(z*1.3+i))*(s4===4?1.6:1);const v=egri([r*Math.cos(w),y,r*Math.sin(w)]);a.setXYZ(i,v.x,v.y,v.z)}a.needsUpdate=true;o.par.material.opacity=.75*KD_OLTA[o.plus].p[1]*(.75+.25*Math.sin(z*2.1))}
}
const KD_OLTA_SIM=new Map();function kdOltaSimge(id){if(!KD_OLTA_SIM.has(id)){const t=lazyTex('assets/balik/i_'+id.replace(/[^a-z0-9_]/g,'')+'.webp');t.colorSpace=THREE.SRGBColorSpace;KD_OLTA_SIM.set(id,t)}return KD_OLTA_SIM.get(id)}
/* ---- silah yuvası: olta takılınca sınıf silahı elden kalkar ---- */
{const eski=updWeapon;updWeapon=function(){if(!me)return;const it=P.eq?.silah;
 if(it?.rod){const k='olta_'+(it.plus|0);if(wKey===k&&me.kdOlta)return;P.eq.silah=null;try{eski()}finally{P.eq.silah=it}if(auraWeapon)kdClearWeaponAura();kdOltaKur(me,clamp(it.plus|0,0,9));wKey=k;return}
 if(me.kdOlta){kdOltaSok(me);wKey='~'}return eski()}}
