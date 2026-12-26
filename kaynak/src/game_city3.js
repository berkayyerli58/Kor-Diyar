/* =================== YELKOR v3 — modüler mimari (örnek bölge) ===================
   Gerçek PBR dokular (taş, sıva, ahşap) + prosedürel kiremit albedo/normal + kapalı çatı hacmi (üst yüz, alt saçak, alın tahtası).
   Bileşenler: taş kaide + merdiven, taş kaideli sütunlar, kiriş halkası, kemer konsolları, kafesli pencere, çerçeveli kapı,
   balkon + korkuluk, çok katmanlı kavisli saçak, mahya + kıvrık uç süsleri, tabela. Yükleme anında bir kez üretilir,
   mergeStatic ile malzeme başına birleştirilir. */
// ---------- prosedürel kiremit (albedo + normal + pürüzlülük) ----------
function tileSet(base,dark,light){const S=512,C=10,R=8;const cw=S/C,rh=S/R;
 const height=(x,y)=>{const u=(x%cw)/cw,v=(y%rh)/rh;const barrel=Math.cos((u-.5)*Math.PI);const lap=v<.82?v/.82*.25:.25-(v-.82)/.18*.6;return barrel*.8+lap};
 const alb=document.createElement('canvas');alb.width=alb.height=S;const a=alb.getContext('2d');const nrm=document.createElement('canvas');nrm.width=nrm.height=S;const n=nrm.getContext('2d');
 const ai=a.createImageData(S,S),ni=n.createImageData(S,S);let seed=11;const rr=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 const tv=[];for(let i=0;i<C*R;i++)tv.push(.82+rr()*.3);const B=new THREE.Color(base),D=new THREE.Color(dark),L=new THREE.Color(light);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const h=height(x,y),hx=height(x+1,y)-height(x>0?x-1:S-1,y),hy=height(x,y+1)-height(x,y>0?y-1:S-1);
  const nx=-hx*6,ny=-hy*6,nz=1,l=Math.hypot(nx,ny,nz);const k=(y*S+x)*4;ni.data[k]=(nx/l*.5+.5)*255;ni.data[k+1]=(-ny/l*.5+.5)*255;ni.data[k+2]=(nz/l*.5+.5)*255;ni.data[k+3]=255;
  const ti=Math.floor(y/rh)*C+Math.floor(x/cw);const v=(y%rh)/rh;const shade=Math.max(0,h)*.55+.45;const grime=Math.max(0,Math.sin(x*.05+y*.013)*Math.sin(y*.07))*.25;
  const c=B.clone().lerp(L,Math.max(0,h-.4)*.6).lerp(D,(v>.8?.55:0)+grime);const m=tv[ti]*shade;ai.data[k]=Math.min(255,Math.pow(c.r,1/2.2)*255*m);ai.data[k+1]=Math.min(255,Math.pow(c.g,1/2.2)*255*m);ai.data[k+2]=Math.min(255,Math.pow(c.b,1/2.2)*255*m);ai.data[k+3]=255}
 a.putImageData(ai,0,0);n.putImageData(ni,0,0);
 for(let i=0;i<900;i++){a.fillStyle=`rgba(${rr()<.5?'40,45,30':'200,205,190'},${rr()*.08})`;a.fillRect(rr()*S,rr()*S,1+rr()*4,2+rr()*14)}
 const T=c=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;return t};const at=T(alb);at.colorSpace=THREE.SRGBColorSpace;return{map:at,normalMap:T(nrm)}}
function canvasT(w,h,draw,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
let AM=null;function aMats(){if(AM)return AM;
 const P=(id,col,o={})=>{const m=pbr(id,1,{mat:o});
  // Roofed beams and planks must not use the outdoor puddle mask.
  if(id==='hinoki_planks'||id==='medieval_wood')m.userData.kdDryTimber=true;
  if(col!=null)m.color=new THREE.Color(col);return reg(m)};
 const tG=tileSet(0x2f4a45,0x101816,0x6f8c84),tB=tileSet(0x2c3a52,0x0e1420,0x6a7c98),tD=tileSet(0x343839,0x151718,0x67665f);
 const TM=t=>reg(new THREE.MeshStandardMaterial({map:t.map,normalMap:t.normalMap,roughness:.62,metalness:.05,normalScale:new THREE.Vector2(1.4,1.4)}));
 const lattice=canvasT(256,256,(c,w,h)=>{c.fillStyle='#120c08';c.fillRect(0,0,w,h);c.strokeStyle='#704832';c.lineWidth=7;for(let i=0;i<=8;i++){c.beginPath();c.moveTo(i*32,0);c.lineTo(i*32,h);c.stroke();c.beginPath();c.moveTo(0,i*32);c.lineTo(w,i*32);c.stroke()}
  c.strokeStyle='#452e23';c.lineWidth=3;for(let i=0;i<8;i++)for(let j=0;j<8;j++){c.beginPath();c.arc(i*32+16,j*32+16,7,0,7);c.stroke()}});
 const fascia=canvasT(256,64,(c,w,h)=>{c.fillStyle='#3a1a12';c.fillRect(0,0,w,h);for(let i=0;i<8;i++){const x=i*32+16;const g=c.createRadialGradient(x,32,2,x,32,14);g.addColorStop(0,'#c49a48');g.addColorStop(.7,'#7a5a2a');g.addColorStop(1,'#2a1a10');c.fillStyle=g;c.beginPath();c.arc(x,32,13,0,7);c.fill()}});
 const rafter=canvasT(128,128,(c,w,h)=>{c.fillStyle='#2a1810';c.fillRect(0,0,w,h);for(let i=0;i<4;i++){const g=c.createLinearGradient(i*32,0,i*32+20,0);g.addColorStop(0,'#5a3020');g.addColorStop(.5,'#8a4a2e');g.addColorStop(1,'#4a2818');c.fillStyle=g;c.fillRect(i*32+6,0,20,h)}});
 const bronze=reg(new THREE.MeshStandardMaterial({color:0x997648,roughness:.42,metalness:.85,normalMap:tex('japanese_stone_wall','nor',1),normalScale:new THREE.Vector2(.25,.25)}));
 AM={stone:P('japanese_stone_wall',0xd8d4cc),stoneDark:P('japanese_stone_wall',0x8a8a88),granite:P('mossy_rock',0xb8b8b4),wallStone:P('japanese_stone_wall',0xcccac4),
  plaster:P('clay_plaster',0x9fb2bf,{roughness:.95}),plasterW:P('clay_plaster',0xe6e0d2,{roughness:.95}),red:P('medieval_wood',0xab5d46,{roughness:.55}),dark:P('hinoki_planks',0x5e4030),
  wood:P('medieval_wood',0xd0b090),plank:P('hinoki_planks',0xb89070),cob:P('cobblestone_floor_08',0xb0b0b0),
  tileG:TM(tG),tileB:TM(tB),tileD:TM(tD),bronze,gold:bronze,
  lattice:reg(new THREE.MeshStandardMaterial({map:lattice,roughness:.7})),fascia:reg(new THREE.MeshStandardMaterial({map:fascia,roughness:.6})),soffit:reg(new THREE.MeshStandardMaterial({map:rafter,roughness:.8})),
  cloth:P('hinoki_planks',0x7a2a20,{roughness:1}),iron:reg(new THREE.MeshStandardMaterial({color:0x3a3a3c,roughness:.5,metalness:.7}))};return AM}

// ---------- kapalı kavisli çatı: üst yüz + alt saçak yüzü + alın kuşağı (boşluk yok, çift yüz yok) ----------
function roofShell(w,d,rise,over,lift,hip=true){const W=w/2+over,D=d/2+over;const rl=hip?Math.max(0,W-D):W;const seg=16,st=9,th=.32;
 const top=[],tu=[],bot=[],bu=[],ti=[],bi=[];
 const faces=hip?[[[-W,D],[W,D],[-rl,0],[rl,0]],[[W,-D],[-W,-D],[rl,0],[-rl,0]],[[W,D],[W,-D],[rl,0],[rl,0]],[[-W,-D],[-W,D],[-rl,0],[-rl,0]]]
  :[[[-W,D],[W,D],[-W,0],[W,0]],[[W,-D],[-W,-D],[W,0],[-W,0]]];
 const edge=[];
 for(const [A,B,RA,RB] of faces){const b0=top.length/3;const len=Math.hypot(B[0]-A[0],B[1]-A[1]);
  for(let i=0;i<=seg;i++){const u=i/seg;const cor=hip?Math.pow(Math.abs(u-.5)*2,4):0;const endc=hip?0:Math.pow(Math.abs(u-.5)*2,6)*.5;
   for(let j=0;j<=st;j++){const t=j/st;const ex=A[0]+(B[0]-A[0])*u,ez=A[1]+(B[1]-A[1])*u,rx=RA[0]+(RB[0]-RA[0])*u,rz=RA[1]+(RB[1]-RA[1])*u;const x=ex+(rx-ex)*t,z=ez+(rz-ez)*t;
    const y=rise*Math.pow(t,1.7)+(lift*cor+endc)*Math.pow(1-t,2);top.push(x,y,z);tu.push(u*len/2.2,t*Math.hypot(rx-ex,rz-ez)/2.2);bot.push(x,y-th*(1-t*.6),z);bu.push(u*len/1.5,t*3);
    if(j===0)edge.push([x,y,z])}}
  for(let i=0;i<seg;i++)for(let j=0;j<st;j++){const a=b0+i*(st+1)+j,b=a+st+1;ti.push(a,a+1,b,b,a+1,b+1);bi.push(a,b,a+1,b,b+1,a+1)}}
 const mk=(p,u,ix)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g};
 const flip=g=>{const a=g.index.array;for(let i=0;i<a.length;i+=3){const t=a[i+1];a[i+1]=a[i+2];a[i+2]=t}g.index.needsUpdate=true;g.computeVertexNormals();return g};
 const avgN=g=>{const n=g.attributes.normal,p=g.attributes.position;let sy=0,so=0;for(let i=0;i<n.count;i+=7){sy+=n.getY(i);so+=n.getX(i)*p.getX(i)+n.getZ(i)*p.getZ(i)}return[sy,so]};
 // alın kuşağı: saçak kenarı boyunca üst ile alt arasını kapatır
 const fp=[],fu=[],fi=[];let acc=0;for(let i=0;i<edge.length;i++){const [x,y,z]=edge[i];if(i){acc+=Math.hypot(x-edge[i-1][0],z-edge[i-1][2])}fp.push(x,y+.02,z,x,y-th-.04,z);fu.push(acc/1.6,1,acc/1.6,0);
  if(i&&(i%(seg+1))!==0){const k=(i-1)*2;fi.push(k,k+1,k+2,k+2,k+1,k+3)}}
 const fg=mk(fp,fu,fi);if(avgN(fg)[1]<0)flip(fg);const tg=mk(top,tu,ti);if(avgN(tg)[0]<0)flip(tg);const bg=mk(bot,bu,bi);if(avgN(bg)[0]>0)flip(bg);
 return{top:tg,bot:bg,fascia:fg,rl,W,D}}
function curl(par,x,y,z,s,ry,M){const pts=[];for(let i=0;i<=14;i++){const t=i/14;const a=t*Math.PI*1.6;pts.push(new THREE.Vector3(-Math.cos(a)*.45*s*(1-t*.4)+.45*s,Math.sin(a)*.6*s*(1-t*.35)+t*.3*s,0))}
 const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.09*s,6,false);const m=mesh(g,M.bronze,x,y,z,ry,par);m.castShadow=false;return m}
function roof3(par,w,d,y,rise,over,lift,tileM,hip=true,ridgeDeco=true,gableW=w){const M=aMats();const R=roofShell(w,d,rise,over,lift,hip);
 mesh(R.top,tileM,0,y,0,0,par);mesh(R.bot,M.soffit,0,y,0,0,par);mesh(R.fascia,M.fascia,0,y,0,0,par);
 if(!hip&&gableW){for(const s of [-1,1]){const sh=new THREE.Shape();const n=10;sh.moveTo(-d/2,-.4);for(let i=0;i<=n;i++){const zz=-d/2+d*i/n;const t=1-Math.abs(zz)/R.D;sh.lineTo(zz,rise*Math.pow(t,1.7)-.08)}sh.lineTo(d/2,-.4);const eg=new THREE.ExtrudeGeometry(sh,{depth:.25,bevelEnabled:false});eg.translate(0,0,-.125);const uv=eg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/2,uv.getY(i)/2);const m=mesh(eg,M.plank,s*gableW/2,y,0,Math.PI/2,par)}}
 // mahya: kalın kiremit sırtı + uç kıvrımları
 const L=hip?R.rl*2+.5:R.W*2+.2;mesh(uvBox(L,.5,.62,1),M.tileD,0,y+rise+.18,0,0,par);mesh(uvBox(L+.1,.18,.3,1),M.stoneDark,0,y+rise+.5,0,0,par);
 if(ridgeDeco){for(const s of [-1,1])curl(par,s*(L/2),y+rise+.45,0,1.1,s>0?0:Math.PI,M);if(L>6)mesh(new THREE.SphereGeometry(.32,10,8),M.bronze,0,y+rise+.75,0,0,par)}
 // kalça sırtları (köşe kirişleri)
 if(hip)for(const sx of [-1,1])for(const sz of [-1,1]){const p0=new THREE.Vector3(sx*R.rl,y+rise+.12,0),p1=new THREE.Vector3(sx*R.W,y+lift+.12,sz*R.D);const c=new THREE.QuadraticBezierCurve3(p0,new THREE.Vector3((p0.x+p1.x)/2,y+rise*.32+.1,(p0.z+p1.z)/2),p1);
  const g=new THREE.TubeGeometry(c,10,.16,6,false);mesh(g,M.tileD,0,0,0,0,par);curl(par,p1.x,p1.y+.05,p1.z,.55,Math.atan2(sx,sz)-Math.PI/2,M)}
 return R}

// ---------- yapı bileşenleri ----------
function plinth(g,w,d,h,M,stairs=true){mesh(uvBox(w,h,d,2.5),M.stone,0,h/2-.4,0,0,g);mesh(uvBox(w+.3,.18,d+.3,2),M.stoneDark,0,h-.31,0,0,g);
 if(stairs){const n=Math.max(2,Math.round(h/.28));for(let i=0;i<n;i++){const sw=Math.min(w*.4,4.2);mesh(uvBox(sw,(i+1)*h/n,.42,1),M.stone,0,(i+1)*h/n/2-.4,d/2+.21+(n-1-i)*.42,0,g)}
  for(const s of [-1,1])mesh(uvBox(.35,h+.15,n*.42+.2,1),M.stoneDark,s*(Math.min(w*.4,4.2)/2+.18),h/2-.3,d/2+n*.21,0,g)}}
function pillar(g,x,z,y,h,M,r=.24,pm){mesh(new THREE.CylinderGeometry(r*1.6,r*1.8,.35,12),M.stoneDark,x,y+.17,z,0,g);mesh(new THREE.CylinderGeometry(r,r*1.06,h,14),pm||M.red,x,y+h/2+.3,z,0,g);
 mesh(uvBox(r*2.8,.26,r*2.8,1),M.dark,x,y+h+.38,z,0,g);
 // Alçak saçaklarda son kiriş kiremit düzlemini delmesin.
 const rise=(g.name==='Yelkor_storehouse'||g.name==='Yelkor_timber') ? .11 : .20;
 for(let k=0;k<3;k++)mesh(uvBox(r*2.4+k*.35,.18,r*2.4+k*.35,1),k%2?M.red:M.dark,x,y+h+.6+k*rise,z,0,g)}
function storey(g,w,d,y,h,M,o={}){const nx=Math.max(2,Math.round(w/3)),nz=Math.max(2,Math.round(d/3));const inset=.35;
 // duvar gövdesi (sütun hattının biraz içinde, tam kapalı kutu)
 mesh(uvBox(w-inset*2,h,d-inset*2,2.4),o.wallM||M.plaster,0,y+h/2+.3,0,0,g);
 mesh(uvBox(w-inset*2+.06,.5,d-inset*2+.06,1.5),M.stoneDark,0,y+.55,0,0,g);// duvar eteği
 const px=[],pz=[];for(let i=0;i<=nx;i++)px.push(-w/2+w*i/nx);for(let i=0;i<=nz;i++)pz.push(-d/2+d*i/nz);
 for(const x of px){pillar(g,x,d/2,y,h,M,.24,o.pm);pillar(g,x,-d/2,y,h,M,.24,o.pm)}for(const z of pz.slice(1,-1)){pillar(g,w/2,z,y,h,M,.24,o.pm);pillar(g,-w/2,z,y,h,M,.24,o.pm)}
 // kiriş halkası: alt kiriş + boyalı friz + üst kiriş
 for(const [yy,hh,mm,ex] of [[y+h+.1,.32,M.red,.25],[y+h+.42,.3,M.plaster,.1],[y+h+.7,.24,M.dark,.35]]){mesh(uvBox(w+ex*2,hh,.3,1.5),mm,0,yy+hh/2,d/2,0,g);mesh(uvBox(w+ex*2,hh,.3,1.5),mm,0,yy+hh/2,-d/2,0,g);mesh(uvBox(.3,hh,d+ex*2,1.5),mm,w/2,yy+hh/2,0,0,g);mesh(uvBox(.3,hh,d+ex*2,1.5),mm,-w/2,yy+hh/2,0,0,g)}
 // ön cephe: kapı ortada, diğer açıklıklarda kafesli pencere
 for(let i=0;i<nx;i++){const cx=(px[i]+px[i+1])/2,bw=px[i+1]-px[i]-.6;const front=d/2-inset+.02;
  if(o.door&&i===Math.floor(nx/2)){const dw=Math.min(bw,2.2),dh=Math.min(h-.5,2.9);mesh(uvBox(dw+.5,.25,.22,1),M.dark,cx,y+.3+dh+.12,front+.08,0,g);for(const s of [-1,1])mesh(uvBox(.22,dh,.22,1),M.dark,cx+s*(dw/2+.13),y+.3+dh/2,front+.08,0,g);
   const dr=mesh(uvBox(dw,dh,.08,1.2),M.plank,cx,y+.3+dh/2,front-.02,0,g);for(const s of [-1,1])for(let r=0;r<4;r++)mesh(new THREE.SphereGeometry(.05,6,4),M.bronze,cx+s*dw/4,y+.7+r*.6,front+.03,0,g);
   mesh(uvBox(dw+.8,.12,.9,1),M.stoneDark,cx,y+.28,front+.4,0,g)}
  else if(bw>1){const ww=Math.min(bw*.8,2.2),wh=Math.min(h*.45,1.6),wy=y+.3+h*.58;mesh(new THREE.PlaneGeometry(ww,wh),M.lattice,cx,wy,front+.03,0,g);
   mesh(uvBox(ww+.3,.14,.16,1),M.dark,cx,wy+wh/2+.07,front+.06,0,g);mesh(uvBox(ww+.4,.14,.3,1),M.dark,cx,wy-wh/2-.07,front+.1,0,g);for(const s of [-1,1])mesh(uvBox(.14,wh,.16,1),M.dark,cx+s*(ww/2+.07),wy,front+.06,0,g)}}
 // yan ve arka cephelerde pencereler
 for(const side of [-1,1])for(let i=0;i<nz;i++){const cz=(pz[i]+pz[i+1])/2,bw=pz[i+1]-pz[i]-.6;if(bw<1)continue;const ww=Math.min(bw*.7,1.8),wh=Math.min(h*.4,1.4),wy=y+.3+h*.58;const m=mesh(new THREE.PlaneGeometry(ww,wh),M.lattice,side*(w/2-inset+.03),wy,cz,side*Math.PI/2,g)}
 for(let i=0;i<nx;i++){const cx=(px[i]+px[i+1])/2,bw=px[i+1]-px[i]-.6;if(bw<1)continue;mesh(new THREE.PlaneGeometry(Math.min(bw*.7,1.8),Math.min(h*.4,1.4)),M.lattice,cx,y+.3+h*.58,-d/2+inset-.03,Math.PI,g)}
 return y+h+.94}
function balcony(g,w,d,y,M){mesh(uvBox(w+1.6,.25,d+1.6,2),M.plank,0,y,0,0,g);const ry=y+.12;const n=Math.round((w+1.6)/.9);
 for(const [L,zz,rot] of [[w+1.6,d/2+.8,0],[w+1.6,-d/2-.8,0]]){mesh(uvBox(L,.1,.1,1),M.red,0,ry+.95,zz,0,g);mesh(uvBox(L,.08,.08,1),M.red,0,ry+.45,zz,0,g);for(let i=0;i<=n;i++)mesh(uvBox(.1,.95,.1,1),M.red,-L/2+L*i/n,ry+.48,zz,0,g)}
 for(const xx of [w/2+.8,-w/2-.8]){mesh(uvBox(.1,.1,d+1.6,1),M.red,xx,ry+.95,0,0,g);mesh(uvBox(.08,.08,d+1.6,1),M.red,xx,ry+.45,0,0,g)}}
// One solid board, independent readable face(s), no intersecting wooden overlays.
function sign3(g,txt,y,z,col='#1c2a3e',two=false){
 const t=canvasT(768,192,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,col);gr.addColorStop(1,'#100c09');c.fillStyle=gr;c.fillRect(0,0,w,h);c.strokeStyle='#d8af65';c.lineWidth=8;c.strokeRect(9,9,w-18,h-18);c.strokeStyle='#79502a';c.lineWidth=3;c.strokeRect(20,20,w-40,h-40);
 c.fillStyle='#ffe3a0';c.font='bold 92px Georgia, serif';let fs=92;while(c.measureText(txt).width>w-72&&fs>36)c.font='bold '+(--fs)+'px Georgia, serif';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,w/2,h/2+2)});
 t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;
 const M=aMats(),sg=new THREE.Group();sg.position.set(0,y,z);g.add(sg);
 mesh(uvBox(4.8,1.3,.18,1),M.dark,0,0,0,0,sg);
 const mat=new THREE.MeshBasicMaterial({map:t,toneMapped:false});
 for(const side of two?[1,-1]:[1]){const face=new THREE.Mesh(new THREE.PlaneGeometry(4.68,1.17),mat);face.position.z=side*.145;face.rotation.y=side<0?Math.PI:0;sg.add(face)}
 return sg}
 
// ---------- yapı türleri ----------
function base3(x,z,ry){const g=new THREE.Group();g.position.set(x,H(x,z),z);g.rotation.y=ry;scene.add(g);return g}
function shop3(b,o){const M=aMats();const g=base3(b.x,b.z,b.ry);const w=o.w||b.w,d=o.d||b.d;const ph=o.ph||1.1;plinth(g,w+1.4,d+1.4,ph,M);
 let y=storey(g,w,d,ph-.3,o.h1||3.4,M,{door:1,wallM:o.wallM,pm:o.pm});
 if(o.floors>1){roof3(g,w,d,y-.05,1.1,1.5,.55,o.tile||M.tileG,true,false);balcony(g,w-1.2,d-1.2,y+.5,M);y=storey(g,w-1.2,d-1.2,y+.5,o.h2||2.9,M,{wallM:o.wallM,pm:o.pm})}
 if(o.floors>2){roof3(g,w-1.2,d-1.2,y-.05,1,1.3,.5,o.tile||M.tileG,true,false);y=storey(g,w-2.4,d-2.4,y+.4,2.6,M,{wallM:o.wallM});roof3(g,w-2.4,d-2.4,y-.05,o.rise||2.6,1.6,1,o.tile||M.tileG,true)}
 else roof3(g,o.floors>1?w-1.2:w,o.floors>1?d-1.2:d,y-.05,o.rise||Math.min(w,d)*.34,1.8,1.05,o.tile||M.tileG,o.hip!==false);
 if(o.sign)signPost(g,o.sign,Math.min(w/2-.6,4.1),d/2+3.8,o.signCol);
 COL.push({x:b.x,z:b.z,hw:(w+1.4)/2,hd:(d+1.4)/2,ry:b.ry});return g}
function temple3(x,z,ry){const M=aMats();const g=base3(x,z,ry);const w=16,d=11;
 // iki kademeli yüksek taş platform + geniş merdiven
 mesh(uvBox(w+8,1.2,d+8,3),M.stone,0,.2,0,0,g);mesh(uvBox(w+8.4,.2,d+8.4,2),M.stoneDark,0,.85,0,0,g);plinth(g,w+3,d+3,2.4,M,true);
 for(let i=0;i<4;i++)mesh(uvBox(8,(i+1)*.3,.5,1),M.stone,0,(i+1)*.15-.4+.8,d/2+4+(3-i)*.5,0,g);
 let y=storey(g,w,d,2.1,4.4,M,{door:1});roof3(g,w,d,y-.05,1.4,2.4,.8,M.tileG,true,false);
 y=storey(g,w-4,d-3,y+.8,3.2,M,{});roof3(g,w-4,d-3,y-.05,3.6,2.6,1.4,M.tileG,true,true);
 // retain the low incense bowls; remove roofed stone pillars in the approach.
 for(const side of [-1,1]){const cx=side*6,cz=d/2+7;mesh(new THREE.CylinderGeometry(.7,.5,.9,12),M.bronze,cx,1.25,cz,0,g);mesh(new THREE.CylinderGeometry(.12,.12,1,6),M.bronze,cx,1.9,cz,0,g)}
 signPost(g,'TAPINAK',5.2,d/2+6.2,'#3a1410');COL.push({x,z,hw:(w+8)/2,hd:(d+8)/2,ry});return g}
function forge3(b){const M=aMats();const g=base3(b.x,b.z,b.ry);const w=12,d=9;plinth(g,w+1,d+1,.6,M,false);
 // arka ve yan taş duvarlar, ön açık; ağır ahşap kolonlar
 mesh(uvBox(w,4,.6,2.4),M.stoneDark,0,2.3,-d/2+.3,0,g);for(const s of [-1,1])mesh(uvBox(.6,4,d*.55,2.4),M.stoneDark,s*(w/2-.3),2.3,-d*.2,0,g);
 for(const s of [-1,1])for(const zz of [d/2-.3,0])pillar(g,s*(w/2-.3),zz,.3,3.8,M,.3);
 for(const zz of [d/2-.3]){mesh(uvBox(w+.6,.4,.4,1.5),M.dark,0,4.55,zz,0,g)}mesh(uvBox(.4,.4,d,1.5),M.dark,w/2-.3,4.55,0,0,g);mesh(uvBox(.4,.4,d,1.5),M.dark,-w/2+.3,4.55,0,0,g);
 roof3(g,w,d,5,2.6,1.6,.9,M.tileD,true,true);
 // ocak + baca + örs + su teknesi + silah askısı
 const fx=-w/4,fz=-d/4;mesh(uvBox(2.8,1.4,2,1),M.stone,fx,1.3,fz,0,g);const ch=mesh(uvBox(1.3,6.5,1.3,1.5),M.stoneDark,fx,4.4,fz-.4,0,g);mesh(uvBox(1.6,.3,1.6,1),M.stone,fx,7.7,fz-.4,0,g);
 mesh(new THREE.BoxGeometry(1.9,.08,1.2),new THREE.MeshBasicMaterial({color:0xff6a20}),fx,2.04,fz+.2,0,g);
 mesh(uvBox(.5,.8,.5,1),M.dark,w/6,1,0,0,g);mesh(uvBox(1.1,.3,.5,1),M.iron,w/6,1.55,0,0,g);mesh(uvBox(1.6,.6,.8,1),M.plank,w/3,.9,d/4,0,g);
 mesh(uvBox(2.4,.12,.12,1),M.dark,w/4,2.5,-d/2+.7,0,g);for(let i=0;i<5;i++){const s=mesh(uvBox(.08,1.4,.04,1),M.iron,w/4-1+i*.5,2,-d/2+.75,0,g)}
 signPost(g,'DEMİRCİ',4.1,d/2+3.6,'#3a1a10');COL.push({x:b.x,z:b.z,hw:(w+1)/2,hd:(d+1)/2,ry:b.ry});
 const L=new THREE.PointLight(0xff7a2a,10,10,2);g.updateMatrixWorld(true);L.position.copy(new THREE.Vector3(fx,2.6,fz+.5).applyMatrix4(g.matrixWorld));scene.add(L);FIRES.push(L);return g}
function tower3(b){const M=aMats();const g=base3(b.x,b.z,0);mesh(uvBox(7,7,7,3),M.wallStone,0,3.1,0,0,g);mesh(uvBox(7.6,.4,7.6,2),M.stoneDark,0,6.8,0,0,g);
 for(let i=0;i<7;i++)for(const [xx,zz,r] of [[-3.3+i*1.1,3.6,0],[-3.3+i*1.1,-3.6,0],[3.6,-3.3+i*1.1,0],[-3.6,-3.3+i*1.1,0]])if(i%2===0)mesh(uvBox(.7,.7,.7,1),M.wallStone,xx,7.35,zz,0,g);
 const y=storey(g,5,5,6.9,3.2,M,{});roof3(g,5,5,y-.05,2.6,1.6,1.1,M.tileD,true,true);
 mesh(new THREE.PlaneGeometry(1.4,2.4),M.plank,0,1.5,3.52,0,g);COL.push({x:b.x,z:b.z,r:4.3});return g}
// Ağır taş ayak, geri çekilmiş örgü ve ayrı harpuşta blokları. Ek hacimler mevcut sur izi içindedir.
function kdWallBay(length,x,y,z,angle,index,M){
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=angle;scene.add(g);
 const body=uvBox(1.4,4.2,length+.5,3.18);
 const uv=body.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)+index*.377);
 mesh(body,M.wallStone,0,2.1,0,0,g);
 mesh(uvBox(1.62,1.18,length+.56,2.95),M.stoneDark,0,.59,0,0,g);
 mesh(uvBox(1.7,.16,length+.58,2.15),M.wallStone,0,1.24,0,0,g);
 mesh(uvBox(1.58,.22,length+.5,2.45),M.stoneDark,0,4.22,0,0,g);
 const n=Math.round(length/1.72)||1,step=(length+.6)/n;
 for(let k=0;k<n;k++){
  const tile=uvBox(1.8,.25,step-.024,2.1);
  const u=tile.attributes.uv;
  for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)+k*.23);
  mesh(tile,M.stoneDark,0,4.3,(k+.5-n/2)*step,0,g)
 }
}
function wall3(pts){const M=aMats();let acc=99;for(let i=0;i<pts.length-1;i++){const [x0,z0]=pts[i],[x1,z1]=pts[i+1];const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(x1-x0,z1-z0);const cx=(x0+x1)/2,cz=(z0+z1)/2;const y=Math.min(H(x0,z0),H(x1,z1))-.5;
  kdWallBay(L,cx,y,cz,a,i,M);
  const r=new THREE.Group();r.position.set(cx,y+4.4,cz);r.rotation.y=a+Math.PI/2;scene.add(r);roof3(r,L+.6,.6,0,.55,.55,0,M.tileD,false,false,0);
  const n=Math.max(1,Math.round(L/1.8));for(let k=0;k<n;k++){const u=(k+.5)/n;COL.push({x:x0+(x1-x0)*u,z:z0+(z1-z0)*u,r:1.05})}
  acc+=L;if(acc>13){acc=0;const tg=base3(x0,z0,a);mesh(uvBox(2.4,5.6,2.4,2.5),M.wallStone,0,2.3,0,0,tg);mesh(uvBox(2.8,.3,2.8,2),M.stoneDark,0,5.2,0,0,tg);const rr=new THREE.Group();rr.position.y=5.3;tg.add(rr);roof3(rr,2.2,2.2,0,1.2,.7,.5,M.tileD,true,false);COL.push({x:x0,z:z0,r:1.7})}}}
function house3(b,i){const M=aMats();const g=base3(b.x,b.z,b.ry);const w=b.w,d=b.d;plinth(g,w+1,d+1,.7,M);
 const y=storey(g,w,d,.4,3.2,M,{door:1,wallM:i%2?M.plasterW:M.plaster});roof3(g,w,d,y-.05,w*.3,1.6,.95,i%3===1?M.tileB:M.tileG,i%2===0,true);
 COL.push({x:b.x,z:b.z,hw:(w+1)/2,hd:(d+1)/2,ry:b.ry});return g}

const KD_YELKOR_DECOR={};
async function kdLoadYelkorDecor(){
 await Promise.all(['pavilion','lantern','moon','hall','jade','spring'].map(async id=>{
  if(KD_YELKOR_DECOR[id])return;
  try{
   const {geo,mat,box}=kdMeshyGeometry(await kdLoadMeshy('yelkor_'+id));
   const material=mat.clone();
   if(['hall','moon','jade','pavilion'].includes(id)){
    material.roughness=Math.max(material.roughness,.84);material.metalness=Math.min(material.metalness,.08);
    material.color.multiply(new THREE.Color(id==='hall'?0xe2d6c8:0xe2ded5))
   }
   if(id==='lantern'){material.emissiveMap=material.map;material.emissive.setHex(0xffac53);material.emissiveIntensity=.48}
   KD_YELKOR_DECOR[id]={geo,material,size:box.getSize(new THREE.Vector3())};
  }catch(err){console.warn('Yelkor '+id,err)}
 }));
}
// Opaque walls and separate beams keep plaster, wood and roof UVs independent.
// İşlikler. Sadece cephe içine giren sabit parçalar, yeni engel veya ışık yok.
function kdTownJoinery(g,w,d,h,M){
 const n=Math.max(2,Math.round(w/3)),span=w/n,front=d/2-.33;
 const door=-w/2+(Math.floor(n/2)+.5)*span,dw=Math.min(span-.6,2.2),dh=Math.min(h-.5,2.9);
 const box=(a,b,c,m,x,y,z)=>mesh(uvBox(a,b,c,1.55),m,x,y,z,0,g);
 // Ortada birleşen iki kanat, menteşeler ve asılı tunç kulplar.
 box(.045,dh,.045,M.iron,door,.52+dh/2,front+.044);
 for(const s of [-1,1]){
  for(const y of [.79,.52+dh-.24]){
   box(dw*.32,.085,.058,M.iron,door+s*dw*.33,y,front+.06);
   mesh(new THREE.SphereGeometry(.041,6,4),M.bronze,door+s*dw*.23,y,front+.087,0,g)
  }
  const x=door+s*.17;
  box(.14,.21,.07,M.iron,x,1.76,front+.045);
  mesh(new THREE.TorusGeometry(.098,.022,5,14),M.bronze,x,1.67,front+.113,0,g)
 }
 for(let i=0;i<n;i++){
  if(i===Math.floor(n/2))continue;
  const x=-w/2+(i+.5)*span,ww=Math.min((span-.6)*.8,2.2),wy=.52+h*.58;
  // Gömme pencere, altta çapraz bağlı ahşap kuşak.
  for(const s of [-1,1]){
   box(.048,Math.min(h*.45,1.6),.06,M.dark,x+s*ww*.22,wy,front+.07);
   const brace=box(span*.44,.12,.12,M.plank,x+s*span*.184,1.18,front+.105);
   brace.rotation.z=s*.42
  }
  box(span-.43,.125,.14,M.dark,x,.99,front+.08)
 }
}
function kdShopFront(g,key,z,M){
 const box=(a,b,c,m,x,y,f)=>mesh(uvBox(a,b,c,1.45),m,x,y,f,0,g);
 for(const s of [-1,1]){
  const x=s*2.65;
  for(const y of [.64,3.99])box(.245,.11,.245,M.iron,x,y,z);
  const bracket=box(.13,.13,.86,M.dark,x,3.84,z-.26);bracket.rotation.x=.78;
  box(.12,.27,.075,M.iron,s*1.89,4.23,z+.226);
  mesh(new THREE.SphereGeometry(.052,7,4),M.bronze,s*1.89,4.22,z+.275,0,g)
 }
 if(key==='silah'){
  // Existing posts carry a shallow, sloped canopy. The display stays above the lintel sides.
  box(6.04,.115,1.34,M.plank,0,4.57,z+.18).rotation.x=.15;
  box(6.1,.14,.115,M.dark,0,4.49,z+.84);
  for(const s of [-1,1]){
   box(.14,.16,1.37,M.dark,s*2.65,4.42,z+.18).rotation.x=.15;
   box(.115,.12,1.04,M.dark,s*2.65,4.01,z+.38).rotation.x=-.72;
   const x=s*2.65;
   for(const y of [1.42,2.45])box(.69,.095,.21,M.dark,x,y,z+.19);
   for(const k of [-1,1]){
    const u=x+k*.169;
    box(.086,1.34,.052,M.iron,u,1.98,z+.26);
    box(.21,.045,.069,M.bronze,u,2.64,z+.26);
    box(.076,.33,.072,M.dark,u,2.82,z+.26);
    box(.091,.062,.081,M.bronze,u,3,z+.26)
   }
  }
 }
 if(key==='depo'){
  // Kapının iki yanında ağır, demir kuşaklı yük sandıkları.
  for(const [x,y,w] of [[-4.78,.48,1.45],[-3.48,.46,1.02],[-4.62,1.35,.95],[4.66,.48,1.3]]){
   const f=z-.88;
   box(w,.84,.73,M.dark,x,y,f);
   for(let b=0;b<4;b++){
    const panel=box(w-.018,.195,.04,M.plank,x,y+(b-1.5)*.206,f+.374);
    const uv=panel.geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)+.13*b,uv.getY(i)+.24*b)
   }
   for(const s of [-1,1]){
    box(.062,.88,.82,M.iron,x+s*w*.36,y,f);
    box(w+.03,.075,.82,M.dark,x,y+s*.36,f)
   }
   box(.16,.155,.04,M.bronze,x,y+.17,f+.401)
  }
 }
 if(key==='iksir'){
  // Raised apothecary hutch on the left, open mixing counter on the right.
  const f=z-.56;
  for(const side of [-1,1]){
   const x=side*1.85;
   for(const a of [-.53,.53])box(.11,1.03,.58,M.dark,x+a,.51,f);
   box(1.4,.11,.71,M.plank,x,1.02,f);
   for(let i=0;i<3;i++){
    const u=x+(i-1)*.356;
    box(.343,.22,.51,M.wood,u,.841,f);
    box(.29,.16,.035,M.dark,u,.841,f+.265);
    mesh(new THREE.SphereGeometry(.038,7,4),M.bronze,u,.841,f+.30,0,g)
   }
   box(1.15,.075,.54,M.dark,x,.24,f);
   if(side<0){
    box(1.34,1.28,.065,M.lattice,x,1.705,f-.297);
    for(const d of [-.634,.634])box(.082,1.31,.4,M.dark,x+d,1.72,f-.139);
    for(const y of [1.663,2.32])box(1.4,.074,.46,M.plank,x,y,f-.115);
    box(1.5,.065,.51,M.dark,x,2.39,f-.115);
   }
   const bottle=(u,y,v,h,r,m,slim)=>{
    const shape=[[0,0],[.76,0],[1,.20],[.94,slim?.49:.67],[.38,slim?.62:.83],[.35,.9],[.48,.92],[.48,1],[0,1]].map(([a,b])=>new THREE.Vector2(a*r,b*h));
    mesh(new THREE.LatheGeometry(shape,12),m,u,y,v,0,g);
    mesh(new THREE.CylinderGeometry(r*.36,r*.33,.06,8),M.plank,u,y+h+.025,v,0,g);
    mesh(new THREE.CylinderGeometry(r*.43,r*.43,.025,10),M.bronze,u,y+h*.88,v,0,g)
   };
   if(side<0){
    for(let j=0;j<2;j++)for(let k=0;k<3;k++){
     const i=j*3+k;
     bottle(x+(k-1)*.384,j?1.70:1.075,f-.10,.33+.064*(i*5%4),.125+.019*(i%3),[M.tileG,M.bronze,M.tileB,M.tileD][i%4],i%2)
    }
   }else{
    bottle(x+.38,1.075,f-.07,.62,.178,M.tileG,true);
    bottle(x+.04,1.075,f-.105,.354,.116,M.tileB,false);
    const bowl=[[0,0],[.13,0],[.221,.226],[.18,.226],[.105,.065],[0,.065]].map(([a,b])=>new THREE.Vector2(a,b));
    mesh(new THREE.LatheGeometry(bowl,14),M.granite,x-.327,1.075,f+.079,0,g);
    mesh(new THREE.CylinderGeometry(.042,.06,.439,9),M.wood,x-.405,1.365,f+.079,0,g).rotation.z=.41
   }
  }
 }
}
function kdYelkorTimber(b,w,d,warehouse){
 const M=aMats(),g=base3(b.x,b.z,b.ry),width=warehouse?13.6:Math.min(9.8,w-1),depth=d-2;
 g.name=warehouse?'Yelkor_storehouse':'Yelkor_timber';
 plinth(g,width+.7,depth+.8,.74,M);
 const y=storey(g,width,depth,.22,warehouse?3.86:3.04,M,{door:1,wallM:M.plasterW,pm:M.dark});
 kdTownJoinery(g,width,depth,warehouse?3.86:3.04,M);
 roof3(g,width,depth,y-.05,warehouse?3.15:2.52,1.16,.72,M.tileD,false,true);
 COL.push({x:b.x,z:b.z,hw:(width+.8)/2,hd:(depth+.9)/2,ry:b.ry});
 return true;
}
function kdYelkorWatchtower(b){
 const g=base3(b.x,b.z,b.ry),M=aMats();g.name='Yelkor_watchtower';
 plinth(g,7.3,7.3,.8,M);
 for(let i=0;i<5;i++){
  const w=6.25-i*.65,y=.3+i*3.06;
  const top=storey(g,w,w,y,2.2,M,{door:i===0,wallM:M.plasterW,pm:M.dark});
  roof3(g,w,w,top-.1,i===4?2.65:1.48,1.34,.73,M.tileD,true,i===4);
 }
 COL.push({x:b.x,z:b.z,r:4.3});
}
function kdYelkorLanterns(){
 const asset=KD_YELKOR_DECOR.lantern;if(!asset)return;
 const spots=[];
 for(const [r,t] of GATES){
  const [x,z]=ANG(r-4.6,t);
  for(const d of [-4.75,4.75])spots.push([x+d*Math.cos(t),z-d*Math.sin(t),t]);
 }
 const batch=new THREE.InstancedMesh(asset.geo,asset.material,spots.length);
 spots.forEach(([x,z,t=0],i)=>{
  const m=new THREE.Matrix4().makeRotationY(t).scale(new THREE.Vector3(2.85,2.85,2.85));
  batch.setMatrixAt(i,m.setPosition(x,H(x,z)-.04,z));COL.push({x,z,r:.46});
 });
 batch.name='Yelkor_Kapi_Fenerleri';batch.computeBoundingSphere();scene.add(batch);
}
// Shared meshes, independent footprints. +Z is the front of each uploaded building.
function kdYelkorModel(id,b,w,d,h,offset=-.07){
 const asset=KD_YELKOR_DECOR[id];if(!asset)return null;
 const {geo,material,size}=asset,m=new THREE.Mesh(geo,material);
 m.name='Yelkor_'+id;m.scale.set(w/size.x,h,d/size.z);m.rotation.y=b.ry;
 m.position.set(b.x,H(b.x,b.z)+offset,b.z);m.castShadow=m.receiveShadow=true;scene.add(m);
 return m;
}
function kdYelkorLot(id,b,w,d,h){
 if(id==='timber'||id==='storehouse')return kdYelkorTimber(b,w,d,id==='storehouse');
 const model=kdYelkorModel(id,b,w,d,h);if(!model)return false;
 COL.push({x:b.x,z:b.z,hw:w*.45,hd:d*.45,ry:b.ry});return true;
}
const KD_YELKOR_SHOPS={
 demirci:['hall',13,9,7.6,'DEMİRCİ','#722718'],
 silah:['jade',12,10,8.7,'SİLAHÇI','#712113'],
 zirh:['pavilion',10,10,11,'ZIRHÇI','#20384c'],
 iksir:['moon',10,9,8.2,'İKSİRCİ','#195045'],
 depo:['storehouse',15,10,8.6,'DEPO','#483124'],
 ahir:['hall',19,10,8.3,'AHIR','#483124']
};
// Yelkor winter shop dressing. Separate from mergeStatic (which strips vertex colours).
function kdWinterShop(g,key,z,full){
 if(!['depo','iksir','demirci'].includes(key))return;
 const solid=[],lit=[],V=THREE.Vector3;
 function add(geo,color,x,y,f,light=false){
  const c=new THREE.Color(color),p=geo.attributes.position,colors=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++)c.toArray(colors,3*i);
  geo.setAttribute('color',new THREE.BufferAttribute(colors,3));
  geo.translate(x,y,f);
  (light?lit:solid).push(geo);
 }
 function oval(x,y,f,r,h,d,color,light=false){
  add(new THREE.SphereGeometry(1,full?10:7,full?6:4).scale(r,h,d),color,x,y,f,light)
 }
 const gold=0xffd489,snow=0xe1e9eb;
 // Three shallow cable loops above the lettering, hooked to the lintel.
 const path=u=>new V(2.92*u,4.36-.118*Math.sin(Math.PI*1.5*(u+1))**2,z+.276);
 const curve=new THREE.CatmullRomCurve3(Array.from({length:31},(_,i)=>path(i/15-1)));
 add(new THREE.TubeGeometry(curve,42,.013,4,false),0x47372b,0,0,0);
 const n=full?24:15;
 for(let i=0;i<n;i++){
  const p=path(2*(i+.5)/n-1);
  oval(p.x,p.y-.041,p.z,.039,.053,.039,i%4?gold:0xffedcd,true)
 }
 // Broken edges, low mounds on the sheltered side of each post.
 for(const side of [-1,1]){
  if(key==='demirci'&&side<0)continue;
  for(let j=0;j<(full?6:3);j++){
   const t=j*2.39+key.length,scale=1-j*.105;
   const r=(.49+.08*Math.sin(t))*scale;
   const geo=new THREE.SphereGeometry(1,12,5),p=geo.attributes.position;
   for(let i=0;i<p.count;i++){
    const a=p.getX(i),b=p.getZ(i),k=1+.13*Math.sin(5*a+3*b+t)+.09*Math.sin(9*b);
    p.setXYZ(i,a*k*r,p.getY(i)*.132*scale,b*k*r*.74)
   }
   geo.computeVertexNormals();
   add(geo,j%2?0xd3dfe5:snow,side*(2.69+.26*Math.cos(t)+.13*j),-.022,z+.20+.21*Math.sin(t))
  }
 }
 if(key==='depo'){
  // Small handmade snowman on the left top crate (1.35 + .84/2).
  const x=-4.62,f=z-.88;
  const packed=new THREE.SphereGeometry(1,full?12:8,full?8:6);
  const pos=packed.attributes.position;
  for(let i=0;i<pos.count;i++){
   const u=pos.getX(i),v=pos.getY(i),w=pos.getZ(i),r=1+.043*Math.sin(u*6+v*4)*Math.cos(w*5);
   pos.setXYZ(i,.255*u*r,Math.max(-.195,.221*v*r),.233*w*r)
  }
  packed.computeVertexNormals();
  add(packed,0xcbd8df,x,1.965,f);
  oval(x+.009,2.266,f,.179,.163,.168,0xe5ecee);
  oval(x,2.137,f,.196,.052,.18,0x8e3025);
  oval(x+.109,2.045,f+.176,.053,.14,.028,0x9d3826);
  for(const s of [-1,1])oval(x+s*.063,2.29,f+.15,.018,.021,.018,0x312620);
  add(new THREE.ConeGeometry(.031,.126,7).rotateX(Math.PI/2),0xbf6929,x,2.24,f+.209);
  add(new THREE.CylinderGeometry(.158,.178,.106,12),0x71332c,x,2.398,f);
  oval(x,2.46,f,.136,.079,.136,0xa04430);
  oval(x+.066,2.542,f,.047,.047,.047,snow);
  // Potted evergreen on the right crate, with separate uneven sprays.
  const cx=4.66;
  add(new THREE.CylinderGeometry(.276,.203,.36,12),0x73402a,cx,1.08,f);
  add(new THREE.CylinderGeometry(.283,.283,.044,12),0xb18a54,cx,1.226,f);
  add(new THREE.CylinderGeometry(.032,.071,1.6,8),0x543627,cx,2,f);
  for(let j=0;j<8;j++){
   const y=1.54+j*.201,r=.73-.077*j,N=full?12:8;
   for(let i=0;i<N;i++){
    const a=i*Math.PI*2/N+j*2.4,R=r*(.91+.09*Math.sin(11*a+3*j));
    const dx=Math.sin(a),dz=Math.cos(a);
    const branch=new THREE.ConeGeometry(.19-.014*j,R*1.13,6).scale(1,1,.55).rotateX(1.96).rotateY(a);
    add(branch,[0x1f4737,0x315945,0x244e3b,0x42634b][(i+j)%4],cx+dx*R*.47,y+.035*Math.cos(i*4),f+dz*R*.47);
    if((i+j)%3===0)oval(cx+dx*R*.86,y-.176*R,f+dz*R*.86,.038,.045,.038,(i+j)%2?gold:0xad3730,(i+j)%2===1)
   }
  }
  add(new THREE.SphereGeometry(.113,5,2).scale(.81,1.49,.81),gold,cx,3.177,f,true)
 }
 for(const [parts,mat,name] of [[solid,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88}),'KisDekor'],[lit,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}),'KisIsik']]){
  const geo=mergeGeometries(parts),o=new THREE.Mesh(geo,mat);
  o.name=name+'_'+key;o.receiveShadow=parts===solid;g.add(o);
  for(const part of parts)part.dispose()
 }
}
// One opaque batch. The ember mask lives on lower facets, leaving the crust unlit.
function kdCoalBed(g,x,f){
 const parts=[];
 for(let i=0;i<32;i++){
  const row=i>>3,k=i%8,r=.136+.035*Math.sin(i*13.2);
  const geo=new THREE.DodecahedronGeometry(r).scale(1.14,.66,1).rotateY(i*2.4);
  const pos=geo.attributes.position,colors=[],mask=[];
  for(let j=0;j<pos.count;j++){
   const heat=Math.max(0,.35-pos.getY(j)*9)*(.54+.38*Math.sin(11*i+pos.getX(j)*18));
   const ash=.032+.055*Math.max(0,Math.cos(i*7+Math.floor(j/3)));
   colors.push(ash,ash*.92,ash*.85);mask.push(heat);
  }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setAttribute('kdEmber',new THREE.Float32BufferAttribute(mask,1));
  parts.push(geo.translate((k-3.5)*.239+.024*Math.sin(i),.055+.029*Math.cos(i*4),(row-1.5)*.271));
 }
 const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.97});
 mat.customProgramCacheKey=()=> 'kd-hearth-216';
 mat.onBeforeCompile=sh=>{
  sh.uniforms.kdCoalTime=tUni.uT;
  sh.vertexShader='attribute float kdEmber; varying float vKdCoal; uniform float kdCoalTime;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vKdCoal=kdEmber*(.92+.08*sin(kdCoalTime*3.6+position.x*6.+position.z*5.));`);
  sh.fragmentShader='varying float vKdCoal;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    totalEmissiveRadiance+=vec3(2.9,.32*vKdCoal,.034*vKdCoal*vKdCoal)*vKdCoal;`);
 };
 const bed=new THREE.Mesh(mergeGeometries(parts),reg(mat));
 bed.position.set(x,1.165,f);bed.name='YelkorKoz';g.add(bed);
 for(const geom of parts)geom.dispose();
}
function kdYelkorShop(key,b){
 const [id,w,d,h,title,color]=KD_YELKOR_SHOPS[key];
 if(!kdYelkorLot(id,b,w,d,h))return false;
 const g=base3(b.x,b.z,b.ry),M=aMats();
 // Independent lintel in front of the eaves, with space for the approach.
 const z=d/2+.36;
 for(const s of [-1,1]){
  mesh(uvBox(.2,4.2,.2,1),M.red,s*2.65,2.1,z,0,g);
  mesh(uvBox(.46,.58,.46,1),M.stoneDark,s*2.65,.29,z,0,g);
  const x=b.x+Math.cos(b.ry)*s*2.65+Math.sin(b.ry)*z,
        p=b.z-Math.sin(b.ry)*s*2.65+Math.cos(b.ry)*z;
  COL.push({x,z:p,r:.31});
 }
 mesh(uvBox(6.1,.26,.42,1),M.dark,0,4.23,z,0,g);
 mesh(uvBox(6.25,.08,.5,1),M.bronze,0,4.4,z,0,g);
 sign3(g,title,3.51,z+.04,color);
 kdShopFront(g,key,z,M);
 kdWinterShop(g,key,z,Q.pr>=1);
 if(key==='demirci'){
  const x=-3.9,f=d*.43;
  mesh(uvBox(2.3,1.15,1.4,1),M.stoneDark,x,.58,f,0,g);
  // Banded masonry hearth and riveted hood. Keep front open over the coals.
  const fit=(w,h,d,m,u,y,v)=>mesh(uvBox(w,h,d,1.6),m,x+u,y,f+v,0,g);
  for(let row=0;row<3;row++){
   const cuts=row%2?[-1.15,-.77,0,.77,1.15]:[-1.15,-.38,.38,1.15];
   for(let i=1;i<cuts.length;i++)fit(cuts[i]-cuts[i-1]-.025,.318,.105,(row+i)%3?M.stone:M.granite,(cuts[i]+cuts[i-1])/2,.22+row*.348,.72)
  }
  fit(2.39,.115,1.56,M.iron,0,1.119,0);
  for(const side of [-1,1]){
   fit(.132,1.4,.156,M.iron,side*1.04,1.99,-.48);
   fit(.11,.11,.95,M.iron,side*1.04,2.365,-.19).rotation.x=-.75
  }
  const hood=new THREE.CylinderGeometry(.46,1.72,.83,4,1,false,Math.PI/4);
  hood.scale(1,1,.64);mesh(hood,M.iron,x,3.046,f,0,g);
  fit(2.49,.115,1.62,M.dark,0,2.637,0);
  fit(2.51,.047,1.636,M.bronze,0,2.69,0);
  fit(.64,.85,.41,M.iron,0,3.864,0);
  for(const y of [3.52,4.267])fit(.735,.093,.506,M.iron,0,y,0);
  for(let i=-3;i<=3;i++)mesh(new THREE.SphereGeometry(.034,6,4),M.bronze,x+i*.29,2.633,f+.816,0,g);
  // Ocaktaki kor, yükseltilmiş ağız ve kömürlerin arasından görünür.
  kdCoalBed(g,x,f);
  for(const s of [-1,1]){
   mesh(uvBox(2.3,.22,.14,1),M.iron,x,1.22,f+s*.64,0,g);
   mesh(uvBox(.16,.22,1.18,1),M.iron,x+s*1.065,1.22,f,0,g)
  }
  const p=g.localToWorld(new THREE.Vector3(x,1.24,f));p.kdHearth={c:Math.cos(b.ry),s:Math.sin(b.ry)};EMB.push(p);
  const light=new THREE.PointLight(0xff8437,5.4,4.3,2);light.userData.kdHearth=true;light.position.copy(p);light.position.y+=.55;scene.add(light);FIRES.push(light);
 }
 return true;
}
/* Şehir kapısı: üç kemerli, aşağı doğru genişleyen taş gövde; tek tek kemer taşları, korkuluk, iki katlı köşk ve iki yan köşk. */
function kdKemerTas(g,cx,cy,r,z,M,n=13){// kemeri çevreleyen ayrı taşlar ve kilit taşı
 const orta=(n-1)/2;for(let i=0;i<n;i++){const a=Math.PI*(i+.5)/n,k=i===orta,h=k?1.02:.70,q=uvBox(Math.PI*(r+.35)/n-.045,h,k?.50:.36,1.2);q.translate(0,r+h/2-.02,0);q.rotateZ(a-Math.PI/2);q.translate(cx,cy,z);mesh(q,k?M.stone:i%2?M.stoneDark:M.granite,0,0,0,0,g)}
 for(const s of [-1,1])for(let k=0;k<Math.floor(cy/.62);k++)mesh(uvBox(k%2?.62:.44,.58,k%2?.40:.34,1.2),k%2?M.granite:M.stoneDark,cx+s*(r+(k%2?.31:.22)),.31+k*.62,z,0,g)}
function kdKorkuluk(g,w,d,y,M,bos=[]){// taş babalar arasında delikli korkuluk
 const n=Math.round(w/1.75);for(const zz of [d/2,-d/2]){for(let i=0;i<=n;i++){const x=-w/2+w*i/n;mesh(uvBox(.34,1.18,.34,1),M.stone,x,y+.59,zz,0,g);mesh(uvBox(.46,.13,.46,1),M.stoneDark,x,y+1.22,zz,0,g);mesh(new THREE.SphereGeometry(.15,10,7),M.stone,x,y+1.40,zz,0,g);
   if(i<n){const c=x+w/n/2,L=w/n-.3;mesh(uvBox(L,.15,.22,1),M.stoneDark,c,y+.95,zz,0,g);mesh(uvBox(L,.20,.24,1),M.stone,c,y+.12,zz,0,g);for(let b=0;b<4;b++)mesh(new THREE.CylinderGeometry(.075,.10,.66,8),M.stone,x+.17+L*(b+.5)/4,y+.55,zz,0,g)}}}
 for(const s of [-1,1]){mesh(uvBox(.22,.15,d-.3,1),M.stoneDark,s*w/2,y+.95,0,0,g);mesh(uvBox(.24,.2,d-.3,1),M.stone,s*w/2,y+.12,0,0,g);for(let b=0;b<9;b++)mesh(new THREE.CylinderGeometry(.075,.10,.66,8),M.stone,s*w/2,y+.55,-d/2+d*(b+.5)/9,0,g)}}
function kdSehirKapisi(x,z,t){
 const M=aMats(),g=base3(x,z,t);g.name='Yelkor_kapi';const W=26,D=7,Hh=6.7,ow=2.75,oh=2.95,yw=2.35,yh=2.35,ux=7.35;
 const sh=new THREE.Shape();sh.moveTo(-W/2,-1.2);for(const [c,r,h] of [[-ux,yw,yh],[0,ow,oh],[ux,yw,yh]]){sh.lineTo(c-r,-1.2);sh.lineTo(c-r,h);sh.absarc(c,h,r,Math.PI,0,true);sh.lineTo(c+r,-1.2)}sh.lineTo(W/2,-1.2);sh.lineTo(W/2,Hh);sh.lineTo(-W/2,Hh);sh.closePath();
 const eg=new THREE.ExtrudeGeometry(sh,{depth:D,bevelEnabled:false,curveSegments:24});eg.translate(0,0,-D/2);const p=eg.attributes.position,uv=eg.attributes.uv,nr=eg.attributes.normal;
 for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);if(Math.abs(nr.getZ(i))>.5)uv.setXY(i,X/3.1,Y/3.1);else uv.setXY(i,Z/3.1,(Math.abs(nr.getY(i))>.6?X:Y)/3.1);const k=.62*Math.max(0,1-Y/Hh);p.setZ(i,Z+Math.sign(Z)*k);if(Math.abs(X)>W/2-.01)p.setX(i,X+Math.sign(X)*k*.6)}
 eg.computeVertexNormals();mesh(eg,M.wallStone,0,0,0,0,g);
 // kaide, silmeler ve köşe taşları
 for(const [a,b] of [[-W/2-.45,-ux-yw-.45],[-ux+yw+.45,-ow-.5],[ow+.5,ux-yw-.45],[ux+yw+.45,W/2+.45]])mesh(uvBox(b-a,.95,D+1.7,2),M.stoneDark,(a+b)/2,.1,0,0,g);
 mesh(uvBox(W+.5,.30,D+.55,2.4),M.stoneDark,0,Hh-.62,0,0,g);mesh(uvBox(W+.9,.34,D+.95,2.4),M.stone,0,Hh+.02,0,0,g);
 for(let i=0;i<30;i++)for(const s of [-1,1])mesh(uvBox(.34,.30,.30,1),M.granite,-W/2+.45+i*(W-.9)/29,Hh-.31,s*(D/2+.34),0,g);
 for(const s of [-1,1])for(const q of [-1,1])for(let k=0;k<9;k++){const f=.62*(1-(k*.62+.6)/Hh);mesh(uvBox(k%2?.85:.55,.58,k%2?.55:.85,1.2),k%2?M.granite:M.stone,s*(W/2-.20+f*.55),.92+k*.62,q*(D/2-.20+f),0,g)}
 // kemerlerin arasında yarım taş payandalar
 for(const c of [-W/2+1.55,-(ow+(ux-yw-ow)/2),ow+(ux-yw-ow)/2,W/2-1.55])for(const s of [-1,1]){const b=uvBox(.92,Hh-.9,.7,2),q=b.attributes.position;for(let i=0;i<q.count;i++)if(q.getY(i)<0)q.setZ(i,q.getZ(i)+s*.55);b.computeVertexNormals();mesh(b,M.stone,c,(Hh-.9)/2,s*(D/2+.18),0,g);mesh(uvBox(1.12,.2,.95,1),M.stoneDark,c,Hh-.88,s*(D/2+.2),0,g)}
 for(const s of [-1,1]){const f=(D/2+.40);kdKemerTas(g,0,oh,ow,s*f,M,15);for(const c of [-ux,ux])kdKemerTas(g,c,yh,yw,s*f,M,13)}
 mesh(uvBox(ow*2+.2,.16,D+2.2,2),gmat('cobblestone_floor_08','#a8a49c'),0,.02,0,0,g);
 // orta kapı: açık, tunç çivili iki kanat · yanlar: inik demir parmaklık
 for(const s of [-1,1]){mesh(uvBox(.20,oh+1.2,2.5,1.4),M.red,s*(ow-.14),(oh+1.2)/2,-.35,0,g);for(const y of [.55,2.05,3.55])mesh(uvBox(.26,.20,2.54,1),M.iron,s*(ow-.15),y,-.35,0,g);for(let a=0;a<5;a++)for(let b=0;b<6;b++)mesh(new THREE.SphereGeometry(.065,7,5),M.bronze,s*(ow-.26),.35+b*.62,-1.4+a*.52,0,g);
  const u=s*ux;for(let k=-5;k<=5;k++){const X=k*.42,H_=yh+Math.sqrt(Math.max(0,yw*yw-X*X))-.05;mesh(new THREE.CylinderGeometry(.062,.062,H_,8),M.iron,u+X,H_/2,0,0,g);const tip=new THREE.ConeGeometry(.10,.26,8);tip.rotateX(Math.PI);mesh(tip,M.iron,u+X,.10,0,0,g)}
  for(const y of [.75,1.65,2.55,3.45]){const L=2*Math.sqrt(Math.max(.2,yw*yw-Math.max(0,y-yh)**2))-.1;mesh(uvBox(L,.13,.17,1),M.iron,u,y,0,0,g);for(let k=-5;k<=5;k++)if(Math.abs(k*.42)<L/2)mesh(new THREE.SphereGeometry(.095,7,5),M.bronze,u+k*.42,y,.05,0,g)}
  const mid=s*(W/2+ow-.4)/2;COL.push({x:x+Math.cos(t)*mid,z:z-Math.sin(t)*mid,hw:(W/2-ow+.4)/2,hd:D/2+.35,ry:t})}
 kdKorkuluk(g,W+.3,D+.35,Hh+.18,M);
 // köşkler
 let y=storey(g,9.4,4.6,Hh+.0,2.5,M,{door:1,wallM:M.red});roof3(g,9.4,4.6,y-.05,1.15,1.7,.70,M.tileD,true,false);y=storey(g,7.4,3.2,y+.62,1.55,M,{wallM:M.red});roof3(g,7.4,3.2,y-.05,2.15,1.75,1.05,M.tileD,true,true);
 for(const s of [-1,1]){const k=new THREE.Group();k.position.set(s*9.15,0,0);g.add(k);const yy=storey(k,4.4,3.7,Hh+.0,2.15,M,{door:1,wallM:M.red});roof3(k,4.4,3.7,yy-.05,1.85,1.45,.95,M.tileD,true,true)}
 for(const s of [-1,1]){const q=sign3(g,'YELKOR',Hh-.55,s*(D/2+.72),'#5a1f16');if(s<0)q.rotation.y=Math.PI;q.scale.set(.92,.88,1);
  for(const e of [-1,1]){const X=e*(ow+1.18),Z=s*(D/2+1.05);mesh(uvBox(.10,.10,.95,1),M.iron,X,4.55,s*(D/2+.62),0,g);mesh(new THREE.CylinderGeometry(.018,.018,.34,5),M.iron,X,4.34,Z,0,g);const b=new THREE.CylinderGeometry(.24,.20,.52,8);mesh(b,kdKapiIsik(),X,3.92,Z,0,g);mesh(new THREE.ConeGeometry(.40,.24,8),M.tileD,X,4.29,Z,0,g);mesh(new THREE.CylinderGeometry(.26,.14,.12,8),M.dark,X,3.61,Z,0,g)}}
 return true;
}
let KD_KAPI_ISIK=null;const kdKapiIsik=()=>KD_KAPI_ISIK??=new THREE.MeshStandardMaterial({color:0xffb45a,emissive:0xff8a2a,emissiveIntensity:.85,roughness:.7});
// Sagging cords above the four market entrances. Shared materials are batched by mergeStatic.
// Yelkor • ipeğe işlenen kıvrık ejder, iki renk için tek desen.
function kdSilkTexture(red){
 const c=document.createElement('canvas');c.width=512;c.height=256;const a=c.getContext('2d');
 const wash=a.createLinearGradient(0,0,0,256);
 for(const [v,k] of [[0,red?'#681414':'#995015'],[.22,red?'#df2420':'#ffc13f'],[.5,red?'#ff5030':'#fff08b'],[.8,red?'#d51d1b':'#fca82a'],[1,'#782111']])wash.addColorStop(v,k);
 a.fillStyle=wash;a.fillRect(0,0,512,256);
 for(let i=0;i<256;i+=4){a.fillStyle='rgba(70,12,0,.14)';a.fillRect(0,i,512,1)}
 for(let i=0;i<512;i+=32){
  a.fillStyle='#570f0e55';a.fillRect(i,0,3,256);a.fillStyle='#ffe49766';a.fillRect(i+3,0,2,256)
 }
 for(const x of [128,384]){
  a.save();a.translate(x,128);a.lineCap='round';a.lineJoin='round';
  const stroke=(d,w,color)=>{a.lineWidth=w;a.strokeStyle=color;a.stroke(new Path2D(d))};
  const ink=red?'#7a180e':'#a74213',gold=red?'#ffd375':'#ffeb87';
  stroke('M-70 -20 A73 73 0 1 0 -30 -66',4,ink);
  const curl='M-58 26 C-8 93 74 12 10 -1 C-46 -14 -37 -50 3 -45 L26 -37';
  stroke(curl,17,ink);stroke(curl,5,gold);
  for(const d of ['M-18 -42 L-43 -68 L-20 -59 L-11 -76 L-5 -52','M-29 17 L-12 27 L-18 39','M5 -49 L30 -60 L21 -47 L51 -36 L36 -27 L16 -30','M18 -34 Q67 -14 58 -58','M-20 -16 L-51 -20 L-62 -7'])stroke(d,6,ink);
  stroke('M15 -44 L21 -42',4,gold);a.restore()
 }
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t
}
function kdYelkorMarketLights(){
 const V=THREE.Vector3,brass=0xbf8240,wood=0x651d17,trim=0x42251c,slate=0x363334;
 const silk=[true,false].map(red=>{const map=kdSilkTexture(red);return new THREE.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.68,roughness:.91,metalness:0})});
 const frame=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.56,metalness:.22});
 function assemble(x,z,t,tower,plaza=false){
  const g=base3(x,z,t),solid=[],cloth=[[],[]],lights=[],rgb=[];
  g.name=plaza?'Yelkor_Meydan_Feneri':tower?'Yelkor_Sur_Feneri':'Yelkor_Ejder_Dizisi';
  function add(geo,k,u,y){
   const col=new THREE.Color(k),n=geo.attributes.position.count,arr=new Float32Array(n*3);
   for(let j=0;j<n;j++)col.toArray(arr,j*3);
   geo.setAttribute('color',new THREE.BufferAttribute(arr,3));if(!geo.index)geo.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i));solid.push(geo.translate(u,y,0))
  }
  const disk=(u,y,r,h,k,r2=r,n=8)=>add(new THREE.CylinderGeometry(r,r2,h,n),k,u,y);
  function crown(u,y,r){
   disk(u,y,r*.82,.075,brass,r);
   disk(u,y+r*.23,r*.31,r*.46,slate,r);
   disk(u,y+r*.52,r*.12,r*.22,brass,r*.32);
   add(new THREE.OctahedronGeometry(r*.18),brass,u,y+r*.77)
  }
  function lantern(u,y,r,h,j){
   const profile=[[-1,.52],[-.89,.79],[-.66,.95],[-.42,1],[.42,1],[.66,.95],[.89,.79],[1,.52]];
   const shape=new THREE.LatheGeometry(profile.map(([v,b])=>new THREE.Vector2(b*r,v*h)),20);
   cloth[j].push(shape.rotateY(Math.PI/2).translate(u,y,0));
   for(const s of [-1,1]){
    disk(u,y+s*h,r*.65,.087,trim);disk(u,y+s*(h-.055),r*.76,.03,brass);
   }
   if(!tower){
    disk(u,y-h-.12,.013,.18,brass);
    add(new THREE.TorusGeometry(.079,.016,4,4),brass,u,y-h-.19);
    disk(u,y-h-.39,.035,.25,wood,.079);disk(u,y-h-.29,.052,.047,brass)
   }
   lights.push(u,y,0);new THREE.Color(j?0xffba30:0xff3311).toArray(rgb,rgb.length)
  }
  if(tower){
   disk(0,.19,.67,.52,slate,.81);disk(0,.51,.54,.17,brass,.68);disk(0,.85,.37,.62,wood,.51);
   for(let i=0;i<3;i++){
    const y=1.82+i*1.48,r=.57-i*.047;
    disk(0,y-.68,r*1.26,.14,trim,r);lantern(0,y,r,.61,i%2);
    for(let k=0;k<6;k++){const a=k*Math.PI/3;add(new THREE.CylinderGeometry(.036,.044,1.34,6).translate(r*Math.sin(a),0,r*Math.cos(a)),wood,0,y)}
    crown(0,y+.65,r*1.48)
   }
   COL.push({x,z,r:.79})
  }else{
   const sag=u=>6.25+.065*u*u;
   for(const u of [-4.2,4.2]){
    disk(u,3.76,.117,7.55,wood,.157);disk(u,.39,.27,.83,slate,.38);
    for(const h of [.84,1,6.94,7.28])disk(u,h,.17,.078,brass);
    crown(u,7.52,.405);COL.push({x:x+u*Math.cos(t),z:z-u*Math.sin(t),r:.32})
   }
   const path=new THREE.CatmullRomCurve3(Array.from({length:9},(_,i)=>{const u=(i-4)*1.05;return new V(u,sag(u),0)}));
   add(new THREE.TubeGeometry(path,24,.035,5,false),trim,0,0);
   for(let i=-2;i<=2;i++){
    const u=i*1.46,y=sag(u),h=i?.51:.64;
    disk(u,y-.15,.021,.30,trim);lantern(u,y-h-.30,i?.39:.47,h,Math.abs(i)%2);
    if(i<2)for(let k=1;k<7;k++){const a=u+1.46*k/7;lights.push(a,sag(a)-.046,0);new THREE.Color(k%2?0xffb641:0xff3012).toArray(rgb,rgb.length)}
   }
  }
  for(const [pieces,mat] of [[solid,frame],[cloth[0],silk[0]],[cloth[1],silk[1]]]){
   const o=new THREE.Mesh(mergeGeometries(pieces),mat);o.receiveShadow=true;g.add(o);for(const q of pieces)q.dispose()
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(lights,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  const glow=new THREE.Points(geo,new THREE.ShaderMaterial({
   uniforms:{t:{value:0},night:{value:0},px:{value:720}},depthWrite:false,transparent:true,blending:THREE.AdditiveBlending,
   vertexShader:`attribute vec3 color;varying vec3 tint;varying float bulb;uniform float t,px;void main(){
    vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;
    bulb=step(.1,abs(position.x/1.46-floor(position.x/1.46+.5)));
    gl_PointSize=clamp(mix(2.25,.24,bulb)*px/max(1.,-v.z),2.,182.);
    tint=color*(.9+.1*sin(t*2.+position.x*3.+position.y));}`,
   fragmentShader:`varying vec3 tint;varying float bulb;uniform float night;void main(){
    vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);float a=mix((.115+night*.24)*exp(-4.*d),exp(-4.*d)*.83+exp(-35.*d),bulb);
    gl_FragColor=vec4(tint,a*(1.-smoothstep(.64,1.,d)));}`}));
  glow.onBeforeRender=r=>{const u=glow.material.uniforms;u.t.value=now;u.night.value=1-THREE.MathUtils.smoothstep(Math.sin(kdDayPhase()*6.283),-.18,.87);u.px.value=r.domElement.height};
  g.add(glow)
 }
 for(const [,t] of GATES){const [x,z]=ANG(26,t);assemble(x,z,t,false)}
 // game_yelkor.js: sekiz hizmet NPC'si dokuz açısal yuvaya dizilir, 6. indeks boştur.
 // Her çiftin ortasında, 14 birimlik NPC halkasının arkasında bir fener.
 for(const first of [0,2,4,7]){
  const t=.36+(first+.5)*2*Math.PI/9;
  const [x,z]=ANG(19.5,t);assemble(x,z,t,true,true)
 }
 // Four interior wall bays. The north-east bay is beyond the stable paddock.
 for(const t of [4.22,4.22-Math.PI,2.36,5.51]){
  const [x,z]=ANG(86,t);assemble(x,z,t,true)
 }
}
// One continuous sheet of paving, with a common stone scale at every junction.
// Rasterize only the nearby cells at load time. No per-frame path queries.
function kdYelkorPaving(V){
 const step=.5,stride=401,mid=200,mask=new Uint8Array(stride*stride);
 const smooth=THREE.MathUtils.smoothstep;
 function stamp(angle,start,end,radius,feather,fade,opacity){
  const s=Math.sin(angle),c=Math.cos(angle),pad=radius+feather+1;
  const x0=Math.floor((Math.min(start*s,end*s)-pad)/step),x1=Math.ceil((Math.max(start*s,end*s)+pad)/step);
  const z0=Math.floor((Math.min(start*c,end*c)-pad)/step),z1=Math.ceil((Math.max(start*c,end*c)+pad)/step);
  for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
   const x=i*step,z=j*step,u=x*c-z*s,v=x*s+z*c;
   const d=Math.hypot(u,Math.max(start-v,0,v-end));if(d>pad)continue;
   const grain=.33*Math.sin(x*1.4+z*.73)+.11*Math.sin(z*2.9-x*2.2)+.075*Math.sin(x*9.1+z*6.3);
   const edge=1-smooth(d+grain,radius-feather,radius+feather);
   const cap=fade?smooth(v+grain,start-1,start+2)*(1-smooth(v+grain,end-fade,end+.9)):1;
   const k=(mid+j)*stride+mid+i;
   mask[k]=Math.max(mask[k],Math.round(255*opacity*edge*cap));
  }
 }
 stamp(0,0,0,16.6,1.35,0,.94);
 for(const [r,t] of GATES)stamp(t,11,r+4,2.32,1.31,6,.9);
 for(const key of Object.keys(KD_YELKOR_SHOPS)){
  const b=CITY.b[key],a=b.ry-Math.PI,end=Math.hypot(b.x-V.x,b.z-V.z)-b.d/2;
  stamp(a,11,end,1.49,.84,key==='ahir'?5:3.5,key==='ahir'?.56:.76);
 }
 const vertices=[],uv=[],colors=[],indices=[],ids=new Int32Array(mask.length);
 function point(k){
  if(ids[k])return ids[k]-1;
  const x=(k%stride-mid)*step,z=(Math.floor(k/stride)-mid)*step;
  vertices.push(V.x+x,H(V.x+x,V.z+z),V.z+z);const u=x+.19*Math.sin(z*.67)+.43*Math.sin(x*.42+z*.16);
  const v=-z+.21*Math.sin(x*.69)+.38*Math.sin(z*.5-x*.18);
  uv.push((u+.18*v)/4.28,(v-.18*u)/3.59);
  // Low-frequency stone patina plus moss close to the feathered edge.
  const grain=.5+.25*Math.sin(x*.57+z*.24)+.18*Math.sin(z*.83-x*.31);
  const moss=(1-mask[k]/255)*Math.max(0,Math.sin(x*.93+z*.66)*Math.cos(z*.4-x*.29))*.16;
  const wear=Math.max(0,Math.sin(.76*x+.19*z)+.66*Math.cos(.64*z-.47*x)-.48)*.39;
  colors.push(Math.round(250-35*grain-50*moss),Math.round(249-29*grain+6*moss),Math.round(245-32*grain-55*moss),Math.round(mask[k]*(1-wear*(1-.85*smooth(mask[k],155,225)))));ids[k]=vertices.length/3;return ids[k]-1;
 }
 for(let k=0;k<mask.length-stride-1;k++){
  if(!(mask[k]|mask[k+1]|mask[k+stride]|mask[k+stride+1]))continue;
  const a=point(k),b=point(k+1),c=point(k+stride),d=point(k+stride+1);
  indices.push(a,c,b,b,c,d);
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geo.setAttribute('color',new THREE.Uint8BufferAttribute(colors,4,true));
 geo.setIndex(indices);geo.computeVertexNormals();
 // Eğim yanlılığı uzakta alt döşemeyi plakaların önüne çıkarır. Sadece sabit derinlik payı kullan.
 const mat=gmat('cobblestone_floor_08','#bfbdb5');
 Object.assign(mat,{vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-2});
 const paving=new THREE.Mesh(geo,mat);paving.name='Yelkor_paving';paving.receiveShadow=true;paving.renderOrder=-2;scene.add(paving);
}
// Yelkor: şaşırtmalı andezit döşeme. Aynı sırada iki komşu aynı uçları paylaşır.
// Derz ve pah genişlikleri gerçek mesafe, yüzey yüksekliği yalnız görseldir.
function kdYelkorSlabData(V,height){
 const pos=[],uv=[],col=[],ix=[];
 const hash=(i,j)=>{const n=Math.sin(i*127.1+j*311.7)*43758.5453;return n-Math.floor(n)};
 const ca=Math.cos(.23),sa=Math.sin(.23);
 const row=j=>j*.86+(hash(j,7)-.5)*.39;
 const shadeSet=[[.91,.89,.84],[.72,.76,.80],[.85,.84,.79],[.69,.69,.65],[.83,.78,.71]];
 for(let j=-20;j<20;j++){
  const lo=row(j),hi=row(j+1);
  let x=-17-hash(j,49)*1.5;
  for(let i=1;x<17;i++){
   const left=x;x+=.76+hash(i+7,j)*1.23;
   const end=(k,u,z)=>[u+(hash(k,j+1)-.5)*.22+(z-lo)*(hash(k+67,j)-.5)*.15,z];
   const corners=[end(i,left,lo),end(i,left,hi),end(i+1,x,hi),end(i+1,x,lo)];
   const cx=corners.reduce((s,p)=>s+p[0],0)/4,cz=(lo+hi)/2,r=Math.hypot(cx,cz);
   if(r<4.95||r>15.15||corners.some(([a,b])=>Math.hypot(a,b)<4.1))continue;
   const ring=[];
   for(let k=0;k<4;k++){
    const a=corners[k];
    for(const n of [3,1]){
     const b=corners[(k+n)%4],t=(.04+.145*hash(i*11+k,j*7+n))/Math.hypot(b[0]-a[0],b[1]-a[1]);
     ring.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)])
    }
   }
   const h=.021+.009*hash(i+109,j+33),tone=.81+.29*hash(i+5,j+55);
   const tint=shadeSet[Math.floor(hash(i,j+100)*shadeSet.length)],start=pos.length/3;
   const angle=hash(i+12,j+92)*Math.PI*2,cs=Math.cos(angle),sn=Math.sin(angle);
   function vertex(a,b,clear,shade){
    const X=V.x+a*ca-b*sa,Z=V.z+a*sa+b*ca;
    pos.push(X,height(X,Z)+clear,Z);uv.push((a*cs-b*sn)*.77,(a*sn+b*cs)*.77);
    for(const v of tint)col.push(Math.min(1,v*tone*shade))
   }
   for(let band=0;band<2;band++)ring.forEach(([a,b],k)=>{
    const wear=hash(i*8+k,j+31),inset=band ? .065+.047*wear : .021;
    vertex(lerp(a,cx,inset),lerp(b,cz,inset),band?h-.004*wear:.0055,band ? .89+.13*wear : .48)
   });
   vertex(cx,cz,h+.005,1.03);
   for(let k=0;k<8;k++){const n=(k+1)%8;ix.push(start+16,start+8+k,start+8+n,start+k,start+n,start+8+k,start+n,start+8+n,start+8+k)}
  }
 }
 return {pos,uv,col,ix}
}
// Özgün, tekrarlanabilir mineral yüzeyi. Renk, gözenek, normal ve pürüz aynı damarı izler.
function kdSlabTextureData(N=256){
 const height=new Float32Array(N*N),a=new Uint8ClampedArray(N*N*4),normal=new Uint8Array(N*N*4),arm=new Uint8ClampedArray(N*N*4);
 let seed=193;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
 function field(k){
  const table=Float32Array.from({length:k*k},rand);
  return (x,y)=>{
   const u=x*k/N,v=y*k/N,i=Math.floor(u),j=Math.floor(v),s=u-i,t=v-j;
   const x0=(i%k+k)%k,x1=(x0+1)%k,y0=(j%k+k)%k,y1=(y0+1)%k,f=s*s*(3-2*s);
   return lerp(lerp(table[y0*k+x0],table[y0*k+x1],f),lerp(table[y1*k+x0],table[y1*k+x1],f),t*t*(3-2*t))
  }
 }
 const broad=field(4),layer=field(12),grit=field(41),pore=field(107);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const low=broad(x,y),mid=layer(x,y),fine=grit(x,y),speck=pore(x,y),grain=rand();
  const vein=Math.max(0,1-Math.abs(layer(x+y+N*.26*low,y+N*.042*fine)-.51)*25)*low;
  const pit=Math.max(0,(.28-speck)/.28)**2,flake=grain>.965?1:0;
  const i=y*N+x,b=i*4,c=(low-.5)*40+(mid-.5)*39+(fine-.5)*28+(speck-.5)*24+(grain-.5)*26+vein*38-48*pit+19*flake;
  height[i]=.40*low+.25*mid+.13*fine+.075*speck+.027*grain-.105*pit+.03*vein;
  a.set([146+c+9*(mid-.5),145+c,140+c-8*(mid-.5),255],b);
  arm.set([247-85*pit,191+42*mid+18*pit,0,255],b)
 }
 const at=(x,y)=>height[((y+N)%N)*N+(x+N)%N];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const nx=(at(x-1,y)-at(x+1,y))*3.4,ny=(at(x,y-1)-at(x,y+1))*3.4,d=Math.hypot(nx,ny,1),i=(y*N+x)*4;
  normal.set([Math.round(127.5+127.5*nx/d),Math.round(127.5+127.5*ny/d),Math.round(127.5+127.5/d),255],i)
 }
 return {a:new Uint8Array(a.buffer),normal,arm:new Uint8Array(arm.buffer)}
}
let KD_SLAB_MAT=null;
function kdSlabMaterial(){
 if(KD_SLAB_MAT)return KD_SLAB_MAT;
 const N=typeof Q!=='undefined'&&Q.pr>=1?512:256,d=kdSlabTextureData(N),T=(data,srgb=false)=>{const t=new THREE.DataTexture(data,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=Math.min(8,typeof ANISO==='number'?ANISO:4);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t};
 const arm=T(d.arm);return KD_SLAB_MAT=reg(new THREE.MeshStandardMaterial({map:T(d.a,true),normalMap:T(d.normal),roughnessMap:arm,aoMap:arm,roughness:.95,metalness:0,normalScale:new THREE.Vector2(.87,.87),vertexColors:true,color:0xd4d6d7}));
}
function kdYelkorSlabs(V){
 const {pos,uv,col,ix}=kdYelkorSlabData(V,H),geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 geo.setIndex(ix);geo.computeVertexNormals();
 const mat=kdSlabMaterial();
 const slabs=new THREE.Mesh(geo,mat);slabs.name='Yelkor_flagstones';slabs.receiveShadow=true;scene.add(slabs);
}
function kdYelkorPlaza(V){
 kdYelkorPaving(V);
 kdYelkorSlabs(V);
 const M=aMats();
 for(const [r,width,mat] of [[4.1,.14,M.bronze],[3.7,.25,M.stoneDark]]){
  const ring=new THREE.RingGeometry(r-width,r,96);ring.rotateX(-Math.PI/2);
  mesh(ring,mat,V.x,H(V.x,V.z)+.003,V.z);
 }
 const fountain=kdYelkorModel('spring',{x:V.x,z:V.z,ry:0},5.6,5.93,3.22,0);
 if(!fountain)return;
 COL.push({x:V.x,z:V.z,r:3.02});
 // Eight gravity-driven cascades. Shared clock and one draw call, no new lights.
 const points=[];
 for(let i=0;i<8;i++)for(let j=0;j<36;j++)points.push(i*Math.PI/4,j/36,Math.sin(j*29+i)*.035);
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
 geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1.6,0),3.4);
 const water=new THREE.ShaderMaterial({uniforms:{clock:tUni.uT},transparent:true,depthWrite:false,
  vertexShader:`uniform float clock;
   void main(){
    float a=position.x+position.z,t=fract(position.y+clock*1.38);
    float r=1.24+.69*t+position.z;
    vec4 p=modelViewMatrix*vec4(cos(a)*r,2.55+.23*t-2.04*t*t,sin(a)*r,1.);
    gl_Position=projectionMatrix*p;gl_PointSize=clamp(58./max(1.,-p.z),1.,6.);
   }`,
  fragmentShader:`void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.64,.91,1.,.73*(1.-smoothstep(.2,.5,d)));}`});
 const flow=new THREE.Points(geo,water);flow.position.copy(fountain.position);scene.add(flow);
}
// Monumental stone lanterns share the temple's palette. Their footprints
// sit to either side of the existing entrance, not across it.
function kdTempleApproach(x,z,ry){
 if(typeof walkable!=='function')return;
 const M=aMats(),c=Math.cos(ry),s=Math.sin(ry);
 for(const side of [-1,1]){
  const u=side*9.7,v=6.9,xx=x+c*u+s*v,zz=z-s*u+c*v,yy=H(xx,zz);
  if(!walkable(xx,zz)||Math.abs(H(xx+.8,zz)-yy)+Math.abs(H(xx,zz+.8)-yy)>.55)continue;
  const g=base3(xx,zz,ry);
  mesh(uvBox(1.22,.33,1.22,1),M.stone,0,.16,0,0,g);
  mesh(new THREE.CylinderGeometry(.23,.31,1.05,8),M.granite,0,.82,0,0,g);
  mesh(uvBox(.70,.16,.70,1),M.stoneDark,0,1.40,0,0,g);
  for(const a of [-1,1])for(const b of [-1,1])mesh(uvBox(.12,.65,.12,1),M.stone,a*.24,1.78,b*.24,0,g);
  for(const a of [-1,1])mesh(uvBox(.45,.39,.045,1),M.fascia,0,1.78,a*.24,0,g);
  roof3(g,.80,.80,2.12,.39,.22,.18,M.tileD,true,false);
  COL.push({x:xx,z:zz,r:.68});
 }
}
buildVillage=async function(){say('Yelkor köyü kuruluyor…');COL.length=0;await kdLoadYelkorDecor();
 MAT={stone:pbr('japanese_stone_wall'),bstone:pbr('mossy_rock'),wood:pbr('medieval_wood'),plaster:pbr('clay_plaster'),roof:pbr('grey_roof_tiles',1,{mat:{roughness:1}}),door:pbr('hinoki_planks'),
  dark:new THREE.MeshStandardMaterial({color:0x1d1611,roughness:.9}),ridge:new THREE.MeshStandardMaterial({color:0x26282a,roughness:.55,metalness:.2}),lacq:pbr('medieval_wood')};
 const M=aMats();const V=VILLAGE,B=CITY.b;
 kdYelkorPlaza(V);
 kdYelkorMarketLights();
 const [tx,tz]=ANG(44,5.1);
 if(!kdYelkorLot('jade',{x:tx,z:tz,ry:5.1+Math.PI},18,14,12))temple3(tx,tz,5.1+Math.PI);
 kdTempleApproach(tx,tz,5.1+Math.PI);
 if(!kdYelkorShop('demirci',B.demirci))forge3(B.demirci);
 if(!kdYelkorShop('silah',B.silah))shop3(B.silah,{floors:2,sign:'SİLAHÇI',w:10,d:8});
 if(!kdYelkorShop('zirh',B.zirh))shop3(B.zirh,{floors:2,sign:'ZIRHÇI',w:10,d:8,tile:M.tileB});
 if(!kdYelkorShop('iksir',B.iksir))shop3(B.iksir,{floors:2,sign:'İKSİRCİ',w:9,d:8,signCol:'#14301e'});
 if(!kdYelkorShop('depo',B.depo))shop3(B.depo,{floors:1,sign:'DEPO',w:13,d:8,wallM:M.stone,tile:M.tileD,hip:false});
 if(!kdYelkorShop('ahir',B.ahir))shop3(B.ahir,{floors:1,sign:'AHIR',w:18,d:9,wallM:M.plank,tile:M.tileD,hip:false,h1:3,rise:2.2});
 yelkorStableYard();
 kdYelkorWatchtower(B.kule);
 kdYelkorLanterns();
 for(const [r,t] of GATES){const [x,z]=ANG(r,t);kdSehirKapisi(x,z,t)}
 const gateEdge=12.9/KD_TOWN_SCALE;
 for(let i=0;i<4;i++){const t0=GATES[i][1]+gateEdge/GATES[i][0],t1=GATES[(i+1)%4][1]-gateEdge/GATES[(i+1)%4][0];let a=t0,b=t1;if(b<a)b+=Math.PI*2;const pts=[];for(let k=0;k<=12;k++){const t=a+(b-a)*k/12;pts.push(ANG(GATES[i][0]+(GATES[(i+1)%4][0]-GATES[i][0])*k/12,t))}wall3(pts)}
 const PR={};for(const id of ['wooden_barrels_01','wooden_crate_02','wooden_bucket_01'])PR[id]=await modelLOD(id,[38,110]);
 const put=(id,x,z,ry=0,s=1)=>PR[id].add(M4(x,H(x,z),z,ry,s));
 for(const k of ['silah','zirh','iksir','depo']){const b=CITY.b[k];const sx=Math.cos(b.ry),sz=-Math.sin(b.ry);put('wooden_crate_02',b.door[0]+sx*3.6,b.door[1]+sz*3.6,b.ry);put('wooden_barrels_01',b.door[0]-sx*3.8,b.door[1]-sz*3.8,b.ry+1)}
 for(const k in PR)PR[k].finalize();
 for(const [lr,lt,i,dd] of [[19.5,.39,5,9],[19.5,3.53,5,9],[62,Math.PI/2,5,9]]){const [x,z]=ANG(lr,lt);const l=new THREE.PointLight(0xffb060,i,dd,2);l.position.set(x,H(x,z)+2.4,z);scene.add(l);FIRES.push(l)}};

// ---------- pazar tezgâhı: taş kaide, kırmızı direkler, kavisli kiremit çatı, kumaş saçak, mallar ----------
function stall3(x,z,ry,i){const M=aMats();const g=base3(x,z,ry);const w=4.2,d=2.8;mesh(uvBox(w+.4,.35,d+.4,1.5),M.stone,0,.05,0,0,g);
 for(const sx of [-1,1])for(const sz of [-1,1])pillar(g,sx*(w/2-.15),sz*(d/2-.15),.2,2.5,M,.13);
 mesh(uvBox(w-.4,.9,.7,1.2),M.plank,0,.75,d/2-.5,0,g);mesh(uvBox(w-.2,.1,.9,1),M.dark,0,1.24,d/2-.5,0,g);
 mesh(uvBox(w-.4,1.6,.12,1.2),M.plank,0,1,-d/2+.2,0,g);mesh(uvBox(w-.4,.08,.5,1),M.dark,0,1.6,-d/2+.45,0,g);
 const cols=[0x7a2a1e,0x2a4a6a,0x6a5a2a,0x2a5a3a];const cl=reg(new THREE.MeshStandardMaterial({color:cols[i%4],roughness:1,map:tex('hinoki_planks','diff',1,true)}));
 const aw=new THREE.PlaneGeometry(w-.2,.55,8,1);const ap=aw.attributes.position;for(let k=0;k<ap.count;k++)ap.setZ(k,Math.sin(ap.getX(k)*3)*.04);aw.computeVertexNormals();mesh(aw,cl,0,2.58,d/2+.02,0,g);
 roof3(g,w,d,3.1,1.1,.8,.6,i%2?M.tileB:M.tileG,true,true);
 const goods=[M.wood,M.cloth,M.bronze,M.plank];for(let k=0;k<4;k++){mesh(uvBox(.5,.32,.4,1),goods[(k+i)%4],-1.3+k*.85,1.45,d/2-.5,(k%2)*.3,g)}
 for(let k=0;k<3;k++){const j=mesh(new THREE.CylinderGeometry(.16,.2,.42,10),M.bronze,-1+k,1.85,-d/2+.45,0,g)}
 COL.push({x,z,hw:(w+.4)/2,hd:(d+.4)/2,ry})}

// Freestanding signs beside entrances: one board, no roof or crossbar across text.
function signPost(g,txt,x,z,col){const M=aMats(),sg=new THREE.Group();sg.position.set(x,0,z);g.add(sg);
 for(const side of [-1,1]){const xx=side*2.46;mesh(new THREE.CylinderGeometry(.10,.13,3.9,8),M.dark,xx,1.95,0,0,sg);mesh(new THREE.CylinderGeometry(.21,.25,.25,8),M.stoneDark,xx,.125,0,0,sg)}
 sign3(sg,txt,3.35,0,col,true);
 g.updateMatrixWorld(true);
 COL.push(...[-1,1].map(side=>{const v=new THREE.Vector3(x+side*2.46,0,z).applyMatrix4(g.matrixWorld);return{x:v.x,z:v.z,r:.3}}))}
 
/* =================== BÜYÜK YELKOR: dış halka, yel değirmeni, köprüler =================== */
// köprüler: yürünebilir güverte listesi (gY bunları kullanır)
const BRS=YELKOR_BRIDGES;
deckY=function(x,z){let y=-1e9;for(const b of BRS){const al=b.rot?z-b.z:x-b.cx,ac=b.rot?x-b.cx:z-b.z;if(Math.abs(ac)>b.w||Math.abs(al)>b.half)continue;const u=al/b.half;y=Math.max(y,(b.y0??5.1)+(b.rise??2.75)*(1-u*u))}return y};
const yelkorSuKopru=b=>typeof waterY==='function'?waterY(b.z):(b.ab??-2)+1;
function bridge3(b){const M=aMats();const g=base3(b.cx,b.z,b.rot||0);g.position.y=0;const L=b.half*2,W=b.w*2;const n=24;const AB=b.ab??-2,AR=b.ar??8.5;
 // güverte: eğriyi izleyen taş döşeme + yan kemerli taş duvarlar (gerçek açıklıklı şekil)
 const pts=[];for(let i=0;i<=n;i++){const u=-1+2*i/n;pts.push([u*b.half,(b.y0??5.1)+(b.rise??2.75)*(1-u*u)])}
 const sh=new THREE.Shape();sh.moveTo(-b.half-2,AB);sh.lineTo(-b.half-2,pts[0][1]-.05);pts.forEach(([x,y])=>sh.lineTo(x,y-.05));sh.lineTo(b.half+2,pts[n][1]-.05);sh.lineTo(b.half+2,AB);
 sh.lineTo(AR,AB);sh.absarc(0,AB,AR,0,Math.PI,false);sh.lineTo(-b.half-2,AB);
 const eg=new THREE.ExtrudeGeometry(sh,{depth:W,bevelEnabled:false,curveSegments:24});eg.translate(0,0,-W/2);const uv=eg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/3,uv.getY(i)/3);eg.computeVertexNormals();mesh(eg,(b.mat||M.wallStone),0,0,0,0,g);
 for(let i=0;i<n;i++){const [x0,y0]=pts[i],[x1,y1]=pts[i+1];const L2=Math.hypot(x1-x0,y1-y0);const d=mesh(uvBox(L2+.05,.14,W-.2,2),M.cob,(x0+x1)/2,(y0+y1)/2+.02,0,0,g);d.rotation.z=Math.atan2(y1-y0,x1-x0);
  for(const s of [-1,1]){const r=mesh(uvBox(L2+.05,.5,.35,1.5),M.stoneDark,(x0+x1)/2,(y0+y1)/2+.3,s*(W/2-.17),0,g);r.rotation.z=d.rotation.z;const cap=mesh(uvBox(L2+.05,.12,.46,1.5),M.stone,(x0+x1)/2,(y0+y1)/2+.60,s*(W/2-.17),0,g);cap.rotation.z=d.rotation.z}
  if(i%3===0)for(const s of [-1,1]){mesh(uvBox(.4,1.1,.4,1),M.red,x0,y0+.6,s*(W/2-.17),0,g);mesh(uvBox(.55,.18,.55,1),M.tileD,x0,y0+1.2,s*(W/2-.17),0,g)}}
 // Kemer örgüsü, kilit taşı, korkuluk altı silmesi ve suyla buluşan ıslak temel. Hepsi yüzde kabartmadır; geçiş ve çarpışma değişmez.
 const yas=M.yosun||(M.yosun=reg(Object.assign(M.wallStone.clone(),{color:new THREE.Color(0x6f7a5c),roughness:.72}))),hw=(b.half??0),yT=yelkorSuKopru(b);
 for(const s of [-1,1]){const zf=s*(W/2+.03),k=19;
  for(let i=0;i<k;i++){const a=Math.PI*(i+.5)/k,kilit=i===(k-1)/2,h=kilit?1.12:.78+.10*(i%2),r=AR+h/2-.03,y=AB+Math.sin(a)*r;if(y<yT-1.2)continue;
   const v=mesh(uvBox(Math.PI*(AR+h/2)/k-.07,h,kilit?.34:.22+.04*(i%2),1.6),i%3?M.stone:M.stoneDark,Math.cos(a)*r,y,zf,0,g);v.rotation.z=a-Math.PI/2}
  for(let i=0;i<n;i++){const [x0,y0]=pts[i],[x1,y1]=pts[i+1],c=mesh(uvBox(Math.hypot(x1-x0,y1-y0)+.06,.20,.30,1.5),M.stone,(x0+x1)/2,(y0+y1)/2-.10,s*(W/2+.07),0,g);c.rotation.z=Math.atan2(y1-y0,x1-x0)}
  const xi=Math.sqrt(Math.max(0,AR*AR-(yT-AB)**2))+.12;for(const e of [-1,1])for(let i=0,x=xi;x<hw-.6;i++){const L_=1.1+.8*hash(i,s*3+e+7),h=.55+.35*hash(i,s*5+e+17);if(H(b.cx+e*(x+L_/2),b.z+zf)<yT+.5)mesh(uvBox(L_-.05,h+1,.16+.10*hash(i,s+e+27),1.6),yas,e*(x+L_/2),yT+h/2-.5,zf,0,g);x+=L_}
 }
 // Continue parapets six metres onto both dry approaches; joined to the bridge rails.
 for(const end of [-1,1])for(const side of [-1,1]){
  const ac=side*(b.w-.17),segments=6;
  for(let i=0;i<segments;i++){const a0=end*(b.half+i*YELKOR_RAIL_END/segments),a1=end*(b.half+(i+1)*YELKOR_RAIL_END/segments);
   const y0=i===0?b.y0:Math.max(H(b.cx+a0,b.z+ac),b.y0-.10),y1=Math.max(H(b.cx+a1,b.z+ac),b.y0-.10);
   const wall=mesh(uvBox(Math.hypot(a1-a0,y1-y0)+.04,.62,.42,1.5),M.stoneDark,(a0+a1)/2,(y0+y1)/2+.31,ac,0,g);wall.rotation.z=Math.atan2(y1-y0,a1-a0)+(end<0?Math.PI:0);
  }
  const a=end*(b.half+YELKOR_RAIL_END),y=H(b.cx+a,b.z+ac);
  mesh(uvBox(.68,1.0,.64,1),M.stone,a,y+.5,ac,0,g);mesh(uvBox(.78,.15,.73,1),M.stoneDark,a,y+1.02,ac,0,g);
 }
 for(const sx of [-1,1])for(const s of [-1,1]){const lg=new THREE.Group();lg.position.set(sx*(b.half+1),pts[sx<0?0:n][1],s*(W/2-.2));g.add(lg);mesh(uvBox(.6,1.6,.6,1),M.stone,0,.8,0,0,lg);mesh(uvBox(.9,.7,.9,1),M.stoneDark,0,1.95,0,0,lg);const rr=new THREE.Group();rr.position.y=2.35;lg.add(rr);roof3(rr,.6,.6,0,.45,.35,.25,M.tileD,true,false)}
 return g}
bridge=function(){for(const b of BRS)bridge3(b)};

// yel değirmeni (dönen kanatlar ayrı, birleştirilmez)
const WINDMILLS=[];
function windmill3(x,z,ry){const M=aMats();const g=base3(x,z,ry);mesh(new THREE.CylinderGeometry(3.2,4.2,1,16),M.stone,0,.3,0,0,g);
 const tw=mesh(new THREE.CylinderGeometry(2.4,3.4,9,16,1,true),M.wallStone,0,5,0,0,g);mesh(new THREE.CylinderGeometry(2.5,2.5,.35,16),M.dark,0,9.5,0,0,g);
 const cap=mesh(new THREE.ConeGeometry(3.1,3.2,16),M.tileD,0,11.2,0,0,g);mesh(new THREE.SphereGeometry(.3,8,6),M.bronze,0,12.9,0,0,g);
 for(const [yy,a] of [[2,0],[5.2,1.2],[7.4,-.9]]){const w=mesh(new THREE.PlaneGeometry(.8,1.1),M.lattice,Math.sin(a)*(2.95-yy*.08),yy,Math.cos(a)*(2.95-yy*.08),a,g)}
 mesh(new THREE.PlaneGeometry(1.5,2.4),M.plank,0,1.7,3.27,0,g);
 const hub=new THREE.Group();hub.position.set(0,9.2,3.2);g.add(hub);const hm=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.8,10),M.dark);hm.rotation.x=Math.PI/2;hub.add(hm);
 for(let k=0;k<4;k++){const arm=new THREE.Group();arm.rotation.z=k*Math.PI/2;hub.add(arm);const sp=new THREE.Mesh(uvBox(.25,7.5,.2,1),M.wood);sp.position.y=3.9;arm.add(sp);
  const sail=new THREE.Mesh(new THREE.PlaneGeometry(1.7,5.6),M.cloth);sail.position.set(.95,4.4,.06);arm.add(sail);for(let r=0;r<5;r++){const rb=new THREE.Mesh(uvBox(1.9,.08,.08,1),M.wood);rb.position.set(.95,2+r*1.2,.1);arm.add(rb)}}
 hub.traverse(o=>{if(o.isMesh){o.castShadow=true;reg(o.material)}});WINDMILLS.push(hub);COL.push({x,z,r:4.4});return g}
{const _u3=update;update=function(dt){_u3(dt);for(const h of WINDMILLS)h.rotation.z+=dt*.35}}

// köy içi ağaç noktaları (dış halka, yol ve binalardan uzak)
function villageTreeSpots(){const out=[];let s=91;const rr=()=>{s=(s*16807)%2147483647;return s/2147483647};
 for(let i=0;i<260&&out.length<46;i++){const a=rr()*Math.PI*2,r=56+rr()*32;const [x,z]=ANG(r,a);if(!yelkorRoadClearance(x,z,3)||yelkorStableReserved(x,z,6))continue;
  let ok=true;for(const c of COL){if(Math.hypot(c.x-x,c.z-z)<(c.hw?Math.max(c.hw,c.hd)+5:c.r+4)){ok=false;break}}if(!ok)continue;out.push([x,z,rr()<.3?3:[0,1,4][Math.floor(rr()*3)]])}return out}

// büyük Yelkor: mevcut iç halkaya ek dış halka
{const _bv=buildVillage;buildVillage=async function(){await _bv();const M=aMats();
  const gateA=GATES.map(g=>g[1]);const nearGate=t=>gateA.some(g=>{let d=Math.abs(((t-g)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI);return d<.24});
  let i=0;for(let k=0;k<22;k++){const t=k/22*Math.PI*2+.07;if(nearGate(t)||(t>4.8&&t<6.25))continue;const r=k%2?77:82;const [x,z]=ANG(r,t);if(yelkorStableReserved(x,z,10))continue;
   if(Math.abs(t-.8)<.14){windmill3(x,z,t+Math.PI);continue}
   const w=7+(k%3)*1.5,d=6+(k%2);const b={x,z,ry:t+Math.PI,w,d};if(k%5===3)continue;
   const kind=(k===7||k===14)?'pavilion':k%2?'timber':'moon';
   const wide=kind==='timber'?w+2:w+1;
   if(!kdYelkorLot(kind,b,wide,d+1,kind==='pavilion'?9.8:kind==='moon'?7:6.3))house3(b,i);
   i++}
  for(const [r,t] of GATES)for(const s of [-1,1]){const [x,z]=ANG(r-14,t+s*.16);if(!kdYelkorLot('pavilion',{x,z,ry:t+Math.PI},7.6,8.7,11.6))tower3({x,z})}
  bridge()}}
