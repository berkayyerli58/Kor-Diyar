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
 let ic=9;for(const q of Y.values())if(q[1]>20)ic=Math.min(ic,q[0]/q[1]);const kat=new Float32Array(N);for(let i=0;i<N;i++)if(yan[i]){const q=Y.get(kok(i));kat[i]=q?Math.max(0,Math.min(.05,q[0]/q[1]-ic))*1.3:.02}
 R={w,yan,kat,n:top,hip,alt,oran};KD_PEL_ASKI.set(src,R);return R}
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
 for(let i=0;i<p.count;i++){const w=q.w[i];if(!q.yan[i])continue;o.fromBufferAttribute(p,i);const s0=(q.alt-o.y)*olc;if(s0>0)p.setY(i,q.alt-kdPelKisalt(s0,KD_PEL_BOY.yan)/olc);if(w<.01)continue;const oy=p.getY(i);
  const x0=(o.x-q.hip.x)*olc,z0=(o.z-q.hip.z)*olc,s=(q.alt-o.y)*olc,yon=z0<0||s<0?-1:1,ark=yon<0;
  // kumaş boyu kadar yol: önde kısa kalır, arkada sağrıya uzanır
  const L=ark?kdPelKisalt(s,KD_PEL_BOY.arka):Math.min(.24,s*.45),x=HP.x+x0*(1+(ark?.10:0)*Math.min(1,s/.5)),z=HP.z+z0+yon*L,kat=.026+Math.max(0,Math.hypot(x0,z0)-.12)*(ark?.45:.12)+q.kat[i];
  const zemin=S.at(x,z),otur=HP.y+(q.alt-q.hip.y)*olc,egim=otur-.02-(ark?.26:.10)*L-.45*Math.max(0,L-.55);
  let y=Math.max(zemin+kat,egim-.45*Math.max(0,Math.abs(x-HP.x)-.20)+kat);y=Math.min(y,otur+.10+kat);
  v.set(x,y,z).applyMatrix4(geri);p.setXYZ(i,o.x+(v.x-o.x)*w,oy+(v.y-oy)*w,o.z+(v.z-o.z)*w);
  // köşeyi kalçaya bağla: en büyük ağırlığı kalça alır, kalanı oranla küçülür
  let t=0,b=-1;for(let k=0;k<4;k++){if(si.getComponent(i,k)===hb)b=k;t+=sw.getComponent(i,k)}if(b<0){b=0;for(let k=1;k<4;k++)if(sw.getComponent(i,k)<sw.getComponent(i,b))b=k;t-=sw.getComponent(i,b);sw.setComponent(i,b,0);si.setComponent(i,b,hb)}
  for(let k=0;k<4;k++)sw.setComponent(i,k,sw.getComponent(i,k)/(t||1)*(1-w)+(k===b?w:0))}
 g.computeVertexNormals();if(nrm)for(let i=0;i<p.count;i++)if(q.w[i]<.01&&!q.yan[i]){const a=A.sourceGeo.attributes.normal;g.attributes.normal.setXYZ(i,a.getX(i),a.getY(i),a.getZ(i))}
 p.needsUpdate=si.needsUpdate=sw.needsUpdate=true;skin.geometry=g;skin.userData.kdPel={m,src:A.sourceGeo,g}}
function kdPelerinKaldir(actor){const A=actor?.kdArmor,k=A?.skin?.userData.kdPel;if(!k)return;if(k.g){if(A.skin.geometry===k.g)A.skin.geometry=A.sourceGeo;k.g.dispose()}A.skin.userData.kdPel=null}
{const o=kdMountApplyRider;kdMountApplyRider=function(actor,m,dt){o(actor,m,dt);try{kdPelerinSer(actor,m)}catch(e){if(actor.kdArmor?.skin)actor.kdArmor.skin.userData.kdPel={m,src:actor.kdArmor.sourceGeo};console.warn('Pelerin serilemedi',e)}}}
{const o=kdMountResetRider;kdMountResetRider=function(actor){kdPelerinKaldir(actor);return o(actor)}}
