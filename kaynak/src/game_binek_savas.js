/* =================== BİNEK ÜZERİNDE YAKIN DÖVÜŞ (262) ===================
   İki yönlü tek döngü: SAĞA KESİŞ (0-1) → SOLA KESİŞ (1-2) → başa. Duruşlar kapalı bir eğridedir; bir kesişin sonu ötekinin
   hazırlığıdır, arada bekleme duruşu ve hız sıfırlaması yoktur. Kılıç ucu iki yanda iner, ortada yükselir (yatık sekiz).
   Zaman gerçek saldırı aralığından gelir. Bekleme ↔ saldırı geçişi eylemsizlik aktarımıdır: önceki duruşun yeri ve hızı söner.
   Kapsam: savaşçı (tek/çift el), ninja (çift hançer), Ay Işığı (çan). Kara Büyücü'nün asası ve ninjanın yayı kendi yollarında kalır.
   Eksenler binicinin önüne göredir: +Z ön, +X sol, +Y yukarı. El yeri omuzdan, kol boyu birimiyle ölçülür. */
const KD_BV_TEMAS=.42;// gerçek hasar anı: saldırı aralığının bu oranında
const KD_BV_N=24;// el 3 · bilek 3 (dönüş, açılma, boş) · dirsek 3 · gövde (dönüş, öne, sağa) ×3 gecikme · baş 3 · iki el payı · sol el katkısı ×2
// [zaman, el(3), dirsek yönü(3)]
const KD_BV_KILIC=[
 [0.00, -.44,.56,.10,  -.90,-.10,.40],
 [0.20, -.52,.46,.34,  -.88,-.20,.30],
 [0.42, -.44,-.12,.74,  -.82,-.55,-.05],
 [0.56, -.40,-.46,.60,  -.80,-.58,-.15],
 [0.74, -.08,-.24,.62,  -.78,-.60,.10],
 [0.88, .32,.08,.56,  -.66,-.45,.55],
 [1.00, .56,.27,.42,  -.55,-.30,.78],
 [1.20, .58,.27,.50,  -.55,-.34,.76],
 [1.42, .36,-.14,.76,  -.62,-.62,.48],
 [1.55, .26,-.44,.62,  -.68,-.70,.20],
 [1.70, -.08,-.24,.68,  -.75,-.66,.05],
 [1.84, -.36,.18,.58,  -.86,-.38,.20],
 [2.00, -.44,.56,.10,  -.90,-.10,.40]];
// Çift el: iki elin de sapa yetiştiği daha dar yol; genişliği gövde ve uzun sap verir.
const KD_BV_CIFT=[
 [0.00, -.14,.42,.46,  -.92,-.24,.20],
 [0.20, -.15,.36,.58,  -.90,-.30,.20],
 [0.42, -.20,-.14,.76,  -.82,-.55,-.05],
 [0.56, -.24,-.44,.64,  -.80,-.58,-.15],
 [0.74, -.05,-.22,.68,  -.80,-.60,.02],
 [0.88, .16,.12,.62,  -.78,-.50,.25],
 [1.00, .28,.34,.50,  -.74,-.42,.45],
 [1.20, .32,.34,.54,  -.72,-.44,.48],
 [1.42, .22,-.14,.78,  -.70,-.62,.30],
 [1.55, .14,-.44,.66,  -.72,-.68,.10],
 [1.70, -.04,-.20,.72,  -.80,-.60,.05],
 [1.84, -.12,.18,.62,  -.88,-.40,.12],
 [2.00, -.14,.42,.46,  -.92,-.24,.20]];
// Hançer: her el kendi yanında döner; sol el bir vuruş sonra aynı yolun aynasıdır.
const KD_BV_HANCER=[
 [0.00, -.42,.44,.10,  -.92,-.10,.30],
 [0.20, -.46,.40,.42,  -.90,-.25,.25],
 [0.42, -.26,-.14,.84,  -.82,-.55,.05],
 [0.56, -.02,-.42,.70,  -.80,-.60,-.05],
 [0.76, .02,-.52,.44,  -.80,-.58,-.15],
 [1.05, -.22,-.50,.30,  -.80,-.50,-.30],
 [1.45, -.38,-.30,.26,  -.84,-.42,-.32],
 [1.75, -.42,.10,.16,  -.90,-.25,-.05],
 [2.00, -.42,.44,.10,  -.92,-.10,.30]];
// [zaman, dönüş (+ sola), öne, sağa yatış]
const KD_BV_GOVDE=[
 [0.00, -.36,-.03,.03],[0.20, -.30,.08,.13],[0.42, -.10,.24,.28],[0.58, .02,.23,.24],[0.78, .20,.09,.03],
 [1.00, .38,-.02,-.05],[1.20, .37,.10,-.19],[1.42, .24,.24,-.28],[1.58, .09,.22,-.23],[1.78, -.16,.08,-.02],[2.00, -.36,-.03,.03]];
/* Bilek eklem açısıyla yazılır: [zaman, ön kol dönüşü, bilek açılması]. Ağız yönü bundan doğar; bu yüzden hiçbir karede ters dönemez.
   Dönüş, tutuşun kendi dinlenme duruşundan ölçülür; sol elde işareti değişir. */
const KD_BV_BILEK={
 tek:[[0,2.30,-.72],[.20,2.62,-.66],[.42,3.15,-.80],[.56,3.45,-.66],[.74,3.26,.05],[.88,2.76,.30],[1,2.02,-.30],[1.20,1.84,-.66],[1.42,2.95,-.80],[1.55,3.60,-.70],[1.70,3.66,-.34],[1.84,3.02,-.46],[2,2.30,-.72]],
 cift:[[0,2.30,-.48],[.20,2.78,-.80],[.42,3.30,-.84],[.56,3.55,-.80],[.74,3.24,-.74],[.88,2.90,-.70],[1,2.00,-.74],[1.20,2.55,-.82],[1.42,3.35,-.84],[1.55,4.00,-.84],[1.70,3.62,-.84],[1.84,3.10,-.78],[2,2.30,-.48]],
 hancer:[[0,-1.40,-.35],[.20,-1.22,-.24],[.42,-.78,-.45],[.56,-.20,-.46],[.76,-.52,-.42],[1.05,-1.72,.05],[1.45,-1.72,.12],[1.75,-1.50,-.30],[2,-1.40,-.35]],
 can:[[0,2.00,-.10],[.20,2.28,.04],[.42,2.70,-.10],[.56,3.05,.12],[.74,2.88,.58],[.88,2.38,.60],[1,1.72,.50],[1.20,1.56,.24],[1.42,2.72,-.08],[1.55,3.40,-.10],[1.70,3.36,.20],[1.84,2.72,.08],[2,2.00,-.10]]};
/* Kapalı eğri: düğüm eğimleri zamana göre merkezî farktır; hız ve yön her düğümde sürer. */
function kdBvEgri(K){
 const n=K.length-1,m=K[0].length-1,E=[];for(let i=0;i<=n;i++){const a=K[i?i-1:n-1],b=K[i<n?i+1:1],t0=i?a[0]:a[0]-2,t1=i<n?b[0]:b[0]+2,e=new Float32Array(m);for(let j=0;j<m;j++)e[j]=(b[j+1]-a[j+1])/(t1-t0);E.push(e)}
 return (s,o,at,ayna=false)=>{s=((s%2)+2)%2;let i=0;while(i<n-1&&s>=K[i+1][0])i++;const a=K[i],b=K[i+1],h=b[0]-a[0],u=(s-a[0])/h,u2=u*u,u3=u2*u,h0=2*u3-3*u2+1,h1=u3-2*u2+u,h2=3*u2-2*u3,h3=u3-u2;
  for(let j=0;j<m;j++)o[at+j]=(ayna&&j%3===0?-1:1)*(h0*a[j+1]+h1*h*E[i][j]+h2*b[j+1]+h3*h*E[i+1][j])}}
const kdBvKilic=kdBvEgri(KD_BV_KILIC),kdBvHancer=kdBvEgri(KD_BV_HANCER),kdBvCift=kdBvEgri(KD_BV_CIFT),kdBvGovde=kdBvEgri(KD_BV_GOVDE),kdBvBilek=Object.fromEntries(Object.entries(KD_BV_BILEK).map(([k,t])=>[k,kdBvEgri(t)]));
/* Silaha göre: el yolunun genişliği, gövde katılımı, ağız gecikmesi (önce bel, sonra göğüs, omuz, kol, en son ağız). */
const KD_BV_TUR={tek:{x:1,g:1,gec:.030},cift:{x:1,g:1.28,gec:.040},can:{x:1.04,g:.92,gec:.036},hancer:{x:1,g:1.05,gec:.018}};
function kdBvTur(a){
 if(!a?.kdMounted||a.kdOlta)return null;if(a.kdCe)return 'cift';if(a.kdFan)return 'can';if(a.kdNin)return a.kdNin.yay?null:'hancer';
 for(const r of a.kdSockets?.values()||[])if(r.profile==='sword'&&r.side==='Right')return 'tek';return null}
/* Bekleme: ağız dışa ve yukarı bakar, dirsek kırık, sırt hafif eğik; nefes ve ağırlık değişimi küçük. */
function kdBvDur(tur,T,o,sol){
 const n=Math.sin(T*1.55),w=Math.sin(T*.47+.6);
 if(tur==='cift'){o[0]=-.26;o[1]=-.50+.008*n;o[2]=.50;o[3]=2.00;o[4]=.02}
 else if(tur==='can'){o[0]=-.30;o[1]=-.56+.008*n;o[2]=.48;o[3]=1.63;o[4]=.45}
 else if(tur==='hancer'){o[0]=-.26;o[1]=-.66+.008*n;o[2]=.42;o[3]=-1.30;o[4]=.24}
 else{o[0]=-.36;o[1]=-.62+.010*n;o[2]=.42;o[3]=2.13;o[4]=-.06}
 o[5]=0;o[6]=-.84;o[7]=-.42;o[8]=-.34;
 for(let i=0;i<3;i++){o[9+i*3]=-.03+.014*w;o[10+i*3]=.045+.012*n;o[11+i*3]=.018*w}
 o[18]=.02-.02*w;o[19]=-.03-.008*n;o[20]=-.012*w;o[21]=0;o[22]=n;o[23]=0;
 if(sol){sol[0]=.26;sol[1]=-.66+.008*n;sol[2]=.42;sol[3]=1.30;sol[4]=.24;sol[5]=0;sol[6]=.84;sol[7]=-.42;sol[8]=-.34}
}
const kdBvG=new Float32Array(3);
function kdBvPoz(tur,s,b,o,sol){
 const A=KD_BV_TUR[tur],yol=tur==='hancer'?kdBvHancer:tur==='cift'?kdBvCift:kdBvKilic,vs=(((s%1)+1)%1-KD_BV_TEMAS)/.17,vur=Math.exp(-vs*vs);
 const bil=kdBvBilek[tur],yaz=(L,q,ayna)=>{yol(q+.012,kdBvAra,0,ayna);bil(q-A.gec,kdBvG,0);L[0]=kdBvAra[0]*A.x;L[1]=kdBvAra[1];L[2]=kdBvAra[2];L[3]=ayna?-kdBvG[0]:kdBvG[0];L[4]=kdBvG[1];L[5]=0;for(let i=3;i<6;i++)L[i+3]=kdBvAra[i]};
 yaz(o,s,false);if(sol)yaz(sol,s+1,true);
 // bel → göğüs → omuz: her halka bir öncekini izler
 for(let i=0;i<3;i++){kdBvGovde(s+[.085,.055,.025][i],kdBvG,0);o[9+i*3]=kdBvG[0]*A.g;o[10+i*3]=kdBvG[1]*A.g;o[11+i*3]=kdBvG[2]*A.g}
 kdBvGovde(s-.05,kdBvG,0);o[18]=-kdBvG[0]*A.g*.72;o[19]=-kdBvG[1]*.55;o[20]=-kdBvG[2]*.55;o[21]=tur==='cift'||tur==='can'?1:0;o[22]=0;o[23]=vur;
 // hedefe uyum: yalnız kesiş anında ve eklem sınırı içinde
 const y=b.yon*vur,e=b.egim*vur;if(y||e){const c=Math.cos(y*.6),q=Math.sin(y*.6);for(const L of sol?[o,sol]:[o]){const x=L[0],z=L[2];L[0]=x*c+z*q;L[2]=z*c-x*q;L[1]+=e*.5}
  for(let i=0;i<3;i++){o[9+i*3]+=y*.35;o[10+i*3]-=e*.22}o[18]+=y*.4}
}
const kdBvAra=new Float32Array(6);
const kdBvYeni=()=>({acik:false,adim:0,t:0,sure:.5,temas:.21,yon:0,egim:0,T:Math.random()*20,tut:0,borc:0,son:-9,v:new Float32Array(KD_BV_N+9),h:new Float32Array(KD_BV_N+9),f:new Float32Array(KD_BV_N+9),fh:new Float32Array(KD_BV_N+9),ft:9,lam:16,ilk:true,tur:null,hedef:new Float32Array(KD_BV_N+9)});
/* Yeni kesiş. Bilgi ağdan da aynı biçimde gelir; hasar burada uygulanmaz. */
function kdBvBasla(a,adim,sure,temas,yon=0,egim=0){
 const b=a.kdBv||(a.kdBv=kdBvYeni());b.zincir=b.acik&&b.t>=b.sure*.96&&(adim&1)!==b.adim;b.acik=true;b.adim=adim&1;b.t=0;b.sure=Math.max(.12,sure);b.temas=temas;b.yon=Math.max(-.6,Math.min(.6,yon||0));b.egim=Math.max(-.6,Math.min(.6,egim||0));b.tut=b.borc=0;b.gecis=Math.max(24,7/b.sure);return b}
const kdBvBitir=a=>{if(a)a.kdBv=null};
// Hedefin yönü ve yüksekliği: kesiş başında bir kez okunur, vuruş sürerken değişmez.
function kdBvNisan(t){
 if(!t)return [0,0];const y=Math.atan2(t.x-P.x,t.z-P.z)-face,d=Math.max(1,Math.hypot(t.x-P.x,t.z-P.z)),h=gY(t.x,t.z)+(t.kind==='stone'?1.6:Math.min(3.2,1.0*sizeOf(t)))-(P.y+1.55);
 return [Math.atan2(Math.sin(y),Math.cos(y)),Math.atan2(h,d)]}
/* Kesişin ilerleyişi: temas her zaman gerçek hasar anına, eğrideki temas pozuna denk gelir. */
function kdBvFaz(b){
 const u=b.t/b.sure,c=b.temas/b.sure;if(Math.abs(c-KD_BV_TEMAS)<.004)return b.adim+u;
 // iki uçta eğimi 1'e yakın tutan yumuşak eşleme
 const k=(KD_BV_TEMAS-c)/(c*(1-c));return b.adim+Math.max(0,Math.min(1,u+k*u*(1-u)))}
function kdBvIlerle(a,tur,dt){
 const b=a.kdBv||(a.kdBv=kdBvYeni()),n=KD_BV_N+9,H=b.hedef,iki=tur==='hancer',sol=iki?b.solH||(b.solH=new Float32Array(9)):null;
 b.T+=dt;if(b.tur!==tur){b.tur=tur;b.ilk=true}
 const once=b.surer;let g=dt;
 if(b.acik){if(b.tut>0){const q=Math.min(dt*.6,b.tut);b.tut-=q;b.borc+=q;g-=q}else if(b.borc>0){const q=Math.min(dt*.22,b.borc);b.borc-=q;g+=q}
  if(b.t>=b.sure-1e-4)b.acik=false;else b.t=Math.min(b.sure,b.t+g)}// son poz bir kare tutulur: sıradaki kesiş o karede bağlanır
 b.surer=b.acik;if(b.acik){kdBvPoz(tur,kdBvFaz(b),b,H,sol);b.son=b.T}else kdBvDur(tur,b.T,H,sol);
 if(sol)H.set(sol,KD_BV_N);
 // geçiş: yeni yol başladığında aradaki yer ve hız farkı alınır, sönümlü olarak sıfıra iner
 const yeni=b.acik&&(!once||b.t<=g+1e-6&&!b.zincir)||!b.acik&&once;// zincirde eğri zaten sürekli
 if(b.ilk){b.f.fill(0);b.fh.fill(0);b.ft=9;b.ilk=false}
 else if(yeni&&dt>0){b.lam=b.acik?b.gecis:15;b.ft=0;for(let i=0;i<n;i++){b.f[i]=b.v[i]+b.h[i]*dt-H[i];b.fh[i]=0}
  // hedefin kendi hızı farktan düşülür
  const E=b.ek||(b.ek=new Float32Array(n)),se=iki?b.solE||(b.solE=new Float32Array(9)):null,e=.004;if(b.acik){const t=b.t;b.t+=e;kdBvPoz(tur,kdBvFaz(b),b,E,se);b.t=t}else kdBvDur(tur,b.T+e,E,se);if(se)E.set(se,KD_BV_N);
  for(let i=0;i<n;i++)b.fh[i]=Math.max(-14,Math.min(14,b.h[i]-(E[i]-H[i])/e))}
 else b.ft+=dt;
 const k=Math.exp(-b.lam*b.ft);for(let i=0;i<n;i++){const x=H[i]+(k>1e-4?(b.f[i]+(b.fh[i]+b.lam*b.f[i])*b.ft)*k:0);b.h[i]=dt>1e-5?(x-b.v[i])/dt:b.h[i];b.v[i]=x}
 return b}
/* ---- kemikler ---- */
const KD_BV_V=Array.from({length:12},()=>new THREE.Vector3()),KD_BV_Q=Array.from({length:8},()=>new THREE.Quaternion()),KD_BV_X=new THREE.Vector3(1,0,0),KD_BV_Y=new THREE.Vector3(0,1,0),KD_BV_Z=new THREE.Vector3(0,0,1);
/* Menteşe dirsek: üst kol önce yönüne, sonra dirseğin büküldüğü düzleme döner; ön kol yalnız dirsekten bükülür.
   Kol yukarı kalkarken en kısa dönüş yolu ters tarafa atlamaz. Ön kolun dünya yönü ve dönüşü geri verilir. */
const KD_BV_D=Array.from({length:7},()=>new THREE.Vector3()),KD_BV_DQ=Array.from({length:4},()=>new THREE.Quaternion());
// Toplam dönüş omuzdan ele doğru yayılır: üst kol %30, ön kol %65, el tamamı. Hiçbir eklem tek başına burulmaz.
const KD_BV_U=new THREE.Vector3(),KD_BV_UQ=new THREE.Quaternion();
function kdBvBurgu(ku,ko,F,eq,pay,tau,set){
 const t=pay+tau,q=KD_BV_DQ[0];q.setFromAxisAngle(KD_BV_U,t*.30).multiply(KD_BV_UQ);set(ku,q);q.setFromAxisAngle(F,t*.65-pay).multiply(eq);set(ko,q)}
function kdBvDirsek(ku,ko,el,hedef,dirsek,F,eq){
 const [A,K,C,u0,f0,n0,n1]=KD_BV_D,[qa,qf,d,x]=KD_BV_DQ;ku.getWorldPosition(A);ko.getWorldPosition(K);el.getWorldPosition(C);const l1=A.distanceTo(K),l2=K.distanceTo(C);
 u0.subVectors(K,A).normalize();f0.subVectors(C,K).normalize();n0.crossVectors(u0,f0);if(n0.lengthSq()<1e-5)n0.set(1,0,0).addScaledVector(u0,-u0.x);n0.normalize();
 ku.getWorldQuaternion(qa);ko.getWorldQuaternion(qf);
 const L=THREE.MathUtils.clamp(C.subVectors(hedef,A).length(),Math.abs(l1-l2)+.02,(l1+l2)*.985);C.normalize();n1.copy(dirsek).addScaledVector(C,-dirsek.dot(C));if(n1.lengthSq()<1e-8)n1.set(0,-1,0).addScaledVector(C,C.y);n1.normalize();
 const s=(l1*l1+L*L-l2*l2)/(2*L);K.copy(A).addScaledVector(C,s).addScaledVector(n1,Math.sqrt(Math.max(0,l1*l1-s*s)));
 const u1=n1.subVectors(K,A).normalize();F.copy(A).addScaledVector(C,L).sub(K).normalize();
 d.setFromUnitVectors(u0,u1);qa.premultiply(d);KD_BV_UQ.copy(qa);KD_BV_U.copy(u1);qf.premultiply(d);f0.applyQuaternion(d);n0.applyQuaternion(d);
 const N=C.crossVectors(u1,F).normalize(),a=Math.atan2(u1.dot(K.crossVectors(n0,N)),n0.dot(N));x.setFromAxisAngle(u1,a);qf.premultiply(x);f0.applyQuaternion(x);
 d.setFromUnitVectors(f0,F);eq.copy(qf).premultiply(d);return a}
/* El yeri iki kemikli çözümle, bilek eklem açısıyla kurulur. Ön kol dönüşünün yarıdan fazlasını taşır; kılıç elde dönmez. */
function kdBvKol(L,v,at,rq,set){
 const [S,K,E,B,F,N,Yh,T]=KD_BV_V,l1=L.upper.getWorldPosition(S).distanceTo(L.elbow.getWorldPosition(K)),l2=K.distanceTo(L.hand.getWorldPosition(E)),len=l1+l2;
 const hx=v[at],hy=v[at+1],hz=v[at+2],hl=Math.hypot(hx,hy,hz),kis=hl>.955?.955/hl:hl<.42?.42/Math.max(.05,hl):1,tau=v[at+3];
 T.set(hx,hy,hz).multiplyScalar(kis*len).applyQuaternion(rq).add(S);N.set(v[at+6],v[at+7],v[at+8]).normalize().applyQuaternion(rq);
 L.rel??=L.hand.quaternion.clone();const eq=KD_BV_Q[2];
 const pay=kdBvDirsek(L.upper,L.elbow,L.hand,T,N,F,eq);
 // tutuşun avuç içindeki yönü ve elin dinlenme duruşu
 const g=L.agiz.copy(L.r.holder.userData.bladeAxis||KD_BV_Y).applyQuaternion(L.r.holder.quaternion).normalize(),alfa=Math.acos(Math.max(-1,Math.min(1,g.y)));
 N.copy(g).applyQuaternion(KD_BV_Q[3].copy(eq).multiply(L.rel));N.addScaledVector(F,-N.dot(F)).normalize();
 N.applyQuaternion(KD_BV_Q[4].setFromAxisAngle(F,tau));
 const d=Math.max(-.86,Math.min(.62,v[at+4])),t1=Math.max(0,alfa+d);
 B.copy(F).multiplyScalar(Math.cos(t1)).addScaledVector(N,Math.sin(t1));Yh.copy(F).multiplyScalar(Math.cos(t1-alfa)).addScaledVector(N,Math.sin(t1-alfa));
 const X=T.copy(B).addScaledVector(Yh,-B.dot(Yh)).normalize(),lx=K.copy(g).addScaledVector(KD_BV_Y,-g.y).normalize();
 const q=KD_BV_Q[0].setFromRotationMatrix(KD_BV_M[0].makeBasis(X,Yh,S.crossVectors(X,Yh)));q.multiply(KD_BV_Q[1].setFromRotationMatrix(KD_BV_M[1].makeBasis(lx,KD_BV_Y,E.crossVectors(lx,KD_BV_Y))).invert());
 kdBvBurgu(L.upper,L.elbow,F,eq,pay,tau,set);set(L.hand,q);
}
const KD_BV_M=[new THREE.Matrix4(),new THREE.Matrix4()];
function kdBvKollar(a,b){
 const imza=[...(a.kdSockets?.values()||[])].map(r=>r.holder.uuid).join();if(b.imza===imza)return b.kol;b.imza=imza;b.kol={};b.solRel=null;
 for(const r of a.kdSockets.values())if(r.upper&&r.elbow&&r.profile!=='bow')b.kol[r.side]={r,upper:r.upper,elbow:r.elbow,hand:r.hand,agiz:new THREE.Vector3(),rel:null};
 const c=n=>kdRigBone(a.obj,n);b.om=['Spine','Spine1','Spine2'].map(c);b.boy=c('Neck');b.bas=c('Head');b.kal=c('Hips');b.sag=c('RightShoulder');b.solOm=c('LeftShoulder');b.sol=[c('LeftArm'),c('LeftForeArm'),c('LeftHand')];return b.kol}
function kdBvUygula(a,tur,dt){
 const b=kdBvIlerle(a,tur,dt),v=b.v,kol=kdBvKollar(a,b),root=a.obj,layer=kdRigLayer(a,'kdWeaponLayer'),rq=root.getWorldQuaternion(KD_BV_Q[5]),set=(n,q)=>{kdRigSave(layer,n);kdRigSetWorld(n,q)},ax=KD_BV_V[8],Q=KD_BV_Q[6],q=KD_BV_Q[7];
 const don=(n,tw,on,ya)=>{if(!n)return;n.getWorldQuaternion(Q);Q.premultiply(q.setFromAxisAngle(ax.copy(KD_BV_Z).applyQuaternion(rq),ya)).premultiply(q.setFromAxisAngle(ax.copy(KD_BV_X).applyQuaternion(rq),on)).premultiply(q.setFromAxisAngle(ax.copy(KD_BV_Y).applyQuaternion(rq),tw));set(n,Q)};
 const pay=[.32,.33,.35];for(let i=0;i<3;i++)don(b.om[i],v[9+i*3]*pay[i],v[10+i*3]*pay[i],v[11+i*3]*pay[i]);
 don(b.boy,v[18]*.5,v[19]*.5,v[20]*.5);don(b.bas,v[18]*.5,v[19]*.5,v[20]*.5);
 // köprücük: el yükselince omuz da kalkar; vuran omuz iner
 const kalk=Math.max(-.10,Math.min(.26,(v[1]+.25)*.30));don(b.sag,Math.max(0,v[0])*.34,0,-kalk);
 if(tur==='hancer'){const kl=Math.max(-.10,Math.min(.26,(v[KD_BV_N+1]+.25)*.30));don(b.solOm,Math.min(0,v[KD_BV_N])*.34,0,kl)}
 const can=a.kdFan;if(can)can.holder.quaternion.copy(can.localFrame);if(kol.Right)kdBvKol(kol.Right,v,0,rq,set);
 // çan beklerken dik durur; kesişte yerdeki vuruşun tutuşuna döner
 if(can&&v[21]<.995)can.holder.quaternion.copy(can.hand.getWorldQuaternion(q)).invert().multiply(rq).multiply(Q.setFromUnitVectors(KD_BV_Y,ax.set(-.16,.94,.30).normalize())).slerp(can.localFrame,Math.max(0,Math.min(1,v[21]))).normalize();
if(kol.Left&&tur==='hancer')kdBvKol(kol.Left,v,KD_BV_N,rq,set);
 if(tur!=='hancer'&&b.sol[2])kdBvSol(a,b,tur,rq,set);
 for(const r of a.kdSockets.values()){r.shift.set(0,0,0);r.holder.updateWorldMatrix(true,true)}
}
/* Serbest el dizginde; çift el silahında saldırı boyunca sapın ikinci noktasını kavrar. */
function kdBvSol(a,b,tur,rq,set){
 const [ku,ko,el]=b.sol,T=KD_BV_V[9],N=KD_BV_V[10],v=b.v;b.kal.getWorldPosition(T).add(N.set(.10-.02*v[11],.17+.012*v[22]+.03*v[23],.40-.05*v[23]).applyQuaternion(rq));
 const w=tur==='cift'&&a.kdCe?Math.max(0,Math.min(1,v[21])):0,F=KD_BV_V[4],eq=KD_BV_Q[2],h=KD_BV_Q[0],rel=b.solRel||(b.solRel=el.quaternion.clone());let tau=0;
 if(w>0){// ikinci el: sap doğrusu sağ avuçtan okunur, nokta tutuş aralığı kadar geridedir
  const y=KD_BV_V[5].copy(KD_BV_Y).applyQuaternion(a.kdCe.h.getWorldQuaternion(h)).normalize(),n=a.kdCe.h.getWorldPosition(KD_BV_V[6]).addScaledVector(y,-KD_BV_ARALIK),P0=KD_BV_V[7].set(.62,-.74,.12).applyQuaternion(rq),A=ku.getWorldPosition(KD_BV_V[0]),l1=A.distanceTo(ko.getWorldPosition(KD_BV_V[1])),l2=KD_BV_V[1].distanceTo(el.getWorldPosition(KD_BV_V[2])),c=kdCeKol(0,A,n,y,P0,l1,l2,el.getWorldScale(KD_BV_V[3]).x);
  T.lerp(c.W,w);N.set(.70,-.62,-.30).applyQuaternion(rq).lerp(P0,w);const pay=kdBvDirsek(ku,ko,el,T,N,F,eq);
  // dizgin duruşu ile sap kavrayışı arasında el tek dönüşle geçer
  h.copy(eq).multiply(rel).slerp(kdCeEl(0,F,y,KD_BV_Q[1]),w);const q=KD_BV_Q[3].copy(eq).multiply(rel).invert().premultiply(h);tau=2*Math.atan2(q.x*F.x+q.y*F.y+q.z*F.z,q.w);tau=Math.atan2(Math.sin(tau),Math.cos(tau));if(tau>KD_BV_SOLK)tau-=2*Math.PI;b.solTau=tau;
  kdBvBurgu(ku,ko,F,eq,pay,tau,set);set(el,h);b.kavra=el.getWorldPosition(KD_BV_V[1]).add(KD_BV_V[2].copy(KD_CE_EL[0].pos).multiplyScalar(KD_BV_V[3].x).applyQuaternion(h)).distanceTo(n)}
 else{const pay=kdBvDirsek(ku,ko,el,T,N.set(.70,-.62,-.30).applyQuaternion(rq),F,eq);kdBvBurgu(ku,ko,F,eq,pay,0,set);set(el,h.copy(eq).multiply(rel))}
}
const KD_BV_SOLK=2.2;// sol bileğin dönüş aralığının kesim yeri: kullanılmayan bölgede durur
const KD_BV_ARALIK=.28;
{const o=kdWeaponRigAfterPose;kdWeaponRigAfterPose=function(a,dt,m){
 const tur=m&&!dead?kdBvTur(a):null,n=a?.an?.cur?.getClip()?.name;
 if(!tur||n==='death'){if(a?.kdBv&&!m)a.kdBv=null;return o(a,dt,m)}
 if(a.kdCe){a.kdCe.h.position.copy(KD_GRIP_POS);a.kdCe.h.quaternion.copy(KD_GRIP_ROT);a.kdCe.w=0;a.kdCe.e=null}
 kdBvUygula(a,tur,Math.max(0,Math.min(.1,dt)))}}
{const o=kdMountResetRider;kdMountResetRider=function(a){kdBvBitir(a);return o(a)}}
/* Temas ağırlığı: yalnız binicinin kesişi 14 ms ağırlaşır ve vuruş bitmeden geri ödenir. Kamera, binek, ağ ve sayaçlar durmaz. */
{const o=kdMarkContact;kdMarkContact=function(a,heavy,critical){if(a?.kdBv?.acik&&a.kdMounted){if(P.ctl?.impactShake!==false)a.kdBv.tut=critical?.018:.014;return}return o.apply(this,arguments)}}

/* ---- bineğin canlılığı: küçük nefes ve ağırlık değişimi, binicinin kesişine gecikmeli karşılık ----
   Yalnız görüntüdür; dünya konumu ve dönüş (rotation.y) değişmez. */
function kdBinekBoyun(m){
 if(m.canli!==undefined)return m.canli;let en=null;m.obj.traverse(o=>{if(!en&&o.isBone&&/neck/i.test(o.name))en=o});
 return m.canli=en?{b:en,q:en.quaternion.clone(),on:false,r:0,d:0,rh:0}:{b:null,r:0,d:0}}
{const o=kdMountTick;kdMountTick=function(m,dt,x,y,z,yaw,speed,fast,time,D){
 const c=kdBinekBoyun(m);if(c.on){c.b.quaternion.copy(c.q);c.on=false}o.apply(this,arguments);
 const b=m.kdBinici?.kdBv,h=1-m.motion,d=Math.max(0,Math.min(.1,dt)),k=1-Math.exp(-d/.085),T=Number.isFinite(time)?time:0;
 // birinci dereceden gecikme ≈ 85 ms
 c.r+=((b?.acik?b.v[11]:0)-c.r)*k;c.d+=((b?.acik?b.v[23]:0)-c.d)*k;
 const agir=.0055*h*Math.sin(T*.53)*Math.sin(T*.19+1);m.obj.rotation.z=Math.max(-.022,Math.min(.022,.085*c.r))*h+agir;m.obj.position.y-=.016*c.d*h;
 if(c.b){c.q.copy(c.b.quaternion);c.on=true;const w=m.obj.getWorldQuaternion(KD_BV_Q[6]),e=(.012*Math.sin(T*.9)+.018*Math.sin(T*.37+.8))*h+.042*c.d*h,s=.022*Math.sin(T*.31)*h-.05*c.r*h,q=c.b.getWorldQuaternion(KD_BV_Q[7]);
  q.premultiply(KD_BV_Q[0].setFromAxisAngle(KD_BV_V[8].copy(KD_BV_X).applyQuaternion(w),e)).premultiply(KD_BV_Q[0].setFromAxisAngle(KD_BV_V[8].copy(KD_BV_Y).applyQuaternion(w),s));kdRigSetWorld(c.b,q)}
}}
{const o=kdMountApplyRider;kdMountApplyRider=function(a,m,dt){if(m)m.kdBinici=a;return o.apply(this,arguments)}}
{const o=kdMountDispose;kdMountDispose=function(m){if(m)m.kdBinici=null;return o.apply(this,arguments)}}

/* ---- iz: ağzın gerçek yolundan, yalnız hızlı bölümde; soğuk gümüş, 70-130 ms ---- */
{const o=kdBladeTrail;kdBladeTrail=function(dt,a){
 const tur=a?.kdMounted&&a.kdBv?kdBvTur(a):null;if(!tur)return o(dt,a);if(tur==='can')return;// çanın kendi enerji izi zaten gerçek ucu izler
 const b=a.kdBv,L=[...a.kdSockets.values()],u=b.acik?b.t/b.sure:0,ac=b.acik&&u>.12&&u<.86;
 L.forEach((r,i)=>{const kes=tur!=='hancer'||(b.adim?'Left':'Right')===r.side;kdBladeTrailCiz(dt,a,r.holder,tur==='hancer'?'kdBladeTrail'+(r.side==='Left'?1:0):'kdBladeTrail',ac&&kes,{a:tur==='hancer'?.45:.40,col:0x9db4cc,hi:0xf6faff,pow:.74,life:tur==='cift'?.12:.11})})}}
// Denetim: tarayıcı testleri bu durumu okur.
window.__bvDur=()=>{const b=me?.kdBv;return b?{tur:b.tur,acik:b.acik,adim:b.adim,t:+b.t.toFixed(3),sure:+b.sure.toFixed(3),kavra:b.kavra,sol:b.solTau}:null};
