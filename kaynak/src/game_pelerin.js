/* =================== BİNEKTE KUMAŞ: pelerin ve etekler bineğin sırtına serilir ===================
   Zırhın kumaşı modelin kendi parçasıdır. Binerken bineğin gerçek üst yüzeyi bir kez ölçülür; kalçanın
   arkasında ve önünde sarkan kumaş o yüzeyin üstüne yatırılır. Bütün zırhlarda, bütün bineklerde aynı yol. */
const KD_PEL_ASKI=new WeakMap();
// Kemere ya da omuza asılı, bacağa yapışık olmayan köşeler: 0–1 arası pay.
function kdPelAski(skin,src){
 let R=KD_PEL_ASKI.get(src);if(R)return R;const sk=skin.skeleton,inv=skin.bindMatrix.clone().invert(),bi=n=>sk.bones.findIndex(b=>b.name.endsWith(n)),J=n=>new THREE.Vector3().setFromMatrixPosition(inv.clone().multiply(sk.boneInverses[bi(n)].clone().invert()));
 const p=src.attributes.position,N=p.count,hip=J('Hips'),seg=['Left','Right'].map(s=>[J(s+'UpLeg'),J(s+'Leg'),J(s+'Foot'),J(s+'ToeBase')]),oran=hip.y/1.0;
 // aynı yerdeki köşeler tek sayılır, parçalar (plaka, etek, pelerin) böyle ayrılır
 const id=new Int32Array(N),K=new Map();for(let i=0;i<N;i++){const k=Math.round(p.getX(i)*2e3)+','+Math.round(p.getY(i)*2e3)+','+Math.round(p.getZ(i)*2e3),v=K.get(k);if(v===undefined){K.set(k,i);id[i]=i}else id[i]=v}
 const kok=i=>{while(id[i]!==i){id[i]=id[id[i]];i=id[i]}return i},ix=src.index;for(let i=0;i<ix.count;i+=3){const a=kok(ix.getX(i)),b=kok(ix.getX(i+1)),c=kok(ix.getX(i+2));id[b]=a;id[kok(c)]=a}
 const uz=new Float32Array(N),S=new Map(),a=new THREE.Vector3(),d=new THREE.Vector3(),v=new THREE.Vector3(),alt=hip.y-.06*oran;
 const dist=(A,B)=>{d.subVectors(B,A);const t=THREE.MathUtils.clamp(a.subVectors(v,A).dot(d)/d.lengthSq(),0,1);return a.addScaledVector(d,-t).length()};
 for(let i=0;i<N;i++){v.fromBufferAttribute(p,i);const k=kok(i),q=S.get(k)||[0,0,-9];q[2]=Math.max(q[2],v.y);S.set(k,q);if(v.y>=alt)continue;let m=9;for(const [U,L,F,T] of seg)m=Math.min(m,dist(U,L)-.115*oran,dist(L,F)-.105*oran,dist(F,T)-.10*oran);uz[i]=m;q[0]++;if(m>0)q[1]++}
 const w=new Float32Array(N),yan=new Uint8Array(N);let top=0;for(let i=0;i<N;i++){const y=p.getY(i);if(y>=alt)continue;const q=S.get(kok(i));if(q[1]/q[0]<(q[2]>alt-.03*oran?.45:.80))continue;const z=p.getZ(i)-hip.z,x=Math.abs(p.getX(i)-hip.x);
  const arka=THREE.MathUtils.smoothstep(-z,.0,.07*oran),on=z>0?1-THREE.MathUtils.smoothstep(x,.075*oran,.125*oran):0;yan[i]=1;w[i]=Math.max(arka,on)*THREE.MathUtils.smoothstep(alt-y,0,.05*oran);if(w[i]>.01)top++}
 // dıştaki kumaş üstte kalsın: her parçanın üst kenarındaki ortalama yarıçapı sıra verir
 const Y=new Map();for(let i=0;i<N;i++)if(yan[i]&&alt-p.getY(i)<.24*oran){const k=kok(i),q=Y.get(k)||[0,0];q[0]+=Math.hypot(p.getX(i)-hip.x,p.getZ(i)-hip.z);q[1]++;Y.set(k,q)}
 let ic=9;for(const q of Y.values())if(q[1]>20)ic=Math.min(ic,q[0]/q[1]);const kat=new Float32Array(N);for(let i=0;i<N;i++)if(yan[i]){const q=Y.get(kok(i));kat[i]=q?Math.max(0,Math.min(.036,q[0]/q[1]-ic))*1.05:.010}
 // üstteki kumaşın tamamen örttüğü üçgenler: binekte çizilmez, alt kat üste taşamaz
 const AB=72,SB=40,sh=.03*oran,hucre=(x,y,z)=>{const a=Math.floor((Math.atan2(x-hip.x,z-hip.z)/(2*Math.PI)+.5)*AB)%AB,b=Math.floor((alt-y)/sh);return b<0||b>=SB?-1:b*AB+a},OR=new Map(),T3=[0,0,0].map(()=>new THREE.Vector3()),ort=new THREE.Vector3();
 const uc=i=>{for(let k=0;k<3;k++)T3[k].fromBufferAttribute(p,ix.getX(i+k));return T3};
 for(let i=0;i<ix.count;i+=3){const v0=ix.getX(i);if(!yan[v0]||!yan[ix.getX(i+1)]||!yan[ix.getX(i+2)])continue;const k=kok(v0);let e=OR.get(k);if(!e)OR.set(k,e={h:new Set(),kat:kat[v0]});const [A,B,C]=uc(i),n=Math.min(12,Math.ceil(Math.sqrt(Math.max(A.distanceToSquared(B),B.distanceToSquared(C),A.distanceToSquared(C)))/(sh*.7)));for(let a=0;a<=n;a++)for(let b=0;b<=n-a;b++){const x=a/n,y=b/n,z=1-x-y,c=hucre(A.x*x+B.x*y+C.x*z,A.y*x+B.y*y+C.y*z,A.z*x+B.z*y+C.z*z);if(c>=0)e.h.add(c)}}
 for(const [k,e] of OR){let a0=new Set(),b0=99,b1=-1;for(const c of e.h){a0.add(c%AB);const b=Math.floor(c/AB);b0=Math.min(b0,b);b1=Math.max(b1,b)}e.dolu=e.h.size>=12&&e.h.size/(a0.size*(b1-b0+1))>.45}
 const ORT=[...OR.values()].filter(e=>e.dolu),gizli=new Uint8Array(ix.count/3);for(let i=0;i<ix.count;i+=3){const v0=ix.getX(i);if(!yan[v0])continue;const kt=kat[v0],V3=uc(i),c=V3.map(v=>hucre(v.x,v.y,v.z));ort.copy(V3[0]).add(V3[1]).add(V3[2]).multiplyScalar(1/3);c.push(hucre(ort.x,ort.y,ort.z));if(c.some(q=>q<0))continue;if(ORT.some(e=>e.kat>kt+.004&&c.every(q=>e.h.has(q))))gizli[i/3]=1}
 R={w,yan,kat,gizli,n:top,hip,alt,oran};KD_PEL_ASKI.set(src,R);return R}
// Bineğin üstten görünen yüzeyi: 5 cm'lik ızgarada en yüksek nokta (binek uzayında).
function kdPelSirt(m){
 if(m.kdSirt)return m.kdSirt;const h=.05,W=36,D=72,H=new Float32Array(W*D).fill(-9),inv=m.obj.matrixWorld.clone().invert(),A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3();
 const yaz=(x,y,z)=>{const i=Math.floor(x/h+W/2),j=Math.floor(z/h+D/2);if(i>=0&&j>=0&&i<W&&j<D&&y>H[j*W+i])H[j*W+i]=y};
 m.body.traverse(o=>{if(!o.isMesh||!o.visible)return;const p=o.geometry.attributes.position,ix=o.geometry.index,mt=inv.clone().multiply(o.matrixWorld),V=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){o.getVertexPosition(i,A).applyMatrix4(mt).toArray(V,i*3)}
  const n=ix?ix.count:p.count,g=i=>ix?ix.getX(i):i;for(let i=0;i<n;i+=3){A.fromArray(V,g(i)*3);B.fromArray(V,g(i+1)*3);C.fromArray(V,g(i+2)*3);const s=Math.min(8,Math.ceil(Math.max(Math.hypot(A.x-B.x,A.z-B.z),Math.hypot(B.x-C.x,B.z-C.z),Math.hypot(A.x-C.x,A.z-C.z))/h)+1);
   for(let u=0;u<=s;u++)for(let k=0;k<=s-u;k++){const a=u/s,b=k/s,c=1-a-b;yaz(A.x*a+B.x*b+C.x*c,A.y*a+B.y*b+C.y*c,A.z*a+B.z*b+C.z*c)}}});
 return m.kdSirt={H,W,D,h,tepe(i,j){let y=-9;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const p=i+a,q=j+b;if(p>=0&&q>=0&&p<W&&q<D)y=Math.max(y,H[q*W+p])}return y},at(x,z){const u=x/h+W/2-.5,v=z/h+D/2-.5,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,K=[[0,0,(1-a)*(1-b)],[1,0,a*(1-b)],[0,1,(1-a)*b],[1,1,a*b]].map(([p,q,w])=>[this.tepe(i+p,j+q),w]),m=Math.max(...K.map(k=>k[0]));return m<-8?-9:K.reduce((t,[y,w])=>t+Math.max(y,m-.25)*w,0)}}}
// Binekte kumaş toplanır: arkada eyerin az gerisinde, yanda diz üstünde biter. Kısa parça olduğu gibi kalır.
const KD_PEL_BOY={arka:.36,yan:.34},kdPelKisalt=(s,M)=>s<=0?s:M*(1-Math.exp(-s/M));
function kdPelerinSer(actor,m){
 const A=actor.kdArmor;if(!A?.skin)return;const skin=A.skin;if(skin.userData.kdPel?.m===m&&skin.userData.kdPel.src===A.sourceGeo)return;
 if((actor.kdSeat?.weight??0)<.97)return;const q=kdPelAski(skin,A.sourceGeo);if(q.n<40){skin.userData.kdPel={m,src:A.sourceGeo};return}
 kdPelerinKaldir(actor);const S=kdPelSirt(m),g=A.sourceGeo.clone(),p=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,nrm=g.attributes.normal,sk=skin.skeleton,hb=sk.bones.findIndex(b=>b.name.endsWith('Hips'));
 // binek uzayı → kalça kemiği → bağlama duruşu
 actor.obj.updateMatrixWorld(true);m.obj.updateMatrixWorld(true);const hipW=sk.bones[hb].matrixWorld,geri=skin.bindMatrix.clone().invert().multiply(sk.boneInverses[hb].clone().invert()).multiply(hipW.clone().invert()).multiply(m.obj.matrixWorld);
 const HP=m.obj.worldToLocal(new THREE.Vector3().setFromMatrixPosition(hipW)),olc=1/geri.getMaxScaleOnAxis(),v=new THREE.Vector3(),o=new THREE.Vector3();
 const otur=HP.y+(q.alt-q.hip.y)*olc,uy=['Left','Right'].map(k=>sk.bones.findIndex(b=>b.name.endsWith(k+'UpLeg'))),dar=(r,R,k)=>r<R?r:R+(r-R)*k;
 // sırtın yarı genişliği: kumaş oradan sonra böğürden aşağı dökülür
 const gen=new Map(),en=(z,sg)=>{const k=Math.round(z/.05)*sg*2+(sg>0?1:0);let v=gen.get(k);if(v===undefined){v=.10;while(v<.75&&S.at(HP.x+sg*v,z)>otur-.24)v+=.025;gen.set(k,v)}return v},A4=[];
 for(let i=0;i<p.count;i++){const w=q.w[i];if(!q.yan[i])continue;o.fromBufferAttribute(p,i);
  const x0=(o.x-q.hip.x)*olc,z0=(o.z-q.hip.z)*olc,r0=Math.hypot(x0,z0)||1e-6,s0=(q.alt-o.y)*olc,s1=Math.max(0,s0),kat=.008+q.kat[i]*(1-.35*THREE.MathUtils.smoothstep(s1,.25,.85));
  // yanlar: kabarıklık iner, boy diz üstünde biter; kumaş bacağın üstüne oturur
  const rk=(dar(r0,.17,.30)+q.kat[i]*.9*THREE.MathUtils.smoothstep(s1,0,.10))/r0,ox=q.hip.x+x0*rk/olc,oz=q.hip.z+z0*rk/olc,oy=s0>0?q.alt-kdPelKisalt(s0,KD_PEL_BOY.yan)/olc:o.y;
  let nx=ox,ny=oy,nz=oz;
  if(w>.01){const ark=z0<0,L=ark?kdPelKisalt(s1,KD_PEL_BOY.arka):Math.min(.22,s1*.42),sg=x0<0?-1:1,z=HP.z+(ark?-1:1)*(dar(Math.abs(z0),.11,.22)+L),u=dar(Math.abs(x0),.20,.55)*(1+.12*Math.min(1,s1/.4)),G=en(z,sg),x=HP.x+sg*Math.min(u,G+.012+q.kat[i]),tas=Math.max(0,u-G);
   // önce belden dik iner, sırta değince yüzeyi izler; sırtın dışında kendi ağırlığıyla sarkar
   const zemin=S.at(HP.x+sg*Math.min(u,Math.max(.05,G-.02)),z),in_=otur-s1*1.15;let y=zemin>-8?Math.max(zemin+kat,in_):Math.max(in_,otur-.10-L*1.1)+kat;y=Math.min(y,otur+.03+kat)-tas*.95;
   v.set(x,y,z).applyMatrix4(geri);nx+=(v.x-ox)*w;ny+=(v.y-oy)*w;nz+=(v.z-oz)*w}
  p.setXYZ(i,nx,ny,nz);
  // arka ve orta kalçaya, yanlar uyluğa bağlanır
  const b=(1-w)*.92*THREE.MathUtils.smoothstep(s0,-.01,.13);A4.length=0;const ek=(k,a)=>{if(a<=0)return;const e=A4.find(e=>e[0]===k);e?e[1]+=a:A4.push([k,a])};for(let k=0;k<4;k++)ek(si.getComponent(i,k),sw.getComponent(i,k)*(1-w)*(1-b/(1-w+1e-9)));ek(hb,w);ek(uy[x0>=0?0:1],b);
  A4.sort((a,c)=>c[1]-a[1]);A4.length=Math.min(4,A4.length);let t=0;for(const e of A4)t+=e[1];for(let k=0;k<4;k++){si.setComponent(i,k,A4[k]?.[0]||0);sw.setComponent(i,k,(A4[k]?.[1]||0)/(t||1))}}
 {const a=g.index.array,b=[];for(let i=0;i<a.length;i+=3)if(!q.gizli[i/3])b.push(a[i],a[i+1],a[i+2]);g.setIndex(b)}
 g.computeVertexNormals();if(nrm)for(let i=0;i<p.count;i++)if(q.w[i]<.01&&!q.yan[i]){const a=A.sourceGeo.attributes.normal;g.attributes.normal.setXYZ(i,a.getX(i),a.getY(i),a.getZ(i))}
 p.needsUpdate=si.needsUpdate=sw.needsUpdate=true;skin.geometry=g;skin.userData.kdPel={m,src:A.sourceGeo,g}}
function kdPelerinKaldir(actor){const A=actor?.kdArmor,k=A?.skin?.userData.kdPel;if(!k)return;if(k.g){if(A.skin.geometry===k.g)A.skin.geometry=A.sourceGeo;k.g.dispose()}A.skin.userData.kdPel=null}
{const o=kdMountApplyRider;kdMountApplyRider=function(actor,m,dt){o(actor,m,dt);try{kdPelerinSer(actor,m)}catch(e){if(actor.kdArmor?.skin)actor.kdArmor.skin.userData.kdPel={m,src:actor.kdArmor.sourceGeo};console.warn('Pelerin serilemedi',e)}}}
{const o=kdMountResetRider;kdMountResetRider=function(actor){kdPelerinKaldir(actor);return o(actor)}}
