// Binek modelini hafifletir: node hafif.mjs girdi.glb çıktı.glb hedefÜçgen   (gltf-transform + meshoptimizer kurulu klasörden çalıştırılır)
// Konum ve uv ile kaynatır, normal eski yüzeyden köşe ortalamasıyla yeniden hesaplanır; ince saç gibi kopuk kırıntılar budanır.
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {flatten,join,prune} from '@gltf-transform/functions';import {MeshoptSimplifier as S} from 'meshoptimizer';
const [,,a,b,h]=process.argv;await S.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS),d=await io.read(a);await d.transform(flatten(),join());
for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives()){
 const P=p.getAttribute('POSITION').getArray(),U=p.getAttribute('TEXCOORD_0').getArray(),I0=p.getIndices()?.getArray(),n=P.length/3,M=new Map(),R=new Uint32Array(n),nP=[],nU=[];
 let lo=1e9,hi=-1e9;for(let i=0;i<P.length;i++){lo=Math.min(lo,P[i]);hi=Math.max(hi,P[i])}const q=(hi-lo)/60000;
 for(let i=0;i<n;i++){const k=Math.round(P[i*3]/q)+','+Math.round(P[i*3+1]/q)+','+Math.round(P[i*3+2]/q)+','+Math.round(U[i*2]*8192)+','+Math.round(U[i*2+1]*8192);let j=M.get(k);if(j===undefined){j=nP.length/3;M.set(k,j);nP.push(P[i*3],P[i*3+1],P[i*3+2]);nU.push(U[i*2],U[i*2+1])}R[i]=j}
 let I=new Uint32Array(I0?I0.length:n);for(let i=0;i<I.length;i++)I[i]=R[I0?I0[i]:i];const pos=new Float32Array(nP),uv=new Float32Array(nU),t0=I.length/3;
 for(const e of [.002,.004,.008,.015,.03,.06]){if(I.length/3<=h*1.04)break;I=S.simplifyWithAttributes(I,pos,3,uv,2,[.6,.6],null,h*3,e,['Prune','Permissive'])[0]}
 const ek=new Map(),ad=new Int32Array(pos.length/3).fill(-1);// normaller: aynı konumdaki köşeler tek normal paylaşır
 const N=new Float32Array(pos.length),kk=i=>pos[i*3].toFixed(5)+','+pos[i*3+1].toFixed(5)+','+pos[i*3+2].toFixed(5);const top=new Map();
 for(let t=0;t<I.length;t+=3){const [x,y,z]=[I[t]*3,I[t+1]*3,I[t+2]*3],u=[0,1,2].map(c=>pos[y+c]-pos[x+c]),v=[0,1,2].map(c=>pos[z+c]-pos[x+c]),c=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const i of [I[t],I[t+1],I[t+2]]){const k=kk(i),s=top.get(k)||[0,0,0];s[0]+=c[0];s[1]+=c[1];s[2]+=c[2];top.set(k,s)}}
 const oP=[],oU=[],oN=[],J=new Uint32Array(I.length);for(let t=0;t<I.length;t++){const i=I[t];if(ad[i]<0){ad[i]=oP.length/3;oP.push(pos[i*3],pos[i*3+1],pos[i*3+2]);oU.push(uv[i*2],uv[i*2+1]);const s=top.get(kk(i)),l=Math.hypot(...s)||1;oN.push(s[0]/l,s[1]/l,s[2]/l)}J[t]=ad[i]}
 for(const s of p.listSemantics())p.setAttribute(s,null);const buf=d.getRoot().listBuffers()[0],A=(t,v)=>d.createAccessor().setType(t).setArray(v).setBuffer(buf);p.setIndices(A('SCALAR',J)).setAttribute('POSITION',A('VEC3',new Float32Array(oP))).setAttribute('NORMAL',A('VEC3',new Float32Array(oN))).setAttribute('TEXCOORD_0',A('VEC2',new Float32Array(oU)));
 console.log(b.split('/').pop(),t0,'→',J.length/3,'köşe',oP.length/3)}
await d.transform(prune());await io.write(b,d);
