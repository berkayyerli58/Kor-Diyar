// Örümcek hareketleri. Sekiz bacak ayrı ayrı çözülür: kalça + diz iki kemikli, bilek yere dik iner.
// Uçlar yere bastığı sürece kaymaz; adımlar 4+4 dönüşümlüdür. Bacak dizilimi: 0,1 ön … 6,7 arka (çift: sol, tek: sağ).
function kdRigSpider(g,opts={}){
 const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),clamp=THREE.MathUtils.clamp,smooth=(a,b,v)=>THREE.MathUtils.smoothstep(v,a,b),TAU=Math.PI*2,UP=V(0,1,0);
 g.scene.updateMatrixWorld(true);let mesh=null;g.scene.traverse(o=>{if(o.isSkinnedMesh)mesh=o});if(!mesh)throw Error('Örümcek iskeleti yok');
 const B={};for(const b of mesh.skeleton.bones)B[b.name]=b;const bones=mesh.skeleton.bones,rest=new Map(bones.map((b,i)=>[b,V().setFromMatrixPosition(mesh.skeleton.boneInverses[i].clone().invert())])),bp=bones.map(b=>b.position.clone());
 const root=B.KDSRoot,body=B.KDSBody,ab=B.KDSAbdomen,ab2=B.KDSAbdomen2,h=rest.get(root).y;
 const legs=[...Array(8)].map((_,j)=>{const a=B['KDSLeg_'+j],b=B['KDSKnee_'+j],c=B['KDSFoot_'+j],hip=rest.get(a),knee=rest.get(b),ank=rest.get(c),s=Math.sign(hip.x),dir=ank.clone().sub(hip).setY(0).normalize();
  // uç: bilekten dışa eğik iner
  const P=mesh.geometry.attributes.position,J=mesh.geometry.attributes.skinIndex,W=mesh.geometry.attributes.skinWeight,ci=bones.indexOf(c);let tip=null;for(let i=0;i<P.count;i++)for(let k=0;k<4;k++)if(J.getComponent(i,k)===ci&&W.getComponent(i,k)>.9&&(!tip||P.getY(i)<tip.y))tip=V(P.getX(i),P.getY(i),P.getZ(i));
  const mt=tip.clone().sub(ank);return {j,a,b,c,hip,knee,ank,tip,s,dir,pair:j>>1,l1:hip.distanceTo(knee),l2:knee.distanceTo(ank),mt,out:Math.hypot(mt.x,mt.z)*Math.sign(mt.x*dir.x+mt.z*dir.z||1),down:mt.y,u:knee.clone().sub(hip).normalize(),v:ank.clone().sub(knee).normalize(),w:mt.clone().normalize()}});
 const span=legs.reduce((m,l)=>Math.max(m,Math.abs(l.tip.x)),0),reach=legs.reduce((m,l)=>Math.min(m,l.l1+l.l2),9),leg=h+.32*reach;
 const rot=(b,x=0,y=0,z=0)=>b&&b.quaternion.setFromEuler(new THREE.Euler(x,y,z,'YXZ'));
 // hedef: ucun gövde uzayındaki yeri; ext: bileğin düzleşmesi (0 dik, 1 uzanmış)
 const pw=V(),pq=Q();
 function solve(l,target,ext=0){l.a.parent.updateWorldMatrix(true,false);const inv=l.a.parent.matrixWorld.clone().invert(),t=target.clone().applyMatrix4(inv),hip=l.a.position,to=t.clone().sub(hip),hor=V(to.x,0,to.z),r=hor.length()||1e-4;hor.divideScalar(r);
  const wup=UP.clone().transformDirection(inv),m=hor.clone().multiplyScalar(l.out).addScaledVector(wup,l.down);if(ext>0){const e=to.clone().normalize().multiplyScalar(l.mt.length());m.lerp(e,ext).setLength(l.mt.length())}
  const an=to.clone().sub(m),raw=an.length(),a=l.l1,b=l.l2,d=clamp(raw,Math.abs(a-b)*1.02+.01,(a+b)*.998);an.divideScalar(raw||1);const al=(a*a-b*b+d*d)/(2*d),bend=UP.clone();bend.addScaledVector(an,-bend.dot(an));if(bend.lengthSq()<1e-6)bend.copy(hor).negate();bend.normalize();
  const k=an.clone().multiplyScalar(al).addScaledVector(bend,Math.sqrt(Math.max(0,a*a-al*al))),lw=an.clone().multiplyScalar(d).sub(k).normalize();
  // burulmasız: bacak düzleminin normali korunur
  const base=(u,n,u0,n0)=>{const M=new THREE.Matrix4().makeBasis(u,n,u.clone().cross(n)),M0=new THREE.Matrix4().makeBasis(u0,n0,u0.clone().cross(n0));return Q().setFromRotationMatrix(M.multiply(M0.invert()))};
  const n=hor.clone().cross(UP).normalize(),n0=l.dir.clone().cross(UP).normalize(),fix=(u,n)=>n.clone().addScaledVector(u,-n.dot(u)).normalize(),ku=k.clone().normalize();
  const q1=base(ku,fix(ku,n),l.u,fix(l.u,n0)),q2=base(lw,fix(lw,n),l.v,fix(l.v,n0)),mw=m.clone().normalize(),q3=base(mw,fix(mw,n),l.w,fix(l.w,n0));
  l.a.quaternion.copy(q1);l.b.quaternion.copy(q1).invert().multiply(q2);l.c.quaternion.copy(q2).invert().multiply(q3)}
 const clips=[];
 // k: x,y,z gövde kayması (yükseklik oranı) · rx,ry,rz gövde eğimi · ax,ay karın · jaw,fang,pal · f(l): [ileri,yukarı,yan,uzanma] veya {w:[x,y,z]} · curl: ölüm kıvrılması
 function make(name,d,fn,extra){const n=Math.ceil(d*30),tm=Array.from({length:n+1},(_,i)=>d*i/n),qs=bones.map(()=>[]),rp=[];
  for(const t of tm){const k=fn(t/d);bones.forEach((b,i)=>{b.position.copy(bp[i]);b.quaternion.identity()});root.position.set((k.x||0)*h,h+(k.y||0)*h,(k.z||0)*h);rot(root,k.tx||0,0,k.tz||0);rot(body,k.rx||0,k.ry||0,k.rz||0);rot(ab,-(k.rx||0)*.55+(k.ax||0),-(k.ry||0)*.6+(k.ay||0),0);rot(ab2,(k.ax||0)*.55,(k.ay||0)*.5,0);
   const jw=k.jaw||0,fg=k.fang||0;rot(B.KDSJawL,-jw,.32*jw,0);rot(B.KDSJawR,-jw,-.32*jw,0);rot(B.KDSFangL,-fg,0,.35*fg);rot(B.KDSFangR,-fg,0,-.35*fg);const pl=k.pal||0,p2=k.pal2??pl;rot(B.KDSPalpL,-pl,0,0);rot(B.KDSPalpR,-p2,0,0);rot(B.KDSPalp2L,-pl*.6,0,0);rot(B.KDSPalp2R,-p2*.6,0,0);
   g.scene.updateMatrixWorld(true);
   for(const l of legs){if(k.curl){const c=k.curl*(.92+.08*((l.j*37)%5)/4),ax=l.dir.clone().cross(UP).normalize();l.a.quaternion.setFromAxisAngle(ax,-1.25*c);l.b.quaternion.setFromAxisAngle(ax,-.95*c);l.c.quaternion.setFromAxisAngle(ax,-.80*c);continue}
    const f=k.f?.(l)||[0,0,0,0],p=l.tip.clone();if(f.w)p.set(...f.w);else p.add(V(l.s*(f[2]||0),f[1]||0,f[0]||0));solve(l,p,f[3]||f.e||0)}
   bones.forEach((b,i)=>qs[i].push(...b.quaternion.toArray()));rp.push(...root.position.toArray())}
  for(const q of qs)for(let i=4;i<q.length;i+=4)if(q[i]*q[i-4]+q[i+1]*q[i-3]+q[i+2]*q[i-2]+q[i+3]*q[i-1]<0)for(let e=0;e<4;e++)q[i+e]*=-1;
  const c=new THREE.AnimationClip(name,d,[new THREE.VectorKeyframeTrack('KDSRoot.position',tm,rp),...bones.map((b,i)=>new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',tm,qs[i]))]);c.userData={kdAnimal:true,...extra};clips.push(c)}
 const heavy=opts.heavy||0,rate=1+.16*heavy,w=x=>Math.sin(Math.PI*clamp(x,0,1)),key=(K,u)=>{let a=K[0],b=K.at(-1);for(const k of K){if(k[0]>=u){b=k;break}a=k}return a===b?b[1]:a[1]+(b[1]-a[1])*smooth(a[0],b[0],u)},hop=(T,u)=>{const o={};for(const k in T)if(k!=='on'&&k!=='orta'&&k!=='arka')o[k]=key(T[k],u);o.f=l=>{const q=l.pair===0?T.on?.[l.j&1]||T.on?.[0]:l.pair===1?T.orta:l.pair===3?T.arka:null;return q?q.map(K=>key(K,u)*h):[0,0,0,0]};return o};
 // Yürüyüş: çift bacaklar birbirine karşıt; ayak yerdeyken düz ve sabit hızla geri gider
 const ph=l=>((l.pair+(l.j&1))%2)*.5+l.pair*.055,walk=(u,l,S,H,duty)=>{const p=(((u+ph(l))%1)+1)%1,o=[.95,1,1,1.05][l.pair]*S/2;let z,y=0;if(p<duty)z=S/2*(1-2*p/duty);else{const s=(p-duty)/(1-duty),e=s*s*(3-2*s);z=S/2*(2*e-1);y=H*Math.sin(Math.PI*s)**1.2}return [z,y,y*.10,0]};
 const SW=h*.98,SR=h*1.75,DW=.86,DR=.44,uW=.60,uR=.52;
 make('idle',4.2,u=>({y:.018*Math.sin(u*TAU),rx:.012*Math.sin(u*TAU+.8),ax:.03*Math.sin(u*TAU*2+.5),pal:.10*Math.sin(u*TAU*3)*smooth(.1,.3,u)*(1-smooth(.6,.8,u)),pal2:.10*Math.sin(u*TAU*3+2)*smooth(.3,.5,u)*(1-smooth(.8,.95,u)),jaw:.05*(1+Math.sin(u*TAU*2)),f:l=>l.j===1?[.10*h*w((u-.42)/.16),.16*h*w((u-.42)/.16),0,0]:l.j===4?[-.08*h*w((u-.74)/.13),.12*h*w((u-.74)/.13),0,0]:null}));
 make('walk',DW,u=>({y:.022*Math.cos(u*TAU*2),rz:.022*Math.sin(u*TAU),ry:.030*Math.sin(u*TAU+.5),rx:.012*Math.sin(u*TAU*2),ax:.03*Math.sin(u*TAU*2+1),ay:.05*Math.sin(u*TAU+1.2),pal:.08*Math.sin(u*TAU*2),pal2:-.08*Math.sin(u*TAU*2),f:l=>walk(u,l,SW,h*.30,uW)}));
 make('run',DR,u=>({y:-.06+.035*Math.cos(u*TAU*2),rz:.03*Math.sin(u*TAU),ry:.045*Math.sin(u*TAU+.5),rx:.03,ax:-.05+.04*Math.sin(u*TAU*2+1),ay:.07*Math.sin(u*TAU+1.2),jaw:.18,f:l=>walk(u,l,SR,h*.40,uR)}));
 const Z=[[0,0],[1,0]],seq=(...a)=>a.map(([t,v])=>[t,v]);
 const MOVES={
  // ön bacaklar kalkar, gövde öne atılır, dişler kapanır
  isir:[1.05,.42,{z:seq([0,0],[.24,-.22],[.42,.48],[.54,.36],[1,0]),y:seq([0,0],[.24,.16],[.42,-.24],[.56,-.12],[1,0]),rx:seq([0,0],[.24,-.34],[.42,.24],[.56,.10],[1,0]),jaw:seq([0,0],[.24,.75],[.38,.85],[.44,-.10],[.6,.1],[1,0]),fang:seq([0,0],[.24,1.0],[.38,1.1],[.44,-.15],[1,0]),ax:seq([0,0],[.24,.12],[.42,-.12],[1,0]),on:[[seq([0,0],[.24,.45],[.42,.62],[.60,.4],[1,0]),seq([0,0],[.24,1.25],[.40,.35],[.46,0],[1,0]),seq([0,0],[.24,.15],[.42,-.12],[1,0]),seq([0,0],[.24,.45],[.42,.1],[1,0])]]}],
  // tek ön bacakla yandan biçer
  pence:[.98,.44,{ry:seq([0,0],[.26,.34],[.44,-.38],[.58,-.28],[1,0]),z:seq([0,0],[.26,-.06],[.44,.22],[1,0]),rx:seq([0,0],[.26,-.16],[.44,.08],[1,0]),rz:seq([0,0],[.26,-.10],[.44,.09],[1,0]),jaw:seq([0,0],[.3,.4],[.6,.2],[1,0]),on:[[seq([0,0],[.26,.05],[.44,1.05],[.58,.75],[1,0]),seq([0,0],[.26,1.45],[.44,.42],[.56,.05],[1,0]),seq([0,0],[.26,.55],[.44,-.55],[.58,-.60],[1,0]),seq([0,0],[.26,.4],[.44,.65],[1,0])],[Z,Z,Z,Z]]}],
  // iki ön bacak mızrak gibi arka arkaya
  mizrak:[1.18,.32,{rx:seq([0,0],[.18,-.22],[.32,.02],[.46,-.10],[.60,.06],[1,0]),z:seq([0,0],[.18,-.10],[.32,.26],[.46,.10],[.60,.30],[1,0]),y:seq([0,0],[.18,.10],[.60,.02],[1,0]),ry:seq([0,0],[.18,-.12],[.32,.16],[.46,.12],[.60,-.18],[1,0]),jaw:seq([0,0],[.2,.4],[.7,.3],[1,0]),on:[[seq([0,0],[.18,-.05],[.32,1.15],[.48,.3],[1,0]),seq([0,0],[.18,1.30],[.32,.62],[.44,.05],[1,0]),seq([0,0],[.18,.10],[.32,-.42],[1,0]),seq([0,0],[.18,.3],[.32,.9],[.48,0],[1,0])],[seq([0,0],[.30,.0],[.46,-.05],[.60,1.15],[.78,.3],[1,0]),seq([0,0],[.30,.3],[.46,1.30],[.60,.62],[.74,.05],[1,0]),seq([0,0],[.46,.10],[.60,-.42],[1,0]),seq([0,0],[.46,.3],[.60,.9],[.76,0],[1,0])]]}],
  // bütün gövdeyle ezer: iki ön + ikinci çift kalkıp iner
  ez:[1.35,.46,{rx:seq([0,0],[.32,-.62],[.46,.16],[.60,.10],[1,0]),y:seq([0,0],[.32,.42],[.46,-.30],[.62,-.18],[1,0]),z:seq([0,0],[.32,-.10],[.46,.42],[.62,.34],[1,0]),jaw:seq([0,0],[.32,.9],[.46,.3],[1,0]),fang:seq([0,0],[.32,1.1],[.46,.2],[1,0]),ax:seq([0,0],[.32,.34],[.46,-.1],[1,0]),on:[[seq([0,0],[.32,.55],[.46,1.0],[.62,.7],[1,0]),seq([0,0],[.32,2.0],[.40,1.5],[.46,0],[1,0]),seq([0,0],[.32,.25],[.46,-.1],[1,0]),seq([0,0],[.32,.75],[.46,.2],[1,0])]],orta:[seq([0,0],[.32,.3],[.46,.4],[1,0]),seq([0,0],[.32,.9],[.46,0],[1,0]),Z,seq([0,0],[.32,.4],[.46,0],[1,0])]}],
  // avına sıçrar
  sicra:[1.20,.50,{z:seq([0,0],[.22,-.34],[.36,.15],[.50,.95],[.62,.75],[1,0]),y:seq([0,0],[.22,-.36],[.36,.85],[.50,.02],[.58,-.30],[1,0]),rx:seq([0,0],[.22,.06],[.34,-.38],[.50,.20],[.62,.06],[1,0]),jaw:seq([0,0],[.34,.9],[.48,.9],[.54,0],[1,0]),fang:seq([0,0],[.34,1.1],[.48,1.1],[.54,-.1],[1,0]),on:[[seq([0,0],[.24,0],[.38,1.1],[.50,1.35],[.64,.7],[1,0]),seq([0,0],[.24,0],[.38,1.6],[.50,.35],[.56,0],[1,0]),Z,seq([0,0],[.24,0],[.38,.7],[.52,.1],[1,0])]],orta:[seq([0,0],[.24,0],[.38,.4],[.50,.95],[.64,.5],[1,0]),seq([0,0],[.24,0],[.38,1.0],[.50,.15],[.56,0],[1,0]),Z,Z],arka:[seq([0,0],[.28,0],[.40,-.2],[.52,.6],[.66,.4],[1,0]),seq([0,0],[.28,0],[.40,.8],[.52,.1],[.57,0],[1,0]),Z,Z]}],
  // zehir püskürtür: baş kalkar, keliserler açılır
  puskur:[1.30,.48,{rx:seq([0,0],[.30,-.42],[.46,-.10],[.58,-.06],[1,0]),z:seq([0,0],[.30,-.20],[.46,.20],[1,0]),y:seq([0,0],[.30,.20],[.46,.04],[1,0]),jaw:seq([0,0],[.30,.5],[.44,1.0],[.66,.9],[1,0]),fang:seq([0,0],[.30,.7],[.44,1.3],[.66,1.2],[1,0]),ax:seq([0,0],[.30,.20],[.46,-.16],[1,0]),pal:seq([0,0],[.3,.5],[.6,.5],[1,0])}],
  // ağ fırlatır: karın altından öne kıvrılır
  agat:[1.45,.52,{y:seq([0,0],[.30,.62],[.52,.70],[.66,.45],[1,0]),rx:seq([0,0],[.30,.38],[.52,.55],[.66,.30],[1,0]),z:seq([0,0],[.30,-.1],[.52,.1],[1,0]),ax:seq([0,0],[.30,-.8],[.52,-1.15],[.60,-1.0],[1,0]),arka:[seq([0,0],[.3,.15],[.5,.45],[.7,.2],[1,0]),seq([0,0],[.3,.35],[.5,.75],[.66,0],[1,0]),Z,Z]}]
 };
 const list=opts.moves||['isir','pence','mizrak','sicra'];list.forEach((m,i)=>{const [d,hit,T]=MOVES[m];make(i===list.length-1?'atk3':i<2?'atk'+(i+1):'atk'+(i+2),d*rate,u=>hop(T,u),{kdHit:d*rate*hit,kdMove:m})});
 make('hit',.42,u=>({z:-.20*w(u),y:-.12*w(u),rx:-.16*w(u),rz:.10*w(u*1.4),jaw:.4*w(u),f:l=>l.pair===0?[0,.25*h*w(u),0,0]:null}));
 make('stagger',.9,u=>({z:-.30*w(u),y:-.34*w(u),rx:.14*Math.sin(u*TAU),rz:.16*Math.sin(u*TAU*1.5)*(1-u),ax:.2*w(u)}));
 make('roar',1.5,u=>{const s=smooth(0,.26,u)*(1-smooth(.74,1,u)),q=Math.sin(u*62)*.03*s;return{y:.26*s,rx:-.46*s+q,ax:.30*s,jaw:.95*s,fang:1.1*s,pal:.6*s,f:l=>l.pair===0?[.42*h*s,(1.75+q*2)*h*s,.32*h*s,.7*s]:l.pair===1?[.10*h*s,.55*h*s,.12*h*s,.3*s]:null}});
 make('spawn',1.1,u=>{const s=1-smooth(0,.6,u);return{y:-.62*s,rx:.12*Math.sin(u*20)*(1-u),f:l=>[-l.tip.z*.45*s,.25*h*w((u-.1-.04*l.j)/.4),-Math.abs(l.tip.x)*.45*s,0]}});
 // Ölüm: devrilir, sırtüstü düşer, bacaklar içe kapanır
 const sy=mesh.geometry.boundingBox?0:0,bk=.52*h;
 make('death',1.6,u=>{const f=smooth(.10,.46,u),c=smooth(.02,.80,u),kick=Math.sin(u*46)*.05*smooth(.45,.55,u)*(1-smooth(.7,.95,u));return{y:(.55*w(u/.42)*(1-f*.4))+(bk/h-1)*f,x:.22*f,tz:Math.PI*.97*f,rx:kick,curl:Math.max(.001,c*1.02+kick),jaw:.5*w(u),ax:.12*c}});
 bones.forEach((b,i)=>{b.position.copy(bp[i]);b.quaternion.identity()});g.scene.updateMatrixWorld(true);
 return {scene:g.scene,animations:clips,userData:{...g.userData,kdMeshyAnimal:true,kdSpider:true,kdH:new THREE.Box3().setFromObject(g.scene,true).getSize(V()).y,kdSpan:span,kdGait:{walk:SW/(uW*DW),run:SR/(uR*DR)}}};
}
