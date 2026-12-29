/* =================== BİNEK ÜZERİNDE YAKIN DÖVÜŞ (262) ===================
   İki yönlü tek döngü: SAĞA KESİŞ (0-1) → SOLA KESİŞ (1-2) → başa. Duruşlar kapalı bir eğridedir; bir kesişin sonu ötekinin
   hazırlığıdır, arada bekleme duruşu ve hız sıfırlaması yoktur. Binici vurduğu yana belinden eğilir, silah bineğin yanından aşağı iner, ortadan geçerken yükselir (yatık sekiz).
   Zaman gerçek saldırı aralığından gelir. Bekleme ↔ saldırı geçişi eylemsizlik aktarımıdır: önceki duruşun yeri ve hızı söner.
   Kapsam: savaşçı (tek/çift el), ninja (çift hançer), Ay Işığı (çan). Kara Büyücü'nün asası ve ninjanın yayı kendi yollarında kalır.
   Eksenler binicinin önüne göredir: +Z ön, +X sol, +Y yukarı. El yeri omuzdan, kol boyu birimiyle ölçülür. */
const KD_BV_TEMAS=.42;// gerçek hasar anı: saldırı aralığının bu oranında
const KD_BV_N=24;// el 3 · bilek 3 (dönüş, açılma, boş) · dirsek 3 · gövde (dönüş, öne, sağa) ×3 gecikme · baş 3 · iki el payı · sol el katkısı ×2
// [zaman, el(3), dirsek yönü(3)]
const KD_BV_KILIC=[
 [0.00, -0.40,0.34,0.38,  -0.88,-0.25,0.40],
 [0.20, -0.66,0.20,0.24,  -0.90,-0.30,0.10],
 [0.42, -0.54,-0.68,0.32,  -0.80,-0.05,-0.55],
 [0.56, -0.52,-0.80,0.04,  -0.80,-0.05,-0.55],
 [0.74, -0.58,-0.30,0.36,  -0.86,-0.35,-0.20],
 [0.88, -0.18,0.14,0.62,  -0.76,-0.55,0.25],
 [1.00, 0.22,0.32,0.58,  -0.60,-0.55,0.55],
 [1.20, 0.54,0.24,0.50,  -0.45,-0.50,0.72],
 [1.42, 0.66,-0.50,0.42,  -0.25,-0.55,0.78],
 [1.55, 0.62,-0.62,0.24,  -0.35,-0.60,0.72],
 [1.70, 0.50,-0.14,0.62,  -0.50,-0.66,0.55],
 [1.84, 0.06,0.22,0.64,  -0.76,-0.52,0.35],
 [2.00, -0.40,0.34,0.38,  -0.88,-0.25,0.40]];
// Çift el: iki elin de sapa yetiştiği daha dar yol; genişliği gövde ve uzun sap verir.
const KD_BV_CIFT=[
 [0.00, -0.18,0.26,0.54,  -0.92,-0.30,0.20],
 [0.20, -0.34,0.24,0.46,  -0.92,-0.34,0.10],
 [0.42, -0.44,-0.60,0.46,  -0.86,-0.30,-0.35],
 [0.56, -0.44,-0.72,0.24,  -0.86,-0.25,-0.42],
 [0.74, -0.42,-0.28,0.50,  -0.86,-0.45,-0.05],
 [0.88, -0.06,0.10,0.62,  -0.80,-0.55,0.20],
 [1.00, 0.20,0.24,0.56,  -0.74,-0.50,0.42],
 [1.20, 0.42,0.18,0.52,  -0.70,-0.50,0.50],
 [1.42, 0.50,-0.50,0.52,  -0.55,-0.60,0.55],
 [1.55, 0.46,-0.62,0.36,  -0.58,-0.62,0.50],
 [1.70, 0.36,-0.14,0.62,  -0.66,-0.62,0.40],
 [1.84, 0.08,0.16,0.62,  -0.82,-0.48,0.25],
 [2.00, -0.18,0.26,0.54,  -0.92,-0.30,0.20]];
// Hançer: her el kendi yanında döner; sol el bir vuruş sonra aynı yolun aynasıdır.
const KD_BV_HANCER=[
 [0.00, -.46,.04,.34,  -.92,-.20,-.20],
 [0.20, -.60,.18,.30,  -.88,-.25,-.35],
 [0.42, -.54,-.74,.28,  -.74,.05,-.66],
 [0.56, -.46,-.84,.00,  -.78,.05,-.60],
 [0.76, -.50,-.70,-.10,  -.84,-.10,-.52],
 [1.05, -.54,-.58,-.08,  -.86,-.20,-.46],
 [1.45, -.66,-.36,-.10,  -.80,-.35,-.48],
 [1.75, -.56,-.16,.14,  -.90,-.28,-.32],
 [2.00, -.46,.04,.34,  -.92,-.20,-.20]];
// [zaman, dönüş (+ sola), öne, sağa yatış]
const KD_BV_GOVDE=[
 [0.00, -.18,.10,.08],[0.20, -.42,.28,.41],[0.42, -.56,.46,.66],[0.58, -.46,.43,.60],[0.78, -.15,.22,.23],
 [1.00, .18,.10,-.08],[1.20, .48,.28,-.43],[1.42, .68,.46,-.68],[1.58, .56,.43,-.62],[1.78, .17,.22,-.24],[2.00, -.18,.10,.08]];
/* Bilek eklem açısıyla yazılır: [zaman, ön kol dönüşü, bilek açılması]. Ağız yönü bundan doğar; bu yüzden hiçbir karede ters dönemez.
   Dönüş, tutuşun kendi dinlenme duruşundan ölçülür; sol elde işareti değişir. */
const KD_BV_BILEK={
 tek:[[0,3.40,-0.80],[0.2,3.05,-0.74],[0.42,3.50,-0.86],[0.56,4.00,-0.80],[0.74,3.20,-0.80],[0.88,3.30,-0.70],[1,3.10,-0.76],[1.2,2.35,-0.82],[1.42,3.60,-0.86],[1.55,4.30,-0.86],[1.7,3.45,-0.80],[1.84,3.48,-0.74],[2,3.40,-0.80]],
 cift:[[0,3.05,-0.80],[0.2,2.65,-0.40],[0.42,4.10,-0.86],[0.56,4.40,-0.84],[0.74,3.40,-0.84],[0.88,3.25,-0.82],[1,3.00,-0.84],[1.2,2.35,-0.86],[1.42,4.10,-0.86],[1.55,4.40,-0.86],[1.7,3.45,-0.86],[1.84,3.30,-0.84],[2,3.05,-0.80]],
 hancer:[[0,0.26,0.55],[0.2,0.14,0.56],[0.42,0.95,0.08],[0.56,0.98,0.24],[0.76,0.97,0.44],[1.05,0.88,0.56],[1.45,0.50,0.60],[1.75,0.46,0.58],[2,0.26,0.55]],
 can:[[0,3.30,-0.10],[0.2,2.45,0.14],[0.42,3.10,-0.24],[0.56,3.70,0.12],[0.74,2.80,0.00],[0.88,2.95,0.14],[1,2.70,0.07],[1.2,1.55,0.00],[1.42,3.30,-0.26],[1.55,4.10,-0.20],[1.7,3.00,-0.04],[1.84,3.10,0.10],[2,3.30,-0.10]]};
/* Kapalı eğri: düğüm eğimleri zamana göre merkezî farktır; hız ve yön her düğümde sürer. */
function kdBvEgri(K){
 const n=K.length-1,m=K[0].length-1,E=[];for(let i=0;i<=n;i++){const a=K[i?i-1:n-1],b=K[i<n?i+1:1],t0=i?a[0]:a[0]-2,t1=i<n?b[0]:b[0]+2,e=new Float32Array(m);for(let j=0;j<m;j++)e[j]=(b[j+1]-a[j+1])/(t1-t0);E.push(e)}
 return (s,o,at,ayna=false)=>{s=((s%2)+2)%2;let i=0;while(i<n-1&&s>=K[i+1][0])i++;const a=K[i],b=K[i+1],h=b[0]-a[0],u=(s-a[0])/h,u2=u*u,u3=u2*u,h0=2*u3-3*u2+1,h1=u3-2*u2+u,h2=3*u2-2*u3,h3=u3-u2;
  for(let j=0;j<m;j++)o[at+j]=(ayna&&j%3===0?-1:1)*(h0*a[j+1]+h1*h*E[i][j]+h2*b[j+1]+h3*h*E[i+1][j])}}
const kdBvKilic=kdBvEgri(KD_BV_KILIC),kdBvHancer=kdBvEgri(KD_BV_HANCER),kdBvCift=kdBvEgri(KD_BV_CIFT),kdBvGovde=kdBvEgri(KD_BV_GOVDE),kdBvBilek=Object.fromEntries(Object.entries(KD_BV_BILEK).map(([k,t])=>[k,kdBvEgri(t)]));
/* Silaha göre: el yolunun genişliği, gövde katılımı, ağız gecikmesi (önce bel, sonra göğüs, omuz, kol, en son ağız). */
const KD_BV_TUR={tek:{x:1,g:1,gec:.030},cift:{x:1,g:1.04,gec:.036},can:{x:1.02,g:1,gec:.032},hancer:{x:1,g:1.06,gec:.018}};
/* Hedefin boyuna uyum. Kesici bölümün ağırlık merkezi, temas anında kalçadan şu kadar aşağıdadır (düz, derin farkı): ölçüldü.
   derin = -1 az eğilme (iri yaratık, Kor Taşı), +1 en derin eğilme (küçük yaratık). Eyer yüksekliği kalçanın gerçek yerinden okunur. */
const KD_BV_BOY={tek:[.37,.18],cift:[.88,.22],can:[.36,.18],hancer:[.39,.17]};
function kdBvTur(a){
 if(!a?.kdMounted||a.kdOlta)return null;if(a.kdCe)return 'cift';if(a.kdFan)return 'can';if(a.kdNin)return a.kdNin.yay?null:'hancer';
 for(const r of a.kdSockets?.values()||[])if(r.profile==='sword'&&r.side==='Right')return 'tek';return null}
/* Bekleme: ağız dışa ve yukarı bakar, dirsek kırık, sırt hafif eğik; nefes ve ağırlık değişimi küçük. */
function kdBvDur(tur,T,o,sol){
 const n=Math.sin(T*1.55),w=Math.sin(T*.47+.6);
 if(tur==='cift'){o[0]=-.26;o[1]=-.50+.008*n;o[2]=.50;o[3]=2.00;o[4]=.02}
 else if(tur==='can'){o[0]=-.30;o[1]=-.56+.008*n;o[2]=.48;o[3]=1.63;o[4]=.45}
 else if(tur==='hancer'){o[0]=-.50;o[1]=-.70+.008*n;o[2]=.05;o[3]=.62;o[4]=.58}
 else{o[0]=-.36;o[1]=-.62+.010*n;o[2]=.42;o[3]=2.13;o[4]=-.06}
 o[5]=0;o[6]=-.84;o[7]=-.42;o[8]=-.34;
 for(let i=0;i<3;i++){o[9+i*3]=-.03+.014*w;o[10+i*3]=.045+.012*n;o[11+i*3]=.018*w}
 if(sol){o[6]=-.62;o[7]=-.10;o[8]=-.78;for(let i=0;i<3;i++)o[10+i*3]=.15+.012*n}// ninja: öne eğik, dirsek arkada, eller uylukların dışında
 o[18]=.02-.02*w;o[19]=(sol?-.13:-.03)-.008*n;o[20]=-.012*w;o[21]=0;o[22]=n;o[23]=0;
 if(sol){sol[0]=.50;sol[1]=-.70+.008*n;sol[2]=.05;sol[3]=-.58;sol[4]=.58;sol[5]=0;sol[6]=.62;sol[7]=-.10;sol[8]=-.78}
}
const kdBvG=new Float32Array(3);
function kdBvPoz(tur,s,b,o,sol){
 const A=KD_BV_TUR[tur],yol=tur==='hancer'?kdBvHancer:tur==='cift'?kdBvCift:kdBvKilic,vs=(((s%1)+1)%1-KD_BV_TEMAS)/.17,vur=Math.exp(-vs*vs);
 const bil=kdBvBilek[tur],yaz=(L,q,ayna)=>{yol(q+.012,kdBvAra,0,ayna);bil(q-A.gec,kdBvG,0);L[0]=kdBvAra[0]*A.x;L[1]=kdBvAra[1];L[2]=kdBvAra[2];L[3]=ayna?-kdBvG[0]:kdBvG[0];L[4]=kdBvG[1];L[5]=0;for(let i=3;i<6;i++)L[i+3]=kdBvAra[i]};
 yaz(o,s,false);if(sol)yaz(sol,s+1,true);
 // bel → göğüs → omuz: her halka bir öncekini izler
 const der=b.egim,G=A.g*(1+.16*der);for(let i=0;i<3;i++){kdBvGovde(s+[.045,.022,0][i],kdBvG,0);o[9+i*3]=kdBvG[0]*A.g;o[10+i*3]=kdBvG[1]*G;o[11+i*3]=kdBvG[2]*G}
 // baş gövdeyi izler ama düzleşir: bakış vurulan yere, 8-15 derece aşağı
 kdBvGovde(s-.05,kdBvG,0);o[18]=-kdBvG[0]*A.g*.30;o[19]=-kdBvG[1]*.38;o[20]=-kdBvG[2]*.62;o[21]=tur==='cift'||tur==='can'?1:0;o[22]=0;o[23]=vur;
 // hedefe uyum: yalnız kesiş anında ve eklem sınırı içinde
 const y=b.yon*vur;if(y||der){const c=Math.cos(y*.6),q=Math.sin(y*.6),k=1/(1+Math.exp(-((((s%1)+1)%1)-.30)*22))*(1-1/(1+Math.exp(-((((s%1)+1)%1)-.74)*22)));for(const L of sol?[(s%2+2)%2<1?o:sol]:[o]){const x=L[0],z=L[2];L[0]=x*c+z*q;L[2]=z*c-x*q;L[1]-=der*.20*k}
  for(let i=0;i<3;i++)o[9+i*3]+=y*.35;o[18]+=y*.4}
}
const kdBvAra=new Float32Array(6);
const kdBvYeni=()=>({acik:false,adim:0,t:0,sure:.5,temas:.21,yon:0,egim:0,T:Math.random()*20,tut:0,borc:0,son:-9,v:new Float32Array(KD_BV_N+9),h:new Float32Array(KD_BV_N+9),f:new Float32Array(KD_BV_N+9),fh:new Float32Array(KD_BV_N+9),ft:9,lam:16,ilk:true,tur:null,hedef:new Float32Array(KD_BV_N+9)});
/* Yeni kesiş. Bilgi ağdan da aynı biçimde gelir; hasar burada uygulanmaz. */
function kdBvBasla(a,adim,sure,temas,yon=0,egim=0){
 const b=a.kdBv||(a.kdBv=kdBvYeni());b.zincir=b.acik&&b.t>=b.sure*.96&&(adim&1)!==b.adim;b.acik=true;b.adim=adim&1;b.t=0;b.sure=Math.max(.12,sure);b.temas=temas;b.yon=Math.max(-.6,Math.min(.6,yon||0));b.egim=Math.max(-1,Math.min(1,egim||0));b.tut=b.borc=0;b.gecis=Math.max(24,7/b.sure);return b}
const kdBvBitir=a=>{if(a)a.kdBv=null};
// Hedefin yönü ve eğilme derinliği: kesiş başında bir kez okunur, vuruş sürerken değişmez. Hedef yoksa ortalama bir düşman boyu alınır.
function kdBvNisan(t){
 const K=KD_BV_BOY[kdBvTur(me)]||KD_BV_BOY.tek,kal=me?.kdBv?.kal?.getWorldPosition(KD_BV_V[0]).y??P.y+1.35;
 const boy=!t?.x&&t?.x!==0?.85:t.kind==='stone'?1.25:t.kind==='mob'||t.kind==='boss'?Math.max(.35,Math.min(2.4,.62*sizeOf(t)*(t.kdBoy||1.35))):1.20,yer=t?gY(t.x,t.z):gY(P.x,P.z);
 const derin=Math.max(-1,Math.min(1,(kal-K[0]-yer-boy)/K[1]));if(!t)return [0,derin];
 const y=Math.atan2(t.x-P.x,t.z-P.z)-face;return [Math.atan2(Math.sin(y),Math.cos(y)),derin]}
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
 const pay=[.31,.35,.34];don(b.kal,0,v[10]*.05,v[11]*.10);// kalça en çok 4 derece katılır, yeri değişmez
 for(let i=0;i<3;i++)don(b.om[i],v[9+i*3]*pay[i],v[10+i*3]*pay[i],v[11+i*3]*pay[i]);
 don(b.boy,v[18]*.5,v[19]*.5,v[20]*.5);don(b.bas,v[18]*.5,v[19]*.5,v[20]*.5);
 // köprücük: el yükselince omuz da kalkar; vuran omuz iner
 const kalk=Math.max(-.20,Math.min(.26,(v[1]+.22)*.34));don(b.sag,Math.max(0,v[0])*.34,0,-kalk);
 if(tur==='hancer'){const kl=Math.max(-.20,Math.min(.26,(v[KD_BV_N+1]+.22)*.34));don(b.solOm,Math.min(0,v[KD_BV_N])*.34,0,kl)}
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
 const agir=.0055*h*Math.sin(T*.53)*Math.sin(T*.19+1);m.obj.rotation.z=Math.max(-.020,Math.min(.020,.045*c.r))*h+agir;m.obj.position.y-=.016*c.d*h;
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
/* ---- binekte at kuyruğu: kökü kafaya bağlı, yer çekimiyle sarkan sönümlü zincir ----
   Yerdeki saç hareketi her kemiğe aynı açıyı ekler; altı kemikte toplanınca hızlı binekte kuyruk yukarı kıvrılıyordu.
   Burada her parçanın dünya yönü ayrı bir yaydır: dönüş birikmez, yukarı kalkamaz, sırtın ve omzun içine giremez. */
const KD_SAC_V=Array.from({length:12},()=>new THREE.Vector3()),KD_SAC_Q=Array.from({length:3},()=>new THREE.Quaternion());
function kdSacKur(a){
 const L=[];a.obj.traverse(b=>{if(b.isBone&&/ponytail/i.test(b.name))L.push(b)});if(L.length<3)return a.kdSac={L:[]};
 L.sort((x,y)=>{let n=0,m=0;for(let q=x;q.parent;q=q.parent)n++;for(let q=y;q.parent;q=q.parent)m++;return n-m});
 return a.kdSac={L,bas:kdRigBone(a.obj,'Head'),boy:kdRigBone(a.obj,'Neck'),sirt:kdRigBone(a.obj,'Spine1'),d:L.map(()=>new THREE.Vector3()),h:L.map(()=>new THREE.Vector3()),kok:new THREE.Vector3(),hiz:new THREE.Vector3(),on:false}}
function kdSacBinek(a,dt){
 const c=a.kdSac||kdSacKur(a),n=c.L.length;if(!n)return;const [K,E,R,T,W,N,U,X,Pn,Bo,dv,Z]=KD_SAC_V,[q,w]=KD_SAC_Q,layer=kdRigLayer(a,'kdSeatLayer');
 a.obj.updateWorldMatrix(true,true);c.L[0].getWorldPosition(K);const ilk=!c.on;if(ilk){c.kok.copy(K);c.hiz.set(0,0,0);c.on=true}
 const adim=Math.max(1e-3,Math.min(.1,dt));W.subVectors(K,c.kok).divideScalar(adim);c.kok.copy(K);if(W.lengthSq()>3600)W.set(0,0,0);dv.subVectors(W,c.hiz);if(ilk||dv.lengthSq()>900)dv.set(0,0,0);c.hiz.copy(W);
 const hiz=Math.hypot(W.x,W.z),ruz=.95*hiz/(hiz+9);W.y*=.25;W.multiplyScalar(hiz>.05?-ruz/hiz:0);
 // sırtın dış yüzü: eğilen gövdeyle birlikte döner
 a.obj.getWorldQuaternion(w);X.set(1,0,0).applyQuaternion(w);c.boy.getWorldPosition(Bo);U.subVectors(Bo,c.sirt.getWorldPosition(N)).normalize();N.crossVectors(U,X).normalize();if(N.dot(Z.set(0,0,-1).applyQuaternion(w))<0)N.negate();
 Pn.copy(K);const parca=Math.max(1,Math.ceil(adim/.0125)),h=adim/parca;
 for(let i=0;i<n;i++){
  const b=c.L[i],v=c.d[i],g=c.h[i],u=i/(n-1);
  if(i<n-1)R.subVectors(c.L[i+1].getWorldPosition(E),b.getWorldPosition(T));else R.subVectors(b.getWorldPosition(E),c.L[i-1].getWorldPosition(T));
  const boy=R.length();R.divideScalar(boy||1);
  // kök kısmı topuzun kendi yönünde kalır, uca doğru yer çekimi ve rüzgâr belirler
  const tut=i===0?1:.80-.62*u;T.set(0,-1,0).addScaledVector(W,.35+.65*u).addScaledVector(N,.10).multiplyScalar(1-tut).addScaledVector(R,tut).normalize();
  if(ilk||v.lengthSq()<.5){v.copy(T);g.set(0,0,0)}
  if(i>0){g.addScaledVector(dv,-(.10+.34*u));const y=150-85*u,z=2*.62*Math.sqrt(y);
   for(let k=0;k<parca;k++){g.addScaledVector(Z.subVectors(T,v),y*h).multiplyScalar(Math.exp(-z*h));v.addScaledVector(g,h)}v.normalize();g.addScaledVector(v,-g.dot(v));
   const al=v.dot(T);if(al<.62){v.lerp(T,.5).normalize();g.multiplyScalar(.5)}// açısal sınır
   if(v.y>-.22){v.y=-.22;v.normalize();if(g.y>0)g.y=0}// yatay ve sert hâle gelmez, yukarı kıvrılmaz
  }else v.copy(T);
  // sırta ve omza girmesin: uç noktası sırtın dış yüzünün dışında tutulur
  E.copy(Pn).addScaledVector(v,boy);const der=Z.subVectors(E,Bo).dot(N),en=E.y<Bo.y+.04?.115:.095;if(i>0&&der<en){E.addScaledVector(N,en-der);v.subVectors(E,Pn).normalize();const ic=g.dot(N);if(ic<0)g.addScaledVector(N,-ic)}
  Pn.addScaledVector(v,boy);
  // kemiğin şu anki dünya yönü istenen yöne en kısa dönüşle getirilir
  if(i<n-1)R.subVectors(c.L[i+1].getWorldPosition(E),b.getWorldPosition(T)).normalize();else R.copy(R).applyQuaternion(q.identity());
  kdRigSave(layer,b);if(i<n-1){b.getWorldQuaternion(w);kdRigSetWorld(b,w.premultiply(q.setFromUnitVectors(R,v)))}
 }}
{const o=kdWeaponRigAfterPose;kdWeaponRigAfterPose=function(a,dt,m){const r=o.apply(this,arguments);if(m&&!dead&&a?.obj)kdSacBinek(a,dt);else if(a?.kdSac)a.kdSac.on=false;return r}}
// Denetim: tarayıcı testleri bu durumu okur.
window.__bvDur=()=>{const b=me?.kdBv;return b?{tur:b.tur,acik:b.acik,adim:b.adim,t:+b.t.toFixed(3),sure:+b.sure.toFixed(3),kavra:b.kavra,sol:b.solTau}:null};
