// Yalnız biçim: konumla kaynatır, sadeleştirir. node sekil.mjs girdi.glb çıktı.bin üçgen   (çıktı: köşe sayısı, üçgen sayısı, konumlar, üçgenler)
import fs from 'fs';import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {flatten,join} from '@gltf-transform/functions';import {MeshoptSimplifier as S} from 'meshoptimizer';
const [,,a,b,h]=process.argv;await S.ready;const d=await new NodeIO().registerExtensions(ALL_EXTENSIONS).read(a);await d.transform(flatten(),join());const p=d.getRoot().listMeshes()[0].listPrimitives()[0],P=p.getAttribute('POSITION').getArray(),I0=p.getIndices()?.getArray(),n=P.length/3;
let lo=1e9,hi=-1e9;for(let i=0;i<P.length;i++){lo=Math.min(lo,P[i]);hi=Math.max(hi,P[i])}const q=(hi-lo)/60000,M=new Map(),R=new Uint32Array(n),O=[];
for(let i=0;i<n;i++){const k=Math.round((P[i*3]-lo)/q)+(Math.round((P[i*3+1]-lo)/q)+Math.round((P[i*3+2]-lo)/q)*65536)*65536;let j=M.get(k);if(j===undefined){j=O.length/3;M.set(k,j);O.push(P[i*3],P[i*3+1],P[i*3+2])}R[i]=j}
let I=[];const m=I0?I0.length:n;for(let i=0;i<m;i+=3){const x=R[I0?I0[i]:i],y=R[I0?I0[i+1]:i+1],z=R[I0?I0[i+2]:i+2];if(x!==y&&y!==z&&x!==z)I.push(x,y,z)}I=new Uint32Array(I);const pos=new Float32Array(O),t=+h*3;
for(const e of[.001,.003,.006,.012,.025,.05,.1]){if(I.length<=t*1.02)break;I=S.simplify(I,pos,3,Math.min(t,I.length),e,['Prune'])[0]}
const ad=new Int32Array(pos.length/3).fill(-1),V=[];for(let i=0;i<I.length;i++){const k=I[i];if(ad[k]<0){ad[k]=V.length/3;V.push(pos[k*3],pos[k*3+1],pos[k*3+2])}I[i]=ad[k]}
fs.writeFileSync(b,Buffer.concat([Buffer.from(new Uint32Array([V.length/3,I.length/3]).buffer),Buffer.from(new Float32Array(V).buffer),Buffer.from(I.buffer,I.byteOffset,I.byteLength)]))
