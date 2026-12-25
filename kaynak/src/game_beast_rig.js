// Dört ayaklı iskeleti (kdRigBeast): ölçüler modelin kendisinden alınır (ayak, bel, sırt, diz yeri).
// Kafatası tek kemiğe bağlıdır; göz, burun, boynuz ve kulak esnemez. Karın bacaklardan etkilenmez.
// Ayaklar iki kemikli çözümle yere basar. opts.head / opts.neck: kafatası ve boyun kökü [z,y].
function kdRigBeast(g,opts={}){
 const {geo,mat,box}=kdMeshyGeometry(g,opts.yaw||0),P=geo.attributes.position,N=P.count,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),clamp=THREE.MathUtils.clamp,smooth=(a,b,v)=>THREE.MathUtils.smoothstep(v,a,b);
 const X=i=>P.getX(i),Y=i=>P.getY(i),Z=i=>P.getZ(i),pct=(a,q)=>{a.sort((x,y)=>x-y);return a[Math.min(a.length-1,Math.max(0,Math.floor(a.length*q)))]};
 // --- ölçüm
 let fz=-9,bz=9;for(let i=0;i<N;i++)if(Y(i)<(opts.low||.05)){fz=Math.max(fz,Z(i));bz=Math.min(bz,Z(i))}
 const mid=(fz+bz)/2,feet=[];
 for(const front of [1,0]){const q=[];for(let i=0;i<N;i++)if(Y(i)<(opts.low||.06)&&(Z(i)>mid)===!!front)q.push(i);const mx=(Math.max(...q.map(X))+Math.min(...q.map(X)))/2;
  for(const s of [-1,1]){const k=q.filter(i=>(X(i)-mx)*s>0),m=v=>k.reduce((a,i)=>a+v(i),0)/Math.max(1,k.length);feet.push({front:!!front,s,mx,x:m(X),z:m(Z)})}}
 const slab=[];for(let i=0;i<N;i++)if(Y(i)>.22&&Math.abs(X(i))<.07&&Math.abs(Z(i)-mid)<(fz-bz)*.16)slab.push(Y(i));
 const belly=opts.belly??pct([...slab],.04),back=opts.back??pct([...slab],.985),bodyH=back-belly;
 const halfX=pct(Array.from({length:N},(_,i)=>i).filter(i=>Math.abs(Z(i)-mid)<(fz-bz)*.2).map(i=>Math.abs(X(i))),.97);
 for(const l of feet){let cx=l.x,cz=l.z;l.line=[];for(let y=.03;y<belly+.001;y+=.02){let sx=0,sz=0,n=0,r=0;const c=[];for(let i=0;i<N;i++)if(Math.abs(Y(i)-y)<.022&&(X(i)-l.mx)*l.s>-.004){const d=Math.hypot(X(i)-cx,(Z(i)-cz)*.8);if(d<(opts.kalin||.085)){sx+=X(i);sz+=Z(i);n++;c.push(i)}}
   if(n>3){cx=cx*.35+sx/n*.65;cz=cz*.35+sz/n*.65;r=pct(c.map(i=>Math.hypot(X(i)-cx,Z(i)-cz)),.9)}l.line.push([y,cx,cz,r||.04])}
  l.at=y=>{const k=clamp((y-.03)/.02,0,l.line.length-1),a=l.line[Math.floor(k)],b=l.line[Math.ceil(k)],t=k%1;return [a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,a[3]+(b[3]-a[3])*t]}}
 // --- kemikler
 const bones=[],rest=new Map();function bone(n,par,p){const b=new THREE.Bone();b.name=n;b.position.copy(p).sub(par?rest.get(par):V());if(par)par.add(b);b.userData.i=bones.length;bones.push(b);rest.set(b,p);return b}
 const hz=(feet[2].z+feet[3].z)/2,sz=(feet[0].z+feet[1].z)/2,top=opts.neck??[sz+.10,back-.12*bodyH],hd=opts.head??[box.max.z-.24,back+.12];
 const hipZ=(feet[2].at(belly)[1]+feet[3].at(belly)[1])/2,shZ=(feet[0].at(belly)[1]+feet[1].at(belly)[1])/2;
 const root=bone('KDAnimalRoot',null,V(0,belly+bodyH*.5,0)),pelvis=bone('KDAnimalPelvis',root,V(0,belly+bodyH*.62,hipZ)),chest=bone('KDAnimalBody',root,V(0,belly+bodyH*.58,shZ)),neck=bone('KDAnimalNeck',chest,V(0,top[1],top[0])),head=bone('KDAnimalHead',neck,V(0,hd[1],hd[0]));
 let rump=9;for(let i=0;i<N;i++)if(Math.abs(X(i))>Math.max(.05,halfX*.38)&&Y(i)>belly+bodyH*.35&&Y(i)<back)rump=Math.min(rump,Z(i));rump=opts.rump??rump;
 const tl=opts.tail??back-.12*bodyH,tail=bone('KDAnimalTail',pelvis,V(0,tl,rump+.02)),tail2=bone('KDAnimalTail2',tail,V(0,tl-.10,rump-.06));
 const legs=feet.map((l,j)=>{let ky;if(l.front)ky=belly*.52;else{let best=-9;for(const [y,,z] of l.line)if(y>belly*.38&&y<belly*.86){const u=(y-.03)/(belly-.03),line=l.z+(l.at(belly)[1]-l.z)*u,b=line-z;if(b>best){best=b;ky=y}}}
  const fy=belly*.20,k=l.at(ky),f=l.at(fy),h=l.at(belly),hip=V(h[0]*.92,belly+bodyH*(l.front?.26:.40),(l.front?h[1]+.01:h[1]+.035)),knee=V(k[0],ky,k[1]),paw=V(f[0],fy,f[1]);
  const upper=bone('KDLeg_'+j,l.front?chest:pelvis,hip),lower=bone('KDKnee_'+j,upper,knee),foot=bone('KDFoot_'+j,lower,paw);return {...l,j,nz:(feet[l.front?0:2].z+feet[l.front?1:3].z)/2-l.z,upper,lower,foot,hip,knee,paw,u:knee.clone().sub(hip),l:paw.clone().sub(knee)}});
 // --- ağırlık: konuma göre başlangıç, sonra yüzey boyunca yumuşatma
 const B=bones.length,W=new Float32Array(N*B),lock=new Float32Array(N),near=new Int8Array(N),nd=V(0,hd[1]-top[1],hd[0]-top[0]),nl=nd.length();nd.divideScalar(nl);const ix=b=>b.userData.i;
 for(let i=0;i<N;i++){const x=X(i),y=Y(i),z=Z(i),o=i*B;
  let L=null,dm=99,da=9;for(const l of legs){const c=l.at(Math.min(y,belly)),e=Math.hypot(x-c[0],z-c[1]),d=e/Math.max(.028,c[2]);if((z>mid)===l.front&&e<da){dm=d;da=e;L=l}}
  // Pati ve parmaklar bileğe uzak olsa da ayağa aittir.
  if(L&&y<belly*.42&&da<.32)dm*=Math.max(.15,1-1.1*(1-smooth(.22,.32,da)));near[i]=L&&y<belly*.6?L.j:-1;
  let limb=0;if(L){const c=L.at(belly),r=Math.max(.05,c[2]);const low=1-smooth(1.55,2.3,dm),up=(1-smooth(belly-.01,L.hip.y+.05,y))*(1-smooth(.75,1.7,Math.abs(z-c[1])/r))*smooth(.12,.55,x*Math.sign(c[0]||L.s)/halfX);limb=y<belly-.03?low:y>belly+.02?up:low+(up-low)*smooth(belly-.03,belly+.02,y)}
  const t=((y-top[1])*nd.y+(z-top[0])*nd.z)/nl,side=smooth(top[0]-.05,top[0]+.05,z+Math.max(0,t-.6)*.6);
  let h=Math.max(smooth(.80,1.06,t),z>hd[0]?smooth(hd[0]-.01,hd[0]+.05,z)*smooth(top[1]-(opts.jaw??.12),top[1]-(opts.jaw??.12)+.06,y):0)*smooth(-.10,.02,z-top[0]+Math.max(0,t-.8)*.8);
  let n=smooth(-.10,.62,t)*side;if(y<belly+.02){h=0;n=0}
  let tt=0;if(z<rump+.03&&!(L&&dm<(Math.abs(x)<.055&&z<L.at(Math.min(y,belly))[1]-.03?.85:1.25)&&y<belly))tt=(1-smooth(rump-.035,rump+.025,z))*(1-smooth(.75,1.15,Math.abs(x)/Math.max(.07,halfX*.55)));
  if(opts.on!=null&&z>opts.on-.03&&!(L&&dm<1.15&&y<belly)){const o=smooth(opts.on-.03,opts.on+.02,z);h=Math.max(h,o);n*=1-o;limb*=1-o} // hortum ve fildişi başla gider
  limb*=(1-tt);n*=1-h;const rem=Math.max(0,1-limb)*(1-tt),ch=smooth(hipZ+.12,shZ-.06,z);
  W[o+ix(head)]+=rem*h;W[o+ix(neck)]+=rem*n;const bd=rem*Math.max(0,1-h-n);W[o+ix(chest)]+=bd*ch;W[o+ix(pelvis)]+=bd*(1-ch);
  const t2=smooth(rump-.02,rump-.12,z)||smooth(tl-.06,tl-.22,y);W[o+ix(tail)]+=tt*(1-t2);W[o+ix(tail2)]+=tt*t2;
  if(limb>0){const toe=smooth(.035,.085,z-L.paw.z)*(1-smooth(belly*.42,belly*.60,y)),kn=Math.max(toe,1-smooth(L.knee.y-.05,L.knee.y+(opts.diz||.05),y)),ft=Math.max(toe,1-smooth(L.paw.y-.03,L.paw.y+.03,y));W[o+ix(L.upper)]+=limb*(1-kn);W[o+ix(L.lower)]+=limb*kn*(1-ft);W[o+ix(L.foot)]+=limb*ft}
  lock[i]=h>.985?1:0}
 // Modelde birbirine yapışık iki ayağın arasındaki köprü üçgenleri atılır; yoksa adım atınca perde gibi gerilir.
 {const I=geo.index.array,keep=[];for(let i=0;i<I.length;i+=3){const a=near[I[i]],b=near[I[i+1]],c=near[I[i+2]];if(a>=0&&b>=0&&c>=0&&(a!==b||b!==c))continue;keep.push(I[i],I[i+1],I[i+2])}if(keep.length<I.length)geo.setIndex(keep)}
 {const key=new Map(),id=new Uint32Array(N),I=geo.index.array;let M=0;for(let i=0;i<N;i++){const k=Math.round(X(i)*2e4)+'_'+Math.round(Y(i)*2e4)+'_'+Math.round(Z(i)*2e4);let q=key.get(k);if(q===undefined)key.set(k,q=M++);id[i]=q}
  let A=new Float32Array(M*B),lk=new Uint8Array(M);for(let i=0;i<N;i++){A.set(W.subarray(i*B,i*B+B),id[i]*B);if(lock[i])lk[id[i]]=1}
  const E=new Set();for(let i=0;i<I.length;i+=3)for(let k=0;k<3;k++){const a=id[I[i+k]],b=id[I[i+(k+1)%3]];if(a!==b)E.add(a<b?a*M+b:b*M+a)}
  const ed=[...E].map(e=>[Math.floor(e/M),e%M]),deg=new Float32Array(M);for(const [a,b] of ed){deg[a]++;deg[b]++}
  for(let s=0;s<10;s++){const C=new Float32Array(M*B);for(const [a,b] of ed)for(let q=0;q<B;q++){C[a*B+q]+=A[b*B+q];C[b*B+q]+=A[a*B+q]}for(let i=0;i<M;i++)if(!lk[i]&&deg[i])for(let q=0;q<B;q++)C[i*B+q]=A[i*B+q]*.45+C[i*B+q]/deg[i]*.55;else for(let q=0;q<B;q++)C[i*B+q]=A[i*B+q];A=C}
  for(let i=0;i<N;i++)W.set(A.subarray(id[i]*B,id[i]*B+B),i*B)}
 const ids=new Uint16Array(N*4),wt=new Float32Array(N*4);for(let i=0;i<N;i++){const a=[];for(let q=0;q<B;q++)if(W[i*B+q]>.004)a.push([q,W[i*B+q]]);a.sort((p,q)=>q[1]-p[1]);a.length=Math.min(4,a.length);const s=a.reduce((p,q)=>p+q[1],0)||1;if(!a.length)a.push([1,s]);a.forEach(([b,w],k)=>{ids[i*4+k]=b;wt[i*4+k]=w/s})}
 geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(ids,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(wt,4));
 const mesh=new THREE.SkinnedMesh(geo,mat);mesh.name='KDAnimalMesh';mesh.add(root);mesh.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(bones));mesh.frustumCulled=false;const scene=new THREE.Group();scene.add(mesh);
 // --- hareket
 const UP=V(0,1,0),turn=Q(),bp=bones.map(b=>b.position.clone()),rot=(b,x=0,y=0,z=0)=>b.quaternion.setFromEuler(new THREE.Euler(x,y,z));
 // Yere basan ön bacak her zaman modelin kendi düz duruşundadır; diz yalnızca ayak havadayken kırılır.
 function solve(l,target,pitch,up=0){const {upper,lower,foot,u,l:v}=l;upper.updateWorldMatrix(true,false);const hip=upper.getWorldPosition(V()),pq=upper.parent.getWorldQuaternion(Q()),to=target.clone().sub(hip),raw=to.length(),a=u.length(),b=v.length(),d=clamp(l.front?l.len-up:Math.min(raw,l.len),Math.abs(a-b)+.01,(a+b)*.9995);to.divideScalar(raw||1);
  const al=(a*a-b*b+d*d)/(2*d),bend=V(0,0,l.front?1:-1).applyQuaternion(turn);bend.addScaledVector(to,-bend.dot(to)).normalize();const sg=V(l.knee.x-l.hip.x,0,0).multiplyScalar(.2);
  const uw=to.clone().multiplyScalar(al).addScaledVector(bend,Math.sqrt(Math.max(0,a*a-al*al))).add(sg.multiplyScalar(0)),lw=to.clone().multiplyScalar(d).sub(uw),pi=pq.clone().invert();
  upper.quaternion.setFromUnitVectors(u.clone().normalize(),uw.applyQuaternion(pi).normalize());const uq=pq.clone().multiply(upper.quaternion);lower.quaternion.setFromUnitVectors(v.clone().normalize(),lw.applyQuaternion(uq.clone().invert()).normalize());const lq=uq.multiply(lower.quaternion);foot.quaternion.copy(lq.invert()).multiply(Q().setFromAxisAngle(V(1,0,0),pitch));
  if(l.u0){upper.quaternion.multiply(l.u0);lower.quaternion.multiply(l.l0);const k=upper.getWorldQuaternion(Q()).multiply(lower.quaternion);foot.quaternion.copy(k.invert()).multiply(turn).multiply(Q().setFromAxisAngle(V(1,0,0),pitch))}}
 for(const l of legs){l.len=l.paw.distanceTo(l.hip);solve(l,l.paw.clone(),0);l.u0=l.upper.quaternion.clone().invert();l.l0=l.lower.quaternion.clone().invert()}
 bones.forEach(b=>b.quaternion.identity());root.updateMatrixWorld(true)
 const leg=legs[0].hip.y-legs[0].paw.y,clips=[],heavy=opts.heavy||0,w=x=>Math.sin(Math.PI*clamp(x,0,1)),TAU=Math.PI*2;
 // Diz duruşu: çözücü ile ham duruş arasındaki fark sıfırda tutulur.
 function make(name,d,fn){const n=Math.ceil(d*30),tm=Array.from({length:n+1},(_,i)=>d*i/n),qs=bones.map(()=>[]),rp=[];
  for(const t of tm){const k=fn(t/d);bones.forEach((b,i)=>{b.position.copy(bp[i]);b.quaternion.identity()});
   const lean=(k.rx||0)-(k.rear||0)-(k.kick||0);root.position.add(V(k.x||0,(k.y||0),(k.z||0)));rot(root,lean,k.ry||0,k.rz||0);
   // Şaha kalkarken arka kalça, çifte atarken omuz yerinde kalır.
   if(k.rear||k.kick){const o=legs[k.rear?2:0].hip.clone().sub(rest.get(root));o.x=0;o.applyAxisAngle(UP,k.ry||0);root.position.add(o.clone().sub(o.applyAxisAngle(V(1,0,0),-(k.rear||0)-(k.kick||0))))}
   turn.setFromAxisAngle(UP,k.ry||0);rot(pelvis,k.px||0,k.py||0,k.pz||0);rot(chest,k.cx||0,k.cy||0,k.cz||0);rot(neck,k.nx||0,k.ny||0,0);rot(head,k.hx||0,k.hy||0,k.hz||0);rot(tail,k.tx||0,k.ty||0,0);rot(tail2,(k.tx||0)*.7,(k.ty||0)*1.2,0);
   root.updateMatrixWorld(true);legs.forEach((l,j)=>{if(k.still)return;if(k.free){rot(l.upper,k.free*(l.front?-.35:.30)*(j%2?1:.6));rot(l.lower,k.free*(l.front?.55:-.35));rot(l.foot,k.free*.25);return}const f=k.feet?.(l,j)||[0,0,0];solve(l,V(l.paw.x,l.paw.y+f[1],l.paw.z+f[0]).applyQuaternion(turn),f[2]||0,f[3]??f[1])});
   bones.forEach((b,i)=>qs[i].push(...b.quaternion.toArray()));rp.push(...root.position.toArray())}
  const c=new THREE.AnimationClip(name,d,[new THREE.VectorKeyframeTrack(root.name+'.position',tm,rp),...bones.map((b,i)=>new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',tm,qs[i]))]);c.userData={kdAnimal:true};clips.push(c)}
 const step=(u,ph,duty,S,H)=>{const p=((u+ph)%1+1)%1;if(p<duty)return [S*(.5-p/duty),0,0];const s=(p-duty)/(1-duty),e=s*s*(3-2*s);return [S*(e-.5),H*Math.sin(Math.PI*s),Math.sin(Math.PI*s)*(.75-1.1*s)]};
 const go=(ph,...a)=>(u,l,j)=>{const f=step(u,ph[j],...a);f[0]+=l.nz;return f};
 const PH=[.75,.25,.5,0],GL=[.62,.50,.12,0],sq=0;
 make('idle',3.4,u=>({still:1,nx:.035*Math.sin(u*TAU),hx:-.02*Math.sin(u*TAU+.6),ny:.05*Math.sin(u*TAU),ty:.16*Math.sin(u*TAU*2)}));
 // Sakin bekleyişler: klip düz duruşta başlar ve biter; oyun aralarında geçerken sıçrama olmaz.
 {const rampa=(u,a)=>smooth(0,a,u)*(1-smooth(1-a,1,u)),ot=!!(opts.horn||opts.hoof||opts.id==='pig')&&opts.id!=='snow_leopard',plant=()=>[0,0,0];
  // Burun ucu ölçülür; boyun yalnız burun yere değene kadar iner.
  let bi=-1,bs=-9;for(let i=0;i<N;i++)if(lock[i]){const q=Z(i)-.8*Math.max(0,Y(i)-hd[1])-.3*Math.abs(X(i));if(q>bs){bs=q;bi=i}}
  const RX=heavy?.03:.05,HX=.22;let NX=.35;if(bi>=0){const v0=V(X(bi),Y(bi),Z(bi)).sub(rest.get(head)),y0=Y(bi);for(NX=.1;NX<1.02;NX+=.02){rot(root,RX);rot(neck,NX);rot(head,NX*HX);root.updateMatrixWorld(true);if(head.localToWorld(v0.clone()).y<.035)break}bones.forEach(b=>b.quaternion.identity());root.updateMatrixWorld(true);if(y0<.12)NX=.1}
  const N1=ot?NX:NX*.62;
  make('idle_ot',ot?8.6:4.8,u=>{const s=rampa(u,ot?.17:.26),c=ot?Math.sin(u*TAU*13)*.022*s:Math.sin(u*TAU*9)*.012*s,y=(ot?.17:.26)*Math.sin(u*TAU*1.5)*s;return{rx:RX*s,nx:N1*s+c*.6+(ot?-.10*smooth(.44,.50,u)*(1-smooth(.54,.60,u)):0),ny:y,hx:N1*HX*s-c,hy:y*.4,ty:.17*Math.sin(u*TAU*4),feet:plant}});
  make('idle_bak',6.4,u=>{const a=smooth(.06,.16,u)*(1-smooth(.38,.48,u)),b=smooth(.50,.62,u)*(1-smooth(.84,.95,u)),s=rampa(u,.12);return{still:1,cx:.008*Math.sin(u*TAU*3),nx:(ot?-.09:-.05)*s+.012*Math.sin(u*TAU*3),ny:.30*a-.34*b,hy:.24*a-.26*b,hz:.05*a-.05*b,hx:.03*Math.sin(u*TAU*2)*s,ty:.12*Math.sin(u*TAU*3)}});}
 make('walk',.92,u=>({y:.004+.004*Math.cos(u*TAU*2),rz:.018*Math.sin(u*TAU),pz:.02*Math.sin(u*TAU),cy:.035*Math.sin(u*TAU),py:-.035*Math.sin(u*TAU),nx:.035*Math.sin(u*TAU*2),hx:-.03*Math.sin(u*TAU*2),ty:.18*Math.sin(u*TAU),feet:(l,j)=>go(PH,.62,leg*.84,leg*.13)(u,l,j)}));
 make('run',.56,u=>({y:-sq*1.2+.020+.022*Math.sin(u*TAU+.6)*(1-heavy*.5),rx:.055*Math.sin(u*TAU+1.6)*(1-heavy*.4),px:-.07*Math.sin(u*TAU),cx:.05*Math.sin(u*TAU),nx:-.07*Math.sin(u*TAU+.9),hx:.05*Math.sin(u*TAU+.9),tx:.22,ty:.10*Math.sin(u*TAU),feet:(l,j)=>go(GL,.35,leg*1.18,leg*.24)(u,l,j)}));
 const plant=(l,j)=>[0,0,0];
 // Saldırılar game_beast_moves.js kitaplığından gelir; kdHit oyunun hasar anıdır.
 const list=KD_STYLES[opts.id]||KD_STYLES.grey_wolf,rate=1+(heavy?.10*heavy:0);
 list.forEach((m,i)=>{const [d,hit,keys]=KD_MOVES[m];make(kdMoveName(i,list.length),d*rate,u=>{const k=kdMoveSample(keys,u),T=a=>a&&[a[0]*leg,a[1]*leg,a[2]||0,(a[3]??a[1])*leg];
   if(heavy&&k.rear)k.rear*=1-.22*heavy;const sag=T(k.sag),sol=T(k.sol),ark=T(k.ark);k.feet=(l,j)=>(l.front?(j===0?sag:sol):ark)||[0,0,0];return k});
  Object.assign(clips.at(-1).userData,{kdHit:d*rate*hit,kdMove:m})});
 make('hit',.40,u=>({z:-.05*w(u),nx:-.14*w(u),ny:.12*w(u),hx:.10*w(u),feet:plant}));
 make('roar',1.2,u=>{const s=smooth(0,.25,u)*(1-smooth(.72,1,u));return{y:-sq,nx:-.24*s,hx:-.10*s+.02*Math.sin(u*40)*s,tx:.2*s,feet:plant}});
 make('death',1.25,u=>{const s=smooth(.08,.72,u),k=w(u/.3)*.35,rz=Math.PI*.49*s;return{rz,y:(halfX*.92-rest.get(root).y)*s,nx:.22*s,hx:.10*s,tx:-.1*s,free:Math.max(s,k)*.9||1e-4}});
 bones.forEach((b,i)=>{b.position.copy(bp[i]);b.quaternion.identity()});
 return {scene,animations:clips,userData:{kdMeshyAnimal:true,kdGait:{walk:leg*.84/(.62*.92),run:leg*1.18/(.35*.56)},kdMeasure:{belly:+belly.toFixed(3),back:+back.toFixed(3),rump:+rump.toFixed(3),halfX:+halfX.toFixed(3),knee:legs.map(l=>l.knee.toArray().map(v=>+v.toFixed(2)))}}};
}
