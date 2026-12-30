/* =================== ORMAN, ARAZİ PARÇALARI VE KARŞI YAMAÇ ŞELALESİ (265) =================== */

/* ---- arazi: tek dev örgü yerine 92 m'lik parçalar. Görüş dışındaki parça çizilmez, uzaktaki seyrek üçgen kullanır.
   Bütün parçalar aynı köşe verisini paylaşır; kenarlar her kademede tam çözünürlüktedir, arada çatlak kalmaz. ---- */
const KD_ARAZI=[];
function kdAraziIndeks(seg,x0,z0,n,s){
 const I=[],v=(i,j)=>(z0+j)*(seg+1)+x0+i,dort=(a,b,c,d)=>I.push(a,c,b,b,c,d);
 if(s===1){for(let j=0;j<n;j++)for(let i=0;i<n;i++)dort(v(i,j),v(i+1,j),v(i,j+1),v(i+1,j+1));return I}
 for(let j=s;j<n-s;j+=s)for(let i=s;i<n-s;i+=s)dort(v(i,j),v(i+s,j),v(i,j+s),v(i+s,j+s));
 // dış kenar tam, iç kenar seyrek: iki çizgi arasındaki şerit
 const serit=(dis,ic,ters)=>{let a=0,b=0;const A=dis.length-1,B=ic.length-1,p=k=>k/A,q=k=>(s+k*s)/n;while(a<A||b<B){const t=b>=B||a<A&&p(a+1)<=q(b)+(q(1)-q(0))*.5;const u=t?[dis[a],dis[a+1],ic[b]]:[dis[a],ic[b+1],ic[b]];if(t)a++;else b++;I.push(...(ters?[u[0],u[1],u[2]]:[u[0],u[2],u[1]]))}};
 const D=Array.from({length:n+1},(_,k)=>k),C=[];for(let k=s;k<=n-s;k+=s)C.push(k);
 serit(D.map(k=>v(k,0)),C.map(k=>v(k,s)),false);serit(D.map(k=>v(k,n)),C.map(k=>v(k,n-s)),true);
 serit(D.map(k=>v(0,k)),C.map(k=>v(s,k)),true);serit(D.map(k=>v(n,k)),C.map(k=>v(n-s,k)),false);return I}
function kdAraziBol(m){
 const g=m.geometry,seg=g.parameters.widthSegments,n=seg%40?50:40,G=new THREE.Group(),p=g.attributes.position;G.name='Yelkor Arazi';if(seg%n)return;
 for(let cz=0;cz<seg/n;cz++)for(let cx=0;cx<seg/n;cx++){
  const kutu=new THREE.Box3(),w=new THREE.Vector3();for(let j=0;j<=n;j+=2)for(let i=0;i<=n;i+=2)kutu.expandByPoint(w.fromBufferAttribute(p,(cz*n+j)*(seg+1)+cx*n+i));kutu.expandByScalar(2);
  const K=kutu.getBoundingSphere(new THREE.Sphere()),lv=[1,2,n/10].map(s=>{const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(new THREE.BufferAttribute(new Uint32Array(kdAraziIndeks(seg,cx*n,cz*n,n,s)),1));q.boundingSphere=K;q.boundingBox=kutu;const o=new THREE.Mesh(q,m.material);o.receiveShadow=true;o.matrixAutoUpdate=false;o.visible=false;G.add(o);return o});
  KD_ARAZI.push({x:K.center.x,z:K.center.z,lv,cur:-1})}
 m.removeFromParent();m.geometry.dispose();scene.add(G);kdAraziLod(camera.position)}
function kdAraziLod(c){const k=Math.max(.8,Q.lod||1);for(const a of KD_ARAZI){const d=Math.max(Math.abs(a.x-c.x),Math.abs(a.z-c.z)),h=a.cur<0?0:8,L=d<120*k+(a.cur===0?h:0)?0:d<250*k+(a.cur===1?h:0)?1:2;if(L!==a.cur){a.lv.forEach((o,i)=>o.visible=i===L);a.cur=L}}}
LODGROUPS.push({update:kdAraziLod});
{const old=buildTerrain;buildTerrain=async function(){const r=await old.apply(this,arguments);if(r?.geometry?.parameters?.widthSegments)kdAraziBol(r);return r}}

/* ---- uzak ağaç: yakın modelin iki yönden çekilmiş görüntüsü çapraz iki karta basılır ---- */
function kdAgacKart(parts,h){
 const P_=parts.map(p=>({geo:p.geo.clone().applyMatrix4(p.local),mat:p.mat})),b=new THREE.Box3();for(const p of P_){p.geo.computeBoundingBox();b.union(p.geo.boundingBox)}
 const k=skImpostor(P_,b.max.y,Math.max(b.max.x,-b.min.x,b.max.z,-b.min.z)),yap=P_.at(-1).mat;for(const p of P_)p.geo.dispose();k.mat.color.copy(yap.color).multiplyScalar(1.08);k.mat.envMapIntensity=.6;
 k.mat.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float kdTreeTint;').replace('#include <begin_vertex>','#include <begin_vertex>\nkdTreeTint=fract(sin(dot(vec2(instanceMatrix[3][0],instanceMatrix[3][2]),vec2(12.83,7.91)))*4217.37);');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float kdTreeTint;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*='+KD_AGAC_TON+';').replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n #ifdef DOUBLE_SIDED\n normal*=faceDirection;\n #endif')};
 k.mat.customProgramCacheKey=()=>'kdKart';reg(k.mat);return [{geo:k.geo,mat:k.mat,local:new THREE.Matrix4(),noShadow:true}]}

/* ---- ağaçlar tür ve kademe başına tek örnekli çizimdir: 640 m'lik orman hücre hücre değil, birkaç çağrıda çizilir ---- */
const KD_AGACLAR=[];
function kdAgacAlan(g){
 for(const m of g.meshes.flat())scene.remove(m);const i=LODGROUPS.indexOf(g);if(i>=0)LODGROUPS.splice(i,1);if(!g.items.length)return;
 const lv=g.levels.map((ps,L)=>ps.map(p=>({geo:(L===1?staticLOD(p.geo,1):p.geo).clone().applyMatrix4(p.local),mat:p.mat,cast:L===0&&!p.noShadow}))),f=new SkField(lv,g.dists,{rad:g.radius*.8,h:g.radius,cell:46,notint:true}),v=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3(),e=new THREE.Euler();
 SK_FIELDS.splice(SK_FIELDS.indexOf(f),1);for(const m of g.items){m.decompose(v,q,s);f.add(v.x,v.y,v.z,e.setFromQuaternion(q,'YXZ').y,s.x)}f.done(scene);KD_AGACLAR.push(f)}
// Kaya, kütük ve bitki metal değildir; dosyadaki metal kanalı yüzünden siyah görünüyorlardı.
function kdDogalMalz(m){if(/rock|boulder|cliff|trunk|stump|fern|shrub/i.test(m.name||'')||/rock|boulder|cliff|trunk|stump|fern|shrub/i.test(m.map?.name||'')){m.metalness=0;m.metalnessMap=null;if(/rock|boulder|cliff/i.test(m.name||''))m.color.setRGB(.72,.80,.80)}}

/* ---- yeni türler: yaşlı çiçekli ağaç, kızıl akçaağaç, katmanlı kara çam, sedir, kuru ağaç, devrik gövde ---- */
const KD_ORMAN=[],kdOrmanRast=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(90211);
// [tür, x, z, yarıçap, adet, en az boy, en çok boy]
const KD_KORU=[
 ['cicek',30,-140,12,3,.8,1.05],['cicek',84,74,9,3,.75,1],['cicek',136,72,8,3,.8,1.1],['cicek',208,58,12,4,.8,1.1],['cicek',118,-44,10,3,.75,1],['cicek',-22,172,14,4,.8,1.1],['cicek',42,178,11,3,.8,1],['cicek',206,20,9,2,.8,1.05],['cicek',-205,60,12,3,.8,1],['cicek',240,128,12,3,.85,1.1],['cicek',130,150,10,3,.8,1.05],
 ['akca',222,-22,14,4,.8,1.1],['akca',122,-96,12,3,.8,1.05],['akca',-100,232,15,4,.8,1.1],['akca',196,120,10,3,.8,1.05],['akca',-232,-40,14,4,.8,1.1],['akca',60,-118,11,3,.75,1],['akca',262,40,14,4,.8,1.1],['akca',96,112,9,2,.8,1],
 ['cam',182,-40,16,7,.8,1.25],['cam',244,-70,26,11,.8,1.3],['cam',84,-150,20,8,.8,1.2],['cam',40,-190,28,12,.8,1.25],['cam',-120,-190,30,11,.8,1.3],['cam',-250,-100,26,10,.8,1.3],['cam',262,92,18,7,.8,1.2],['cam',-60,-250,34,12,.8,1.3],['cam',300,-20,28,10,.8,1.25],['cam',-170,-20,14,5,.8,1.1],
 ['sedir',206,-92,20,8,.65,.95],['sedir',280,-110,30,12,.7,1.05],['sedir',-20,-200,24,9,.65,1],['sedir',-290,-140,30,11,.7,1.05],['sedir',330,40,26,9,.7,1],['sedir',104,-190,22,8,.65,.95],['sedir',-250,160,24,8,.65,.95],['sedir',250,170,20,7,.65,.95],
 ['kuru',214,-58,16,3,.8,1.1],['kuru',-150,-150,26,4,.8,1.15],['kuru',20,-215,24,3,.8,1.1],['kuru',310,-60,24,3,.8,1.1]];
const KD_TUR={cicek:['sakA','sakB'],akca:['mapA','mapB'],cam:['pinA'],sedir:['pinB'],kuru:['dedA','dedB']};
async function kdOrmanKur(){
 const r=kdOrmanRast,keep=kdHuntLayout(),T={};await Promise.all(['blossom','maple','pine'].map(async n=>T[n]=await skYaprakTex('assets/sakura/'+n+'.webp')));
 const F={},alan=(k,o,seed)=>{const lv=[0,1].map(L=>{const g=skTreeGeo(o,seed,L),p=[{geo:g.wood,mat:skBarkMat()}];if(o.tex)p.push({geo:g.leaf,mat:skLeafMat(T[o.tex],o.tex)});return p}),b=(lv[0][1]||lv[0][0]).geo.boundingBox,rad=Math.max(b.max.x,-b.min.x,b.max.z,-b.min.z);lv.push([skImpostor(lv[0],b.max.y,rad)]);
  const f=new SkField(lv,k==='ulu'?[80,170,900]:[42,96,o.cone?760:620],{rad:rad+2,h:b.max.y,cell:44});SK_FIELDS.splice(SK_FIELDS.indexOf(f),1);KD_ORMAN.push(f);return F[k]=f};
 let i=0;for(const ad of new Set(Object.values(KD_TUR).flat()))alan(ad,SK_TREES[ad],23+i++*37);
 const dolu=(x,z,m)=>COL.some(c=>c.r?Math.hypot(c.x-x,c.z-z)<c.r+m:Math.abs(c.x-x)<(c.hw||0)+m&&Math.abs(c.z-z)<(c.hd||0)+m);
 const uygun=(x,z,m)=>{const y=H(x,z);return Math.abs(x-riverX(z))>17&&y>waterY(z)+.9&&yelkorRoadClearance(x,z,4.2)&&!yelkorReserved(x,z,4)&&!yelkorScenicReserved(x,z,3)&&!keep(x,z)&&Math.hypot(x-VILLAGE.x,z-VILLAGE.z)>VILLAGE.r+6&&Math.abs(H(x+1,z)-y)+Math.abs(H(x,z+1)-y)<1.3&&!dolu(x,z,m)};
 KD_ORMAN.say={};for(const [tur,cx,cz,R,n,a,b] of KD_KORU){const L=KD_TUR[tur];let k=0;for(let t=0;t<n*30&&k<Math.max(1,Math.round(n*Q.treeMul));t++){const q=r()*6.283,d=Math.sqrt(r())*R,x=cx+Math.cos(q)*d,z=cz+Math.sin(q)*d;if(!uygun(x,z,3.4))continue;const s=a+(b-a)*r(),p=.86+.22*r();F[L[Math.floor(r()*L.length)]].add(x,H(x,z)-.15,z,r()*6.283,s,{tint:tur==='cam'||tur==='sedir'?[p*.92,p,p*.90]:[p,p*.98,p]});COL.push({x,z,r:.42*s});kdFloraAgac(x,z,s);k++;KD_ORMAN.say[tur]=(KD_ORMAN.say[tur]||0)+1}}
 // Şafak Sırtı'nın yaşlı çiçekli ağacı
 {const f=alan('ulu',{...SK_TREES.sakG,cards:1500},29),[x,z]=KD_ULU;f.add(x,H(x,z)-.12,z,2.1,.47,{tint:[1,.95,.97]});COL.push({x,z,r:.95});kdFloraAgac(x,z,1.2)}
 if(KD_YN){let n=0;for(const [tur,rr,t,s] of YN_KOY_AGAC){const [x,z]=ANG(rr,t);if(dolu(x,z,2.2))continue;const L=KD_TUR[tur];F[L[n%L.length]].add(x,H(x,z)-.12,z,r()*6.283,s,{tint:[1,.98,.98]});COL.push({x,z,r:.45*s});kdFloraAgac(x,z,s);n++}}
 for(const f of KD_ORMAN)f.done(scene);
 // Devrik gövdeler ve kütükler: ormanda ve ırmak kıyısında, yanlarında yosunlu kaya
 const [gov,kut,kaya]=await Promise.all([modelLOD('dead_tree_trunk',[46,150]),modelLOD('tree_stump_01',[40,110]),modelLOD('rock_moss_set_01',[30,115],false)]);
 for(let t=0,k=0;t<1600&&k<44*Q.treeMul;t++){const x=(r()-.4)*620,z=(r()-.5)*640,orman=fbm(x*.02+30,z*.02-11,3)>.47,kiyi=Math.abs(Math.abs(x-riverX(z))-21)<3;if(!orman&&!kiyi||!uygun(x,z,2.4))continue;const s=.7+.6*r();(k%3===2?kut:gov).add(M4(x,H(x,z)-.12,z,r()*6.283,s));COL.push({x,z,r:.55*s});if(k%2)kaya.add(M4(x+1.6*s,H(x+1.6*s,z+.8)-.25,z+.8,r()*6.283,.35+.4*r()));k++}
 kdSelaleKaya(kaya,r);kdKayaOturt(kaya);for(const g of [gov,kut])g.finalize()}
{const old=buildTrees;buildTrees=async function(){const r=await old.apply(this,arguments);try{await kdOrmanKur()}catch(e){console.warn('Orman türleri kurulamadı',e)}return r}}
// Kamera kesinleştikten sonra çağrılır (game_safak.js): sinematikte de doğru ağaçlar çizilir.
function kdOrmanTick(){if(!started||!kdHdYel())return;const a=kdAir;skU.uT.value=now;skU.uP.value.set(P.x,P.y+1.3,P.z);skU.uSun.value.copy(sunOff).normalize();skU.uSunC.value.copy(a.sun).multiplyScalar(1-.7*a.cloud);skU.uDay.value=Math.min(1,.10+.90*a.day+.55*a.dusk);
 PM.multiplyMatrices(camera.projectionMatrix,kdOrmanM.copy(camera.matrixWorld).invert());FR.setFromProjectionMatrix(PM);for(const f of KD_AGACLAR)f.update(camera.position.x,camera.position.y,camera.position.z,FR);for(const f of KD_ORMAN)f.update(camera.position.x,camera.position.y,camera.position.z,FR)}
const kdOrmanM=new THREE.Matrix4();

/* ---- karşı yamaç şelalesi: kayaların arasından çıkan kaynak dört basamakla ırmağa iner. Yatağı arazinin kendisidir (YELKOR_KAYNAK) ---- */
function kdSelaleKur(){
 const K=YELKOR_KAYNAK,m=stableWaterMaterial(true);m.uniforms.uYan.value.set((K.b[0]-K.a[0])/K.L,(K.b[1]-K.a[1])/K.L);
 const N=150,C=8,pos=[],uv=[],idx=[],ux=m.uniforms.uYan.value.x,uz=m.uniforms.uYan.value.y;
 for(let i=0;i<=N;i++){const s=K.L*i/N,w=K.gen*(.62+.38*i/N)*(1+.10*Math.sin(s*.7)+.06*Math.sin(s*1.9)),y=yelkorKaynakY(s)+.30,kay=yelkorKaynakKay(s);
  for(let j=0;j<=C;j++){const q=j/C*2-1,x=K.a[0]+ux*s-uz*(q*w+kay),z=K.a[1]+uz*s+ux*(q*w+kay);pos.push(x,y-.10*q*q+.03*Math.sin(x*3+z*2),z);uv.push(j/C,s/14);if(i<N&&j<C){const k=i*(C+1)+j;idx.push(k,k+1,k+C+1,k+1,k+C+2,k+C+1)}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
 const o=new THREE.Mesh(g,m);o.name='Yelkor Kaynak Selalesi';o.userData.water=true;scene.add(o)}
// Yatağın iki yanı ve kaynağın başı yosunlu kaya ile kapanır; düzgün kenar kalmaz.
function kdSelaleKaya(f,r){const K=YELKOR_KAYNAK,ux=(K.b[0]-K.a[0])/K.L,uz=(K.b[1]-K.a[1])/K.L,ko=(s,q,b,g=.35)=>{const x=K.a[0]+ux*s-uz*q,z=K.a[1]+uz*s+ux*q;f.add(M4(x,H(x,z)-g*b,z,r()*6.283,b,(r()-.5)*.3,(r()-.5)*.3))};
 for(let s=-2;s<K.L-2;s+=1.9)for(const y of [-1,1])if(r()<.86)ko(s+r()*1.2,yelkorKaynakKay(s)+y*(K.gen*(.72+.38*Math.max(0,s)/K.L)+.5+r()*.9),.55+.75*r()*r()+(r()<.2?.45:0));
 for(let i=0;i<5;i++)ko(-1.5-r()*2,(i-2)*1.4,.9+.6*r(),.3);for(const b of K.bas)for(let i=0;i<3;i++)ko(b-.4+r()*.8,(r()-.5)*K.gen*1.5,.28+.28*r(),.25)}
{const old=buildWater;buildWater=function(){const r=old.apply(this,arguments);kdSelaleKur();return r}}

// Yol uzaklığı dokusu: patikadaki teker izi ve çakıl bundan okunur (0–8 m).
let kdYolT=null;function kdYolDoku(){if(kdYolT)return kdYolT;const N=700,A=new Uint8Array(N*N*4).fill(255),s=SIZE/N;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=yelkorRoadAt(-HALF+(i+.5)*s,-HALF+(j+.5)*s);if(q)A[(j*N+i)*4]=Math.min(255,q.d/8*255)}
 const t=kdYolT=new THREE.DataTexture(A,N,N);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t}
