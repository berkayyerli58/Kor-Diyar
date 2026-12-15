/* =================== KUMHİSAR — fantastik çöl krallığı (2. bölge, ışınlayıcıyla gidilir) ===================
   Ayrı bölge: ana haritanın dışında (KH merkezli 1600×1600 m), kendi yükseklik ızgarası ve parçalı (chunk) arazisi.
   Şehir: kuzeyde altın kubbeli saray, ortada çeşmeli taş meydan, batıda vaha + şelale + iskeleler, doğuda zanaat ve ticaret,
   güneyde büyük kemerli kapı ve kanal üzerindeki taş köprü. Dışarıda kum tepeleri, kayalık dağlar, kaya kemerleri, harabeler,
   dağa oyulmuş Kadim Firavun Mezarı girişi. Tüm geometri yüklemede bir kez üretilir. */
const KH={x:3000,z:0,S:1600,wy:6};
const inKH=(x,z)=>Math.abs(x-KH.x)<KH.S/2&&Math.abs(z-KH.z)<KH.S/2;
const KL=(lx,lz)=>[KH.x+lx,KH.z+lz];
function HDraw(x,z){const lx=x-KH.x,lz=z-KH.z;
 let h=10+fbm(x*.003,z*.003,4)*26-8;
 h+=Math.pow(Math.abs(Math.sin(lx*.021+lz*.012+fbm(x*.006,z*.006)*4)),2)*5*fbm(x*.01+3,z*.01,2);
 const pd=pathDist(x,z),dc=Math.hypot(lx,lz);const rg=1-Math.abs(fbm(x*.008,z*.008,4)*2-1);const mm=sm((fbm(x*.0022+7,z*.0022-3,4)-.55)/.12)*sm((pd-35)/90)*sm((dc-230)/140);h+=mm*(18+rg*rg*85);
 const r=Math.max(Math.abs(lx),Math.abs(lz))/(KH.S/2);if(r>.8)h+=sm((r-.8)/.2)*(70+rg*90);
 const dt=Math.hypot(lx-330,lz+330)*(1+(fbm(x*.012,z*.012,3)-.5)*.5);if(dt<170){const u=1-dt/170,rg=1-Math.abs(fbm(x*.02+3,z*.02,4)*2-1);h+=Math.pow(u,1.4)*(70+rg*rg*45)+Math.sin(Math.atan2(lz+330,lx-330)*5+fbm(x*.01,z*.01)*4)*u*u*10}
 if(dc<185)h=lerp(10,h,sm((dc-145)/40));
 {const ds=Math.hypot(lx-258,lz+258);if(ds<48)h=lerp(12,h,sm((ds-28)/20))}// mezar önü düzlüğü
 if(pd<40)h=lerp(h,Math.min(h,10+fbm(x*.01,z*.01)*3),1-sm((pd-6)/34));
 const doa=Math.hypot(lx+75,lz-15);if(doa<46)h=lerp(1.5,h,sm((doa-30)/16));
 const ch=Math.abs(lz-160);if(Math.abs(lx)<230&&ch<17)h=lerp(1.5,h,sm((ch-8)/9));
 const dw=Math.hypot(lx+112,lz-15);if(dw<20)h+=Math.pow(1-dw/20,1.1)*16;
 return h}
// yükseklik ızgarası (4 m)
const KG={N:0,S:4,a:null};
function buildKHGrid(){const N=Math.round(KH.S/KG.S)+1;KG.N=N;KG.a=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=KH.x-KH.S/2+i*KG.S,z=KH.z-KH.S/2+j*KG.S;KG.a[j*N+i]=HDraw(x,z)}}
{const _H=H;H=function(x,z){if(!inKH(x,z))return _H(x,z);if(!KG.a)return HDraw(x,z);const fx=(x-KH.x+KH.S/2)/KG.S,fz=(z-KH.z+KH.S/2)/KG.S;const N=KG.N;const ix=Math.min(N-2,Math.max(0,fx|0)),iz=Math.min(N-2,Math.max(0,fz|0)),tx=fx-ix,tz=fz-iz,i=iz*N+ix;
  const a=KG.a[i],b=KG.a[i+1],c=KG.a[i+N],d=KG.a[i+N+1];return a+(b-a)*tx+(c-a)*tz+(a-b-c+d)*tx*tz}}
const khWater=(x,z)=>{const lx=x-KH.x,lz=z-KH.z;return Math.hypot(lx+75,lz-15)<36||(Math.abs(lx)<230&&Math.abs(lz-160)<10)};
// KH yolları (arazi dokusu ve düzleştirme için)
PATHS.push([KL(0,40),KL(0,200),KL(10,320),KL(-60,460)],[KL(60,-20),KL(160,-120),KL(250,-250)],[KL(-40,60),KL(-200,120),KL(-380,90)],[KL(90,30),KL(260,60),KL(420,20)]);

// ---------- dokular: kum taşı blok (albedo+normal), çizgili tente, bayrak, palmiye yaprağı ----------
function blockSet(base,mort,S=512,cols=6,rows=10){const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');const n=document.createElement('canvas');n.width=n.height=S;const y=n.getContext('2d');
 const B=new THREE.Color(base);let sd=5;const rr=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};x.fillStyle=mort;x.fillRect(0,0,S,S);y.fillStyle='rgb(128,128,255)';y.fillRect(0,0,S,S);const bh=S/rows;
 for(let r=0;r<rows;r++){const off=(r%2)*(S/cols/2);for(let k=-1;k<=cols;k++){const bw=S/cols;const bx=k*bw+off+2,by=r*bh+2,w=bw-4,h=bh-4;const v=.82+rr()*.3;
  x.fillStyle=`rgb(${Math.min(255,Math.pow(B.r,1/2.2)*255*v)|0},${Math.min(255,Math.pow(B.g,1/2.2)*255*v)|0},${Math.min(255,Math.pow(B.b,1/2.2)*255*v)|0})`;x.fillRect(bx,by,w,h);
  const g=y.createLinearGradient(bx,0,bx+w,0);g.addColorStop(0,'rgb(70,128,255)');g.addColorStop(.06,'rgb(128,128,255)');g.addColorStop(.94,'rgb(128,128,255)');g.addColorStop(1,'rgb(186,128,255)');y.fillStyle=g;y.fillRect(bx,by,w,h);
  const g2=y.createLinearGradient(0,by,0,by+h);g2.addColorStop(0,'rgba(128,186,255,.8)');g2.addColorStop(.1,'rgba(128,128,255,0)');g2.addColorStop(.9,'rgba(128,128,255,0)');g2.addColorStop(1,'rgba(128,70,255,.8)');y.fillStyle=g2;y.fillRect(bx,by,w,h)}}
 for(let i=0;i<2600;i++){x.fillStyle=`rgba(${rr()<.5?'90,60,30':'255,240,210'},${rr()*.07})`;x.fillRect(rr()*S,rr()*S,1+rr()*5,1+rr()*5)}
 for(let i=0;i<14;i++){x.strokeStyle='rgba(60,40,20,.35)';x.lineWidth=1;x.beginPath();let px=rr()*S,py=rr()*S;x.moveTo(px,py);for(let k=0;k<5;k++){px+=rr()*20-10;py+=rr()*14;x.lineTo(px,py)}x.stroke()}
 const T=(cv,s)=>{const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;if(s)t.colorSpace=THREE.SRGBColorSpace;return t};return{map:T(c,1),normalMap:T(n,0)}}
let DM=null;function dMats(){if(DM)return DM;const S=(o)=>reg(new THREE.MeshStandardMaterial(Object.assign({roughness:.9,metalness:0},o)));
 const sb=blockSet(0xd8b07a,'#7a5a38'),sl=blockSet(0xe7cda0,'#8a6a48',512,4,6),sd=blockSet(0xb08a5e,'#5a4028');
 const stripe=(a,b)=>canvasT(128,128,(c,w,h)=>{for(let i=0;i<8;i++){c.fillStyle=i%2?a:b;c.fillRect(i*16,0,16,h)}c.fillStyle='rgba(0,0,0,.12)';c.fillRect(0,h-10,w,10)});
 const banner=canvasT(128,256,(c,w,h)=>{c.fillStyle='#8a1a18';c.fillRect(0,0,w,h);c.strokeStyle='#d8a840';c.lineWidth=8;c.strokeRect(8,8,w-16,h-40);c.fillStyle='#e0b850';c.beginPath();c.arc(w/2,h*.4,26,0,7);c.fill();c.fillStyle='#8a1a18';c.beginPath();c.arc(w/2+9,h*.4-6,22,0,7);c.fill();
  c.fillStyle='#8a1a18';c.beginPath();c.moveTo(0,h-32);c.lineTo(w/2,h);c.lineTo(w,h-32);c.lineTo(w,h);c.lineTo(0,h);c.fill();c.clearRect(0,h-30,w,30);c.fillStyle='#8a1a18';c.beginPath();c.moveTo(0,h-32);c.lineTo(w/2,h-2);c.lineTo(w,h-32);c.fill()});
 const frond=canvasT(64,256,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#3c5a22';c.lineWidth=3;c.beginPath();c.moveTo(w/2,0);c.lineTo(w/2,h);c.stroke();for(let i=4;i<h;i+=5){const l=(1-Math.abs(i/h-.45)*1.6)*w*.5;c.strokeStyle=`rgb(${40+(i%3)*10},${92+(i%5)*8},${30})`;c.lineWidth=3;c.beginPath();c.moveTo(w/2,i);c.lineTo(w/2-l,i+10);c.moveTo(w/2,i);c.lineTo(w/2+l,i+10);c.stroke()}});
 const gold=canvasT(64,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#8a6420');g.addColorStop(.5,'#f4d27a');g.addColorStop(1,'#8a6420');c.fillStyle=g;c.fillRect(0,0,w,h)});
 const dark=S({color:0x0d0907,roughness:1});
 DM={sand:S({map:sb.map,normalMap:sb.normalMap,normalScale:new THREE.Vector2(1.2,1.2)}),sandL:S({map:sl.map,normalMap:sl.normalMap}),sandD:S({map:sd.map,normalMap:sd.normalMap}),
  gold:S({map:gold,color:0xffd37a,roughness:.28,metalness:.9}),bronze:S({color:0xa87a3a,roughness:.4,metalness:.8}),wood:aMats().dark,plank:aMats().plank,dark,
  tentR:S({map:stripe('#9a2a1e','#e8dcc0'),side:THREE.DoubleSide}),tentB:S({map:stripe('#1e4a7a','#e8dcc0'),side:THREE.DoubleSide}),tentG:S({map:stripe('#2a6a3a','#e8d8a0'),side:THREE.DoubleSide}),
  banner:S({map:banner,side:THREE.DoubleSide,transparent:false,alphaTest:.5}),frond:S({map:frond,side:THREE.DoubleSide,alphaTest:.45,roughness:.8}),bark:pbr('bark_brown_02',1,{mat:{color:new THREE.Color(0xc0a080)}}),
  rock:S({map:tex('cliff_side','diff',1,true),normalMap:tex('cliff_side','nor',1),color:0xd8a878}),cob:aMats().cob,lattice:aMats().lattice,fire:new THREE.MeshBasicMaterial({color:0xff8a30})};reg(DM.bark);return DM}

// ---------- mimari parçalar ----------
function dBox(g,w,h,d,M,x,y,z,ts=3){return mesh(uvBox(w,h,d,ts),M,x,y,z,0,g)}
function crenel(g,w,d,y,M){const n=Math.max(2,Math.round(w/1.6));for(let i=0;i<n;i++){const x=-w/2+(i+.5)*w/n;if(i%2===0){dBox(g,w/n*.9,.8,.5,M,x,y+.4,d/2-.25,1);dBox(g,w/n*.9,.8,.5,M,x,y+.4,-d/2+.25,1)}}
 const m=Math.max(2,Math.round(d/1.6));for(let i=0;i<m;i++){const z=-d/2+(i+.5)*d/m;if(i%2===0){dBox(g,.5,.8,d/m*.9,M,w/2-.25,y+.4,z,1);dBox(g,.5,.8,d/m*.9,M,-w/2+.25,y+.4,z,1)}}}
function archShape(w,h){const s=new THREE.Shape();const r=w/2;s.moveTo(-r,0);s.lineTo(-r,h-r);s.absarc(0,h-r,r,Math.PI,0,true);s.lineTo(r,0);s.lineTo(-r,0);return s}
function archOpening(g,x,y,z,w,h,ry,M,door){const D=dMats();const sg=new THREE.ShapeGeometry(archShape(w,h),16);const m=mesh(sg,door?D.plank:D.dark,x,y,z,ry,g);
 const fr=new THREE.Shape();const r=w/2+.35;fr.moveTo(-r,0);fr.lineTo(-r,h-w/2);fr.absarc(0,h-w/2,r,Math.PI,0,true);fr.lineTo(r,0);fr.lineTo(r-.35,0);fr.lineTo(r-.35,h-w/2);fr.absarc(0,h-w/2,w/2,0,Math.PI,false);fr.lineTo(-r+.35,0);fr.lineTo(-r,0);
 const fg=new THREE.ExtrudeGeometry(fr,{depth:.25,bevelEnabled:false,curveSegments:16});const uv=fg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/2,uv.getY(i)/2);const f=mesh(fg,M||D.sandL,x,y,z-.1,ry,g);
 if(ry){f.position.x=x-Math.sin(ry)*.1;f.position.z=z-Math.cos(ry)*.1+.1}return m}
function onionDome(g,r,x,y,z,M){const pts=[];for(let i=0;i<=24;i++){const t=i/24;const a=t*Math.PI*.95;const rr=Math.sin(a)*(1+.18*Math.sin(t*Math.PI*1.2))*r*(t>.75?(1-(t-.75)*2.6):1);pts.push(new THREE.Vector2(Math.max(.02,rr),Math.cos(Math.PI-a)*r*.2+t*r*1.55))}
 const lg=new THREE.LatheGeometry(pts,28);const m=mesh(lg,M||dMats().gold,x,y,z,0,g);mesh(new THREE.CylinderGeometry(r*1.02,r*1.05,r*.25,28),dMats().sandL,x,y-r*.1,z,0,g);
 mesh(new THREE.ConeGeometry(r*.08,r*.9,8),dMats().gold,x,y+r*1.95,z,0,g);mesh(new THREE.SphereGeometry(r*.11,10,8),dMats().gold,x,y+r*1.55,z,0,g);return m}
function bannerOn(g,x,y,z,ry,s=1){const b=mesh(new THREE.PlaneGeometry(1.6*s,3.2*s),dMats().banner,x,y,z,ry,g);b.castShadow=false;return b}
function dHouse(x,z,ry,w,d,h,o={}){const D=dMats();const g=base3(x,z,ry);dBox(g,w+.8,.8,d+.8,D.sandD,0,.0,0,2);
 dBox(g,w,h,d,o.M||D.sand,0,h/2+.35,0);dBox(g,w+.4,.35,d+.4,D.sandL,0,h+.45,0,2);crenel(g,w+.3,d+.3,h+.6,o.M||D.sand);
 archOpening(g,0,.4,d/2+.02,2.2,3.2,0,D.sandL,true);for(const s of [-1,1])if(w>6)archOpening(g,s*w/3.2,h*.52,d/2+.02,1.1,1.8,0,D.sandL,false);
 if(o.awn){const aw=mesh(new THREE.PlaneGeometry(w*.7,2.4,6,1),o.awn,0,3.6,d/2+1.1,0,g);aw.rotation.x=-1.05;for(const s of [-1,1])mesh(new THREE.CylinderGeometry(.06,.06,3.4,6),D.wood,s*w*.33,1.7,d/2+2.1,0,g)}
 if(o.dome)onionDome(g,Math.min(w,d)*.28,0,h+.65,0);if(o.upper){dBox(g,w*.6,2.6,d*.6,o.M||D.sand,0,h+1.95,-d*.1);crenel(g,w*.6+.2,d*.6+.2,h+3.25,D.sandL)}
 if(o.sign)signPost(g,o.sign,w/2+1.6,d/2+2.4,'#5a1a10');COL.push({x,z,hw:(w+.8)/2,hd:(d+.8)/2,ry});return g}

// ---------- saray ----------
function palace(lx,lz){const D=dMats();const [x,z]=KL(lx,lz);const g=base3(x,z,0);const W=44,Dp=26;
 // yükseltilmiş avlu + geniş merdiven
 dBox(g,W+20,2.4,Dp+18,D.sandD,0,.8,4,3);for(let i=0;i<8;i++)dBox(g,18,(i+1)*.3,.6,D.sandL,0,(i+1)*.15-.3,Dp/2+13+(7-i)*.6,1);
 for(const s of [-1,1]){dBox(g,1,1.2,(Dp+18),D.sandL,s*(W/2+10),2.6,4,1);for(let i=0;i<9;i++)mesh(new THREE.CylinderGeometry(.18,.18,1,8),D.sandL,s*(W/2+10),2.4,-4+i*2.4-Dp/2+8,0,g)}
 // ana gövde: iki kat, kemerli revak
 const y0=2;dBox(g,W,12,Dp,D.sand,0,y0+6,0);dBox(g,W+.8,.6,Dp+.8,D.sandL,0,y0+6.2,0,2);dBox(g,W+1,.7,Dp+1,D.sandL,0,y0+12.2,0,2);crenel(g,W+.6,Dp+.6,y0+12.5,D.sand);
 for(let i=0;i<9;i++){const xx=-W/2+2.4+i*(W-4.8)/8;if(i===4)continue;archOpening(g,xx,y0+.4,Dp/2+.02,2.6,4.6,0,D.sandL,false);archOpening(g,xx,y0+7,Dp/2+.02,1.6,3,0,D.sandL,false);
  mesh(new THREE.CylinderGeometry(.42,.48,5,14),D.sandL,xx+2.2,y0+2.8,Dp/2+.6,0,g)}
 // büyük kemerli giriş (iwan) + kapı
 dBox(g,12,15,3,D.sandL,0,y0+7.5,Dp/2+1.2);archOpening(g,0,y0,Dp/2+2.72,7,11,0,D.gold,true);bannerOn(g,-4.8,y0+9,Dp/2+2.9,0,1.2);bannerOn(g,4.8,y0+9,Dp/2+2.9,0,1.2);
 // merkez kubbe (kasnak üzerinde) + yardımcı kubbeler + köşe kuleleri/minareler
 mesh(new THREE.CylinderGeometry(8.5,9,5,28),D.sandL,0,y0+15,-2,0,g);for(let i=0;i<12;i++){const a=i/12*Math.PI*2;archOpening(g,Math.sin(a)*8.75,y0+13.6,-2+Math.cos(a)*8.75,1,2.4,a,D.sandL,false)}
 onionDome(g,8.6,0,y0+17.5,-2);for(const s of [-1,1]){onionDome(g,3.4,s*13,y0+12.9,-4);onionDome(g,2.4,s*13,y0+12.9,8)}
 for(const sx of [-1,1])for(const sz of [-1,1]){const tx=sx*(W/2+1),tz=sz*(Dp/2+1);mesh(new THREE.CylinderGeometry(2.4,2.8,18,16),D.sand,tx,y0+9,tz,0,g);mesh(new THREE.CylinderGeometry(2.9,2.9,.8,16),D.sandL,tx,y0+18,tz,0,g);onionDome(g,2.2,tx,y0+18.4,tz);
  if(sz>0)bannerOn(g,tx,y0+12,tz+2.85,0,1)}
 for(const s of [-1,1]){mesh(new THREE.CylinderGeometry(.9,1.1,28,12),D.sandL,s*8,y0+14,-Dp/2+1,0,g);mesh(new THREE.CylinderGeometry(1.5,1.5,.6,12),D.sandL,s*8,y0+24,-Dp/2+1,0,g);onionDome(g,1.1,s*8,y0+28,-Dp/2+1)}
 // muhafız heykelleri (avlu girişinde)
 COL.push({x,z,hw:W/2+1.5,hd:Dp/2+1.5,ry:0});return g}
// ---------- çeşmeli meydan ----------
function plaza(){const D=dMats();const [cx,cz]=KL(0,0);groundDisc(cx,cz,34,gmat('cobblestone_floor_08','#d8c0a0'),2.2,.06,64,10);
 const g=base3(cx,cz,0);for(let k=0;k<3;k++){const r=7-k*2.2,h=.8+k*.9;const ring=new THREE.CylinderGeometry(r,r+.2,h,40,1,true);mesh(ring,D.sandL,0,h/2,0,0,g);mesh(new THREE.RingGeometry(r-.45,r,40),D.sandL,0,h+.01,0,0,g).rotation.x=-Math.PI/2}
 const wm=khWaterMat();const wp=new THREE.Mesh(new THREE.CircleGeometry(6.6,40),wm);wp.rotation.x=-Math.PI/2;wp.position.set(cx,H(cx,cz)+.7,cz);scene.add(wp);
 mesh(new THREE.CylinderGeometry(.5,.8,5,12),D.sandL,0,3,0,0,g);onionDome(g,.9,0,5.4,0);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;mesh(new THREE.SphereGeometry(.35,10,8),D.gold,Math.sin(a)*2.4,2.7,Math.cos(a)*2.4,0,g)}
 COL.push({x:cx,z:cz,r:7.4});for(let i=0;i<8;i++){const a=i/8*Math.PI*2+.2;const [x,z]=[cx+Math.sin(a)*30,cz+Math.cos(a)*30];const pg=base3(x,z,0);mesh(new THREE.CylinderGeometry(.35,.45,3.2,10),D.sandL,0,1.6,0,0,pg);mesh(new THREE.CylinderGeometry(.7,.3,.6,10),D.bronze,0,3.4,0,0,pg);mesh(new THREE.SphereGeometry(.45,8,6),D.fire,0,3.75,0,0,pg);COL.push({x,z,r:.6})}}
// ---------- vaha, şelale, iskeleler ----------
let KHW=null;function khWaterMat(){if(KHW)return KHW;const b=waterMats.find(m=>m.isMeshPhysicalMaterial);KHW=b.clone();KHW.vertexColors=false;KHW.color.set(0x2fa7a2);KHW.opacity=.86;KHW.normalMap=b.normalMap.clone();KHW.normalMap.repeat.set(8,8);KHW.normalMap.needsUpdate=true;waterMats.push(KHW);reg(KHW);return KHW}
const FALLS=[];function oasis(){const D=dMats();const wm=khWaterMat();
 const [ox,oz]=KL(-75,15);const lake=new THREE.Mesh(new THREE.CircleGeometry(40,64),wm);lake.rotation.x=-Math.PI/2;lake.position.set(ox,KH.wy,oz);scene.add(lake);
 const chg=new THREE.PlaneGeometry(470,22,40,1);const ch=new THREE.Mesh(chg,wm);ch.rotation.x=-Math.PI/2;ch.position.set(KH.x,KH.wy,KH.z+160);scene.add(ch);
 // şelale: kayalık sırttan göle
 const ft=canvasT(64,256,(c,w,h)=>{c.clearRect(0,0,w,h);for(let i=0;i<120;i++){const x=Math.random()*w,l=40+Math.random()*120,y=Math.random()*h;const gr=c.createLinearGradient(0,y,0,y+l);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,`rgba(235,250,255,${.4+Math.random()*.5})`);gr.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gr;c.fillRect(x,y,1+Math.random()*3,l)}},true);
 const fm=new THREE.MeshStandardMaterial({map:ft,transparent:true,depthWrite:false,color:0xd8f4f4,roughness:.2,side:THREE.DoubleSide});const [fx,fz]=KL(-104,15);const fh=H(fx-6,fz)-KH.wy;
 for(const s of [0,1]){const f=new THREE.Mesh(new THREE.PlaneGeometry(9-s*2,Math.max(6,fh)),fm);f.position.set(fx+s*.8,KH.wy+Math.max(6,fh)/2,fz);f.rotation.y=Math.PI/2;scene.add(f);FALLS.push(ft)}
 // iskeleler
 for(const [a,L] of [[.6,14],[2.2,12],[4.4,16]]){const px=ox+Math.sin(a)*38,pz=oz+Math.cos(a)*38;const g=base3(px,pz,a+Math.PI);g.position.y=KH.wy+.6;
  dBox(g,3,.3,L,D.plank,0,0,L/2,1);for(let i=0;i<=L;i+=3)for(const s of [-1,1])mesh(new THREE.CylinderGeometry(.14,.16,3,6),D.wood,s*1.4,-1.2,i,0,g)}
 // kıyı kayaları
 for(let i=0;i<26;i++){const a=i/26*Math.PI*2;if(Math.abs(a-.6)<.15||Math.abs(a-2.2)<.15||Math.abs(a-4.4)<.15)continue;const r=41+Math.random()*3;const x=ox+Math.sin(a)*r,z=oz+Math.cos(a)*r;const s=1.2+Math.random()*1.8;
  const rg=new THREE.DodecahedronGeometry(s,1);const p=rg.attributes.position;for(let k=0;k<p.count;k++){const v=1+fbm(p.getX(k)+i,p.getZ(k),2)*.5;p.setXYZ(k,p.getX(k)*v,p.getY(k)*.6*v,p.getZ(k)*v)}rg.computeVertexNormals();mesh(rg,D.rock,x,H(x,z)-.3,z,Math.random()*6,null)}}
{const _u=update;let ft=0;update=function(dt){_u(dt);ft+=dt;for(const t of FALLS)t.offset.y=-ft*1.6}}
// ---------- surlar, kuleler, ana kapı ----------
function dWall(pts,R){const D=dMats();for(let i=0;i<pts.length-1;i++){const [x0,z0]=pts[i],[x1,z1]=pts[i+1];const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(x1-x0,z1-z0);const cx=(x0+x1)/2,cz=(z0+z1)/2;const y=Math.min(H(x0,z0),H(x1,z1))-.6;
  const g=new THREE.Group();g.position.set(cx,y,cz);g.rotation.y=a;scene.add(g);dBox(g,2.2,7,L+.4,D.sand,0,3.5,0);dBox(g,2.8,.4,L+.5,D.sandL,0,7.1,0,2);for(let k=0;k<Math.floor(L/1.4);k++)if(k%2===0)for(const s of [-1,1])dBox(g,.5,.9,.9,D.sand,s*1.15,7.7,-L/2+.7+k*1.4,1);
  const n=Math.max(1,Math.round(L/1.8));for(let k=0;k<n;k++){const u=(k+.5)/n;COL.push({x:x0+(x1-x0)*u,z:z0+(z1-z0)*u,r:1.3})}
  if(i%2===0){const t=base3(x0,z0,0);t.position.y=H(x0,z0)-.6;mesh(new THREE.CylinderGeometry(3,3.4,11,16),D.sand,0,5.5,0,0,t);mesh(new THREE.CylinderGeometry(3.4,3.4,.6,16),D.sandL,0,11.1,0,0,t);onionDome(t,2.6,0,11.5,0);bannerOn(t,Math.sin(a+Math.PI/2)*3.45,7,Math.cos(a+Math.PI/2)*3.45,a+Math.PI/2,1);COL.push({x:x0,z:z0,r:3.4})}}}
function dGate(lx,lz){const D=dMats();const [x,z]=KL(lx,lz);const g=base3(x,z,0);const W=20,Dp=9,Hh=13,ow=3.4,oh=6;
 const sh=new THREE.Shape();sh.moveTo(-W/2,0);sh.lineTo(-ow,0);sh.lineTo(-ow,oh);sh.absarc(0,oh,ow,Math.PI,0,true);sh.lineTo(ow,0);sh.lineTo(W/2,0);sh.lineTo(W/2,Hh);sh.lineTo(-W/2,Hh);sh.lineTo(-W/2,0);
 const eg=new THREE.ExtrudeGeometry(sh,{depth:Dp,bevelEnabled:false,curveSegments:20});eg.translate(0,-.6,-Dp/2);const uv=eg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/3,uv.getY(i)/3);eg.computeVertexNormals();mesh(eg,D.sand,0,0,0,0,g);
 const ag=new THREE.TorusGeometry(ow+.4,.4,8,24,Math.PI);for(const zz of [Dp/2+.05,-Dp/2-.05])mesh(ag,D.gold,0,oh-.6,zz,0,g);dBox(g,W+1,.6,Dp+1,D.sandL,0,Hh-.3,0,2);crenel(g,W+.6,Dp+.6,Hh,D.sand);
 for(const s of [-1,1]){const tx=s*(W/2+2.6);mesh(new THREE.CylinderGeometry(3.2,3.6,17,16),D.sand,tx,7.9,0,0,g);mesh(new THREE.CylinderGeometry(3.7,3.7,.7,16),D.sandL,tx,16.5,0,0,g);onionDome(g,2.8,tx,16.9,0);bannerOn(g,tx,10,3.75,0,1.3);bannerOn(g,s*5.6,8.5,Dp/2+.1,0,1.1)
  const fp=base3(x+s*6.5,z+Dp/2+4,0);mesh(new THREE.CylinderGeometry(.9,.5,1,12),D.bronze,0,1.3,0,0,fp);mesh(new THREE.CylinderGeometry(.18,.25,.8,8),D.bronze,0,.4,0,0,fp);mesh(new THREE.SphereGeometry(.6,10,8),D.fire,0,1.9,0,0,fp);COL.push({x:x+s*6.5,z:z+Dp/2+4,r:.9})}
 sign3(g,'KUMHİSAR',oh+ow+.6,Dp/2+.12,'#5a1410');sign3(g,'KUMHİSAR',oh+ow+.6,-Dp/2-.12,'#5a1410').rotation.y=Math.PI;
 for(const s of [-1,1])COL.push({x:x+s*(ow+(W/2-ow)/2),z,hw:(W/2-ow)/2+.1,hd:Dp/2,ry:0},{x:x+s*(W/2+2.6),z,r:3.6});return g}
// ---------- pazar tentesi ----------
function dTent(lx,lz,ry,M){const D=dMats();const [x,z]=KL(lx,lz);const g=base3(x,z,ry);for(const sx of [-1,1])for(const sz of [-1,1])mesh(new THREE.CylinderGeometry(.08,.09,3,6),D.wood,sx*2,1.5,sz*1.5,0,g);
 const r=mesh(new THREE.PlaneGeometry(4.6,3.8,6,4),M,0,3.05,0,0,g);r.rotation.x=-Math.PI/2+.18;const p=r.geometry.attributes.position;for(let k=0;k<p.count;k++)p.setZ(k,-Math.abs(p.getX(k))*.12+Math.sin(p.getY(k)*1.2)*.08);r.geometry.computeVertexNormals();
 dBox(g,3.8,.9,.8,D.plank,0,.45,1,1);for(let k=0;k<4;k++)mesh(new THREE.CylinderGeometry(.16,.2,.4,8),[D.bronze,D.gold,D.tentR,D.sandL][k],-1.3+k*.85,1.1,1,0,g);COL.push({x,z,hw:2.3,hd:1.9,ry})}
// ---------- palmiye (örnekli, tek geometri) ----------
function palmGeo(){const pts=[];for(let i=0;i<=8;i++){const t=i/8;pts.push(new THREE.Vector3(Math.sin(t*1.6)*1.2*t,t*9,0))}const tg=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),12,.28,7,false);
 const top=pts[8];const fr=[];for(let k=0;k<11;k++){const a=k/11*Math.PI*2;const pg=new THREE.PlaneGeometry(1.1,5.2,1,8);const p=pg.attributes.position;for(let i=0;i<p.count;i++){const v=(p.getY(i)+2.6)/5.2;p.setZ(i,-v*v*2.2);p.setY(i,v*5.2)}
  pg.rotateX(-Math.PI/2+.35+(k%3)*.12);pg.rotateY(a);pg.translate(top.x,top.y-.2,top.z);fr.push(pg)}return{trunk:tg,fronds:mergeGeometries(fr.map(g=>g.toNonIndexed()))}}
let PALMS=null;function palmGroup(){if(PALMS)return PALMS;const D=dMats();const G=palmGeo();const I=new THREE.Matrix4();PALMS=new InstLOD([[{geo:G.trunk,mat:D.bark,local:I},{geo:G.fronds,mat:D.frond,local:I}]],[260]);PALMS.radius=8;return PALMS}
function palm(x,z,s=1){palmGroup().add(M4(x,H(x,z)-.2,z,Math.random()*6.28,s*(.85+Math.random()*.35)))}
// ---------- kaya kemeri, harabe ----------
function rockArch(lx,lz,ry,s){const D=dMats();const [x,z]=KL(lx,lz);const tg=new THREE.TorusGeometry(10*s,3.4*s,10,24,Math.PI);const p=tg.attributes.position;for(let k=0;k<p.count;k++){const v=1+fbm(p.getX(k)*.15+lx,p.getY(k)*.15,3)*.35;p.setXYZ(k,p.getX(k)*v,p.getY(k),p.getZ(k)*v)}tg.computeVertexNormals();
 mesh(tg,D.rock,x,H(x,z)-2,z,ry,null);for(const sgn of [-1,1])COL.push({x:x+Math.cos(ry)*sgn*10*s,z:z-Math.sin(ry)*sgn*10*s,r:4*s})}
function ruins(lx,lz){const D=dMats();const [x,z]=KL(lx,lz);const g=base3(x,z,Math.random()*3);dBox(g,26,1,16,D.sandD,0,.2,0,3);for(let i=0;i<6;i++)for(const s of [-1,1]){const h=i%3===1?2+Math.random()*2:7+Math.random()*2;mesh(new THREE.CylinderGeometry(.7,.8,h,12),D.sandL,-10+i*4,h/2+.6,s*6,0,g);if(h>6)dBox(g,1.8,.6,1.8,D.sandL,-10+i*4,h+.9,s*6,1)}
 dBox(g,26,1.2,2,D.sandL,0,10,6,2);for(let i=0;i<5;i++){const b=dBox(g,2,1,1.6,D.sandL,-8+i*4+Math.random(),.9,-1+Math.random()*3,1);b.rotation.y=Math.random()}COL.push({x,z,r:3})}
// ---------- Kadim Firavun Mezarı girişi (dağa oyulmuş) ----------
function tomb(lx,lz){const D=dMats();const [x,z]=KL(lx,lz);const ry=Math.atan2(-lx,-lz);const g=base3(x,z,ry);g.position.y=12.2;
 for(let i=0;i<10;i++)dBox(g,22-i*.6,(i+1)*.45,1,D.sandL,0,(i+1)*.225-.4,14-i,1);dBox(g,24,1,10,D.sandD,0,.1,4,3);
 dBox(g,30,24,6,D.sandD,0,11,-4,4);// oyulmuş cephe kütlesi (dağa gömülü)
 for(const s of [-3,-1,1,3]){mesh(new THREE.CylinderGeometry(1,1.15,14,16),D.sandL,s*3.4,7.5,.2,0,g);dBox(g,2.6,.8,2.6,D.sandL,s*3.4,14.9,.2,1);dBox(g,2.6,.8,2.6,D.sandL,s*3.4,.7,.2,1)}
 dBox(g,26,2,3,D.sandL,0,16.2,.2,2);const pd=new THREE.Shape();pd.moveTo(-13,0);pd.lineTo(13,0);pd.lineTo(0,5);pd.lineTo(-13,0);const pg=new THREE.ExtrudeGeometry(pd,{depth:3,bevelEnabled:false});pg.translate(0,0,-1.3);mesh(pg,D.sandL,0,17.2,0,0,g);
 const sun=new THREE.Mesh(new THREE.CircleGeometry(1.6,24),D.gold);sun.position.set(0,19,1.75);g.add(sun);
 archOpening(g,0,.6,1.01,6,10,0,D.gold,false);
 // dev muhafız heykelleri: savaşçı modelinden taş döküm
 KH.statueQ=[g,x,z,ry];
 if(false){for(const s of [-1,1]){const ch=makeChar(WAR,7.2,m=>reg(new THREE.MeshStandardMaterial({map:D.sandL.map,normalMap:D.sandL.normalMap,color:0xe2c493,roughness:.95})));ch.obj.position.set(s*10.5,.6,4.5);ch.obj.rotation.y=s*-.25;g.add(ch.obj);dBox(g,4,1.2,4,D.sandD,s*10.5,0,4.5,1);COL.push({x:x+Math.cos(ry)*s*10.5+Math.sin(ry)*4.5,z:z-Math.sin(ry)*s*10.5+Math.cos(ry)*4.5,r:2.6})}}
 for(const s of [-1,1]){const fp=new THREE.Group();fp.position.set(s*6,1,10);g.add(fp);mesh(new THREE.CylinderGeometry(1,.6,1.2,12),D.bronze,0,1,0,0,fp);mesh(new THREE.SphereGeometry(.7,10,8),D.fire,0,1.7,0,0,fp)}
 COL.push({x:x-Math.sin(ry)*4,z:z-Math.cos(ry)*4,hw:15,hd:3,ry});return g}

// ---------- parçalı çöl arazisi ----------
function buildKHTerrain(){const D=dMats();buildKHGrid();
 const mat=new THREE.MeshStandardMaterial({roughness:.95,metalness:0});const sand=tex('coast_sand_01','diff',1,true),sandN=tex('coast_sand_01','nor',1),rock=tex('cliff_side','diff',1,true);
 mat.onBeforeCompile=sh=>{sh.uniforms.tS={value:sand};sh.uniforms.tR={value:rock};sh.uniforms.tSN={value:sandN};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;varying vec3 vWn;attribute vec3 kv;varying vec3 vKv;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvKv=kv;vWp=(modelMatrix*vec4(transformed,1.)).xyz;vWn=normalize(mat3(modelMatrix)*objectNormal);');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tS;uniform sampler2D tR;uniform sampler2D tSN;varying vec3 vWp;varying vec3 vWn;varying vec3 vKv;\nvec3 triR(float s){vec3 b=pow(abs(normalize(vWn)),vec3(4.));b/=b.x+b.y+b.z;return texture2D(tR,vWp.zy*s).rgb*b.x+texture2D(tR,vWp.xz*s).rgb*b.y+texture2D(tR,vWp.xy*s).rgb*b.z;}')
   .replace('#include <map_fragment>',`float sl=1.-normalize(vWn).y;float rk=smoothstep(.22,.42,sl);
    vec3 s1=texture2D(tS,vWp.xz*.11).rgb,s2=texture2D(tS,vWp.xz*.013).rgb;vec3 sand=mix(s1,s2,.4)*vec3(1.28,1.02,.7);
    float rip=sin(vWp.x*.55+vWp.z*.32+sin(vWp.z*.05)*3.)*.5+.5;sand*=.93+rip*.09;float mac=texture2D(tS,vWp.xz*.0021).g;sand*=mix(.86,1.1,mac);
    float mac2=texture2D(tS,vWp.xz*.0009+.3).r;sand*=mix(vec3(1.),vec3(1.06,.92,.8),smoothstep(.45,.75,mac2));
    float crk=1.-smoothstep(.0,.06,abs(sin(vWp.x*1.3+sin(vWp.z*.7)*2.)*sin(vWp.z*1.5+sin(vWp.x*.9)*2.)));vec3 mud=sand*vec3(.8,.66,.52)*(1.-crk*.35);sand=mix(sand,mud,vKv.x);
    vec3 grv=mix(sand,triR(.16)*vec3(1.05,.86,.66),.55)*(.9+.1*texture2D(tR,vWp.xz*.3).g);sand=mix(sand,grv,vKv.y);sand=mix(sand,sand*vec3(.86,.76,.64),vKv.z*.8);
    vec3 rk3=triR(.045)*vec3(1.15,.86,.62);diffuseColor.rgb*=mix(sand,rk3,rk);`)};
 mat.customProgramCacheKey=()=>'khdesert';reg(mat);const C=4,cs=KH.S/C,seg=100;
 for(let ci=0;ci<C;ci++)for(let cj=0;cj<C;cj++){const g=new THREE.PlaneGeometry(cs,cs,seg,seg);g.rotateX(-Math.PI/2);const p=g.attributes.position;const ox=KH.x-KH.S/2+cs*(ci+.5),oz=KH.z-KH.S/2+cs*(cj+.5);
  const kv=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const wx=p.getX(i)+ox,wz=p.getZ(i)+oz;p.setY(i,H(wx,wz));const v=khKV(wx,wz);kv[i*3]=v[0];kv[i*3+1]=v[1];kv[i*3+2]=v[2]}g.setAttribute('kv',new THREE.BufferAttribute(kv,3));g.computeVertexNormals();g.computeBoundingSphere();const m=new THREE.Mesh(g,mat);m.position.set(ox,0,oz);m.receiveShadow=true;m.matrixAutoUpdate=false;m.updateMatrix();scene.add(m)}}

// ---------- bölge kurulumu (Karataş yerine) ----------
buildWorld2=async function(){say('Kumhisar çöl krallığı kuruluyor…');const D=dMats();buildKHTerrain();
 palace(0,-78);plaza();oasis();
 // surlar: güneyde kapı boşluğu
 const R=128,gap=.085;const pts=[];for(let k=0;k<=30;k++){const a=Math.PI+gap+(Math.PI*2-gap*2)*k/30;pts.push(KL(Math.sin(a)*R,-Math.cos(a)*R))}dWall(pts,R);dGate(0,R);
 // kapı önü köprü (kanal üzerinde, güneye)
 const [bx,bz]=KL(0,160);const br={z:bz,cx:bx,half:16,w:4.2,rot:Math.PI/2,y0:10,rise:1.4,ab:3,ar:5.5,mat:D.sand};BRS.push(br);bridge3(br);
 // doğu: zanaat ve ticaret
 const E=[['demirci2','DEMİRCİ',62,-26,9,8,{awn:D.tentR}],['silahci2','SİLAHÇI',72,4,8,7,{awn:D.tentB,upper:1}],['zirhci2','ZIRHÇI',70,34,8,7,{awn:D.tentG,upper:1}],['depocu2','DEPO',94,-52,12,8,{M:D.sandD}],
  ['iksirci2','İKSİRCİ',-28,-46,8,7,{dome:1,awn:D.tentG}],['simyaci2','SİMYACI',-48,-60,8,8,{dome:1}],['seyis','AHIR',-44,74,14,7,{awn:D.tentR}],['ustasi2','TAPINAK',-86,-56,9,9,{dome:1}]];
 const DOORS={};KH.doors=DOORS;for(const [id,sg,lx,lz,w,d,o] of E){const [x,z]=KL(lx,lz);const ry=Math.atan2(-lx,-lz);dHouse(x,z,ry,w,d,6,{...o,sign:sg});DOORS[id]=[x+Math.sin(ry)*(d/2+2.2),z+Math.cos(ry)*(d/2+2.2),ry]}
 for(const [lx,lz] of [[40,60],[52,48],[30,72],[18,58],[-14,64]])dTent(lx,lz,Math.atan2(-lx,-lz),[D.tentR,D.tentB,D.tentG][Math.floor(Math.random()*3)]);
 for(const [lx,lz,w] of [[96,70,10],[-96,-90,9],[40,-110,8],[-40,-112,8],[100,-10,9],[-20,100,8],[30,104,8]]){const [x,z]=KL(lx,lz);dHouse(x,z,Math.atan2(-lx,-lz),w,7,5.5,{upper:w>8})}
 // palmiyeler: vaha çevresi, meydan, dış vahalar
 for(let i=0;i<34;i++){const a=i/34*Math.PI*2;const [x,z]=KL(-75+Math.sin(a)*(47+Math.random()*6),15+Math.cos(a)*(47+Math.random()*6));palm(x,z)}
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2+.3;const [x,z]=KL(Math.sin(a)*40,Math.cos(a)*40);palm(x,z,.9)}
 for(const [lx,lz] of [[-12,140],[12,140],[-30,180],[30,182],[-60,175],[60,176]])palm(...KL(lx,lz));
 for(let o=0;o<6;o++){const a=o*1.1+.4,r=280+o*55;const cx=Math.sin(a)*r,cz=Math.cos(a)*r;const [wx,wz]=KL(cx,cz);if(H(wx,wz)>30)continue;for(let i=0;i<9;i++){const b=Math.random()*6.28,rr=6+Math.random()*12;palm(...KL(cx+Math.sin(b)*rr,cz+Math.cos(b)*rr))}}
 palmGroup().finalize();
 // çöl: kaya kemerleri, harabeler, mezar girişi
 rockArch(-260,-210,.4,1.2);rockArch(160,-200,2.6,1.1);rockArch(330,120,1.4,1);rockArch(-120,330,2.2,.9);ruins(-300,-300);ruins(260,280);ruins(-360,180);tomb(276,-276);
 const [tx,tz]=KL(276,-276);const tr=Math.atan2(-276,276);KH.tombNpc=[tx+Math.sin(tr)*14,tz+Math.cos(tr)*14];
 // NPC'leri yerlerine taşı
 const put=(id,xz)=>{const n=NPCS.find(q=>q.id===id);if(n&&xz){n.x=xz[0];n.z=xz[1];n.f=(xz[2]||0)+Math.PI}};
 put('seyis',DOORS.seyis);put('terbiye',[...KL(-30,86),Math.PI*.8]);put('bekci',[KH.tombNpc[0],KH.tombNpc[1],tr]);put('isinlayici2',[...KL(16,96),Math.PI]);
 for(const [id,src] of [['demirci2','demirci'],['silahci2','silahci'],['zirhci2','zirhci'],['depocu2','depocu'],['iksirci2','tuccar'],['simyaci2','simyaci'],['ustasi2','ustasi']]){const n=NPCS.find(q=>q.id===id);if(n&&DOORS[id]){n.x=DOORS[id][0];n.z=DOORS[id][1];n.f=DOORS[id][2]+Math.PI}}
 const [vx,vz]=KL(0,-46);const vz_=NPCS.find(q=>q.id==='vezir');if(vz_){vz_.x=vx;vz_.z=vz}
 // eski Kadim Mağara halkası (ana haritada) korunur
 const A={};for(const id of ['stone_fire_pit','namaqualand_cliff_01','rock_moss_set_02','dead_tree_trunk'])A[id]=await modelLOD(id,[38,140]);const putA=(id,x,z,ry=0,s=1,y)=>A[id].add(M4(x,y===undefined?H(x,z):y,z,ry,s));
 for(let i=0;i<22;i++){const a=i/22*Math.PI*2,r=DG.r+5+RS(0,3),x=DG.x+Math.cos(a)*r,z=DG.z+Math.sin(a)*r;putA('namaqualand_cliff_01',x,z,-a+Math.PI/2+RS(-.3,.3),RS(3.2,4.4),H(x,z)-1.5)}
 for(let i=0;i<5;i++){const a=i/5*6.283,x=DG.x+Math.cos(a)*(DG.r-3),z=DG.z+Math.sin(a)*(DG.r-3);putA('stone_fire_pit',x,z,0,1.2);EMB.push(new THREE.Vector3(x,H(x,z)+1,z))}
 for(const k in A)A[k].finalize()};

// ---- Kumhisar NPC'leri: Yelkor'daki işlevlerin aynısı ----
{const fn=id=>()=>{const n=NPCS.find(q=>q.id===id);if(n&&n.open)n.open()};
 NPCS.push({id:'demirci2',alias:'demirci',n:'Demirci Selim',r:'Silah ve zırh geliştirme',x:KH.x+60,z:KH.z-20,f:0,open:fn('demirci')},{id:'silahci2',alias:'tuccar',n:'Silahçı Harun',r:'Silah dükkânı',x:KH.x+70,z:KH.z,f:0,open:fn('silahci')},
  {id:'zirhci2',alias:'tuccar',n:'Zırhçı Leyla',r:'Zırh dükkânı',x:KH.x+70,z:KH.z+30,f:0,open:fn('zirhci')},{id:'depocu2',alias:'depocu',n:'Depocu Kadir',r:'Depo',x:KH.x+90,z:KH.z-50,f:0,open:fn('depocu')},
  {id:'iksirci2',alias:'tuccar',n:'Tüccar Ferhat',r:'Genel eşya ve iksir',x:KH.x-28,z:KH.z-40,f:0,open:fn('tuccar')},{id:'simyaci2',alias:'simyaci',n:'Simyacı Zehra',r:'Kristal işleme ve üretim',x:KH.x-48,z:KH.z-54,f:0,open:fn('simyaci')},
  {id:'ustasi2',alias:'ustasi',n:'Yetenek Ustası Bahadır',r:'Uzmanlık',x:KH.x-86,z:KH.z-50,f:0,open:fn('ustasi')},{id:'vezir',n:'Vezir Kâmil',r:'Görevler',x:KH.x,z:KH.z-46,f:0,open:()=>openSys('quest')})}
{const _n=nearNpc;nearNpc=function(id){if(_n(id))return true;return NPCS.some(n=>n.alias===id&&Math.hypot(P.x-n.x,P.z-n.z)<6)}}
const _isNpcW=/Leyla|Zehra/;{const _nm=npcModel;npcModel=function(n){if(_isNpcW.test(n.n||'')&&NPCM.woman)return NPCM.woman;return _nm(n)}}

// ---- ışınlanma: Kumhisar (15. seviye) ----
DEST.karatas={n:'Kumhisar',sub:'Çöl Krallığı · Seviye 15–30',x:()=>KH.x+16,z:()=>KH.z+90};
{const e=NPCS.find(q=>q.id==='isinlayici1');if(e){e.r='Kumhisar\'a ışınlan (Sv. 15)';const o=e.open;e.open=()=>{if(P.lvl<15&&!staffCan('tp')){log('Kumhisar\'a geçmek için en az 15. seviye olmalısın.','#ff9a70');return}o()}}}
// ---- bölge kuralları: yürünebilirlik, güvenli bölge, bölge adı, güvenlik geri alma ----
{const _w=walkable;walkable=function(x,z){if(!inKH(x,z))return _w(x,z);const lx=x-KH.x,lz=z-KH.z;if(Math.abs(lx)>KH.S/2-24||Math.abs(lz)>KH.S/2-24)return false;
  if(deckY(x,z)<-1e8){if(khWater(x,z))return false;if(Math.abs(H(x+1,z)-H(x-1,z))+Math.abs(H(x,z+1)-H(x,z-1))>3.6)return false}
  const L=colGrid().get(Math.floor(x/16)*4096+Math.floor(z/16));if(!L)return true;for(const c of L){const dx=x-c.x,dz=z-c.z;if(c.hw!=null){const co=Math.cos(c.ry||0),si=Math.sin(c.ry||0);const ax=co*dx-si*dz,az=si*dx+co*dz;if(Math.abs(ax)<c.hw&&Math.abs(az)<c.hd)return false;continue}if(dx*dx+dz*dz<c.r*c.r)return false}return true}}
{const _s=inSafe;inSafe=function(){if(inKH(P.x,P.z))return Math.hypot(P.x-KH.x,P.z-KH.z)<126;return _s()}}
{const _zn=zoneName;zoneName=function(){if(inKH(P.x,P.z))return Math.hypot(P.x-KH.x,P.z-KH.z)<130?'Kumhisar':'Kumhisar Çölü';return _zn()}}
window.__kh=(lx,lz)=>{P.x=KH.x+(lx||0);P.z=KH.z+(lz||90);P.y=gY(P.x,P.z);return 'ok'};

// heykeller: model yüklendikten sonra (buildNpcs öncesi) dikilir
{const _bn=buildNpcs;buildNpcs=function(){try{if(KH.statueQ&&WAR){const [g,x,z,ry]=KH.statueQ;const D=dMats();const sm_=reg(new THREE.MeshStandardMaterial({map:D.sandL.map,normalMap:D.sandL.normalMap,color:0xe2c493,roughness:.95}));
 for(const s of [-1,1]){const ch=makeChar(WAR,7.2,()=>sm_);ch.obj.traverse(o=>{if(o.isMesh)o.visible=true});ch.obj.position.set(s*10.5,.6,4.5);ch.obj.rotation.y=s*-.25;g.add(ch.obj);const b=mesh(uvBox(4,1.2,4,1),D.sandD,s*10.5,0,4.5,0,g);b.userData.st=false;COL.push({x:x+Math.cos(ry)*s*10.5+Math.sin(ry)*4.5,z:z-Math.sin(ry)*s*10.5+Math.cos(ry)*4.5,r:2.6})}KH.statueQ=null}}catch(e){console.warn('heykel',e)}return _bn.apply(this,arguments)}}
