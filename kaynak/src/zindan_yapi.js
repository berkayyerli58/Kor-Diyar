/* Karanlık Ağ Zindanı, I. Kat: giriş salonu + on büyük av odası + on bir geçit.
   Yerel koordinat (dünya x − 4000). Kuzey (−z) içeri doğrudur. Odalar aynı taş kalıplarını paylaşır; bellekte bir kez durur. */
const ZN_W=56,ZN_ADIM=74,ZN_DR=ZN_W/2;
// [sütun, sıra, düzen, renk, çeyrek dönüş, ad]
const ZN_PLAN=[[0,0,'yuva',0,0,'Yavru Yuvası'],[1,0,'yuva',0,1,'Mağara Mahzeni'],[1,1,'yuva',2,2,'Ağ Tezgâhı'],[0,1,'havuz',0,0,'Kızıl Pençe Salonu'],[-1,1,'havuz',1,1,'Zehir Tapınağı'],[-1,2,'yuva',2,3,'Zırhlı Kovuk'],[0,2,'yuva',2,0,'Dul Mahzeni'],[1,2,'kizil',3,0,'Tarantula İni'],[1,3,'kizil',3,1,'Kemik Salonu'],[0,3,'taht',3,0,'Kraliçe Muhafızları']];
const ZN_ODA=[{id:'giris',ad:'Giriş Salonu',alt:'Güvenli bölge',no:0,r:[-10,10,30,50],h:8,guv:1,renk:0},...ZN_PLAN.map(([a,b,duz,renk,don,ad],i)=>{const cx=a*ZN_ADIM,cz=-b*ZN_ADIM;return {id:'oda'+(i+1),ad:(i+1)+'. Oda · '+ad,alt:'',no:i+1,cx,cz,r:[cx-ZN_DR,cx+ZN_DR,cz-ZN_DR,cz+ZN_DR],h:12,duz,renk,don,kizil:renk===3?1:0}})];
// geçitler: iki oda, zehirli mi. 1→4 ve 4→7 kestirme yoldur
const ZN_KOR=[[1,2,0],[2,3,1],[3,4,0],[4,5,1],[5,6,0],[6,7,0],[7,8,1],[8,9,0],[9,10,1],[1,4,0],[4,7,0]].map(([a,b,z])=>{const A=ZN_ODA[a],B=ZN_ODA[b],dik=A.cx===B.cx,cx=(A.cx+B.cx)/2,cz=(A.cz+B.cz)/2,L=(ZN_ADIM-ZN_W)/2,w=4.6;return {id:'g'+a+'_'+b,ad:z?'Zehir Geçidi':'Taş Geçit',alt:z?'Oluklara basma':'',a,b,zehir:z,dik,cx,cz,kor:1,no:0,h:7.6,renk:z?1:0,r:dik?[cx-w,cx+w,cz-L,cz+L]:[cx-L,cx+L,cz-w,cz+w]}});
const ZN_HEPSI=[...ZN_ODA,...ZN_KOR];ZN_ODA[0].komsu=[1];for(const o of ZN_ODA.slice(1))o.komsu=[...(o.no===1?[0]:[]),...ZN_KOR.flatMap(k=>k.a===o.no?[k.b]:k.b===o.no?[k.a]:[])];
const ZN_GECIT=[-3.2,3.2,27.9,30.1],ZN_BOX=[-104,104,-252,52,12.5];
const ZN_ISIK=[],ZN_ALEV=[],znAnim={};
const ZN_KOPRU=[[5.4,6.8],[-6.8,-5.4]]; // zehirli geçitte yolu kesen oluklar (geçit boyunca)
// Engeller: oda düzenine göre yerel daire [x,z,r] ve kutu [x0,x1,z0,z1]
const ZN_KOL=[[-14,-14],[14,-14],[-14,14],[14,14]],ZN_HAVUZ=[[-28,-24.2,-19.8,-15.2],[24.2,28,15.2,19.8]];
const ZN_KOSE=[[-25,-25,1.55],[25,25,1.35]],ZN_HEY=[[-24,-10.5,Math.PI/2],[24,-10.5,-Math.PI/2],[-24,10.5,Math.PI/2],[24,10.5,-Math.PI/2]],ZN_MANGAL=[[-7.4,-7.4],[7.4,-7.4],[-7.4,7.4],[7.4,7.4]];
const ZN_ENGEL={
 yuva:{c:[[-14,-14,1.62],[14,-14,1.62],[-14,14,1.62],[14,14,1.62],[16.6,15.4,1],[17.7,13.4,1],[12.1,16.6,1],...ZN_KOSE],b:[]},
 havuz:{c:[...ZN_KOL.map(p=>[...p,1.62]),[-25,25,1.5]],b:ZN_HAVUZ.map(h=>[h[0]-.35,h[1]+.35,h[2]-.35,h[3]+.35])},
 kizil:{c:[...ZN_KOL.map(p=>[...p,1.8]),...ZN_MANGAL.map(p=>[...p,.75]),...ZN_KOSE],b:[]},
 taht:{c:[...ZN_KOL.map(p=>[...p,1.8]),...ZN_MANGAL.map(p=>[...p,.75]),...ZN_KOSE],b:[[-2.1,2.1,-1.5,1.5],...ZN_HEY.map(h=>[h[0]-2.6,h[0]+2.6,h[1]-2.6,h[1]+2.6])]}};
const ZN_KAPIB=[[-7.05,-4.05,27.9,30.1],[4.05,7.05,27.9,30.1],[-7.05,-4.05,26.1,28],[4.05,7.05,26.1,28],[-7.05,-4.05,30,31.9],[4.05,7.05,30,31.9]];
const znDon=(x,z,q)=>q===1?[z,-x]:q===2?[-x,-z]:q===3?[-z,x]:[x,z]; // +y çevresinde çeyrek dönüş
function znIc(x,z,m=0){for(const o of ZN_ODA){const r=o.r;if(x>=r[0]+m&&x<=r[1]-m&&z>=r[2]+m&&z<=r[3]-m)return o}return null}
function znKorda(x,z,e=0){for(const k of ZN_KOR){const r=k.r;if(x>=r[0]-(k.dik?0:e)&&x<=r[1]+(k.dik?0:e)&&z>=r[2]-(k.dik?e:0)&&z<=r[3]+(k.dik?e:0))return k}return null}
function znYer(x,z){const o=znIc(x,z);return o?.no?ZN_YER0(x-o.cx,z-o.cz):0}
function znWalk(x,z){
 const k=znKorda(x,z,.8);if(k){const u=k.dik?z-k.cz:x-k.cx,v=Math.abs(k.dik?x-k.cx:z-k.cz),uc=Math.abs(u)>8.2;if(!(uc?v<3.3:v<(k.zehir?2.45:3.0)))return false;if(k.zehir)for(const [a,b] of ZN_KOPRU)if(u>a-.25&&u<b+.25&&v>1.85)return false;return true}
 const g=ZN_GECIT;if(x>g[0]+.7&&x<g[1]-.7&&z>=g[2]-.8&&z<=g[3]+.8)return true;const o=znIc(x,z,.62);if(!o)return false;
 if(o.no<2)for(const b of ZN_KAPIB)if(x>b[0]&&x<b[1]&&z>b[2]&&z<b[3])return false;if(!o.no)return true;
 const [a,b]=znDon(x-o.cx,z-o.cz,(4-o.don)%4),E=ZN_ENGEL[o.duz];for(const c of E.c){const p=a-c[0],q=b-c[1];if(p*p+q*q<c[2]*c[2])return false}for(const c of E.b)if(a>c[0]&&a<c[1]&&b>c[2]&&b<c[3])return false;return true}
/* ---------------- parçalar ---------------- */
const ZN_YAN={k:(r)=>[r[0],r[2],0,r[1]-r[0]],g:(r)=>[r[1],r[3],Math.PI,r[1]-r[0]],b:(r)=>[r[0],r[3],Math.PI/2,r[3]-r[2]],d:(r)=>[r[1],r[2],-Math.PI/2,r[3]-r[2]]};
const ZN_YER0=(x,z)=>{const d=Math.max(Math.abs(x),Math.abs(z));return d<5?.22:d<5.75?.22*(1-(d-5)/.75):0};
// yerel duvar koordinatını dünyaya çevirir
const znW=(s,u,d)=>{const c=Math.cos(s[2]),n=Math.sin(s[2]);return [s[0]+c*u+n*d,s[1]-n*u+c*d]};
function znPayanda(K,x,H,o={}){ // duvara gömülü payanda sütun: kaide, gövde taşları, köşe sütunceleri, başlık
 const m=o.serb?'sutun':'tas',w=o.w||1.7,d=o.d||1.15,top=H*.60,at=[5];
 K.blok(m,x,.24,d*.5+.12,w+.75,.48,d+.75,{ao:[.45,.8],at});K.blok(m,x,.66,d*.5+.04,w+.42,.36,d+.42,{ao:[.75,.9],at});K.blok(m,x,.96,d*.5,w+.20,.24,d+.18,{bev:.09,at});
 let y=1.08,i=0;while(y<top-.3){const h=Math.min(K.r(.62,.92),top-y),e=K.r()<.16?-.05:0;if(i%2&&K.r()<.7){const q=K.r(.38,.62);K.blok(m,x-w/2+w*q/2,y+h/2,d*.46+e,w*q-.015,h-.02,d*.92,{at:[5,3]});K.blok(m,x+w/2-w*(1-q)/2,y+h/2,d*.46,w*(1-q)-.015,h-.02,d*.92,{at:[5,3]})}else K.blok(m,x,y+h/2,d*.46+e,w,h-.02,d*.92,{at:[5,3]});y+=h;i++}
 for(const s of[-1,1])K.torna(m,x+s*(w/2-.10),d*.92,[[.25,1.08],[.25,1.22],[.18,1.30],[.155,1.42],[.15,top*.55],[.19,top*.55+.05],[.19,top*.55+.17],[.15,top*.55+.22],[.145,top-.36],[.2,top-.26],[.27,top-.04],[.27,top]],10);
 K.blok(m,x,top+.13,d*.52,w+.34,.26,d+.20,{bev:.07,at});K.blok(m,x,top+.42,d*.60,w+.62,.32,d+.46,{bev:.10,at});K.blok(m,x,top+.72,d*.66,w+.30,.30,d+.62,{bev:.05,at});
 // tonoz kaburgası: başlıktan içeri kıvrılır
 const R0=H-top-.95,n=7,D=o.kab??5.2;for(let k=0;k<n;k++){const a=(k+.5)/n*Math.PI/2,px=d*.55+D*(1-Math.cos(a)),py=top+.9+R0*Math.sin(a),L=Math.hypot(D*Math.sin(a),R0*Math.cos(a))*Math.PI/2/n*1.04;K.blok(m,x,py,px,.95-(k%2)*.07,L,.75,{rx:Math.atan2(D*Math.sin(a),R0*Math.cos(a)),ao:[1-k*.10,.92-k*.10],bev:.07})}}
function znDuvar(K,oda,yan,o={}){ // kaide + örgü + kabartma kuşak + silme; açıklıklar: [merkez,yarı genişlik,kemer başlangıcı]
 const S=ZN_YAN[yan](oda.r),L=S[3],H=oda.h,op=o.ac||[],B=o.bol||Math.round(L/6.6),bw=L/B,fr=H*.46;K.push(S[0],0,S[1],S[2]);
 const acik=u=>op.find(a=>Math.abs(u-a[0])<a[1]),alt=u=>{const a=acik(u);return a?a[2]+Math.sqrt(Math.max(0,a[1]*a[1]-(u-a[0])**2)):0},ao=(u,y)=>{const c=Math.min(u,L-u);return (.42+.58*sm(y/1.5))*(.55+.45*sm(c/1.6))*(1-.55*sm((y-H*.62)/(H*.38)))};
 // örgü yüzeyi: açıklık kenarına oturan dikey şeritler
 const cuts=[0];for(let u=0;u<L;){let s=1.1;const a=op.find(a=>u>=a[0]-a[1]-1e-4&&u<a[0]+a[1]-1e-4),nx=op.map(a=>a[0]-a[1]).filter(v=>v>u+1e-4);if(a)s=a[1]/6;u=Math.min(L,u+s,...nx);cuts.push(u)}
 const ys=[0,.35,.9,1.8,3.2,5,7,9,H].filter(v=>v<=H);for(let i=0;i<cuts.length-1;i++){const a=cuts[i],b=cuts[i+1],m=(a+b)/2,q=acik(m),ya=q?alt(a+1e-5):0,yb=q?alt(b-1e-5):0;let last=null;const rows=[...new Set([Math.max(ya,yb)>0?-1:0,...ys.filter(v=>v>Math.max(ya,yb)+.05)])];
  for(const y of rows){const y0=y<0?ya:y,y1=y<0?yb:y,I=[K.v('duvar',a,y0,0,0,0,1,a,y0,ao(a,y0)),K.v('duvar',b,y1,0,0,0,1,b,y1,ao(b,y1))];if(last)K.q('duvar',last[0],last[1],I[1],I[0]);last=I}}
 const serbest=(a,b)=>!op.some(p=>b>p[0]-p[1]-.05&&a<p[0]+p[1]+.05);
 // kaide taşları
 for(const [y,h,d] of [[.30,.60,.46],[.79,.38,.27]])for(let u=0;u<L-.1;){const w=Math.min(K.r(1.05,1.95),L-u);if(serbest(u,u+w))K.blok('tas',u+w/2,y,d/2+K.r(-.03,.03),w-.02,h-.015,d,{ao:y<.5?[.42,.85]:[.75,1],at:[5,3],bev:.06});else{for(let v=u;v<u+w;v+=.35)if(serbest(v,v+.35))K.blok('tas',v+.175,y,d/2,.34,h-.015,d,{ao:[.5,.85],at:[5,3]})}u+=w}
 // kabartma kuşak ve silme taşları
 if(!o.sade)for(let u=0;u<L-.01;u+=1.2){const w=Math.min(1.2,L-u);if(op.some(p=>u+w>p[0]-p[1]-1&&u<p[0]+p[1]+1&&p[2]+p[1]+1.1>fr))continue;const g=.20;K.yuz('kusak',[u,fr,g],[1,0,0],[0,1,0],w,1.2,1,1,null,[u,0]);}
 if(!o.sade)for(const [y,h,d] of [[fr-.10,.20,.30],[fr+1.31,.22,.36],[fr+1.55,.26,.52]])for(let u=0;u<L-.1;){const w=Math.min(K.r(1.2,2.1),L-u);if(!op.some(p=>u+w>p[0]-p[1]-1&&u<p[0]+p[1]+1&&p[2]+p[1]+1.1>y))K.blok('tas',u+w/2,y,d/2,w-.015,h,d,{at:[5],bev:.045});u+=w}
 // payandalar ve kör kemerler
 const sut=[];for(let i=0;i<=B;i++){const u=clamp(i*bw,.55,L-.55);if(o.payanda!==0&&!op.some(p=>Math.abs(u-p[0])<p[1]+1.2)){znPayanda(K,u,H,{kab:o.kab});sut.push(u)}}
 const goz=[];for(let i=0;i<B;i++){const u=(i+.5)*bw;if(op.some(p=>Math.abs(u-p[0])<p[1]+2.2)||bw<5)continue;goz.push(u);if(o.nis!==0){const R=1.30,y=fr-2.05-(o.nisAl||0);K.push(u,0,.10);K.kemer('tas',R,y,.42,.42,11,.06,{sivri:.35,bev:.06});for(const s of[-1,1])for(let k=0,yy=1.0;yy<y-.05;k++){const h=Math.min(.62,y-yy);K.blok('tas',s*(R+.21),yy+h/2,.06,.42+(k%2)*.10,h-.015,.42+(k%2)*.05,{at:[5],bev:.05});yy+=h}
   // niş içi koyu dolgu
   const N=10,I=[];for(let j=0;j<=N;j++){const x=-R+2*R*j/N,t=y+Math.sqrt(Math.max(0,(R+.35)**2-(Math.abs(x)+.35)**2));I.push([K.v('duvar',x,1,-.06,0,0,1,x+u,1,.34),K.v('duvar',x,t,-.06,0,0,1,x+u,t,.20)])}for(let j=0;j<N;j++)K.q('duvar',I[j][0],I[j+1][0],I[j+1][1],I[j][1]);K.pop()}}
 // açıklık çerçeveleri
 for(const p of op)if(!p[3]){K.push(p[0],0,0);K.kemer('tas',p[1]-.05,p[2],.85,1.15,20,.12,{bev:.08});for(const s of[-1,1]){for(let k=0,y=0;y<p[2]-.05;k++){const h=Math.min(.78,p[2]-y);K.blok('tas',s*(p[1]+.38+(k%2)*.05),y+h/2,.12,.86+(k%2)*.12,h-.018,1.15+(k%2)*.10,{bev:.07,ao:y<.1?[.5,.9]:[1,1]});y+=h}K.blok('tas',s*(p[1]+.36),p[2]+.10,.14,1.15,.24,1.4,{bev:.07})}K.pop()}
 K.pop();return {S,sut,goz,bw}}
function znZemin(K,x0,x1,z0,z1,o={}){const nx=Math.max(1,Math.round((x1-x0)/1.1)),nz=Math.max(1,Math.round((z1-z0)/1.1)),r=o.oda||[x0,x1,z0,z1];K.yuz('yer',[x0,o.y||0,z1],[1,0,0],[0,0,-1],x1-x0,z1-z0,nx,nz,(u,v)=>{const x=x0+u,z=z1-v,d=Math.min(x-r[0],r[1]-x,z-r[2],r[3]-z);let a=.40+.60*sm((d+.1)/2.0);if(o.muhur){const e=Math.max(Math.abs(x),Math.abs(z))-5.7;if(e>-.6&&e<1)a*=.72+.28*sm(e/1)}return a},[x0+50,-z1+90])}
function znMuhur(K,cx,cz){ // iki basamaklı mühür kaidesi
 for(const [h,y,w] of [[5.70,.055,.86],[5.02,.165,.42]])for(let s=0;s<4;s++){K.push(cx,0,cz,s*Math.PI/2);for(let u=-h;u<h-.05;){const l=Math.min(K.r(1.3,2.3),h-u);K.blok('tas',u+l/2,y,h-w/2,l-.02,.115,w,{bev:.035,j:.004,ao:[.6,1],at:[3]});u+=l}K.pop()}
 K.push(cx,.218,cz);K.yuz('muhur',[-4.8,0,4.8],[1,0,0],[0,0,-1],9.6,9.6,12,12,(u,v)=>.80+.20*sm(Math.min(u,v,9.6-u,9.6-v)/1.2));const B=K.b.muhur,n=13*13;for(let i=B.u.length-n*2;i<B.u.length;i++)B.u[i]/=9.6;K.pop()}
function znMesale(K,S,u,y,f=1){ // payandaya çakılı demir askı + kafes; alev ve ışık
 const q=1.12,D=q+.52,[x,z]=znW(S,u,D);K.push(S[0],0,S[1],S[2]);K.blok('demir',u,y-.25,q,.22,.74,.08,{bev:.02,j:0});K.blok('demir',u,y-.32,q+.24,.07,.07,.52,{bev:.015,j:0,rx:-.22});K.torna('demir',u,D,[[.03,y-.62],[.045,y-.40],[.075,y-.30],[.055,y-.24],[.14,y-.10],[.21,y+.05],[.20,y+.07],[.02,y+.02]],10);for(let k=0;k<5;k++){const a=k*1.2566;K.blok('demir',u+Math.sin(a)*.21,y+.15,D+Math.cos(a)*.21,.024,.28,.024,{bev:.005,j:0,ry:a})}K.pop();
 (K.alev??=[]).push([x,y+.02,z,.95*f]);return [x,y+.40,z]}
function znMangal(K,x,z,f=1){const y0=ZN_YER0(x,z);K.push(x,y0,z);for(let k=0;k<3;k++){const a=k*2.094;K.blok('demir',Math.sin(a)*.33,.52,Math.cos(a)*.33,.07,1.08,.07,{bev:.015,j:0,ry:a,rx:-.20})}K.torna('demir',0,0,[[.10,.78],[.34,.86],[.50,1.06],[.54,1.20],[.50,1.21],[.40,1.10],[.05,1.05]],14);K.torna('demir',0,0,[[.24,.40],[.27,.42],[.27,.46],[.24,.48]],12);K.pop();(K.alev??=[]).push([x,y0+1.05,z,1.25*f],[x+.16,y0+1.05,z-.1,.9*f],[x-.17,y0+1.05,z+.08,.8*f]);return [x,y0+1.75,z]}
function znYumurta(K,x,y,z,r,sq=1.25,ry=0,tilt=0){ // ipek sarılı kese: boğumlu, damarlı, altı koyu
 const T=K.tint,e=K.r(.8,1.1);K.tint=[T[0]*.40*e,T[1]*.43*e,T[2]*.47*e];K.push(x,y,z,ry,tilt);const n=20,m=14,I=[],s=K.r(0,50),R2=(a,b)=>r*(1+.13*Math.sin(a*2+s)*Math.sin(b)+.07*Math.sin(a*3-b*4+s*2)+.045*Math.sin(a*7+b*5+s)+.05*Math.sin(b*9+Math.sin(a*2+s)*2))*(1-.18*Math.cos(b)),pt=(a,b)=>{const q=R2(a,b),w=Math.sin(b);return [Math.sin(a)*w*q,-Math.cos(b)*q*sq,Math.cos(a)*w*q]};
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=i/n*6.28319,b=.02+j/m*3.10,p=pt(a,b),u=pt(a+.04,b),v=pt(a,b+.04),A=[u[0]-p[0],u[1]-p[1],u[2]-p[2]],B=[v[0]-p[0],v[1]-p[1],v[2]-p[2]];I.push(K.v('ipek',...p,A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0],i/n*1.2*Math.max(1,Math.round(r*3)),j/m*r*3.4,(.25+.75*sm((j/m-.02)/.6))*(.78+.22*Math.sin(b*9+Math.sin(a*2+s)*2))))}
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;K.q('ipek',I[a],I[a+1],I[a+n+2],I[a+n+1])}K.pop();K.tint=T}
function znKume(K,x,z,n,R){for(let k=0;k<n;k++){const a=k*2.4+K.r(0,.6),d=R*Math.sqrt(k/n)*1.05,r=K.r(.22,.46)*(1.2-d/R*.6);znYumurta(K,x+Math.cos(a)*d,ZN_YER0(x,z)+r*.72+(k<n*.3?R*.22:0),z+Math.sin(a)*d,r,K.r(1.15,1.45),a,K.r(-.35,.35))}
 // keseleri birbirine ve yere bağlayan ağ
 for(let k=0;k<4;k++){const a=k*1.57+.5;znAg(K,'agK',x-Math.sin(a)*.1,R*.95,z-Math.cos(a)*.1,a,R*1.7,R*1.7,{oy:-R*1.7,rx:-.62,sag:-.25})}}
function znZincir(K,x,y,z,n,o={}){for(let k=0;k<n;k++){K.push(x+(o.dx||0)*k,y-k*.27,z+(o.dz||0)*k,(k%2)*Math.PI/2+(o.ry||0),0,o.eg?Math.sin(k*.5)*.1:0);const N=12,M=5,I=[];for(let i=0;i<=N;i++){const a=i/N*6.28319,cx=Math.sin(a)*.085,cy=Math.cos(a)*.17;for(let j=0;j<=M;j++){const b=j/M*6.28319,nx=Math.sin(a)*Math.cos(b),ny=Math.cos(a)*Math.cos(b),nz=Math.sin(b);I.push(K.v('demir',cx+nx*.03,cy+ny*.03,nz*.03,nx,ny,nz,i*.05,j*.03))}}for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j;K.q('demir',I[a],I[a+1],I[a+M+2],I[a+M+1])}K.pop()}}
function znAg(K,k,x,y,z,ry,w,h,o={}){K.push(x,y,z,ry,o.rx||0,o.rz||0);const n=6,s=o.sag||.18;K.yuz(k,[o.ox||0,o.oy||0,0],[1,0,0],[0,1,0],w,h,n,n,null,[0,0],(u,v)=>Math.sin(u/w*Math.PI)*Math.sin(v/h*Math.PI)*s);const B=K.b[k];for(let i=B.u.length-49*2;i<B.u.length;i+=2){B.u[i]/=w;B.u[i+1]=B.u[i+1]/h}K.pop()}
/* Dokuda ağ köşesi sol üsttedir (u=0, v=1) */
function znKoseAg(K,oda,kx,kz,w=3.4,y=null){const r=oda.r,x=kx<0?r[0]+.95:r[1]-.95,z=kz<0?r[2]+.95:r[3]-.95,Y=(y??oda.h*.60)-w;K.push(x,Y,z,Math.atan2(-kx,-kz)-Math.PI/2+ (0));K.pop();const a=Math.atan2(-kx,-kz);znAg(K,'agK',x,Y,z,a-Math.PI/2,w,w,{sag:.35})}
/* ---------------- kurulum ---------------- */
async function znModelParca(id){const g=await loadModel(id),L=[];g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{if(o.isMesh)L.push([o.geometry,o.material,o.matrixWorld.clone()])});return L}
/* Kalıp: bir kez kurulan geometri. Odaya konurken yalnızca yer, dönüş ve malzeme rengi değişir. */
function znKalip(K,I=[],ek=null){const g=ek||new THREE.Group();for(const k of Object.keys(K.b)){const m=K.mesh(k,g);if(!m)continue;m.name=k;if(/^ag/.test(k)){m.receiveShadow=false;m.renderOrder=4}if(k==='demir'||k==='sutun')m.castShadow=true}g.userData={isik:I,alev:K.alev||[]};K.b={};return g}
function znKoy(kalip,hedef,x,z,q,renk){const g=kalip.clone();g.position.set(x,0,z);g.rotation.y=q*Math.PI/2;g.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&ZNM[o.name])o.material=znRenk(o.name,renk)});hedef.add(g);
 for(const l of kalip.userData.isik){const [a,b]=znDon(l.x,l.z,q);ZN_ISIK.push({...l,x:a+x,z:b+z,c:l.ates&&renk===3?[1,.40,.16]:l.c})}for(const [a,y,b,s] of kalip.userData.alev){const [p,r]=znDon(a,b,q);ZN_ALEV.push([p+x,y,r+z,s])}return g}
async function znKur(root,step){
 const F=znFx(),W=()=>new Promise(r=>setTimeout(r,0));znMats();const R0={r:[-ZN_DR,ZN_DR,-ZN_DR,ZN_DR],h:12},ATES=[1,.50,.19],ZEH=[.34,.92,.22],KIZ=[1,.17,.10],SOG=[.44,.56,.78];
 const isik=(I,p,c,i,R,f=1)=>I.push({x:p[0],y:p[1],z:p[2],c,i:i*.62,R,f,ates:c===ATES}),duz=(g,mt,x0,x1,z0,z1,y)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),mt);m.rotation.x=-Math.PI/2;m.position.set((x0+x1)/2,y,(z0+z1)/2);g.add(m);return m},dus=(g,x,z,ry,y0,y1,w)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,y1-y0),F.selale);m.position.set(x,(y0+y1)/2,z);m.rotation.y=ry;m.renderOrder=3;g.add(m)};
 /* --- duvar kalıpları: kapısız, geçit kapılı, büyük kapılı --- */
 step(.12,'Duvarlar örülüyor');const D={};
 for(const [ad,ac] of [['dolu',[]],['gecit',[[28,3.95,3.5]]],['kapi',[[28,3.2,3.4,1]]]]){const K=new ZnKit(ad.length*7+4),I=[],w=znDuvar(K,R0,'k',{ac,bol:8});for(const i of[1,3,5,7]){const u=w.S&&i*7;if(ac.length&&Math.abs(u-28)<4)continue;isik(I,znMesale(K,w.S,u,3.5),ATES,11.5,17.5)}
  if(ad==='gecit')for(const s of w4(w))znAg(K,'agP',...s);if(ad==='kapi')znKapi(K,-28,1);
  for(const [i,k,y,s] of ad==='dolu'?[[1,'agC',2.5,3.1],[4,'agP',3.6,3.2],[6,'agC',2.3,3.3]]:[[0,'agC',2.4,3.1],[6,'agP',3.6,3.2]]){const u=(i+.5)*7,[x,z]=znW(w.S,u-s/2,.62);znAg(K,k,x,y,z,0,s,s*.92,{sag:.1})}
  D[ad]=znKalip(K,I);await W()}
 /* --- oda zeminleri ve düzenler --- */
 step(.24,'Zemin taşları döşeniyor');
 const zemin=(K,delik)=>{for(const r of [[-28,-5.3,-28,28],[5.3,28,-28,28],[-5.3,5.3,-28,-5.3],[-5.3,5.3,5.3,28]]){let Q=[r];for(const h of delik)Q=Q.flatMap(q=>h[0]>=q[1]||h[1]<=q[0]||h[2]>=q[3]||h[3]<=q[2]?[q]:[[q[0],q[1],q[2],h[2]],[q[0],q[1],h[3],q[3]],[q[0],h[0],h[2],h[3]],[h[1],q[1],h[2],h[3]]].filter(s=>s[1]-s[0]>.05&&s[3]-s[2]>.05));for(const q of Q)znZemin(K,...q,{oda:R0.r,muhur:1})}znMuhur(K,0,0);K.yuz('tas',[-28,12,-28],[1,0,0],[0,0,1],56,56,6,6,()=>.26)};
 const kose=(K,L)=>{for(const [a,b,w] of L){znKoseAg(K,R0,a,b,w);znKoseAg(K,R0,a,b,w*.62,2.8)}},ust=(I,k=1)=>{isik(I,[0,10,0],SOG,14*k,38,0);for(const [x,z] of [[-17,-17],[17,-17],[-17,17],[17,17]])isik(I,[x,9.6,z],SOG,4.6*k,24,0)};
 const Y={};
 {const K=new ZnKit(11),I=[],g=new THREE.Group();zemin(K,[]);ZN_KOL.slice(0,3).forEach(([x,z])=>znKolon(K,x,z,12));znKirik(K,14,14);znKume(K,-25,-25,11,1.3);znKume(K,25,25,9,1.1);for(const [x,y,z,h] of [[-20.4,5.6,-23,1.1],[21.5,5.2,21,.95],[-9,6.6,-24.6,.85],[22.8,6,-9.5,1]]){znYumurta(K,x,y,z,.46*h,2.1,1,.06);znIp(K,x,y+.9*h,z,12)}
  kose(K,[[-1,-1,5],[1,-1,4],[-1,1,3.6],[1,1,4.8]]);znZincir(K,-14,11.8,-11,9);znZincir(K,8,11.9,19,7);znZincir(K,-4,11.9,-20,6);ust(I);await znMoloz(g,K,[[12.8,16.6,2.2,9],[-25.6,8,1.2,5],[25.6,-13,1.3,6],[-11,25.6,1,4],[11,-25.6,1.1,5],[-12,-11.8,.7,3]]);Y.yuva=znKalip(K,I,g)}
 await W();step(.34,'Zehir havuzları doluyor');
 {const K=new ZnKit(29),I=[],g=new THREE.Group();zemin(K,ZN_HAVUZ);ZN_KOL.forEach(([x,z])=>znKolon(K,x,z,12));ZN_HAVUZ.forEach((h,i)=>{znHavuz(K,h);duz(g,F.zehir,...h,.18);const s=i?1:-1,cz=(h[2]+h[3])/2;K.push(s*27.62,3.15,cz,-s*Math.PI/2);K.blok('tas',0,.1,.1,1.2,.95,1.0,{bev:.12});K.torna('demir',0,0,[[.30,0],[.30,.74],[.24,.74],[.22,.1]],12,{y:.05,rx:Math.PI/2});K.pop();dus(g,s*26.86,cz,s*Math.PI/2,.18,3.2,.62);dus(g,s*26.84,cz+.05,s*Math.PI/2+.5,.18,3.2,.42);isik(I,[s*26,1,cz],ZEH,5.5,9,.15);isik(I,[s*25.4,3,cz],ZEH,1.6,8,.1)});
  znKume(K,-25,25,9,1.25);znYumurta(K,-20,5.4,22,.5,2.1,1,.06);znIp(K,-20,5.9,22,12);kose(K,[[-1,1,4.8],[1,-1,3.8],[1,1,3.4]]);znZincir(K,14,11.8,-11,8);znZincir(K,-7,11.9,20,7);ust(I,.9);await znMoloz(g,K,[[-25.6,8.4,1.2,5],[25.6,-13,1.3,6],[11,-25.6,1,4]]);Y.havuz=znKalip(K,I,g)}
 await W();step(.44,'Kızıl salonlar hazırlanıyor');
 for(const taht of[0,1]){const K=new ZnKit(37+taht),I=[],g=new THREE.Group();zemin(K,[]);ZN_KOL.forEach(([x,z])=>znKolon(K,x,z,12,1.12));for(const [x,z] of ZN_MANGAL)isik(I,znMangal(K,x,z),[1,.36,.13],11,16);
  const S=[];for(const y of['k','g','b','d']){const w=ZN_YAN[y](R0.r);for(const u of[10.5,45.5])S.push([w,u]);if(taht&&y==='k')S.push([w,24.5],[w,31.5])}for(const [w,u] of S){K.push(w[0],0,w[1],w[2]);const s=K.r(0,9);K.blok('demir',u,8.95,.62,2.7,.09,.09,{bev:.02,j:0});K.yuz('bez',[u-1.15,4.05,.60],[1,0,0],[0,1,0],2.3,4.9,8,14,(a,c)=>.55+.45*Math.sin(a*5.2+s)*.5+.2*c/4.9,[s,0],(a,c)=>.10*Math.sin(a*5.2+s)*(1.2-c/4.9)+.05*Math.sin(c*1.7+s));K.pop()}
  {const B=K.b.bez;for(let i=0;i<B.p.length;i+=3)if(B.p[i+1]<4.1)B.p[i+1]+=K.r(-.25,.75)}
  znKume(K,-25,-25,10,1.3);znKume(K,25,25,9,1.1);kose(K,[[-1,-1,5],[1,-1,4.2],[-1,1,4.4],[1,1,3.8]]);for(const [x,z,n] of [[-7.4,0,12],[7.4,0,12],[0,-9,13],[0,9,11],[-17,8,8],[18,-9,9]])znZincir(K,x,11.8,z,n);
  isik(I,[0,8.8,0],KIZ,5.4,36,.1);isik(I,[0,10,0],SOG,7,38,0);for(const [x,z] of [[-17,-17],[17,-17],[-17,17],[17,17]])isik(I,[x,9.4,z],[.66,.50,.52],4.8,25,0);
  if(taht){znTas(K,0,0);isik(I,[0,1.1,2.6],KIZ,4,8,.3);for(let i=0;i<4;i++){const a=i*1.571+.785;znZincir(K,Math.cos(a)*1.5,1.9,Math.sin(a)*1.2,8,{dx:Math.cos(a)*.30,dz:Math.sin(a)*.30,ry:-a})}await znHeykeller(K,g,ZN_HEY)}
  await znMoloz(g,K,[[-25.6,2,1.2,6],[25.6,-1.4,1.1,5],[9.4,-25.8,1.2,6],[-12,-11.6,.7,3]],[.62,.44,.42]);Y[taht?'taht':'kizil']=znKalip(K,I,g);await W()}
 /* --- geçit kalıpları (yerel z boyunca, −9..9) --- */
 step(.56,'Geçitler açılıyor');const G={};
 for(const zeh of[0,1]){const K=new ZnKit(23+zeh),I=[],g=new THREE.Group(),o={r:[-4.6,4.6,-9,9],h:7.6},od=[-4.6,4.6,-12,12];
  if(zeh){let zp=9;for(const [a,b] of ZN_KOPRU){znZemin(K,-2.7,2.7,b,zp,{oda:od});zp=a;K.blok('tas',0,-.13,(a+b)/2,4.1,.30,b-a+.5,{bev:.07,ao:[.6,1]});for(const s of[-1,1])K.blok('tas',s*1.92,.10,(a+b)/2,.30,.22,b-a+.5,{bev:.06});duz(g,F.zehir,-2.75,2.75,a-.05,b+.05,-.215)}znZemin(K,-2.7,2.7,-9,zp,{oda:od});
   for(const s of[-1,1]){for(let z=-9;z<8.9;){const l=Math.min(K.r(1.0,1.8),9-z),c=z+l/2;if(!ZN_KOPRU.some(q=>c>q[0]-.3&&c<q[1]+.3))K.blok('tas',s*2.86,-.02,c,.36,.34+K.r(-.02,.03),l-.03,{bev:.07,ao:[.6,1]});K.blok('tas',s*4.42,-.06,c,.40,.36,l-.03,{bev:.06,ao:[.5,.8]});z+=l}duz(g,F.zehir,s>0?2.6:-4.6,s>0?4.6:-2.6,-9,9,-.20);for(let z=-7.2;z<9;z+=3.6)isik(I,[s*3.5,.35,z],ZEH,1.35,6.5,.12)}}
  else znZemin(K,-4.6,4.6,-9,9,{oda:od});
  const b=znDuvar(K,o,'b',{bol:4,nis:0,kab:3.2}),d=znDuvar(K,o,'d',{bol:4,nis:0,kab:3.2});
  {const N=12,Yy=5,J=[];for(let j=0;j<=9;j++)for(let i=0;i<=N;i++){const a=Math.PI*i/N,x=-Math.cos(a)*4.6,y=Yy+Math.sin(a)*2.9;J.push(K.v('duvar',x,y,-9+j*2,Math.cos(a),-Math.sin(a),0,j*2,a*3.6,.50))}for(let j=0;j<9;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i;K.q('duvar',J[a],J[a+1],J[a+N+2],J[a+N+1])}}
  isik(I,znMesale(K,b.S,4.5,3,.9),ATES,6.5,12);isik(I,znMesale(K,d.S,4.5,3,.9),ATES,6.5,12);if(!zeh)isik(I,znMesale(K,b.S,13.5,3,.9),ATES,6.5,12);isik(I,[0,5.5,0],SOG,1.3,14,0);
  znAg(K,'agP',-4.2,4.6,zeh?-1.2:2.6,0,8.4,2.6,{sag:.5});znAg(K,'agK',-4.3,3.2,-7.9,0,2.6,2.6);for(const [x,z,y] of zeh?[[-3.2,-3.6,4.9],[3,2.2,5.2]]:[[3.1,-2.4,5]]){znYumurta(K,x,y,z,.38,2,0,.05);znIp(K,x,y+.7,z,7.4)}G[zeh]=znKalip(K,I,g);await W()}
 /* --- giriş salonu --- */
 step(.64,'Giriş salonu');const giris=(()=>{const o={r:[-10,10,-10,10],h:8},K=new ZnKit(3),I=[];znZemin(K,-10,10,-10,10,{oda:o.r});znZemin(K,-3.3,3.3,-12.2,-9.95,{oda:[-3.6,3.6,-22,0]});znDuvar(K,o,'k',{ac:[[10,3.2,3.4,1]],bol:3,nis:0,kab:3});znDuvar(K,o,'g',{bol:3,kab:3});const b=znDuvar(K,o,'b',{bol:3,kab:3}),d=znDuvar(K,o,'d',{bol:3,kab:3});K.yuz('tas',[-10,8,-10],[1,0,0],[0,0,1],20,20,4,4,()=>.35);for(const w of[b,d])for(const u of[w.sut[1],w.sut[2]])isik(I,znMesale(K,w.S,u,3.1),ATES,8.5,13);isik(I,[0,6.5,0],SOG,1.6,16,0);znKapi(K,-10,1);znKoseAg(K,o,-1,1,3);znKoseAg(K,o,1,1,2.6);znAg(K,'agP',-9,2.6,9.3,0,5.5,3);for(let k=0;k<5;k++)znZincir(K,-6+k*3,7.9,6-(k%2)*9,5+k%3);return znKalip(K,I)})();
 /* --- yerleştirme --- */
 step(.70,'On oda yerleşiyor');const kap=ZN_HEPSI.map(o=>{const g=new THREE.Group();g.position.x=ZNO;g.name='zn_'+o.id;root.add(g);return g});znKoy(giris,kap[0],0,40,0,0);
 const YON=[[0,-1,0],[-1,0,1],[0,1,2],[1,0,3]];// kuzey, batı, güney, doğu: kuzey kalıbının çeyrek dönüşü
 ZN_ODA.slice(1).forEach((o,i)=>{const g=kap[i+1];znKoy(Y[o.duz],g,o.cx,o.cz,o.don,o.renk);for(const [dx,dz,q] of YON){const kom=o.komsu.some(n=>n&&ZN_ODA[n].cx===o.cx+dx*ZN_ADIM&&ZN_ODA[n].cz===o.cz+dz*ZN_ADIM);znKoy(D[o.no===1&&q===2?'kapi':kom?'gecit':'dolu'],g,o.cx,o.cz,q,o.renk)}});
 ZN_KOR.forEach((k,i)=>znKoy(G[k.zehir],kap[ZN_ODA.length+i],k.cx,k.cz,k.dik?0:1,k.renk));
 // sis düzlemleri: renk başına ortak malzeme
 const SC=[[.085,.095,.080],[.055,.080,.045],[.075,.072,.085],[.12,.045,.038]].map(c=>{const m=F.sis.clone();m.uniforms={...F.sis.uniforms,uT:ZN_U.uT,uC:{value:new THREE.Color(...c)}};return m});
 ZN_HEPSI.forEach((o,i)=>{for(const y of o.kor||o.guv?[.35]:[.32,.8])duz(kap[i],SC[o.renk],...o.r,y).renderOrder=5});
 // tozlar, közler, zehir buharı
 const toz=(L)=>{const p=[],a=[],c=[];for(const [x,y,z,v,h,s,col] of L){p.push(x,y,z);a.push(v,Math.random(),h,s);c.push(...col)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('a',new THREE.Float32BufferAttribute(a,4));g.setAttribute('c',new THREE.Float32BufferAttribute(c,3));return g},cok=(n,f)=>Array.from({length:n},(_,i)=>f(i));
 const T0=toz(cok(150,()=>[R(-26,26),R(.3,5),R(-26,26),R(.02,.05),R(.5,2),.010,[.42,.34,.22]])),T3=toz(cok(150,()=>[R(-26,26),R(0,3),R(-26,26),R(.04,.09),R(2,5),.013,[1.1,.15,.05]])),TH=toz(ZN_HAVUZ.flatMap(h=>cok(24,i=>[R(h[0],h[1]),.2,R(h[2],h[3]),R(.08,.2),R(.8,2),i<8?.30:.012,i<8?[.02,.075,.01]:[.25,.9,.1]]))),TG=toz(cok(80,i=>[(i%2?1:-1)*R(2.9,4.3),0,R(-9,9),R(.07,.2),R(.8,2),i<20?.30:.012,i<20?[.02,.07,.01]:[.25,.9,.1]]));
 const pus=(g,geo,x,z,q)=>{const m=new THREE.Points(geo,F.toz);m.position.set(x,0,z);m.rotation.y=q*Math.PI/2;m.frustumCulled=false;m.renderOrder=7;g.add(m)};
 ZN_ODA.slice(1).forEach((o,i)=>{pus(kap[i+1],o.renk===3?T3:T0,o.cx,o.cz,0);if(o.duz==='havuz')pus(kap[i+1],TH,o.cx,o.cz,o.don)});ZN_KOR.forEach((k,i)=>{if(k.zehir)pus(kap[ZN_ODA.length+i],TG,k.cx,k.cz,k.dik?0:1)});
 await W();step(.78,'Işık ve gölgeler pişiriliyor');const agiz=ZN_KOR.flatMap(k=>[-1,1].map(s=>k.dik?[k.cx-3.95,k.cx+3.95,k.cz+s*9-2,k.cz+s*9+2]:[k.cx+s*9-2,k.cx+s*9+2,k.cz-3.95,k.cz+3.95]));znAnim.bake=znBake([...ZN_HEPSI.map(o=>o.r),[-3.2,3.2,27,31],...agiz],ZN_ISIK,ZN_BOX);
 {const g=new THREE.PlaneGeometry(1,1.5,1,1);g.translate(0,.62,0);const im=new THREE.InstancedMesh(g,F.alev,ZN_ALEV.length),s=new Float32Array(ZN_ALEV.length),m=new THREE.Matrix4();ZN_ALEV.forEach((a,i)=>{m.makeScale(a[3],a[3],a[3]).setPosition(a[0],a[1],a[2]);im.setMatrixAt(i,m);s[i]=(i*.618)%1});g.setAttribute('s',new THREE.InstancedBufferAttribute(s,1));im.position.x=ZNO;im.frustumCulled=false;im.renderOrder=6;root.add(im)}
 znAnim.oda=kap;return root}
// kemer ağzından sarkan ağlar
const w4=w=>{const u=w.S[3]/2,o=[];for(const [a,s] of [[-4.0,3.2],[1.3,2.7]]){const [x,z]=znW(w.S,u+a,.75);o.push([x,4.1,z,w.S[2],s,2.7,{sag:.25}])}return o};
function znIp(K,x,y,z,top){K.push(x,0,z);K.torna('ipek',0,0,[[.10,y-.1],[.035,y+.25],[.02,(y+top)/2],[.03,top-.3],[.16,top]],6);K.pop()}
function znHavuz(K,h){const [x0,x1,z0,z1]=h;for(const [a,b,c,d,hz] of [[x0,x1,z0-.18,z0-.18,1],[x0,x1,z1+.18,z1+.18,1],[x0>0?x0-.18:x1+.18,0,z0-.36,z1+.36,0]]){const L=hz?b-a:d-c;for(let u=0;u<L-.05;){const l=Math.min(K.r(.8,1.4),L-u);K.blok('tas',hz?a+u+l/2:a,.20,hz?c:c+u+l/2,hz?l-.02:.42,.46,hz?.42:l-.02,{bev:.08,ao:[.5,1]});u+=l}}}
function znKolon(K,x,z,H,s=1){ // demet sütun: sekizgen çekirdek + dört yuvarlak süttunce
 const g=.62*s,T=H*.62;K.torna('sutun',x,z,[[1.55*s,0,.45],[1.55*s,.30,.8],[1.45*s,.36],[1.28*s,.40],[1.28*s,.70],[1.16*s,.80],[1.02*s,.86],[1.02*s,1.02],[.92*s,1.10],[g*1.18,1.16]],8,{ry:Math.PI/8});let y=1.1;while(y<T-.1){const h=Math.min(K.r(.8,1.15),T-y),q=K.r(-.015,.015);K.torna('sutun',x+q,z-q,[[g*1.12,y,.85],[g*1.18,y+.05],[g*1.18,y+h-.05],[g*1.12,y+h,.85]],8,{ry:Math.PI/8+K.r(-.012,.012)});y+=h}
 for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4;K.torna('sutun',x+Math.sin(a)*g*1.12,z+Math.cos(a)*g*1.12,[[.34*s,1.05],[.34*s,1.18],[.25*s,1.28],[.22*s,1.40],[.21*s,T*.5],[.29*s,T*.5+.06],[.29*s,T*.5+.22],[.21*s,T*.5+.28],[.20*s,T-.3],[.30*s,T-.1],[.36*s,T]],10)}
 K.torna('sutun',x,z,[[.95*s,T],[1.02*s,T+.10],[1.02*s,T+.24],[1.12*s,T+.30],[1.40*s,T+.62],[1.50*s,T+.70],[1.50*s,T+.98],[1.2*s,T+1.0],[1.15*s,T+1.25,.7],[1.9*s,H-.6,.45],[3.0*s,H,.3]],8,{ry:Math.PI/8});
 }
function znKirik(K,x,z){const g=.62;K.torna('sutun',x,z,[[1.55,0,.45],[1.55,.30,.8],[1.28,.40],[1.28,.70],[1.02,.86],[1.02,1.02],[g*1.18,1.16]],8,{ry:Math.PI/8});let y=1.1;for(const h of[.95,.8]){K.torna('sutun',x,z,[[g*1.12,y,.85],[g*1.18,y+.05],[g*1.18,y+h-.05],[g*1.12,y+h,.85]],8,{ry:Math.PI/8+y});y+=h}for(let k=0;k<7;k++){const a=k*.9;K.blok('sutun',x+Math.cos(a)*.34,y+.08+K.r(0,.30),z+Math.sin(a)*.34,.42,.50+K.r(0,.3),.40,{ry:a,rx:K.r(-.3,.3),rz:K.r(-.3,.3),bev:.10})}
 for(const [dx,dz,ry,l] of [[2.6,1.4,.5,1.15],[3.7,-.6,1.5,.95],[-1.9,2.6,2.3,1.05]]){K.push(x+dx,.62,z+dz,ry,0,Math.PI/2);K.torna('sutun',0,0,[[0,-l/2],[g*1.1,-l/2,.8],[g*1.18,-l/2+.06],[g*1.18,l/2-.06],[g*1.1,l/2,.8],[0,l/2]],8);K.pop()}}
/* Büyük taş kapı: iki yandan görünür; yan sütunlar, kat kat kemer, alınlıkta örümcek mührü, kalkık demir parmaklık */
function znKapi(K,z,s){K.push(0,0,z,s>0?0:Math.PI);const R=3.2,Y=3.4;
 K.kemer('tas',R,Y,.62,1.5,22,.15,{bev:.09,kilit:0});K.kemer('tas',R+.68,Y,.50,.95,26,.10,{bev:.08,kilit:0});K.kemer('tas',R+1.22,Y,.34,1.25,30,.12,{bev:.07,kilit:0});
 for(const q of[-1,1]){for(let k=0,y=0;y<Y-.05;k++){const h=Math.min(.86,Y-y);K.blok('tas',q*(R+.31),y+h/2,.15,.62+(k%2)*.06,h-.02,1.5,{bev:.08,ao:y<.1?[.5,.95]:[1,1]});K.blok('tas',q*(R+.93),y+h/2,.10,.52,h-.02,.95+(k%2)*.06,{bev:.07,ao:y<.1?[.5,.95]:[1,1]});y+=h}
  // yan burçlar
  const x=q*(R+2.35);K.blok('tas',x,.32,.55,2.3,.64,1.9,{bev:.09,ao:[.45,.9],at:[5]});K.blok('tas',x,.80,.50,1.95,.34,1.6,{bev:.10,at:[5]});let y=.97;while(y<6.4){const h=K.r(.70,.95);K.blok('tas',x,y+h/2,.42,1.55,h-.02,1.28,{bev:.08,at:[5]});y+=h}for(const e of[-1,1])K.torna('tas',x+e*.62,1.10,[[.24,1.0],[.24,1.14],[.16,1.24],[.15,3.6],[.20,3.66],[.20,3.80],[.15,3.86],[.145,6.0],[.26,6.3],[.26,6.4]],10);K.blok('tas',x,y+.16,.50,2.0,.34,1.7,{bev:.10,at:[5]});K.blok('tas',x,y+.48,.55,2.35,.34,2.0,{bev:.09,at:[5]});K.torna('tas',x,.55,[[1.05,y+.62],[1.05,y+.75],[.62,y+1.15],[.30,y+1.7],[.34,y+1.8],[.06,y+2.3],[0,y+2.32]],8,{ry:Math.PI/8})}
 // alınlık levhası
 K.blok('tas',0,7.62,.30,5.4,.34,1.15,{bev:.08,at:[5]});K.push(0,8.62-.3,.52);const w=2.5;K.blok('tas',0,.45,-.18,w+.62,w+.62,.42,{bev:.10,at:[5]});K.yuz('muhurD',[-w/2,.45-w/2,.05],[1,0,0],[0,1,0],w,w,2,2,null);const B=K.b.muhurD;for(let i=B.u.length-18;i<B.u.length;i++)B.u[i]=.13+B.u[i]/w*.74;K.pop();
 // kalkık parmaklık uçları
 for(let i=-6;i<=6;i++){const x=i*.46,yt=Y+Math.sqrt(R*R-x*x);K.blok('demir',x,yt-.62,-.15,.075,1.35,.075,{bev:.02,j:0});K.torna('demir',x,-.15,[[.0,yt-1.55],[.055,yt-1.36],[.02,yt-1.26]],6)}K.blok('demir',0,5.55,-.15,5.2,.09,.06,{bev:.02,j:0});K.pop();}
function znTas(K,x,z){ // lanetli yazıtlı mezar taşı
 const y=ZN_YER0(x,z);K.push(x,y,z);K.blok('tas',0,.16,0,3.6,.32,2.2,{bev:.06,ao:[.5,1]});K.blok('tas',0,.46,0,3.0,.30,1.7,{bev:.07});K.blok('tas',0,.74,0,2.5,.28,1.3,{bev:.08});
 const W=1.0,H=2.7,d=.30,N=12,R=W;for(const s of[1,-1]){const I=[];for(let i=0;i<=N;i++){const u=-W+2*W*i/N,t=H+Math.sqrt(Math.max(0,R*R-u*u))*.85;I.push([K.v('muhurD',u*s,.86,d*s,0,0,s,.08+.42*(u+W),.02,.7),K.v('muhurD',u*s,.86+H*.45,d*s,0,0,s,.08+.42*(u+W),.36),K.v('muhurD',u*s,.86+t,d*s,0,0,s,.08+.42*(u+W),.12+t*.215)])}for(let i=0;i<N;i++)for(let j=0;j<2;j++)K.q('muhurD',I[i][j],I[i+1][j],I[i+1][j+1],I[i][j+1])}
 for(const s of[-1,1]){for(let k=0;k<5;k++)K.blok('tas',s*(W+.12),.86+H*(k+.5)/5,0,.30,H/5-.015,d*2+.24,{bev:.06});K.torna('tas',s*(W+.14),0,[[.30,.84+H],[.34,.92+H],[.22,1.02+H],[.10,1.25+H],[.14,1.34+H],[.03,1.75+H],[0,1.76+H]],8)}
 for(let i=0;i<11;i++){const a=(i+.5)/11*Math.PI;K.blok('tas',Math.cos(a)*(R+.06),.86+H+Math.sin(a)*(R*.85+.06),0,.30,.34,d*2+.20,{rz:a,bev:.06})}K.pop()}
async function znMoloz(root,K,L,tint=[.80,.76,.70]){const P=(await Promise.all(['boulder_01_lod1','rock_moss_set_01_lod1','rock_moss_set_02_lod1'].map(id=>znModelParca(id).catch(()=>[])))).flat();const put=P.map(()=>[]);for(const [x,z,r,n] of L)for(let i=0;i<n;i++){const a=K.r(0,6.28),d=r*Math.sqrt(K.r()),k=Math.floor(K.r(0,P.length));put[k]?.push([x+Math.cos(a)*d,z+Math.sin(a)*d,K.r(.18,.62)*(1.2-d/r*.6),K.r(0,6.28)])}
 for(const [x,z,r,n] of L){for(let i=0;i<n*3;i++){const a=K.r(0,6.28),d=r*1.5*Math.sqrt(K.r()),s=K.r(.05,.17);K.blok('tas',x+Math.cos(a)*d,s*.35,z+Math.sin(a)*d,s*1.5,s,s*1.1,{ry:a*3,rx:K.r(-.4,.4),rz:K.r(-.4,.4),bev:s*.25,ao:[.6,1]})}}
 P.forEach(([g,m,mx],k)=>{if(!put[k].length)return;g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(mx),s=b.getSize(new THREE.Vector3()),sc=1/Math.max(s.x,s.z),c=b.getCenter(new THREE.Vector3()),mt=m.clone();mt.color.setRGB(...tint).multiplyScalar(.62);mt.envMapIntensity=.3;znLit(reg(mt),{});const im=new THREE.InstancedMesh(g,mt,put[k].length),M=new THREE.Matrix4(),T=new THREE.Matrix4().makeTranslation(-c.x,-b.min.y-s.y*.18,-c.z);put[k].forEach(([x,z,w,ry],i)=>{M.makeRotationY(ry).scale(new THREE.Vector3(sc*w*1.9,sc*w*1.9,sc*w*1.9)).setPosition(x,0,z).multiply(T).multiply(mx);im.setMatrixAt(i,M)});im.castShadow=im.receiveShadow=true;im.computeBoundingSphere();root.add(im)})}
// Taş örümcek heykelleri: oyundaki kraliyet muhafızının anatomisi, taş malzeme, tehdit duruşunda
async function znHeykeller(K,root,L){try{const g=kdRigSpider(await kdLoadAsset('assets/zindan/orumcek_kraliyet.glb',{profile:'native',fresh:true}),{});const mx=new THREE.AnimationMixer(g.scene),a=mx.clipAction(g.animations.find(c=>c.name==='roar'));a.play();a.time=.75;mx.update(0);g.scene.updateMatrixWorld(true);let s=null;g.scene.traverse(o=>{if(o.isSkinnedMesh)s=o});const P=s.geometry.attributes.position,n=P.count,p=new Float32Array(n*3),v=new THREE.Vector3(),ix=s.geometry.index.array,uv=s.geometry.attributes.uv,keep=[];for(let i=0;i<n;i++){s.getVertexPosition(i,v);v.applyMatrix4(s.matrixWorld);p.set([v.x,v.y,v.z],i*3)}
  // kıl üçgenleri heykelde yok
  const kil=i=>uv.getX(i)>1700/2048&&uv.getX(i)<1764/2048&&uv.getY(i)>1552/2048&&uv.getY(i)<1808/2048;for(let i=0;i<ix.length;i+=3)if(!kil(ix[i]))keep.push(ix[i],ix[i+1],ix[i+2]);const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(p,3));const U=new Float32Array(n*2),C=new Float32Array(n*3).fill(1.25);G.setIndex(keep);G.computeVertexNormals();const N=G.attributes.normal;for(let i=0;i<n;i++){const ax=Math.abs(N.getX(i)),ay=Math.abs(N.getY(i));U[i*2]=(ay>.7?p[i*3]:ax>.6?p[i*3+2]:p[i*3])/2.4;U[i*2+1]=(ay>.7?p[i*3+2]:p[i*3+1])/2.4}G.setAttribute('uv',new THREE.BufferAttribute(U,2));G.setAttribute('color',new THREE.BufferAttribute(C,3));
  const m=new THREE.InstancedMesh(G,ZNM.tas,L.length),M=new THREE.Matrix4();L.forEach(([x,z,ry],i)=>{M.makeRotationY(ry).scale(new THREE.Vector3(1.08,1.08,1.08)).setPosition(x,1.60,z);m.setMatrixAt(i,M)});m.castShadow=m.receiveShadow=true;m.computeBoundingSphere();root.add(m)}catch(e){console.warn('heykel',e)}
 for(const [x,z,ry] of L){K.push(x,0,z,ry);K.blok('tas',0,.22,0,4.6,.44,4.4,{bev:.08,ao:[.45,.9]});K.blok('tas',0,.60,0,4.1,.34,3.9,{bev:.10});K.blok('tas',0,1.05,0,3.7,.58,3.5,{bev:.05});K.blok('tas',0,1.48,0,4.0,.28,3.8,{bev:.09});K.pop()}}
