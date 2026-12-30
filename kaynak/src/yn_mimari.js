/* =================== YELKOR YENİ NESİL: MİMARİ PARÇALAR ===================
   Çatı, sütun, saçak altı, kafes, kapı, korkuluk, basamak. Ölçü birimi metre; karakter 1,75 m, giriş kapısı 2,5 m. */
const YN_R={ahsap:'#8b6a4e',koyu:'#5b4030',acik:'#b39372',boya:'#ffffff',gece:'#6d5a4a',siva:'#f1e9da',sivaS:'#e2d2b4',tas:'#c9c5bb',tasK:'#8f8c84',kir:'#c9cfcf',kirG:'#a9b3ad',kirK:'#8b9396',bronz:'#8a6636',altin:'#a87c3c',demir:'#3c3a39',kagit:'#e9d8b4',bordo:'#7a2a25',yesil:'#8a9c7c',lacivert:'#3d4d63'};
const ynSag=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
/* ---- çatı ----
   tip: 'irimoya' (altta dört yöne saçak, üstte beşik), 'kalca' (dört yöne), 'besik'. d daima kısa yöndür.
   y: gövde üst kirişinin tepesi; saçak buradan aşağı iner. Yüzey S(x,t): t saçakta 0, mahyada 1. Köşe kalkışı, kalça çizgisine uzaklıktan bulunur; iki komşu yüz köşede birebir buluşur. */
function ynCati(b,o){
 const {w,d,rise,sac=1.5,kalk=.75,tip='irimoya',renk=YN_R.kir,duvar='siva',uc=true}=o,W=w/2+sac,D=d/2+sac,t1=tip==='irimoya'||tip==='etek'?(o.t1??.46):tip==='kalca'?1:0,Lc=Math.min(W,D)*.85,kal=.13,X1=tip==='besik'?W:W-t1*D,aci=.30,us=1.8;
 const prof=t=>rise*(aci*t+(1-aci)*Math.pow(t,us)),y=o.y-prof(sac/D)+kal+.10,hw=t=>tip==='besik'?W:W-Math.min(t,t1)*D;
 const kose=(del,t)=>tip==='besik'?0:Math.pow(Math.max(0,1-del/Lc),2.2)*(1-t)*(1-t);
 const S=(x,t,s,dy=0)=>{const del=W-t*D-Math.abs(x),c=t<=t1?kose(Math.max(0,del),t):0,be=tip==='besik'?.32*Math.pow(Math.abs(x)/W,5)*(1-t*.4):0,g=tip==='irimoya'&&t>t1?.16*Math.pow(Math.abs(x)/X1,6)*ynSag(t1,1,t):0;return [x+Math.sign(x)*c*.34,y+prof(t)+kalk*c+be+g+dy,s*(D*(1-t)+c*.34)]};
 const Y=(z,t,s,dy=0)=>{const c=kose(Math.max(0,D-t*D-Math.abs(z)),t);return [s*(W-t*D+c*.34),y+prof(t)+kalk*c+dy,z+Math.sign(z)*c*.34]};
 b.sac.push([y+.05,W-.35,D-.35,1.6]);
 const ku=(u)=>Math.sign(u)*(1-Math.pow(1-Math.abs(u),1.5)),NX=o.nx||22,NT=10;
 const egim=[0];for(let j=1;j<=40;j++)egim.push(egim[j-1]+Math.hypot(D/40,prof(j/40)-prof((j-1)/40)));const yol=t=>egim[Math.min(40,Math.round(t*40))],[su,sv]=YN_DOKU.kiremit;
 const yuz=(F,hwF,s,tA,tB,yanMi)=>{// F(q,t,s) bir yüz: üst örtü + alt tahta + saçak alnı
  const P=[],U=[],I=[],PA=[],UA=[],IA=[],nt=Math.max(2,Math.round(NT*(tB-tA)));for(let j=0;j<=nt;j++){const t=tA+(tB-tA)*j/nt,h=hwF(t);for(let i=0;i<=NX;i++){const q=ku(i/NX*2-1)*h;P.push(...F(q,t,s));U.push(q/su+.5/8,yol(t)/sv)}}
  for(let j=0;j<nt;j++)for(let i=0;i<NX;i++){const k=j*(NX+1)+i;I.push(k,k+1,k+NX+1,k+1,k+NX+2,k+NX+1)}
  ynYuz(b,'kiremit',P,U,I,{c:renk,yon:1,a:.80,k:0,f:.04});
  const na=tA>0?4:5;for(let j=0;j<=na;j++){const t=tA+(tB-tA)*j/na,h=hwF(t)-.03;for(let i=0;i<=NX;i++){const q=ku(i/NX*2-1)*h,v=F(q,t,s,-kal-.05);PA.push(...v);UA.push(q/2,t*D/2)}}
  for(let j=0;j<na;j++)for(let i=0;i<NX;i++){const k=j*(NX+1)+i;IA.push(k,k+NX+1,k+1,k+1,k+NX+1,k+NX+2)}ynYuz(b,'tahta',PA,UA,IA,{c:'#8f7a66',yon:-1,k:0,t:.62});
  if(tA>0)return;const E=[],EU=[],EI=[],h0=hwF(0),n=NX;for(let i=0;i<=n;i++){const q=ku(i/n*2-1)*h0;for(const [dy,ic] of [[.01,0],[-.07,.0],[-.07,.035],[-kal-.09,.035]]){const v=F(q,0,s,dy),z=ic*s;yanMi?v[0]-=z:v[2]-=z;E.push(...v);EU.push(q/2,dy)}if(i<n){const k=i*4;EI.push(k,k+1,k+4,k+1,k+5,k+4,k+2,k+3,k+6,k+3,k+7,k+6)}}
  const no=yanMi?[s,0,0]:[0,0,s];ynYuz(b,'ahsap',E,EU,EI,{c:YN_R.koyu,nor:no,k:0})};
 const on=(q,t,s,dy)=>S(q,t,s,dy),yan=(q,t,s,dy)=>Y(q,t,s,dy);
 for(const s of [-1,1]){if(tip==='etek')yuz(on,hw,s,0,t1);else if(tip==='irimoya'){yuz(on,hw,s,0,t1);yuz(on,hw,s,t1,1)}else yuz(on,hw,s,0,tip==='kalca'?.985:1);if(tip!=='besik')yuz(yan,t=>D*(1-t),s,0,tip==='kalca'?Math.min(.985,W/D):t1,true)}
 /* oluklu kiremit sırtları: yakın katta gerçek geometri, saçakta yuvarlak alın kiremidi */
 const ar=su/8,rr=.088,kes=[[Math.cos(2.95),Math.sin(2.95)],[Math.cos(2.1),Math.sin(2.1)],[Math.cos(1.05),Math.sin(1.05)],[Math.cos(.19),Math.sin(.19)]];
 const sirt=(F,q,s,tA,tB,yanMi)=>{const n=Math.max(1,Math.round(7*(tB-tA))),P=[],U=[],I=[],N=[];for(let i=0;i<=n;i++){const t=tA+(tB-tA)*i/n,p=F(q,t,s,.02),e=.01,a=F(q,Math.max(0,t-e),s),c=F(q,Math.min(1,t+e),s);let tx=c[0]-a[0],ty=c[1]-a[1],tz=c[2]-a[2],l=Math.hypot(tx,ty,tz);tx/=l;ty/=l;tz/=l;const sx=yanMi?0:1,sz=yanMi?1:0;let ux=ty*sz,uy=tz*sx-tx*sz,uz=-ty*sx;if(uy<0){ux=-ux;uy=-uy;uz=-uz}
    for(const [a1,b1] of kes){P.push(p[0]+(sx*a1+ux*b1)*rr,p[1]+uy*b1*rr,p[2]+(sz*a1+uz*b1)*rr);N.push(sx*a1+ux*b1,uy*b1,sz*a1+uz*b1);U.push((Math.round(q/ar)+a1*.30+.5)/8,yol(t)/sv)}
    if(i<n)for(let k=0;k<3;k++){const v=i*4+k;I.push(v,v+1,v+4,v+1,v+5,v+4)}}
   ynYon(P,N,I);b.yaz('kiremit',P,N,U,I,{c:renk,k:1,f:.26,a:.9});
   if(tA===0){const p=F(q,0,s,.035),z=s*.012,A=[],B=[],C=[],J=[];A.push(p[0]+(yanMi?z:0),p[1],p[2]+(yanMi?0:z));for(let i=0;i<=8;i++){const g=i/8*6.2832,c=Math.cos(g)*.098,e=Math.sin(g)*.098;A.push(p[0]+(yanMi?z:c),p[1]+e,p[2]+(yanMi?c:z));if(i<8)J.push(0,i+1,i+2)}for(let i=0;i<10;i++){B.push(yanMi?s:0,0,yanMi?0:s);C.push(.06,.03)}ynYon(A,B,J);b.yaz('kiremit',A,B,C,J,{c:'#c2c4bd',k:1,f:.2})}};
 for(const s of [-1,1]){const n=Math.floor((W-.12)/ar);for(let i=-n;i<=n;i++){const q=i*ar;let tm=tip==='besik'?1:(W-Math.abs(q)-.10)/D;if(tip==='etek')tm=Math.min(tm,t1);if(tip==='irimoya'&&tm>=t1)tm=Math.abs(q)<X1-.12?1:t1;sirt(on,q,s,0,Math.min(.985,tm))}
  if(tip!=='besik'){const m=Math.floor((D-.12)/ar);for(let i=-m;i<=m;i++){const q=i*ar;sirt(yan,q,s,0,Math.min(tip==='kalca'?.985:t1,(D-Math.abs(q)-.10)/D),true)}}}
 /* mertekler: saçak altında, gövdeden saçağa */
 if(o.mertek!==false){const icT=Math.min(t1||.9,(sac+.15)/D);for(const s of [-1,1]){const n=Math.round((W-.2)/.42);for(let i=-n;i<=n;i++){const q=i*.42*(W-.2)/(n*.42),mx=(W-Math.abs(q)-.08)/D,t=tip==='besik'?icT:Math.min(icT,mx);if(t<.05)continue;const a=on(q,.035,s,-kal-.115),c=on(q,t,s,-kal-.115);b.cubuk('ahsap',a,c,.10,.11,{c:'#7a5a43',k:1,atla:'Y'})}
   if(tip!=='besik'){const m=Math.round((D-.2)/.42);for(let i=-m;i<=m;i++){const q=i*.42*(D-.2)/(m*.42),t=Math.min(icT,(D-Math.abs(q)-.08)/D);if(t<.05)continue;b.cubuk('ahsap',yan(q,.035,s,-kal-.115),yan(q,t,s,-kal-.115),.10,.11,{c:'#7a5a43',k:1})}}}}
 /* mahya ve kalça sırtları */
 const kesit=(g,h)=>[[-g,0],[-g,h*.26],[-g*.68,h*.31],[-g*.68,h*.62],[-g*.95,h*.68],[-g*.80,h*.86],[0,h],[g*.80,h*.86],[g*.95,h*.68],[g*.68,h*.62],[g*.68,h*.31],[g,h*.26],[g,0]],yy=y+prof(1);
 const L=tip==='etek'?0:tip==='kalca'?Math.max(.0,W-D)+.1:X1-.02,mh=o.mahya??.50;
 if(L>.2){const M=[];for(let i=0;i<=16;i++){const x=(i/8-1)*L;M.push([x,yy-.12+(tip==='kalca'?0:.36*Math.pow(Math.abs(x)/L,5)),0])}b.supur('kiremit',M,kesit(.19,mh),{c:YN_R.kirK,k:0,a:.7});
  if(uc)for(const s of [-1,1])ynKuyruk(b,s*L,yy+.10+(tip==='kalca'?0:.36),0,s>0?0:Math.PI,o.kuyruk||1)}
 else if(uc)b.torna('altin',[[0,.95],[.05,.80],[.16,.66],[.20,.52],[.13,.40],[.08,.34],[.24,.22],[.28,.08],[.22,-.12]].reverse(),0,yy+.10,0,10,{c:YN_R.bronz,k:0});
 if(tip!=='besik')for(const sx of [-1,1])for(const sz of [-1,1]){const T=tip==='kalca'?Math.min(.97,W/D):t1,M=[];for(let i=0;i<=9;i++){const t=T*(1-i/9),p=S(sx*(W-t*D),t,sz,-.02);M.push([...p,1])}
   const a=M[9],c=M[8],l=Math.hypot(a[0]-c[0],a[2]-c[2]),ux=(a[0]-c[0])/l,uz=(a[2]-c[2])/l;M.push([a[0]+ux*.16,a[1]+.10,a[2]+uz*.16,.86],[a[0]+ux*.33,a[1]+.29,a[2]+uz*.33,.62],[a[0]+ux*.42,a[1]+.54,a[2]+uz*.42,.34]);
   b.supur('kiremit',M,kesit(.145,.34),{c:YN_R.kirK,k:0,a:.7});
   for(let i=0;i<3;i++){const p=M[8-i];b.torna('kiremit',[[0,.24],[.05,.21],[.05,.15],[.08,.10],[.09,0]].reverse(),p[0],p[1]+.32,p[2],7,{c:'#a7a79e',k:1})}}
 /* beşik uçları: alın duvarı, kavisli rüzgâr tahtası, sarkıt süs */
 if(tip==='irimoya'||tip==='besik')for(const s of [-1,1]){const tA=tip==='irimoya'?t1:0,gx=s*(X1-(tip==='irimoya'?.42:sac-.02)),P=[],N=[],U=[],I=[],n=12,y0=y+prof(tA)+(tip==='irimoya'?.02:-.02);
   for(let i=0;i<=n;i++){const t=tA+(1-tA)*i/n,z=(D-(tip==='besik'?0:0))*(1-t)-(tip==='besik'?sac*(1-i/n):.12),h=y+prof(t)-.16;for(const [zz,Yy] of [[-z,Math.max(y0,h)],[z,Math.max(y0,h)]]){P.push(gx,Yy,zz);N.push(s,0,0);U.push(zz/3.2,Yy/3.2)}if(i<n){const k=i*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}}ynYon(P,N,I);b.yaz(duvar,P,N,U,I,{c:duvar==='siva'?YN_R.sivaS:YN_R.ahsap,k:0});
   for(const q of [-1,1]){const M=[];for(let i=0;i<=9;i++){const t=tA+(1-tA)*i/9,p=S(s*X1,t,q);M.push([p[0]-s*.02,p[1]-.10,p[2]])}b.supur(duvar==='ahsap'?'ahsap':'boya',M,[[-.04,-.30],[-.04,.05],[.04,.05],[.04,-.30]],{yan:[1,0,0],k:0,c:duvar==='ahsap'?'#7a5a43':'#d8c4ba'});
    const R_=[];for(let i=0;i<=8;i++){const t=tA+.02+(.985-tA)*i/8,p=S(s*(X1-.16),Math.min(1,t),q,-.02);R_.push(p)}b.supur('kiremit',R_,kesit(.12,.27),{yan:[1,0,0],k:0,c:YN_R.kirK,a:.75})}
   const top=y+prof(1),zb=D*(1-tA);b.kutu('ahsap',.10,.22,zb*(tip==='besik'?.98:1.36),gx+s*.05,y0+(top-y0)*.22,0,{c:YN_R.koyu,k:0});b.kutu('ahsap',.11,(top-y0)*.78,.20,gx+s*.06,y0+(top-y0)*.42,0,{c:YN_R.koyu,k:0});
   b.it(s*(X1+.03),top-.34,0,s>0?Math.PI/2:-Math.PI/2);b.kutu('altin',.34,.34,.05,0,0,0,{rz:.785,c:YN_R.altin,k:1});b.kutu(duvar==='ahsap'?'ahsap':'boya',.26,.46,.045,0,-.36,0,{k:1,c:duvar==='ahsap'?'#7a5a43':'#ffffff'});b.torna('altin',[[.0,.05],[.09,.03],[.09,-.0]].reverse(),0,-.36,.03,8,{c:YN_R.altin,k:1});b.geri()}
 if(tip==='etek'){const a=W-t1*D,c=D-t1*D,h=y+prof(t1)+.07;for(const s of [-1,1]){b.kutu('kiremit',a*2+.2,.16,.26,0,h,s*(c+.02),{c:YN_R.kirK,k:0,a:.8});b.kutu('kiremit',.26,.16,c*2+.2,s*(a+.02),h,0,{c:YN_R.kirK,k:0,a:.8})}}
 return {W,D,X1,ust:yy,S,Y,prof}}
// yüzey: normaller komşu yüzlerden yumuşatılır
function ynYuz(b,mat,P,U,I,o){const N=new Array(P.length).fill(0),q=[];for(let i=0;i<I.length;i+=3){const [a,c,e]=[I[i]*3,I[i+1]*3,I[i+2]*3],x1=P[c]-P[a],y1=P[c+1]-P[a+1],z1=P[c+2]-P[a+2],x2=P[e]-P[a],y2=P[e+1]-P[a+1],z2=P[e+2]-P[a+2];let nx=y1*z2-z1*y2,ny=z1*x2-x1*z2,nz=x1*y2-y1*x2;const ters=o.nor?nx*o.nor[0]+ny*o.nor[1]+nz*o.nor[2]<0:ny*o.yon<0;if(ters){nx=-nx;ny=-ny;nz=-nz;q.push(I[i],I[i+2],I[i+1])}else q.push(I[i],I[i+1],I[i+2]);for(const k of [a,c,e]){N[k]+=nx;N[k+1]+=ny;N[k+2]+=nz}}
 for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}return b.yaz(mat,P,N,U,q,o)}
function ynYon(P,N,I){for(let i=0;i<I.length;i+=3){const [a,b,c]=[I[i]*3,I[i+1]*3,I[i+2]*3],e1=[P[b]-P[a],P[b+1]-P[a+1],P[b+2]-P[a+2]],e2=[P[c]-P[a],P[c+1]-P[a+1],P[c+2]-P[a+2]],d=(e1[1]*e2[2]-e1[2]*e2[1])*(N[a]+N[b]+N[c])+(e1[2]*e2[0]-e1[0]*e2[2])*(N[a+1]+N[b+1]+N[c+1])+(e1[0]*e2[1]-e1[1]*e2[0])*(N[a+2]+N[b+2]+N[c+2]);if(d<0){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}}}
/* Mahya ucu: kor alevi biçiminde yükselen özgün kuyruk */
function ynKuyruk(b,x,y,z,ry,s=1){b.it(x,y,z,ry,0,0,s);const Y=[[-.55,.02,.50],[-.22,.05,.62],[.06,.17,.66],[.24,.42,.60],[.27,.74,.47],[.16,1.02,.33],[.0,1.20,.20],[-.10,1.40,.08]].map(([a,h,k])=>[a,h,0,k]);b.supur('kiremit',Y,[[-.20,-.40],[-.20,.32],[.20,.32],[.20,-.40]].map(([a,h])=>[a*.62,h*.86]),{yan:[0,0,1],c:YN_R.kirK,k:0,a:.75});
 for(const [a,h,r] of [[.10,.30,.45],[.16,.66,.35]])b.supur('kiremit',[[a,h,0,r],[a+.28,h+.10,0,r*.8],[a+.40,h+.30,0,r*.4]],[[-.14,-.20],[-.14,.20],[.14,.20],[.14,-.20]],{yan:[0,0,1],c:'#9aa09b',k:0});b.geri()}
/* ---- gövde parçaları ---- */
function ynSutun(b,x,z,y,h,r=.17,o={}){const m=o.mat||'boya',c=o.c||'#ffffff';
 b.torna('tas',[[r*1.95,-.02],[r*1.95,.13],[r*1.55,.17],[r*1.72,.25],[r*1.52,.35],[r*1.12,.39],[0,.39]],x,y,z,12,{c:o.tas||YN_R.tas,k:0});
 b.torna(m,[[r*1.02,.36],[r*1.05,h*.35],[r*.99,h*.75],[r*.90,h]],x,y,z,12,{c,k:0});if(o.bant!==false)b.torna('altin',[[r*1.10,0],[r*1.10,.11]],x,y+h-.42,z,12,{c:YN_R.bronz,k:1})}
// saçak altı konsol kümesi; ry dışa bakan yön
function ynKonsol(b,x,y,z,ry=0,s=1,o={}){b.it(x,y,z,ry,0,0,s);const c=o.c||'#d9c2b4',m='boya',K=YN_R.koyu;b.kutu('ahsap',.36,.16,.36,0,.08,0,{c:K,k:1});b.kutu(m,1.06,.15,.15,0,.24,0,{c,k:1});b.kutu(m,.15,.15,1.0,0,.24,.12,{c,k:1});
 for(const q of [-.44,0,.44])b.kutu('ahsap',.20,.12,.20,q,.375,0,{c:K,k:1});b.kutu('ahsap',.20,.12,.20,0,.375,.50,{c:K,k:1});b.kutu(m,1.34,.14,.14,0,.505,0,{c,k:1});b.kutu(m,1.0,.14,.14,0,.505,.50,{c,k:1});b.kutu(m,.14,.14,1.44,0,.505,.12,{c,k:1});for(const q of [-.36,.36])b.kutu('ahsap',.17,.10,.17,q,.62,.50,{c:K,k:1});b.geri()}
/* kafesli pencere: çerçeve, 16 cm içeride kâğıt, önünde ahşap kafes. isik: gece parlaklığı */
function ynPencere(b,x,y,w,h,o={}){const {isik=.6,desen=0,c=YN_R.koyu,pervaz=true}=o,t=.09,B=(W,Hh,X,Y,k=1,g=.055)=>b.kutu('ahsap',W,Hh,g,X,Y,.0,{c,k});b.it(x,y,o.z||0);
 b.kaynak(0,0,.25,isik*.34*Math.min(1.4,w*h));b.yaz('isik',[-w/2,-h/2,-.13,w/2,-h/2,-.13,w/2,h/2,-.13,-w/2,h/2,-.13],[0,0,1,0,0,1,0,0,1,0,0,1],[0,0,1,0,1,1,0,1],[0,1,2,0,2,3],{c:YN_R.kagit,a:isik,k:0,g:[.9,.9,.62,.62]});
 for(const s of [-1,1]){b.kutu('ahsap',t,h+t*2,.24,s*(w/2+t/2),0,-.03,{c,k:0});b.kutu('ahsap',w,t,.24,0,s*(h/2+t/2),-.03,{c,k:0})}
 if(pervaz){b.kutu('ahsap',w+.42,.09,.32,0,-h/2-.13,.05,{c,k:0});b.kutu('ahsap',w+.32,.08,.20,0,h/2+.13,.02,{c,k:0})}
 const nx=Math.max(2,Math.round(w/.22)),ny=Math.max(2,Math.round(h/.24));B(.055,h,0,0,0);B(w,.05,0,h*.08,0);
 if(desen===0){for(let i=1;i<nx;i++)B(.030,h,-w/2+w*i/nx,0);for(let j=1;j<ny;j++)B(w,.030,0,-h/2+h*j/ny)}
 else if(desen===1){for(let i=1;i<nx*1.6;i++)B(.034,h,-w/2+w*i/Math.ceil(nx*1.6),0);for(const j of [-.36,-.30,.30,.36])B(w,.030,0,h*j)}
 else if(desen===2){for(const s of [-1,1])for(let k=0;k<3;k++){const W=w*.5*(.86-k*.27),Hh=h*(.88-k*.27),X=s*w*.25;for(const q of [-1,1]){B(.028,Hh,X+q*W/2,0);B(W,.028,X,q*Hh/2)}}for(const s of [-1,1])B(w*.5,.028,s*w*.25,0)}
 else{const L=Math.hypot(w,h),n=Math.round((w+h)/.34);b.it(0,0,0);for(const s of [-1,1])for(let i=1;i<n;i++){const u=-(w+h)/2+(w+h)*i/n,A=[];for(const [px,py] of [[u-s*0,0]]){const c1=[-w/2,(-w/2-u)*s],c2=[w/2,(w/2-u)*s],c3=[u+s*-h/2,-h/2],c4=[u+s*h/2,h/2];for(const q of [c1,c2,c3,c4])if(Math.abs(q[0])<=w/2+1e-6&&Math.abs(q[1])<=h/2+1e-6&&!A.some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<1e-4))A.push(q)}if(A.length>1){const [p,q]=A,l=Math.hypot(q[0]-p[0],q[1]-p[1]);b.kutu('ahsap',l,.028,.04,(p[0]+q[0])/2,(p[1]+q[1])/2,s*.008,{rz:Math.atan2(q[1]-p[1],q[0]-p[0]),c,k:1})}}b.geri()}
 b.geri()}
/* çok kanatlı kapı: alt tabla, üst kafes, halka tokmak. acik: kanatlar içeri açık */
function ynKapi(b,x,y,w,h,o={}){const {kanat=2,c=YN_R.koyu,agir=false,isik=.5,boya=false}=o,m=boya?'boya':'ahsap',cc=boya?'#ffffff':c;b.it(x,y,o.z||0);
 for(const s of [-1,1])b.kutu('ahsap',.16,h+.14,.30,s*(w/2+.08),h/2+.05,-.02,{c,k:0});b.kutu('ahsap',w+.62,.20,.34,0,h+.12,-.0,{c,k:0});b.kutu('tas',w+.5,.12,.52,0,.02,.06,{c:YN_R.tas,k:0});
 const n=kanat,kw=w/n;for(let i=0;i<n;i++){const X=-w/2+kw*(i+.5);b.it(X,0,-.08);
  if(agir){b.kutu('tahta',kw-.02,h,.10,0,h/2,0,{c:'#8a6a4c',k:0,ry:0});for(const Y of [.28,h*.5,h-.30])b.kutu('metal',kw-.05,.13,.035,0,Y,.062,{c:YN_R.demir,k:0});for(const Y of [.28,h*.5,h-.30])for(const q of [-.36,-.12,.12,.36])b.torna('metal',[[.034,0],[.024,.022],[0,.030]],q*kw,Y,.08,6,{c:'#55504a',k:1})}
  else{b.kaynak(0,h*.68,.3,isik*.20);b.yaz('isik',[-kw/2,h*.40,-.02,kw/2,h*.40,-.02,kw/2,h-.10,-.02,-kw/2,h-.10,-.02],[0,0,1,0,0,1,0,0,1,0,0,1],[0,0,1,0,1,1,0,1],[0,1,2,0,2,3],{c:YN_R.kagit,a:isik,k:0,g:[.85,.85,.6,.6]});
   b.kutu(m,kw-.02,h*.36,.07,0,h*.19,0,{c:cc,k:0});b.kutu(m,kw*.66,h*.20,.03,0,h*.19,.045,{c:cc,k:1,t:.8});for(const s of [-1,1])b.kutu(m,.075,h-.02,.09,s*(kw/2-.045),h/2,.0,{c:cc,k:0});for(const Y of [h*.40,h-.06])b.kutu(m,kw-.04,.085,.09,0,Y,0,{c:cc,k:0});
   const e=Math.max(2,Math.round(kw/.17));for(let k=1;k<e;k++)b.kutu('ahsap',.026,h*.56,.04,-kw/2+kw*k/e,h*.68,.015,{c,k:1});for(let k=1;k<6;k++)b.kutu('ahsap',kw-.1,.026,.04,0,h*.40+h*.55*k/6,.018,{c,k:1})}
  b.geri()}
 for(const s of [-1,1]){b.kutu('metal',.09,.20,.02,s*.13,h*.44,-.02,{c:YN_R.bronz,k:1});b.it(s*.13,h*.40,.0,0,Math.PI/2);b.torna('altin',[[.045,-.012],[.062,-.012],[.062,.012],[.045,.012],[.045,-.012]],0,0,0,10,{c:YN_R.altin,k:1});b.geri()}
 b.geri()}
/* duvar açıklığı: iki sütun arası. a, c: uçlar [x,z]; dışarısı sağ el kuralıyla bulunur */
function ynAra(b,a,c,y,h,o,i=0){const L=Math.hypot(c[0]-a[0],c[1]-a[1]),ry=Math.atan2(-(c[1]-a[1]),c[0]-a[0]);b.it((a[0]+c[0])/2,y,(a[1]+c[1])/2,ry);const t=o.tur,ic=L-.30,R=o.sivaC||YN_R.siva,K=o.kir||YN_R.koyu;
 const siva=(w,hh,x,Y,m='siva')=>b.kutu(m,w,hh,.18,x,Y,-.05,{c:m==='siva'?R:m==='tahta'?'#a98a6c':YN_R.tas,bol:4,enb:Math.max(1,Math.round(w/.7)),k:0,atla:o.iki?'':'Z'}),dik=(x,Y,hh,g=.13)=>b.kutu('ahsap',g,hh,.24,x,Y,-.02,{c:K,k:0}),yat=(w,x,Y,g=.13)=>b.kutu('ahsap',w,g,.24,x,Y,-.02,{c:K,k:0}),etek=o.etek??.72,em=o.etekM||'blok';
 if(t==='bos'){b.geri();return}
 if(t==='pencere'||t==='ay'){const pw=Math.min(ic-.5,o.pw||1.7),ph=o.ph||1.25,py=o.py??etek+.42+ph/2;siva(L,etek,0,etek/2,em);b.kutu('tas',L-.24,.09,.34,0,etek+.03,.02,{c:YN_R.tas,k:0});const y0=etek+.07,yan=(L-pw)/2;for(const s of [-1,1])siva(yan,h-y0,s*(L-yan)/2,(y0+h)/2);siva(pw,py-ph/2-y0,0,(y0+py-ph/2)/2);siva(pw,h-py-ph/2,0,(h+py+ph/2)/2);
  ynPencere(b,0,py,pw-.16,ph-.16,{isik:o.isik??.25+.75*b.r(),desen:o.desen??i%4,c:K});if(o.kiris!==false){yat(L-.3,0,h-.34,.12);for(const s of [-1,1])dik(s*(pw/2+.24),(y0+h)/2,h-y0,.10)}}
 else if(t==='kapi'){const kw=Math.min(ic-.4,o.kw||1.7),kh=Math.min(h-.55,o.kh||2.5),yan=(L-kw)/2-.02;for(const s of [-1,1]){siva(yan,etek,s*(L-yan)/2,etek/2,em);siva(yan,h-etek,s*(L-yan)/2,(etek+h)/2)}siva(kw+.1,h-kh-.1,0,(h+kh+.1)/2);ynKapi(b,0,0,kw,kh,{kanat:o.kanat||2,c:K,agir:o.agir,isik:o.isik??.6,boya:o.kapiBoya})}
 else if(t==='kafes'){ynKapi(b,0,0,ic-.05,h-.22,{kanat:Math.max(2,Math.round(ic/.72)),c:K,isik:o.isik??.7,boya:o.kapiBoya})}
 else if(t==='tahta'){siva(L,etek,0,etek/2,em);siva(L,h-etek,0,(h+etek)/2,'tahta');for(let k=0;k<=3;k++)dik(-L/2+.2+(L-.4)*k/3,(h+etek)/2,h-etek,.09);yat(L-.3,0,etek+.05,.12);yat(L-.3,0,h-.4,.12)}
 else if(t==='tas'){siva(L,h,0,h/2,'blok')}
 else{siva(L,etek,0,etek/2,em);b.kutu('tas',L-.24,.09,.34,0,etek+.03,.02,{c:YN_R.tas,k:0});siva(L,h-etek,0,(h+etek)/2);dik(0,(h+etek)/2,h-etek,.13);yat(L-.3,0,etek+(h-etek)*.52,.13);if(o.capraz!==false&&L>1.6)for(const s of [-1,1])b.cubuk('ahsap',[s*(L/2-.2),etek+.1,-.0],[s*.12,etek+(h-etek)*.50,-.0],.10,.10,{c:K,k:0})}
 if(o.sar&&t==='duvar'&&b.r()<o.sar*2)ynSarmasik(b,(b.r()<.5?-1:1)*L*.22,h*.97,L*.45,h*(.55+.35*b.r()));
 b.geri()}
/* kat: çevresi sütunlu gövde. on/arka/sag/sol: açıklık türleri listesi */
function ynKat(b,o){const {w,d,y,h,r=.17}=o,yuzler=[['on',[-w/2,d/2],[w/2,d/2]],['sag',[w/2,d/2],[w/2,-d/2]],['arka',[w/2,-d/2],[-w/2,-d/2]],['sol',[-w/2,-d/2],[-w/2,d/2]]],SM=o.sutun||{};
 b.sac.push([y+h+.1,w/2+.5,d/2+.5,1.3]);let n=0;for(const [ad,a,c] of yuzler){const L=o[ad]||['duvar','duvar'],k=L.length,E=o.en?.[ad]||L.map(()=>1),T=E.reduce((p,q)=>p+q,0);let u=0;for(let i=0;i<k;i++){const p=[a[0]+(c[0]-a[0])*u/T,a[1]+(c[1]-a[1])*u/T];u+=E[i];const q=[a[0]+(c[0]-a[0])*u/T,a[1]+(c[1]-a[1])*u/T];ynSutun(b,p[0],p[1],y,h,r,SM);const e=typeof L[i]==='string'?{tur:L[i]}:L[i];ynAra(b,p,q,y+.02,h,{...o.ortak,...e},n++)}}
 // başlık kirişleri: dışa taşan uçları görünür
 for(const s of [-1,1]){b.pah(o.kirisM||'boya',w+.9,.30,.24,0,y+h+.10,s*d/2,{c:o.kirisC||'#ffffff',k:0,alt:1});b.pah(o.kirisM||'boya',.24,.30,d+.9,s*w/2,y+h+.10,0,{c:o.kirisC||'#ffffff',k:0,alt:1});b.kutu('ahsap',w+.5,.11,.34,0,y+h+.30,s*d/2,{c:YN_R.koyu,k:0});b.kutu('ahsap',.34,.11,d+.5,s*w/2,y+h+.30,0,{c:YN_R.koyu,k:0})}
 return y+h+.36}
// taş kaide ve basamak. on: basamak genişliği, x: kayma
function ynKaide(b,w,d,h,o={}){b.pah('blok',w,h+.6,d,0,(h-.6)/2,0,{c:o.c||YN_R.tas,b:.05,k:0});const n=Math.round(w/1.25),m=Math.round(d/1.25);for(const s of [-1,1]){for(let i=0;i<n;i++)b.pah('tas',w/n-.015,.17,.46,-w/2+w*(i+.5)/n,h+.02,s*(d/2-.16),{c:YN_R.tas,f:.22,k:0,b:.025});for(let i=1;i<m-1;i++)b.pah('tas',.46,.17,d/m-.015,s*(w/2-.16),h+.02,-d/2+d*(i+.5)/m,{c:YN_R.tas,f:.22,k:0,b:.025})}
 b.kutu('tahta',w-.7,.06,d-.7,0,h+.055,0,{c:'#9d846a',k:0,atla:'Y'});if(o.on)ynBasamak(b,o.x||0,d/2,o.on,h,{yan:o.yan})}
function ynBasamak(b,x,z,w,h,o={}){const n=Math.max(1,Math.round(h/.17)),rh=h/n,td=.34;for(let i=0;i<n-1;i++){const Y=h-rh*(i+1),k=Math.max(1,Math.round(w/1.4));for(let q=0;q<k;q++)b.pah('tas',w/k-.012,rh+.35,td+.06,x-w/2+w*(q+.5)/k,Y-(rh+.35)/2,z+td*(i+.5),{c:YN_R.tas,f:.16,b:.022,k:0})}
 if(o.yan!==false&&n>2)for(const s of [-1,1]){const L=td*(n-1);b.supur('blok',[[x+s*(w/2+.17),h+.02,z-.02],[x+s*(w/2+.17),.10,z+L+.05]],[[-.16,-.9],[-.16,.0],[.16,.0],[.16,-.9]],{c:YN_R.tas,k:0});b.pah('tas',.36,.42,.40,x+s*(w/2+.17),.14,z+L+.20,{c:YN_R.tas,k:0})}}
/* korkuluk: yol noktaları [x,y,z]; tur 'ahsap' ya da 'tas' */
function ynKorkuluk(b,N,o={}){const tas=o.tur==='tas',h=o.h||(tas?.95:.92),c=o.c||(tas?YN_R.tas:'#ffffff'),m=tas?'tas':(o.mat||'boya');for(let s=0;s<N.length-1;s++){const A=N[s],B=N[s+1],L=Math.hypot(B[0]-A[0],B[2]-A[2]),n=Math.max(1,Math.round(L/(tas?1.5:1.35)));
  for(let i=0;i<=n;i++){if(i===n&&s<N.length-2)continue;const t=i/n,x=lerp(A[0],B[0],t),y=lerp(A[1],B[1],t),z=lerp(A[2],B[2],t);if(tas){b.pah('tas',.24,h+.10,.24,x,y+h/2+.03,z,{c,k:0});b.torna('tas',[[.13,0],[.15,.05],[.09,.10],[.15,.19],[.13,.29],[.04,.36],[0,.38]],x,y+h+.08,z,8,{c,k:1})}else{b.kutu(m,.12,h+.10,.12,x,y+h/2,z,{c,k:0});b.torna('altin',[[.085,0],[.085,.05],[.03,.10],[0,.11]],x,y+h+.05,z,6,{c:YN_R.bronz,k:1})}
   if(i<n){const u=(i+1)/n,p=[x,y,z],q=[lerp(A[0],B[0],u),lerp(A[1],B[1],u),lerp(A[2],B[2],u)],up=(v,e)=>[v[0],v[1]+e,v[2]];if(tas){b.cubuk('tas',up(p,h-.02),up(q,h-.02),.20,.14,{c,k:0});b.cubuk('tas',up(p,.10),up(q,.10),.20,.14,{c,k:0});b.cubuk('blok',up(p,h*.48),up(q,h*.48),.09,h*.62,{c,k:0});for(const e of [.3,.7]){const v=[lerp(p[0],q[0],e),lerp(p[1],q[1],e)+h*.48,lerp(p[2],q[2],e)];b.cubuk('tas',[v[0]-(q[0]-p[0])*.13,v[1],v[2]-(q[2]-p[2])*.13],[v[0]+(q[0]-p[0])*.13,v[1],v[2]+(q[2]-p[2])*.13],.13,h*.36,{c:'#b5b1a6',k:1})}}
    else{b.cubuk(m,up(p,h),up(q,h),.10,.09,{c,k:0});b.cubuk(m,up(p,h*.66),up(q,h*.66),.06,.06,{c,k:1});b.cubuk(m,up(p,.13),up(q,.13),.07,.07,{c,k:0});const e=6;for(let k=1;k<e;k++){const v=[lerp(p[0],q[0],k/e),lerp(p[1],q[1],k/e),lerp(p[2],q[2],k/e)];b.kutu(m,.035,h*.55,.035,v[0],v[1]+h*.39,v[2],{c,k:1})}}}}}}
/* ---- ufak eşya ---- */
function ynSarmasik(b,x,y,w,h,o={}){const n=Math.max(1,Math.round(w/1.5));for(let i=0;i<n;i++)b.kart('yaprak',w/n*1.25,h*(.7+.3*b.r()),x-w/2+w*(i+.5)/n,y,.10+.05*b.r(),0,{hucre:o.hucre??Math.floor(b.r()*3),ruz:.12,k:0,bol:2,c:'#e4e6d6',e:.06})}
function ynFener(b,x,y,z,o={}){// kasnaklı kâğıt fener: yuvarlak gövde, ince çıta halkaları
 const s=o.s||1,c=o.c||'#a63d2b',k=o.k??0;b.it(x,y,z,0,0,0,s);if(o.ip!==0)b.kutu('metal',.016,o.ip||.28,.016,0,(o.ip||.28)/2+.36,0,{c:YN_R.demir,k:1});
 b.torna('ahsap',[[.13,.32],[.13,.37],[.0,.39]].map(q=>q),0,0,0,8,{c:YN_R.koyu,k});b.torna('isik',[[.10,-.30],[.185,-.24],[.235,-.08],[.24,.06],[.20,.22],[.11,.32]],0,0,0,18,{c,a:o.guc??.85,k});b.torna('ahsap',[[.0,-.37],[.115,-.36],[.115,-.29]],0,0,0,8,{c:YN_R.koyu,k});
 b.torna('altin',[[.022,-.40],[.05,-.42],[.0,-.47]].reverse(),0,0,0,6,{c:YN_R.altin,k:1});b.kutu('kumas',.05,.30,.05,0,-.60,0,{c:'#a5382b',k:1,a:.5});b.geri();{const q=[[.237,-.08],[.242,.05],[.222,.15],[.212,-.17]];b.it(x,y,z,0,0,0,s);for(const [r,h] of q)b.torna('ahsap',[[r+.004,h-.006],[r+.004,h+.006]],0,0,0,14,{c:'#5b2a1e',k:1});b.geri()}b.kaynak(x,y,z,.75*(o.guc??.85)*s,1);if(o.isikli)YN.fener?.push(b.dunya(x,y,z))}
function ynFici(b,x,y,z,s=1,o={}){b.it(x,y,z,o.ry||b.r(0,6),0,0,s);b.torna('ahsap',[[.30,0],[.36,.22],[.385,.45],[.36,.68],[.30,.90],[.27,.90],[.27,.84],[0,.84]],0,0,0,12,{c:'#9b7552',k:0});for(const Y of [.13,.32,.58,.77])b.torna('metal',[[.375-.10*Math.abs(Y-.45),-.025],[.378-.10*Math.abs(Y-.45),.025]],0,Y,0,12,{c:YN_R.demir,k:1});b.geri()}
function ynSandik(b,x,y,z,w=.85,h=.62,d=.62,ry=0){b.it(x,y,z,ry);b.kutu('tahta',w,h,d,0,h/2,0,{c:'#a88762',k:0});for(const s of [-1,1]){for(const q of [-1,1])b.kutu('ahsap',.075,h+.02,.075,s*(w/2-.02),h/2,q*(d/2-.02),{c:'#7a5a3e',k:1});b.kutu('ahsap',w+.03,.075,.05,0,h-.03,s*(d/2+.005),{c:'#7a5a3e',k:1});b.kutu('ahsap',w+.03,.075,.05,0,.05,s*(d/2+.005),{c:'#7a5a3e',k:1})}b.geri()}
function ynCuval(b,x,y,z,s=1,o={}){b.it(x,y,z,b.r(0,6),o.rx||0,b.r(-.08,.08),s);b.torna('kumas',[[.20,0],[.31,.06],[.35,.22],[.32,.42],[.22,.56],[.09,.62],[.12,.68],[.17,.74],[.0,.72]],0,0,0,11,{c:o.c||'#a8916c',k:0,a:1,g:null});b.torna('ahsap',[[.105,-.02],[.105,.02]],0,.615,0,8,{c:'#6d5233',k:1});b.geri()}
function ynSaksi(b,x,y,z,s=1,h=10,o={}){b.it(x,y,z,b.r(0,6),0,0,s);b.torna('kiremit',[[.16,0],[.23,.10],[.27,.24],[.245,.36],[.29,.38],[.29,.43],[.24,.43],[.22,.37],[0,.36]],0,0,0,12,{c:o.c||'#d6a284',k:0});for(const a of [0,1.05,2.1])b.kart('yaprak',.95,.85,0,1.18,0,a,{hucre:h,ruz:.22,kok:1,k:0});b.geri()}
function ynCit(b,A,B,o={}){const L=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(1,Math.round(L/1.7)),P=[];for(let i=0;i<=n;i++){const x=lerp(A[0],B[0],i/n),z=lerp(A[1],B[1],i/n),y=o.yer?o.yer(x,z):0;P.push([x,y,z]);b.torna('ahsap',[[.075,-.3],[.07,1.12],[.045,1.18],[0,1.19]],x,y,z,7,{c:'#8d7155',k:0})}for(let i=0;i<n;i++)for(const h of [.42,.92]){const p=P[i],q=P[i+1];b.cubuk('ahsap',[p[0],p[1]+h+b.r(-.03,.03),p[2]],[q[0],q[1]+h+b.r(-.03,.03),q[2]],.055,.10,{c:'#97795a',k:0})}}
