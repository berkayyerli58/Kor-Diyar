/* =================== KARA BÜYÜCÜ (220) ===================
   Karanlık Vuruş, Alev Vuruşu, Hayalet Vuruşu, Karanlık Taş, Ateş Hayaleti ve Karanlık Koruma.
   Kayıttaki yuvalar ve kimlikler eskisi gibidir (karakure, buzmizrak, golgepence, alevdarbe, runhalka); altıncı yuva Ateş Hayaleti.
   Sürekli açık iki beceri bütün oyuncular için ortak çizimdir: kaç büyücü olursa olsun ateş 1, koruma 2 çizim çağrısı. */
const kdKat4=(lv,a)=>{const l=Math.max(1,Math.min(34,lv||1)),K=[1,16,25,34];let i=1;while(i<3&&l>K[i])i++;const u=(l-K[i-1])/(K[i]-K[i-1]);return a[i-1]+(a[i]-a[i-1])*u};
// Referans saniyelik SP değerleri Kor Diyar'ın mana havuzuna (saniyede azami SP'nin %2'si dolar) .35 ile ölçeklenir.
const KD_SP_OLCEK=.35;
const kdAtesStats=lv=>({dur:Math.round(kdKat4(lv,[41,55,64,77])),cd:Math.round(kdKat4(lv,[44,58,67,80])),mp:Math.round(kdKat4(lv,[21,35,44,57])),sps:+(kdKat4(lv,[7,25,37,55])*KD_SP_OLCEK).toFixed(1)});
const kdKorumaStats=lv=>({dur:Math.round(kdKat4(lv,[66,120,158,210])),cd:Math.round(kdKat4(lv,[69,123,161,213])),mp:Math.round(kdKat4(lv,[21,35,44,57])),sps:+(kdKat4(lv,[5,10,13,17])*KD_SP_OLCEK).toFixed(1),def:Math.round(kdKat4(lv,[3,30,49,75])),v:Math.round(kdKat4(lv,[3,30,49,75]))});
const kdYavasSans=lv=>+kdKat4(lv,[34.8,48.3,57.9,70.8]).toFixed(1);
const kdKaraMi=s=>P.cls==='mag'&&['karakure','buzmizrak','golgepence','alevdarbe','runhalka','ateshayalet'].includes(s?.id);
const KD_ATES={bekle:4,menzil:12,r:.96,yukari:.76,derin:.76,tur:2.1,orta:1.10};

/* ---- Beden hareketleri. Sağ el asada, büyüyü sol el yapar. ek: [zaman, adım, baş eğimi, baş yönü, omuz, sol bilek] ---- */
Object.assign(KD_MAGIC_MOVES,{
 // Tek el göğe: avuçta büyüyen ateş, geriye yaslanan gövde, eline bakan baş.
 ateshayalet:{d:1.12,hit:.75,k:[
  [.15,.17,-.41,.12,-.03,-.13,.27,-.06,1,.15,.05,.12,.075,.02],
  [.38,.21,-.40,.10,.05,.20,.25,-.14,.98,.12,-.05,-.05,.05,-.01],
  [.56,.25,-.38,.07,.05,.53,.09,-.20,.97,.10,-.17,-.09,.015,-.03],
  [.76,.27,-.36,.05,.05,.55,.05,-.23,.96,.10,-.22,-.10,0,-.03],
  [.90,.22,-.39,.09,.15,.34,.24,-.12,.98,.13,-.04,-.05,.02,0]],
  ek:[[0,0,0,0,0,0],[.15,-.22,.12,.05,.02,.1],[.38,-.24,-.20,.16,.05,.75],[.56,-.24,-.42,.20,.14,1.0],[.76,-.22,-.46,.20,.16,1.0],[.90,-.12,-.14,.10,.04,.4],[1.12,0,0,0,0,0]]},
 // İki kol önce göğse, sonra göğe: karanlık enerji çağrılır, kollar açılınca alan kurulur.
 runhalka:{d:1.12,hit:.52,k:[
  [.20,.02,-.24,.27,-.05,-.17,.26,.06,.99,.10,.36,0,.18,0],
  [.36,.15,.14,.22,.16,.18,.20,-.08,.99,.05,-.02,0,.07,0],
  [.52,.23,.44,.03,.25,.47,.02,-.26,.96,.02,-.25,0,0,0],
  [.80,.40,.20,.02,.46,.22,.02,-.34,.93,.06,-.10,0,.03,0]],
  ek:[[0,0,0,0,0,0],[.20,-.18,.34,0,.22,0],[.36,-.24,-.12,0,.08,.3],[.52,-.26,-.46,0,.16,.7],[.80,-.24,-.14,0,.03,.5],[1.12,0,0,0,0,0]]},
 // Diz çöker, sol kolu geride enerji toplar, gövde dönüşüyle ileri fırlatır.
 karakure:{d:1.28,hit:.64,k:[
  [.20,.17,-.24,.25,.28,-.22,-.08,-.16,.94,.28,.16,.42,.20,.03],
  [.42,.15,-.12,.34,.44,-.04,-.27,-.24,.91,.32,.30,.74,.56,.05],
  [.53,.15,-.11,.34,.45,-.02,-.28,-.24,.91,.32,.31,.80,.585,.05],
  [.64,.26,-.28,.02,.00,.04,.53,-.12,.96,.16,.24,-.44,.36,-.01],
  [.80,.26,-.32,.02,-.12,-.12,.47,-.12,.97,.14,.30,-.56,.27,-.02]],
  ek:[[0,0,0,0,0,0],[.20,-.42,.02,-.10,0,0],[.42,-.86,-.14,-.30,.05,.4],[.53,-.88,-.14,-.32,.06,.5],[.64,-.92,-.06,.12,.05,.6],[.80,-.84,0,.16,.02,.2],[1.28,0,0,0,0,0]]},
 // Kısa ve seri tek el atışı.
 golgepence:{d:.62,hit:.24,k:[
  [.11,.18,-.41,.11,.21,-.10,-.10,-.06,1,.16,.02,.42,.05,.01],
  [.24,.23,-.40,.04,.02,-.01,.55,-.11,.98,.15,.13,-.32,.075,-.01],
  [.37,.22,-.40,.05,.05,-.07,.48,-.10,.98,.15,.09,-.24,.055,-.01]],
  ek:[[0,0,0,0,0,0],[.11,-.18,0,-.14,.02,.2],[.24,-.38,-.02,.12,.03,.9],[.37,-.32,0,.08,.02,.7],[.62,0,0,0,0,0]]},
 // Asa ve el geriye çekilir, sonra enerji yere boşaltılır.
 alevdarbe:{d:1.04,hit:.42,k:[
  [.16,.24,-.12,-.08,.26,-.08,-.10,-.26,.95,-.10,.12,.06,.10,0],
  [.29,.27,.20,.02,.27,.30,.04,-.20,.97,.04,-.12,0,.01,0],
  [.42,.20,-.46,.27,.10,-.50,.33,-.05,1,.06,.52,0,.31,0],
  [.62,.21,-.44,.25,.18,-.46,.31,-.05,1,.06,.43,0,.27,0]],
  ek:[[0,0,0,0,0,0],[.16,-.24,.10,0,.04,0],[.29,-.30,-.20,0,.10,.2],[.42,-.44,.04,0,0,.8],[.62,-.42,-.04,0,0,.7],[1.04,0,0,0,0,0]]},
 // El göğüste ruh toplar, sağ üstten sola çapraz savurur.
 buzmizrak:{d:.88,hit:.36,k:[
  [.15,.18,-.40,.12,-.06,-.07,.27,-.08,1,.14,-.10,.18,.05,.03],
  [.26,.18,-.39,.13,-.18,.15,.22,-.08,1,.14,-.05,-.36,.05,.05],
  [.36,.24,-.39,.03,.26,.00,.46,-.13,.98,.13,.16,.30,.09,-.03],
  [.52,.23,-.40,.04,.46,-.22,.20,-.12,.98,.13,.10,.52,.06,-.04]],
  ek:[[0,0,0,0,0,0],[.15,-.16,.06,0,.06,.2],[.26,-.22,-.04,-.08,.10,.4],[.36,-.40,-.03,-.10,.03,.7],[.52,-.36,0,-.20,.02,.3],[.88,0,0,0,0,0]]}
});

/* ---- Renkler: [koyu, ana, açık] × kademe ---- */
const KD_KARA_RENK={
 tas:[[0x3a2404,0xe6a41c,0xffeeb0],[0x36063c,0xe04cd8,0xffd0f4],[0x02302e,0x1cc4b0,0xb8fff2],[0x011a0a,0x14e25c,0xd4ffd8]],
 vur:[[0x1a0a2e,0x7038b4,0xc8a8f4],[0x200840,0x8e3cee,0xe0c0ff],[0x10031c,0x7a22d6,0xd09cff],[0x0a0214,0xa844ff,0xfae4ff]],
 hay:[[0x141c3c,0x5c70c8,0xccd8ff],[0x161a4a,0x6c80f0,0xd8e6ff],[0x160c46,0x7c62f6,0xcff0ff],[0x100634,0x8e66ff,0xe2f8ff]],
 ates:[[0xb03008,0xff9420,0xffe9a0],[0xb42408,0xff7c1c,0xffeaa8],[0x9c0c10,0xff5a18,0xffd890],[0x8c0610,0xffa028,0xfffbe8]],
 kor:[[0x160824,0x5c2c8c,0xa67cd4],[0x180630,0x7a34c0,0xc898f4],[0x0c0218,0x8a30d8,0xd49cff],[0x050108,0xb044f4,0xf4c4ff]]};
const kdKaraRenk=(tur,lv)=>KD_KARA_RENK[tur][kdSkillRank(lv||1).index];
const kdPix=()=>innerHeight*.9*(renderer.getPixelRatio?.()||1);
const KD_GURULTU='float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}float fb(vec2 p){return n(p)*.55+n(p*2.1+3.7)*.30+n(p*4.3-1.9)*.15;}';
const kdOnMalz=(u,vs,fs,ek)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,toneMapped:false,...ek});

/* ---- Ateş: tek nokta kümesi. Alev, kuyruk, kıvılcım ve avuç parıltısı aynı programla çizilir ---- */
const KD_ATES_TAVAN=64*30,KD_ATES_VS='attribute vec4 aB;attribute float aS,aA;uniform float uPix;varying vec4 v;varying float vA;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(aS*uPix/max(.6,-m.z),1.,900.);v=aB;vA=aA;}';
const KD_ATES_FS=`uniform float uT;uniform vec3 uK[4],uO[4],uC[4];varying vec4 v;varying float vA;${KD_GURULTU}
 void main(){vec2 q=gl_PointCoord*2.-1.;q.y=-q.y;float r=length(q);if(r>1.)discard;int k=int(v.y+.5);vec3 K=k==0?uK[0]:k==1?uK[1]:k==2?uK[2]:uK[3],O=k==0?uO[0]:k==1?uO[1]:k==2?uO[2]:uO[3],C=k==0?uC[0]:k==1?uC[1]:k==2?uC[2]:uC[3];
  vec3 c;float a;float s=v.w*17.;
  if(v.x<.5){ // canlı alev: sıcak çekirdek, sarı-turuncu katman, kızıl dış diller
   vec2 p=q;p.y+=.20;p.x*=1.+.35*max(0.,p.y);float t=uT*2.3+s;float g=fb(vec2(p.x*2.3+s,p.y*1.9-t)),g2=n(vec2(p.x*5.2-s,p.y*4.1-t*1.7));float d=length(p*vec2(1.16,p.y>0.?.80:1.22))+(g-.48)*(.55+.5*max(0.,q.y))+(g2-.5)*.16;
   float dis=smoothstep(.96,.34,d),ort=smoothstep(.66,.22,d),cek=smoothstep(.40,.04,d);dis*=dis;
   c=K*dis*1.15;c=mix(c,O*1.05,ort);c=mix(c,C*1.15,cek);if(v.y>1.5)c+=O*.55*smoothstep(.60,.80,g2)*dis*(1.-cek);if(v.y>2.5)c+=C*.32*exp(-pow((d-.38)*8.,2.));
   a=max(dis*.62,cek*.92);c*=mix(1.,.80+.40*g,1.-cek);float kn=smoothstep(1.,.80,r);a*=kn;c*=kn;
  }else if(v.x<1.5){ // kuyruk
   float t=uT*2.+s,g=fb(q*1.7+vec2(s,-t));float d=r+(g-.5)*.9;float m=smoothstep(.85,.15,d);c=mix(mix(C,O,min(1.,v.z*2.6)),K,smoothstep(.25,.95,v.z))*m;a=m*mix(.62,.34,v.z);
  }else if(v.x<2.5){float m=exp(-r*r*9.),e=exp(-r*r*40.);c=mix(O,C,e)*(m*.8+e);a=m*.25;}
  else{float m=exp(-r*r*3.2)*(1.-smoothstep(.75,1.,r)),g=fb(q*2.4+vec2(s,-uT*.8)),e=exp(-r*r*26.);c=mix(O,C,m)*m*(.18+.42*g)+C*e*.9;a=m*.10+e*.3;}
  gl_FragColor=vec4(c*vA,a*vA);}`;
let KD_ATES_N=null;
function kdAtesKume(){
 if(KD_ATES_N)return KD_ATES_N;const g=new THREE.BufferGeometry();for(const [k,c] of [['position',3],['aB',4],['aS',1],['aA',1]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(KD_ATES_TAVAN*c),c).setUsage(THREE.DynamicDrawUsage));
 const R=j=>({value:KD_KARA_RENK.ates.map(q=>new THREE.Color(q[j]))}),o=new THREE.Points(g,kdOnMalz({uT:{value:0},uPix:{value:1},uK:R(0),uO:R(1),uC:R(2)},KD_ATES_VS,KD_ATES_FS));o.name='kd_ates_kume';o.frustumCulled=false;o.renderOrder=9;o.visible=false;return KD_ATES_N={o,g,n:0}
}
function kdNokta(x,y,z,tur,kad,yas,toh,boy,alfa){const K=KD_ATES_N,i=K.n;if(i>=KD_ATES_TAVAN)return;const a=K.g.attributes;a.position.setXYZ(i,x,y,z);a.aB.setXYZW(i,tur,kad,yas,toh);a.aS.setX(i,boy);a.aA.setX(i,alfa);K.n++}

/* ---- Yörünge: sağ omuzdan yükselir, arkadan geçer, soldan bacağa iner, önden yeniden yükselir ---- */
function kdAtesYol(f,olcek,out){const r=KD_ATES.r*olcek;out.x=-r*Math.cos(f);out.y=KD_ATES.yukari*olcek*Math.sin(f);out.z=-KD_ATES.derin*olcek*Math.sin(f);return out}
const kdAtesV=[new THREE.Vector3(),new THREE.Vector3()],KD_ATES_IZ=30;
const KD_KARA_AKTOR=new Map();
function kdKaraDurum(actor){let d=KD_KARA_AKTOR.get(actor);if(!d){d={at:now,ates:null,kor:null};KD_KARA_AKTOR.set(actor,d)}return d}
function kdAtesTik(dt,actor,d,f){
 let a=d.ates;const clip=actor.an?.cur?.getClip()?.name;
 if(!a){const cag=clip==='kd_magic_ateshayalet'&&actor.an.cur.time<.5;a=d.ates={yas:cag?actor.an.cur.time/kdMagicTempo('mag'):9,faz:0,yon:face,iz:[],izT:0,son:1,tohum:Math.random(),pos:new THREE.Vector3(),bas:new THREE.Vector3(),kay:new THREE.Vector3(),dur:f.t};a.faz=0}
 a.lv=f?.lv||a.lv||1;a.yas+=dt;a.kapan=f?0:(a.kapan||0)+dt;if(a.kapan>.45){d.ates=null;return}
 const o=actor.obj.position,sc=KD_ATES_BOY,bin=mount?.90:0;let fy=face-a.yon;while(fy>Math.PI)fy-=6.28319;while(fy<-Math.PI)fy+=6.28319;a.yon+=Math.max(-3.2*dt,Math.min(3.2*dt,fy));
 // Adım sallantısı ve arazi kademesi topa geçmez.
 a.yy=a.yy===undefined||Math.abs(o.y-a.yy)>3?o.y:a.yy+(o.y-a.yy)*(1-Math.exp(-dt*11));
 const T=kdMagicTempo('mag'),birak=.75*T,gecis=.42,p=a.pos,q=kdAtesV[0];
 if(a.yas>birak)a.faz=(a.faz+dt*6.28319/KD_ATES.tur)%6.28319;
 kdAtesYol(a.faz,sc,q);const c=Math.cos(a.yon),s=Math.sin(a.yon);q.set(o.x+q.x*c+q.z*s,a.yy+KD_ATES.orta*sc+bin+q.y,o.z-q.x*s+q.z*c);
 let buy=1,av=0;
 if(a.yas<birak){const e=kdKaraPalm(actor);if(e){p.copy(e);p.y+=.13+.10*Math.min(1,a.yas/birak)}else p.copy(q);buy=Math.max(0,Math.min(1,(a.yas-.20)/(birak-.20)));buy=buy*buy*(3-2*buy);av=buy;a.kay.copy(p).sub(o)}
 else if(a.yas<birak+gecis){const u=(a.yas-birak)/gecis,e=u*u*(3-2*u);kdAtesV[1].copy(o).add(a.kay);p.copy(kdAtesV[1]).lerp(q,e);p.y+=Math.sin(u*Math.PI)*.22;const y=Math.sin(u*Math.PI)*.26;p.x+=-c*y;p.z+=s*y;av=Math.max(0,1-u*2.2)}
 else p.copy(q);
 // İz, bedene göre tutulur; koşarken top geride kalmaz, kuyruk kısa kalır.
 a.izT-=dt;if(a.izT<=0||!a.iz.length){a.izT=1/42;const h=a.iz.length>=KD_ATES_IZ?a.iz.pop():{r:new THREE.Vector3(),b:new THREE.Vector3(),t:0};h.r.copy(p).sub(o);h.b.copy(o);h.t=a.yas;a.iz.unshift(h)}
 const uzak=camera.position.distanceTo(o);if(uzak>60||!actor.obj.visible)return;
 const i=kdSkillRank(a.lv).index,az=uzak>30||VQ()<.6,son=(1-a.kapan/.45)*(f?Math.min(1,f.t/.5):1),ana=[.40,.47,.53,.58][i],tw=a.tohum;
 if(buy<=.01)return;kdAtesKume();
 // Avuçtaki büyük parıltı yalnız çağrı sırasında.
 if(av>.02){kdNokta(p.x,p.y,p.z,3,i,0,tw,(1.15+.38*i)*(.35+.65*av),av*(.70+.10*i));if(i>1)kdNokta(p.x,p.y+.05,p.z,3,i,0,tw+.4,(1.9+.35*i)*av,av*.40)}
 const kuy=az?4:[8,12,16,21][i],adim=az?3:1;
 for(let j=Math.min(kuy*adim,a.iz.length-1);j>0&&a.yas>birak*.9;j-=adim){const h=a.iz[j],y=(a.yas-h.t)/(kuy/42+.02);if(y>=1)continue;const w=(1-y);kdNokta(o.x+h.r.x+(h.b.x-o.x)*.32+Math.sin(j*2.1+now*9.)*.025*y,o.y+h.r.y+(h.b.y-o.y)*.32+.10*y,o.z+h.r.z+(h.b.z-o.z)*.32,1,i,y,tw+j*.13,ana*(.86*w+.16),son*(.95-.45*y))}
 if(!az)for(let j=0;j<[3,6,10,15][i];j++){const omr=.42+.25*((j*37)%10)/10,k=(now/omr+j*.618+tw)%1,yer=Math.min(a.iz.length-1,Math.floor(k*omr*42));if(yer<0)continue;const h=a.iz[yer],n1=Math.sin(j*12.9+Math.floor(now/omr+j*.618+tw)*7.3),n2=Math.cos(j*7.7+Math.floor(now/omr+j*.618+tw)*3.1);kdNokta(o.x+h.r.x+(h.b.x-o.x)*.4+n1*.20*k,o.y+h.r.y+.05+.22*k+.12*n2*k,o.z+h.r.z+(h.b.z-o.z)*.4+n2*.20*k,2,i,k,tw,.10*(1-k*.6),son*buy*(1-k))}
 kdNokta(p.x,p.y,p.z,3,i,0,tw,ana*(1.9+.12*Math.sin(now*11.+tw*9.)),son*buy*(.34+.05*i));
 kdNokta(p.x,p.y+.03,p.z,0,i,0,tw,ana*(1.55+.05*Math.sin(now*17.))*(.45+.55*buy)*(1+.35*av),son);
}
const KD_ATES_BOY=1;

/* ---- Karanlık Koruma: gerçek üç boyutlu kabuk. Arka yüz ışın ve parıltı, ön yüz ince gölge kenarı ---- */
const KD_KOR_TAVAN=64,KD_KOR_VS=`attribute vec4 aM,aQ,aH;varying vec2 vP;varying vec3 vN;varying vec4 vQ,vH;varying float vYaw;uniform float uArka;
 void main(){vec3 b=vec3(1.52,1.60,1.52)*aM.w;vec4 c=viewMatrix*vec4(aM.xyz,1.),m=viewMatrix*vec4(aM.xyz+position*b,1.);vP=(m.xy-c.xy)/vec2(b.x,b.y);vN=normalize(position);vQ=aQ;vH=aH;vYaw=atan(viewMatrix[0][2],viewMatrix[2][2]);gl_Position=projectionMatrix*m;
  // Arka yüz karakterin hemen arkasındaymış gibi derinlik alır: yamaç ve zemin ışınları bıçak gibi kesmez.
  if(uArka>.5){vec4 z=projectionMatrix*vec4(m.xy,c.z-.30+(m.z-c.z)*.10,1.);gl_Position.z=z.z/z.w*gl_Position.w;}}`;
const KD_KOR_ORT=`uniform float uT;uniform vec3 uK[4],uO[4],uC[4];varying vec2 vP;varying vec3 vN;varying vec4 vQ,vH;varying float vYaw;${KD_GURULTU}
 float dalga(){if(vH.w>1.)return 0.;float g=acos(clamp(dot(vN,normalize(vH.xyz)),-1.,1.));return exp(-pow((g-vH.w*2.1)/.20,2.))*(1.-vH.w)*(1.-smoothstep(1.2,2.4,g))+exp(-g*g*9.)*(1.-vH.w)*.7;}
 #define KD_SEC int k=int(vQ.x+.5);vec3 K=k==0?uK[0]:k==1?uK[1]:k==2?uK[2]:uK[3],O=k==0?uO[0]:k==1?uO[1]:k==2?uO[2]:uO[3],C=k==0?uC[0]:k==1?uC[1]:k==2?uC[2]:uC[3];float kd=vQ.x/3.,A=vQ.y,s=floor(vQ.z*997.+.5)*.0311;
`;
const KD_KOR_ARKA=KD_KOR_ORT+`void main(){KD_SEC float r=length(vP);vec2 u=vP/max(.001,r);
 vec2 yo=vec2(vYaw*2.1+s,-vYaw*1.3);float t=uT*.35;
 float isin=n(u*5.5+yo+t*.5),ince=n(u*15.-yo*1.7-t),nab=.90+.10*sin(uT*2.1+s);
 float duman=fb(vec2(vN.x*2.+s+t,vN.y*2.4-uT*.32)+vN.z*1.7);
 // Işınların boyu birbirini tutmaz; dış kenar hiçbir yerde çizgi olmaz.
 float boy=.60+.42*isin+.16*(duman-.5);float ic=smoothstep(boy,boy*.18,r);
 float huz=pow(isin,1.5)*1.35+.45*ince*isin;
 float mor=ic*(.22+.78*huz)*nab*mix(.74,1.12,kd);
 float parla=exp(-r*r*4.4)*(.16+.16*kd);
 float kara=smoothstep(.56,.80,n(u*11.+yo*1.4+vec2(t*.6,-t)))*smoothstep(.10,.40,r)*smoothstep(.98,.62,r)*mix(.22,.80,kd);
 float yan=.30+.70*u.x*u.x;
 float dis=exp(-pow((r-.79-.07*(duman-.5))/.105,2.))*smoothstep(.26,.66,duman+.12*yan)*yan*smoothstep(1.,.86,r)*mix(.40,1.,kd);
 vec3 c=mix(O,C,clamp(huz*.28+parla*1.3,0.,.75))*(mor*.95+parla)*(1.-dis*.7)*(1.-kara*.72)+K*(dis+kara)*.35;
 float w=dalga();c+=C*w*.9*smoothstep(1.,.7,r);float a=mor*.40+dis*.82+kara*.40;
 float son=smoothstep(1.,.88,r);gl_FragColor=vec4(c*A*son,min(.88,a)*A*son);}`;
const KD_KOR_ON=KD_KOR_ORT+`void main(){KD_SEC float r=length(vP);float t=uT;
 float ag=atan(vN.x,vN.z);float duman=fb(vec2(vN.x*2.3+s,vN.y*2.2-t*.40)+vN.z*2.);float son=smoothstep(1.,.84,r);
 // Önde yalnız kopuk gölge parçaları, ince şeritler ve kıvılcım: yüz, zırh ve asa açık kalır.
 float ken=smoothstep(.56,.80,r)*smoothstep(.50,.74,duman)*son;
 float ser=pow(max(0.,sin(vN.y*6.+vN.x*3.+t*1.3+duman*5.)),16.)*smoothstep(.38,.72,r)*son*step(.5,vQ.x)*(.22+.40*kd);
 vec2 g=vec2(ag*7.,vN.y*7.-t*.9),i=floor(g),f=fract(g)-.5;float z=h(i+s);float kiv=step(.90-.05*kd,z)*exp(-dot(f,f)*46.)*pow(.5+.5*sin(t*(3.+z*6.)+z*40.),4.)*son;
 float w=dalga()*son;vec3 c=K*ken*.25+O*ken*.14+mix(O,C,.4)*ser*.5+C*kiv*1.2+mix(O,C,.6)*w*1.2;
 gl_FragColor=vec4(c*A,min(.66,ken*mix(.22,.55,kd)+ser*.14+w*.22)*A);}`;
let KD_KOR_N=null;
function kdKorKume(){
 if(KD_KOR_N)return KD_KOR_N;const s=new THREE.SphereGeometry(1,30,20),g=new THREE.InstancedBufferGeometry();g.index=s.index;g.setAttribute('position',s.attributes.position);
 for(const k of ['aM','aQ','aH'])g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(KD_KOR_TAVAN*4),4).setUsage(THREE.DynamicDrawUsage));g.instanceCount=0;
 const R=j=>({value:KD_KARA_RENK.kor.map(q=>new THREE.Color(q[j]))}),u={uT:{value:0},uK:R(0),uO:R(1),uC:R(2)},M=(fs,side,ro)=>{const m=new THREE.Mesh(g,kdOnMalz({...u,uArka:{value:side===THREE.BackSide?1:0}},KD_KOR_VS,fs,{side}));m.frustumCulled=false;m.renderOrder=ro;m.visible=false;m.name='kd_koruma';return m};
 return KD_KOR_N={g,u,n:0,M:[M(KD_KOR_ARKA,THREE.BackSide,4),M(KD_KOR_ON,THREE.FrontSide,7)]}
}
function kdKorTik(dt,actor,d,f){
 let a=d.kor;if(!a){const cag=actor.an?.cur?.getClip()?.name==='kd_magic_runhalka'&&actor.an.cur.time<.5;a=d.kor={yas:cag?actor.an.cur.time/kdMagicTempo('mag'):9,tohum:Math.random(),guc:0,h:new THREE.Vector4(0,0,1,9)}}
 a.lv=f?.lv||a.lv||1;a.yas+=dt;a.h.w+=dt/.55;const ac=Math.max(0,Math.min(1,(a.yas-.50*kdMagicTempo('mag'))/.32)),hed=f?ac*Math.min(1,f.t/.6):0;a.guc=hed>a.guc?hed:Math.max(hed,a.guc-dt*2.4);if(!f&&a.guc<=0){d.kor=null;return}
 const o=actor.obj.position,uzak=camera.position.distanceTo(o);if(a.guc<=.01||uzak>70||!actor.obj.visible)return;const K=kdKorKume(),i=K.n;if(i>=KD_KOR_TAVAN)return;
 const e=a.guc,sc=(1.45-.45*e*(2-e))*(1+.012*Math.sin(now*1.9+a.tohum*9)),L=K.g.attributes;L.aM.setXYZW(i,o.x,o.y+1.02+(mount?.80:0),o.z,sc*(mount?1.18:1));L.aQ.setXYZW(i,kdSkillRank(a.lv).index,e,a.tohum,a.yas);L.aH.setXYZW(i,a.h.x,a.h.y,a.h.z,a.h.w);K.n++
}
// Darbenin geldiği yönde kısa dalgalanma; karşı ekrana da gider.
function kdKorumaDarbe(dx,dz){const k=KD_KARA_AKTOR.get(me)?.kor;if(!k)return;const l=Math.hypot(dx,dz)||1;k.h.set(dx/l,.12,dz/l,0)}
kdKorumaDarbe=kdWrap('kordarbe',kdKorumaDarbe);

/* Hasarın üçte biri SP'ye geçer; zarar düşüşü yalnız o bölüme uygulanır. Kalan üçte iki candan iner. */
function kdKorumaPay(d,source){
 const f=P.fx?.runHalka;if(P.cls!=='mag'||!(f?.t>0)||!(d>0)||dead)return d;const k=kdKorumaStats(f.lv),pay=d/3,bedel=pay*(1-k.v/100),oran=bedel>0?Math.min(1,P.mp/bedel):1;
 P.mp=Math.max(0,P.mp-bedel*oran);if(now-(kdKorumaPay.at||-9)>.22){kdKorumaPay.at=now;const s=source&&Number.isFinite(source.x)?source:null,a=face;kdKorumaDarbe(s?s.x-P.x:Math.sin(a),s?s.z-P.z:Math.cos(a))}
 if(oran<1)kdKorumaBitir('SP bitti, Karanlık Koruma dağıldı.');return d-pay*oran
}
function kdKorumaBitir(y){if(P.fx?.runHalka){delete P.fx.runHalka;calc();if(y)log(y,'#c39bff');renderHot()}}
function kdAtesBitir(y){if(P.fx?.atesHayalet){delete P.fx.atesHayalet;if(y)log(y,'#ffb27a');renderHot()}}

/* ---- Her karakter için kare işi (kendi oyuncun ve diğerleri) ve ortak çizim ---- */
kdTickRunHalka=function(dt){
 if(!me?.obj)return;const F=P.fx||{},ma=P.cls==='mag'&&!dead,k=ma&&F.runHalka?.t>0?F.runHalka:null,a=ma&&F.atesHayalet?.t>0?F.atesHayalet:null;if(!k&&!a&&!KD_KARA_AKTOR.has(me))return;
 const d=kdKaraDurum(me);d.at=now;if(k||d.kor)kdKorTik(dt,me,d,k);if(a||d.ates)kdAtesTik(dt,me,d,a);if(!d.kor&&!d.ates)KD_KARA_AKTOR.delete(me)
};
{const o=kdTickRunHalka;let ilk=true;const bosalt=()=>{if(KD_ATES_N)KD_ATES_N.n=0;if(KD_KOR_N)KD_KOR_N.n=0};
 const once=update;update=function(dt){bosalt();once(dt);if(PAUSED)return;
  for(const [c,d] of KD_KARA_AKTOR)if(now-d.at>.5||now<d.at)KD_KARA_AKTOR.delete(c);
  for(const f of KD_KARA_SAHTE){const d=kdKaraDurum(f);d.at=now;kdKorTik(dt,f,d,f.f);kdAtesTik(dt,f,d,f.f)}
  const A=KD_ATES_N,K=KD_KOR_N;
  if(A){A.o.visible=A.n>0;if(A.n){if(!A.o.parent)scene.add(A.o);A.g.setDrawRange(0,A.n);for(const k in A.g.attributes){const q=A.g.attributes[k];q.clearUpdateRanges();q.addUpdateRange(0,A.n*q.itemSize);q.needsUpdate=true}A.o.material.uniforms.uT.value=now%1000;A.o.material.uniforms.uPix.value=kdPix()}}
  if(K){for(const m of K.M){m.visible=K.n>0;if(K.n&&!m.parent)scene.add(m)}if(K.n){K.g.instanceCount=K.n;for(const k of ['aM','aQ','aH'])K.g.attributes[k].needsUpdate=true;K.u.uT.value=now%1000}}
  if(started&&P.cls==='mag')kdKaraYonet(dt)}}

/* ---- Süreli becerilerin işleyişi: SP tüketimi ve dört saniyede bir saldırı ---- */
function kdKaraYonet(dt){
 const F=P.fx||{},a=F.atesHayalet?.t>0?F.atesHayalet:null,k=F.runHalka?.t>0?F.runHalka:null;
 if(dead){if(a)kdAtesBitir();if(k)kdKorumaBitir();return}
 if(!a&&!k)return;const gider=(a?kdAtesStats(a.lv).sps:0)+(k?kdKorumaStats(k.lv).sps:0);if(!god)P.mp=Math.max(0,P.mp-gider*dt);
 if(P.mp<=0){if(a)kdAtesBitir('SP bitti, Ateş Hayaleti söndü.');if(k)kdKorumaBitir('SP bitti, Karanlık Koruma dağıldı.');return}
 if(a){a.vur=(a.vur??KD_ATES.bekle)-dt;if(a.vur<=0){const e=kdAtesHedef();if(e){a.vur=KD_ATES.bekle;kdAtesVur(a.lv,e)}else a.vur=.35}}
}
/* Uygun hedef: düelloda yalnız rakip. Başka oyuncu ve patron ancak kendin seçtiysen; Kor Taşı da öyle.
   Köylü, evcil hayvan ve grup üyesi zaten hedef listesinde değildir. */
function kdAtesHedef(){
 const uy=e=>kdAttackable(e)&&d2(e)<=KD_ATES.menzil+kdBodyRadius(e)&&losOk(P.x,P.z,e.x,e.z);
 if(kdDuel.id)return kdDuel.on&&!kdDuel.lost&&kdDuel.ent&&uy(kdDuel.ent)?kdDuel.ent:null;
 if(target&&uy(target))return target;let en=null,s=1e9;
 for(const e of ents){if(e.dead||e.kind!=='mob'||e.kdDuel||e.kdPvp||e.chief||e.passive&&e.guard)continue;const d=d2(e)-(e.state==='chase'?6:0);if(d<s&&d2(e)<=KD_ATES.menzil&&uy(e)){s=d;en=e}}return en
}
function kdAtesVur(lv,e){
 const top=KD_KARA_AKTOR.get(me)?.ates?.pos,x=top?.x??P.x,y=top?.y??P.y+1.4,z=top?.z??P.z,b=SPECS.mag_element.act.find(q=>q.id==='ateshayalet'),s={...b,name:b.n,lv,mult:b.mult*(1+.042*(lv-1))},d=Math.hypot(e.x-x,e.z-z),sure=Math.max(.14,d/19);
 kdKaraMermi('ates',lv,e,x,y,z,sure,0);playSnd('sk_ates_at',x,z,.34,.95+.1*Math.random());
 later(sure,()=>{if(e.dead||!kdAttackable(e)||dead||P.cls!=='mag')return;kdKaraPatla('ates',lv,e.x,kdGovdeY(e),e.z);playSnd('fire',e.x,e.z,.30,1.15);skHit.call({...s,id:'ateshayalet_mermi'},e,s.mult,{burn:s.burn})})
}
const kdGovdeY=e=>gY(e.x,e.z)+(e.kind==='stone'?1.7:Math.min(1.6,1.05*sizeOf(e)));

/* ---- Mermiler: tek çizimde çekirdek, dönen parçalar ve iz. Atılana dek avuçta toplanır ---- */
const KD_MER_N=34,KD_MER_TUR={ates:0,vur:1,hay:2,tas:3},KD_MER_BOY={ates:[.34,.40,.45,.50],vur:[.52,.64,.74,.86],hay:[.62,.72,.82,.92],tas:[.72,.84,.96,1.10]},KD_MER_KUY={ates:.16,vur:.20,hay:.34,tas:.30};
let KD_MER_GEO=null;
const KD_MER_VS=`attribute float aI;uniform vec3 uP,uQ;uniform float uPix,uU,uB,uKuy,uTur,uT,uYay,uTop,uKad;varying vec3 v;varying float vA;
 float hh(float x){return fract(sin(x*91.7)*43758.5);}
 void main(){float j=aI,sd=hh(j+1.7);vec3 d=uQ-uP;float L=max(.01,length(d));vec3 ile=d/L,yan=normalize(vec3(-ile.z,.0001,ile.x)),yuk=vec3(0.,1.,0.);
  float g=j<.5?0.:(j-.5)/${(KD_MER_N-1).toFixed(1)};float par=step(${(KD_MER_N-9).toFixed(1)},j);float gec=par>.5?0.:g*uKuy*1.3*min(1.,uU*6.);float u=max(0.,uU-gec);
  vec3 p=mix(uP,uQ,u)+yuk*sin(3.1416*u)*uYay;float r=0.,bo=j<.5?uB:uB*(.62-.44*smoothstep(0.,.8,g)),al=j<.5?1.:(1.-smoothstep(.15,.80,g))*smoothstep(0.,.10,g)*.42*min(1.,uU*8.);
  if(uTur>1.5&&uTur<2.5&&j>.5&&par<.5){float ser=mod(j,3.)*2.094;p+=(yan*sin(ser+u*11.+uT*5.)+yuk*cos(ser+u*9.+uT*4.))*.26*uB*g*3.*step(.01,uU);}
  if(uTur>2.5&&j>.5&&par<.5)p+=(yan*sin(j*2.4+uT*9.)+yuk*cos(j*2.4+uT*9.))*.09*uB*step(.01,uU);
  if(par>.5){float q=j-${(KD_MER_N-9).toFixed(1)};float a=q*.698+uT*(uTur>2.5?8.:5.);r=uB*(uTop>.5?.95-.35*fract(uT*1.6+sd):.62);p+=(yan*cos(a)+yuk*sin(a)*.8+ile*sin(a*1.3+q)*.4)*r;bo=uB*.20*(.6+.8*sd);al=step(q,1.5+uKad*2.4)*.95;g=.9;}
  vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(bo*1.30*uPix/max(.5,-m.z),1.,900.);v=vec3(j<.5?0.:par>.5?2.:1.,g,sd);vA=al;}`;
const KD_MER_FS=`uniform float uT,uTur,uA,uKad;uniform vec3 uK,uO,uC;varying vec3 v;varying float vA;${KD_GURULTU}
 void main(){vec2 q=gl_PointCoord*2.-1.;q.y=-q.y;float r=length(q);if(r>1.)discard;float a=atan(q.y,q.x),kn=1.-smoothstep(.82,1.,r);vec3 c=vec3(0.);float al=0.;vec2 yo=q/max(.001,r);
  if(v.x<.5){float g=fb(q*2.6+vec2(uT*1.7,-uT*2.4));
   if(uTur<.5){float d=length(q)+(g-.5)*.6;float o=smoothstep(.8,.3,d),e=smoothstep(.4,.05,d);c=mix(mix(uK,uO,o),uC,e)*o;al=o*.8;}
   else if(uTur<1.5){float d=r+(g-.5)*.34;float cek=smoothstep(.52,.16,d),dis=smoothstep(.92,.50,d);float is=pow(n(yo*5.+uT*3.),3.)*1.8*smoothstep(.95,.35,r);c=uK*dis*.9+uO*(dis-cek*.4)*.55+uO*is*.8+mix(uO,uC,.75)*cek*(.55+.7*g)+uC*exp(-r*r*36.)*(.5+.35*uKad/3.);al=max(dis*.80,cek);}
   else if(uTur<2.5){vec2 z=q;z.y*=.88;float d=length(z)+(fb(vec2(q.x*2.4,q.y*1.8-uT*2.2))-.5)*.55;float g2=smoothstep(.80,.22,d);float goz=exp(-dot((q-vec2(.20,.07))*vec2(5.2,7.),(q-vec2(.20,.07))*vec2(5.2,7.)))+exp(-dot((q-vec2(-.20,.07))*vec2(5.2,7.),(q-vec2(-.20,.07))*vec2(5.2,7.)))+exp(-dot((q-vec2(0.,-.26))*vec2(7.,4.2),(q-vec2(0.,-.26))*vec2(7.,4.2)))*.8;c=mix(uO,uC,g2*.75)*g2*(.55+.6*g)*(1.-min(1.,goz)*.92)+uC*exp(-pow((d-.62)*9.,2.))*.35;al=g2*.62+min(1.,goz)*g2*.35;}
   else{float don=uT*5.;vec2 w=vec2(cos(don)*q.x-sin(don)*q.y,sin(don)*q.x+cos(don)*q.y);float aa=atan(w.y,w.x);float cek=smoothstep(.40,.27,r);float h1=exp(-pow((r-.42)*17.,2.)),h2=exp(-pow((r-.60-.03*sin(aa*3.))*24.,2.))*step(.5,uKad),h3=exp(-pow((r-.76)*26.,2.))*step(1.5,uKad)*step(.35,fract(aa*1.9099));float cent=exp(-pow((r-.50)*13.,2.))*step(.5,fract(aa*2.8648+.2));float is=pow(n(yo*7.-uT*2.),4.)*2.6*smoothstep(.98,.42,r)*step(.4,r);
    c=uO*(h1*1.2+h2*.8+h3*.8+cent*.5+is*(.35+.25*uKad))+uC*(h1*.65+h2*.35)+uO*.30*exp(-r*r*4.)*(1.-cek)+mix(uK,uO,.35)*cek*g*.5;al=max(cek*.95,clamp(h1+h2*.7+h3*.6+is*.4,0.,1.)*.8);}
  }else if(v.x<1.5){float d=r+(fb(q*1.8+vec2(v.z*9.,-uT*2.))-.5)*.8,m=smoothstep(.85,.15,d);c=mix(uC,mix(uO,uK,v.y),min(1.,v.y*2.2))*m*.75;al=m*(uTur>.5?.42:.30)*(1.-v.y*.5);}
  else{float m=exp(-r*r*7.),e=exp(-r*r*44.);c=mix(uO,uC,e)*(m*.8+e);al=m*.3;}
  gl_FragColor=vec4(min(c,vec3(1.25))*kn*vA*uA,al*kn*vA*uA);}`;
function kdKaraMermi(tur,lv,hedef,x,y,z,sure,bek){
 if(![x,y,z,sure,bek].every(Number.isFinite)||!hedef||!Number.isFinite(hedef.x))return;
 if(!KD_MER_GEO){KD_MER_GEO=new THREE.BufferGeometry();KD_MER_GEO.setAttribute('position',new THREE.BufferAttribute(new Float32Array(KD_MER_N*3),3));KD_MER_GEO.setAttribute('aI',new THREE.BufferAttribute(Float32Array.from({length:KD_MER_N},(_,i)=>i),1))}
 const i=kdSkillRank(lv||1).index,q=kdKaraRenk(tur,lv),U=x=>({value:x}),V=x=>U(new THREE.Color(x)),boy=KD_MER_BOY[tur][i],actor=me,A=new THREE.Vector3(x,y,z),B=new THREE.Vector3(),kac=.16,top=bek+sure+kac;let at=false;
 const m=new THREE.Points(KD_MER_GEO,kdOnMalz({uAge:U(0),uP:U(A),uQ:U(B),uPix:U(kdPix()),uU:U(0),uB:U(boy),uKuy:U(KD_MER_KUY[tur]),uTur:U(KD_MER_TUR[tur]),uT:U(0),uYay:U(tur==='ates'?.55:tur==='hay'?.18:.06),uTop:U(1),uKad:U(i),uA:U(1),uK:V(q[0]),uO:V(q[1]),uC:V(q[2])},KD_MER_VS,KD_MER_FS));m.frustumCulled=false;m.renderOrder=8;m.name='kd_kara_'+tur;const s0=Math.random()*20;
 const yap=(o,k)=>{const t=k*top,u=o.material.uniforms;u.uT.value=s0+t;
  if(t<bek){const e=kdKaraPalm(actor);if(e)A.copy(e);const g=Math.max(0,t-.06)/Math.max(.05,bek-.06),w=g*g*(3-2*g);u.uB.value=boy*(.10+.72*w);u.uU.value=0;u.uA.value=Math.min(1,g*3);B.set(hedef.x,A.y,hedef.z);return}
  if(!at){at=true;u.uTop.value=0;const e=bek>0&&kdKaraPalm(actor);if(e)A.copy(e)}
  B.set(hedef.x,kdMerY(hedef),hedef.z);const f=(t-bek)/sure;u.uU.value=Math.min(1,f);u.uB.value=boy;u.uA.value=f>1?Math.max(0,1-(t-bek-sure)/kac):1};
 kdFxAdd(m,top,false,yap,{priority:tur==='ates'?1:2});yap(m,0)
}
const kdMerY=e=>{try{return kdGovdeY(e)}catch(_){return gY(e.x,e.z)+1.05}};
kdKaraMermi=kdWrap('kmermi',kdKaraMermi);

/* ---- Karanlık ışın patlaması: merkezden dışa siyah ve renkli çizgiler ---- */
const KD_ISIN_FS=`varying vec2 vUv;uniform float uAge,uSeed,uKad;uniform vec3 uK,uO,uC;${KD_GURULTU}
 void main(){vec2 q=vUv*2.-1.;float r=length(q);if(r>1.)discard;vec2 u=q/max(.001,r);float k=uAge,e=1.-pow(1.-k,3.);float a=n(u*5.+uSeed)*n(u*13.-uSeed),kar=smoothstep(.36,.52,n(u*9.+uSeed*2.)*1.05*(.7+.3*n(u*23.)));
  float bas=smoothstep(e*.55-.12,e*.55+.05,r),uc=1.-smoothstep(e*.80,e*1.02,r);float cz=bas*uc;float son=1.-smoothstep(.35,1.,k);
  float hal=exp(-pow((r-e*.86)/(.05+.05*k),2.))*.6;float mer=exp(-r*r*(10.+30.*k))*(1.-k);
  vec3 c=uO*a*cz*(1.5+.5*uKad)+uC*mer*1.3+uO*mer+mix(uO,uC,.3)*hal*(.4+.6*n(u*8.+uSeed));float al=kar*cz*(.40+.14*uKad)+mer*.5+hal*.25;gl_FragColor=vec4(c*son,min(.92,al)*son);}`;
function kdIsinFx(tur,lv,x,y,z,boy,om,gec=0){const q=kdKaraRenk(tur,lv),i=kdSkillRank(lv||1).index,o=new THREE.Mesh(KD_KARE_GEO,kdOnMalz({uAge:{value:0},uSeed:{value:Math.random()*40},uKad:{value:i},uK:{value:new THREE.Color(q[0])},uO:{value:new THREE.Color(q[1])},uC:{value:new THREE.Color(q[2])}},KD_FX_VS,KD_ISIN_FS,{side:THREE.DoubleSide}));o.position.set(x,y,z);o.scale.setScalar(boy);o.frustumCulled=false;o.renderOrder=6;kdFxAdd(o,om,false,o=>o.quaternion.copy(camera.quaternion),{priority:2,delay:gec})}
// Temas patlaması
function kdKaraPatla(tur,lv,x,y,z){
 const i=kdSkillRank(lv||1).index,k=kdSavasK(lv),q=kdKaraRenk(tur,lv),yer=gY(x,z);
 if(tur==='ates'){kdYildizFx(q[1],x,y,z,1.0+.22*i,.24);kdFisFx([q[0],q[2]],x,y,z,Math.round(12*k.adet)+5,.9+.25*i,.42);return}
 if(tur==='vur'){kdIsinFx('vur',lv,x,y,z,1.9+.55*i,.40);kdYildizFx(q[1],x,y,z,1.2+.35*i,.22);kdFisFx([q[1],q[2]],x,y,z,Math.round(20*k.adet),1.1+.35*i,.48);if(i>1)kdYerDalga([q[0],q[1]],x,z,1.5+.3*i,.62,.6,0,0);return}
 if(tur==='hay'){kdIsinFx('hay',lv,x,y,z,2.1+.5*i,.55);kdYildizFx(q[1],x,y,z,1.3+.3*i,.26);kdFisFx([q[1],q[2]],x,y,z,Math.round(24*k.adet),1.4+.3*i,.72);if(i>0)kdYerDalga([q[0],q[1]],x,z,1.7+.35*i,.58,.8,0,.5);return}
 // Karanlık Taş
 kdIsinFx('tas',lv,x,y,z,2.8+.75*i,.62);kdYildizFx(q[2],x,y,z,2.0+.55*i,.32);kdYerDalga([q[0],q[1]],x,z,2.1+.5*i,.85*k.guc,.80+.06*i,0,.8+.1*i);
 if(i>0)kdYerDalga([q[0],q[1]],x,z,2.9+.6*i,.48*k.guc,.95,.10,0);if(i>1)kdIsinFx('tas',lv,x,y,z,3.6+.6*i,.55,.08);
 kdFisFx([q[1],q[2]],x,y,z,Math.round(42*k.adet),1.7+.5*i,.75);kdTozFx(x,yer,z,7+3*i,1.3+.25*i,.8);decal(x,z,TX.crack,0x20242a,3+.4*i,1.6,.6);lightBurst(x,y,z,q[1],8+4*i,.28);
}
kdKaraPatla=kdWrap('kpatla',kdKaraPatla);

/* ---- Alev Vuruşu: ayak dibinden çevreye yayılan alev halkası ---- */
const KD_CEM_VS='attribute vec4 aK;uniform float uAge,uPix,uR;varying vec3 v;void main(){float t=clamp((uAge-aK.z*.16)/(1.-.16),0.,1.),e=1.-pow(1.-t,2.6);float r=uR*(.16+.80*e)*(.90+.13*aK.w);vec3 p=vec3(sin(aK.x)*r,position.y+aK.y*sin(3.1416*min(1.,t*1.15))*.95+.10,cos(aK.x)*r);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp((1.05+.75*aK.w)*(1.-.40*t)*uPix/max(.6,-m.z),1.,600.);v=vec3(t,aK.w,step(.0001,t));}';
const KD_CEM_FS=`uniform float uAge,uKad;uniform vec3 uK,uO,uC;varying vec3 v;${KD_GURULTU}void main(){vec2 q=gl_PointCoord*2.-1.;q.y=-q.y;float r=length(q);if(r>1.||v.z<.5)discard;float s=v.y*37.;vec2 p=q;p.y+=.22;float g=fb(vec2(p.x*2.2+s,p.y*1.6-uAge*6.));float d=length(p*vec2(1.75,p.y>0.?.86:1.25))+(g-.48)*1.05;float o=smoothstep(.92,.28,d),e=smoothstep(.46,.02,d+v.x*.30);float son=1.-smoothstep(.45,1.,v.x);vec3 c=mix(mix(uK,uO,o),uC,e*(.6+.13*uKad))*o;gl_FragColor=vec4(c*son*.82,o*.50*son)*(1.-smoothstep(.86,1.,r));}`;
function kdAlevHalka(lv,x,z,R,n,om,gec=0,ust=1){const q=kdKaraRenk('ates',lv);n=Math.round(n*(VQ()<.6?.55:1));const Y=[],K=[];for(let i=0;i<n;i++){const a=i/n*6.28319+Math.random()*.3,w=Math.random();Y.push(0,gY(x+Math.sin(a)*R*.7,z+Math.cos(a)*R*.7)-gY(x,z),0);K.push(a,ust*(.35+.9*Math.random()),Math.random(),w)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Y,3));g.setAttribute('aK',new THREE.Float32BufferAttribute(K,4));const U=x=>({value:x}),V=x=>U(new THREE.Color(x)),o=new THREE.Points(g,kdOnMalz({uAge:U(0),uPix:U(kdPix()),uR:U(R),uKad:U(kdSkillRank(lv||1).index),uK:V(q[0]),uO:V(q[1]),uC:V(q[2])},KD_CEM_VS,KD_CEM_FS));o.position.set(x,gY(x,z),z);o.frustumCulled=false;o.renderOrder=6;kdFxAdd(o,om,true,null,{priority:2,delay:gec})}
// Kesintisiz alev duvarı: araziye oturan, dışa doğru yatan, dilleri birbirine karışan tek yüzey.
const KD_DUVAR_VS='attribute float aY;uniform float uAge,uR,uH;varying vec3 v;void main(){float e=1.-pow(1.-uAge,2.5),r=uR*(.14+.84*e);float y=uv.y;vec3 p=vec3(position.x*(r+y*uH*.30),aY*(r/uR)+y*uH*(.45+.75*sin(3.1416*min(1.,uAge*1.2+.12)))-.06,position.z*(r+y*uH*.30));v=vec3(position.x,position.z,y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}';
const KD_DUVAR_FS=`uniform float uAge,uKad,uSeed;uniform vec3 uK,uO,uC;varying vec3 v;${KD_GURULTU}void main(){vec2 u=normalize(v.xy);float y=v.z,t=uAge*5.;float g=n(u*4.2+vec2(uSeed,y*1.7-t))*.5+n(u*9.5+vec2(-uSeed,y*3.1-t*1.5))*.32+n(u*21.+vec2(uSeed*2.,y*5.-t*2.1))*.18;float boy=.30+1.15*g*g*1.5;float d=y/boy;float al=smoothstep(1.,.45,d)*smoothstep(0.,.13,y);float ic=smoothstep(.62,.05,d+(.5-g)*.7);float son=smoothstep(0.,.05,uAge)*(1.-smoothstep(.42,1.,uAge));vec3 c=mix(mix(uK,uO,smoothstep(.95,.35,d)),uC,ic*(.48+.08*uKad))*al;c+=uC*pow(g,6.)*al*uKad*.3;gl_FragColor=vec4(c*son*.92,al*.62*son);}`;
function kdAlevDuvar(lv,x,z,R,H,om,gec=0){const q=kdKaraRenk('ates',lv),N=VQ()<.6?36:64,P3=[],U=[],Y=[],I=[],y0=gY(x,z);for(let i=0;i<=N;i++){const a=i/N*6.283185,X=Math.sin(a),Z=Math.cos(a),h=gY(x+X*R*.9,z+Z*R*.9)-y0;for(const k of [0,.34,.68,1]){P3.push(X,0,Z);U.push(i/N,k);Y.push(h)}if(i<N)for(let k=0;k<3;k++){const j=i*4+k;I.push(j,j+4,j+1,j+1,j+4,j+5)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P3,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('aY',new THREE.Float32BufferAttribute(Y,1));g.setIndex(I);const F=v=>({value:v}),V=c=>F(new THREE.Color(c)),o=new THREE.Mesh(g,kdOnMalz({uAge:F(0),uR:F(R),uH:F(H),uKad:F(kdSkillRank(lv||1).index),uSeed:F(Math.random()*30),uK:V(q[0]),uO:V(q[1]),uC:V(q[2])},KD_DUVAR_VS,KD_DUVAR_FS,{side:THREE.DoubleSide}));o.position.set(x,y0,z);o.frustumCulled=false;o.renderOrder=6;kdFxAdd(o,om,true,null,{priority:2,delay:gec})}
function kdAlevPatla(lv,x,z,R){
 const i=kdSkillRank(lv||1).index,k=kdSavasK(lv),q=kdKaraRenk('ates',lv),y=gY(x,z);
 kdYerDalga([q[0],q[1]],x,z,R*1.10,.92*k.guc,.75+.06*i,0,.7+.15*i);kdAlevDuvar(lv,x,z,R,1.15+.28*i,.74+.07*i);kdAlevHalka(lv,x,z,R*.94,[12,18,26,34][i],.72+.07*i,.02,.7+.12*i);kdYildizFx(q[1],x,y+.35,z,1.8+.6*i,.28);
 if(i>1){kdAlevDuvar(lv,x,z,R*.66,1.5+.25*(i-2),.80,.12);kdFisFx([q[0],q[2]],x,y+.3,z,Math.round(40*k.adet),R*.62,.8)}else kdFisFx([q[0],q[2]],x,y+.3,z,14+10*i,R*.5,.6);
 if(i===3)kdYerDalga([0x8c1a04,0xffe08a],x,z,R*1.35,.60,.95,.14,0);
 kdTozFx(x,y,z,8+3*i,R*.6,.85);decal(x,z,TX.crack,0x2a1208,R*1.25,1.5,.55);lightBurst(x,y+.8,z,0xff7a2a,9+5*i,.30);
}
kdAlevPatla=kdWrap('kalev',kdAlevPatla);

/* ---- Yavaşlayan hedefin ayağında karanlık bağ ---- */
const KD_BAG_FS=`varying vec2 vUv;uniform float uAge,uT;uniform vec3 uK,uO,uC;${KD_GURULTU}void main(){vec2 q=vUv*2.-1.;float r=length(q);if(r>1.)discard;float a=atan(q.y,q.x),k=uAge;float sp=sin(a*3.+r*9.-k*16.),t=exp(-pow(sp*1.5,2.)*3.)*smoothstep(.20,.42,r)*smoothstep(1.,.72,r);float hz=n(vec2(cos(a),sin(a))*4.+k*3.);float hal=exp(-pow((r-.70)*13.,2.))*(.5+.7*hz);float son=smoothstep(0.,.06,k)*(1.-smoothstep(.75,1.,k));gl_FragColor=vec4((uO*(t*.9+hal)+uC*t*t*.4)*son,(smoothstep(.95,.3,r)*.45+t*.35)*son);}`;
function kdBagFx(lv,x,z,r,om){const q=kdKaraRenk('hay',lv),g=new THREE.PlaneGeometry(2,2,6,6);g.rotateX(-Math.PI/2);{const p=g.attributes.position,y0=gY(x,z);for(let i=0;i<p.count;i++)p.setY(i,gY(x+p.getX(i)*r,z+p.getZ(i)*r)-y0+.09)}const V=c=>({value:new THREE.Color(c)}),o=new THREE.Mesh(g,kdOnMalz({uAge:{value:0},uT:{value:0},uK:V(q[0]),uO:V(q[1]),uC:V(q[2])},KD_FX_VS,KD_BAG_FS,{side:THREE.DoubleSide}));o.position.set(x,gY(x,z),z);o.scale.set(r,1,r);o.renderOrder=4;kdFxAdd(o,om,true,null,{priority:1})}
kdBagFx=kdWrap('kbag',kdBagFx);

/* ---- Toplanma: her becerinin hazırlığı; cast çağrısıyla karşı ekranda da oynar ---- */
function kdKaraTopla(s){
 const lv=s.lv||1,i=kdSkillRank(lv).index,k=kdSavasK(lv),a=me,avuc=o=>{const e=kdKaraPalm(a);if(e)o.position.copy(e)},T=kdMagicTempo('mag'),e=kdKaraPalm(a)||new THREE.Vector3(P.x,P.y+1.4,P.z);
 if(s.id==='ateshayalet'){const q=kdKaraRenk('ates',lv);kdCekFx([q[1],q[2]],e.x,e.y+.8,e.z,Math.round(30*k.adet)+8,.75+.12*i,.52,.16,avuc);
  later(.75*T,()=>{const p=KD_KARA_AKTOR.get(a)?.ates?.pos||kdKaraPalm(a);if(!p||dead)return;kdYildizFx(q[1],p.x,p.y,p.z,1.5+.55*i,.30);kdFisFx([q[0],q[2]],p.x,p.y,p.z,Math.round(26*k.adet)+6,.9+.30*i,.55);if(i>1)kdYerDalga([q[0],q[1]],P.x,P.z,1.6+.3*i,.55,.7,0,.35);lightBurst(p.x,p.y,p.z,0xffa040,6+3*i,.25)});return}
 if(s.id==='runhalka'){const q=kdKaraRenk('kor',lv);kdYerDalga([q[0],q[1]],P.x,P.z,1.15+.15*i,.55*k.guc,.60,0,1.1);kdCekFx([q[1],q[2]],P.x,P.y+1.1,P.z,Math.round(26*k.adet)+6,1.3,.44,.06);
  later(.52*T,()=>{if(dead)return;const y=P.y+1.05;kdIsinFx('kor',lv,P.x,y,P.z,3.2+.7*i,.62);kdYerDalga([q[0],q[1]],P.x,P.z,1.9+.45*i,.80*k.guc,.85,0,1.0+.15*i);kdFisFx([q[1],q[2]],P.x,y,P.z,Math.round(30*k.adet)+6,1.6+.35*i,.75);if(i>1)kdYerDalga([q[0],q[1]],P.x,P.z,2.6+.55*i,.55,1.0,.12,0);if(i===3)for(let n=0;n<5;n++){const h=n*1.257+.4;kdSutun(0xa040f0,P.x+Math.sin(h)*1.25,P.z+Math.cos(h)*1.25,.8,2.2+.3*(n%2),.55,.02*n)}lightBurst(P.x,y,P.z,q[1],6+3*i,.28)});return}
 if(s.id==='alevdarbe'){const q=kdKaraRenk('ates',lv);kdCekFx([q[1],q[2]],P.x,P.y+.35,P.z,Math.round(30*k.adet)+8,1.5+.15*i,.40,.02);return}
 const tur={karakure:'tas',buzmizrak:'hay',golgepence:'vur'}[s.id],q=kdKaraRenk(tur,lv);kdCekFx([q[1],q[2]],e.x,e.y,e.z,Math.round((tur==='vur'?14:28)*k.adet)+5,tur==='tas'?1.1+.12*i:.65,Math.max(.18,kdMagicRelease(s)-.04),.02,avuc);
 if(tur==='tas'){kdIsinFx('tas',lv,e.x,e.y,e.z,.75+.16*i,.46,.16);if(i>0)kdYerDalga([q[0],q[1]],P.x,P.z,1.2+.25*i,.45,.6,.1,.4)}
}

/* ---- Kullanım ---- */
function kdKaraAt(s,t,tur,hiz,vur){
 const bek=kdMagicRelease(s),d=Math.max(.5,Math.hypot(t.x-P.x,t.z-P.z)-.5),sure=d/hiz,e=kdKaraPalm(me)||new THREE.Vector3(P.x,P.y+1.3,P.z),ben=me;kdKaraMermi(tur,s.lv,t,e.x,e.y,e.z,sure,bek);
 later(bek+sure,()=>{if(t.dead||me!==ben||Math.hypot(t.x-P.x,t.z-P.z)>28)return;kdKaraPatla(tur,s.lv,t.x,kdGovdeY(t),t.z);vur()})
}
function kdKaraVurus(s,t){kdKaraAt(s,t,'vur',30,()=>{playSnd('sk_vurus_v',t.x,t.z,.42,1);kdImpactKick('hit');skHit.call(s,t,s.mult)})}
function kdHayaletVurus(s,t){kdKaraAt(s,t,'hay',17,()=>{playSnd('sk_hayalet_v',t.x,t.z,.42,1);kdImpactKick(kdSkillRank(s.lv).shake);const yav=Math.random()*100<s.sans;if(yav&&t.kind!=='stone'){kdBagFx(s.lv,t.x,t.z,Math.max(.8,kdBodyRadius(t)*1.9),2.2);pop(t.x,gY(t.x,t.z)+2.2*sizeOf(t),t.z,'Yavaşladı','sk')}skHit.call(s,t,s.mult,yav?{slow:s.slow,slowT:s.slowT}:{})})}
function kdKaranlikTas(s,t){const ben=me;later(kdMagicRelease(s),()=>{if(me===ben&&!dead)playSnd('swing',P.x,P.z,.55,.8)});
 kdKaraAt(s,t,'tas',24,()=>{playSnd('sk_tas_v',t.x,t.z,.60,1);kdImpactKick(kdSkillRank(s.lv).shake);if(me?.an.cur)me.an.kdContactPause={action:me.an.cur,spin:true,hold:.045,debt:.045,rate:.16};skHit.call(s,t,s.mult)})}
function kdAlevVurus(s){const ben=me;later(kdMagicRelease(s),()=>{if(dead||me!==ben)return;const x=P.x,z=P.z;kdAlevPatla(s.lv,x,z,s.radius);playSnd('sk_alev_v',x,z,.58,1);kdImpactKick(kdSkillRank(s.lv).shake);for(const e of inR(x,z,s.radius))if(kdAttackable(e)&&losOk(x,z,e.x,e.z))skHit.call(s,e,s.mult,{burn:s.burn})})}
function kdSureli(s,i,ad,ver,yazi){
 if(P.fx?.[ad]?.t>0){log(s.n+' zaten etkin.','#b9a98a');return}
 P.mp-=s.mp;cds[i]=s.cd;ATK.on=false;kdSkillCastVfx(s);if(me)castT=me.an.lock;P.fx=P.fx||{};P.fx[ad]=ver;calc();
 later(ad==='atesHayalet'?.34:.12,()=>{if(!dead)kdNida(false,.17,'sessiz')});if(ad==='runHalka')later(.40,()=>{if(!dead&&P.opt?.nida!==false)kdNida(true,.20)});kdYetenekSes(s);
 log(yazi,'#c9a2ff');renderHot();refreshWins();save()
}
kdRunHalka=function(s,i){kdSureli(s,i,'runHalka',{v:s.v,t:s.dur,cls:'mag',lv:s.lv,col:0x9a4cf0},s.n+': savunma +'+s.def+' · hasarın üçte biri SP\'den, %'+s.v+' azalarak · '+s.dur+' sn')};
function kdAtesHayaleti(s,i){kdSureli(s,i,'atesHayalet',{v:s.mult,t:s.dur,cls:'mag',lv:s.lv,col:0xff8a30,vur:1.6},s.n+': her 4 saniyede bir saldırır · '+s.dur+' sn')}

/* ---- Yükleme ekranında derlenecek örnekler ---- */
{const o=kdSavasIsit;kdSavasIsit=function(){const L=o(),ek=new Set(KD_SPELL_FX),x=P?.x??camera.position.x,z=P?.z??camera.position.z,y=gY(x,z),h={x,z};
 kdAtesKume();KD_ATES_N.n=0;kdNokta(x,y,z,0,0,0,0,.1,.01);KD_ATES_N.g.setDrawRange(0,1);const kk=kdKorKume();kk.g.instanceCount=1;
 for(const m of [KD_ATES_N.o,...kk.M]){const c=m.clone();c.geometry=m.geometry;c.visible=true;c.frustumCulled=false;c.kdPaylas=true;L.push(c)}
 kdKaraMermi('vur',1,h,x,y,z,.1,0);kdIsinFx('vur',1,x,y,z,.1,.1);kdAlevHalka(1,x,z,.2,3,.1);kdAlevDuvar(1,x,z,.2,.1,.1);kdBagFx(1,x,z,.1,.1);
 for(let i=KD_SPELL_FX.length-1;i>=0;i--){const f=KD_SPELL_FX[i];if(ek.has(f))continue;KD_SPELL_FX.splice(i,1);scene.remove(f.obj);f.obj.visible=true;f.obj.frustumCulled=false;if(!f.own)f.obj.kdPaylas=true;L.push(f.obj)}
 return L}}
// sınama: yükü ölçmek için çevreye n büyücülük efekt koyar (yalnız geliştirme)
const KD_KARA_SAHTE=[];
window.__kara={kalabalik:(n,lv=34)=>{KD_KARA_SAHTE.length=0;for(let i=0;i<n;i++){const a=i*2.4,r=2.2+1.35*Math.sqrt(i),x=P.x+Math.sin(a)*r,z=P.z+Math.cos(a)*r;KD_KARA_SAHTE.push({obj:{position:new THREE.Vector3(x,gY(x,z),z),visible:true},f:{t:99,lv}})}},yol:kdAtesYol,durum:()=>KD_KARA_AKTOR.get(me),aktor:KD_KARA_AKTOR,hedef:()=>kdAtesHedef(),pay:kdKorumaPay,kume:()=>[KD_ATES_N,KD_KOR_N]};
