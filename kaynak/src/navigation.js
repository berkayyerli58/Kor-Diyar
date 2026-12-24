/* Grid A* with exact segment collision checks and bounded search.
   No straight-line fallback through walls; no path to the original blocked click. */
const NG=2,NN=Math.ceil(SIZE/NG),WGRID=new Map();
let navVersion=-1;
const gi=(x,z)=>[Math.floor(x/NG),Math.floor(z/NG)];
const gc=(i,j)=>[(i+.5)*NG,(j+.5)*NG];
const navKey=(i,j)=>(i+4096)*8192+j+4096,navOf=k=>[Math.floor(k/8192)-4096,k%8192-4096],WEDGE=new Map();
function navRegion(x,z){if(!Number.isFinite(x)||!Number.isFinite(z))return '';if(Math.abs(x)<=YELKOR_WALK_LIMIT&&Math.abs(z)<=YELKOR_WALK_LIMIT)return 'yelkor';if(Math.max(Math.abs(x-2000),Math.abs(z))<=738)return 'sakura';if(Math.max(Math.abs(x+2200),Math.abs(z))<=738)return 'ayaz';if(Math.abs(x-4000)<=104&&z>=-252&&z<=52)return 'zindan';return ''}
function navReset(){WGRID.clear();WEDGE.clear();navVersion=COL.length}
function cellOk(i,j){if(navVersion!==COL.length)navReset();const [x,z]=gc(i,j);if(!navRegion(x,z))return false;const key=navKey(i,j);if(!WGRID.has(key))WGRID.set(key,walkable(x,z));return WGRID.get(key)}
function losOk(ax,az,bx,bz){if(navRegion(ax,az)!==navRegion(bx,bz)||!walkable(bx,bz))return false;const d=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(d/(navRegion(ax,az)!=="yelkor" ? .35 : .5)));for(let k=1;k<=n;k++){const t=k/n;if(!walkable(lerp(ax,bx,t),lerp(az,bz,t)))return false}return true}
// Sweep movement rather than checking only the endpoint, including fast mounts/dashes.
function moveOk(ax,az,bx,bz){const d=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(d/.35));for(let k=1;k<=n;k++){const t=k/n;if(!walkable(lerp(ax,bx,t),lerp(az,bz,t)))return false}return true}
class NavHeap{
 constructor(){this.a=[]}
 push(v){const a=this.a;let i=a.length;a.push(v);while(i>0){const p=(i-1)>>1;if(a[p][0]<=v[0])break;a[i]=a[p];i=p}a[i]=v}
 pop(){const a=this.a;if(!a.length)return null;const r=a[0],v=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let c=i*2+1;if(c+1<a.length&&a[c+1][0]<a[c][0])c++;if(a[c][0]>=v[0])break;a[i]=a[c];i=c}a[i]=v}return r}
 get length(){return this.a.length}
}
function navNearest(x,z,maxR=10){if(walkable(x,z))return [x,z];for(let r=.75;r<=maxR;r+=.75){for(let i=0;i<16;i++){const a=i*Math.PI/8,px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r;if(walkable(px,pz))return[px,pz]}}return null}
function navCellFor(x,z,requireLOS=true){const [i,j]=gi(x,z);let best=null,bd=Infinity;for(let r=0;r<=3;r++){for(let di=-r;di<=r;di++)for(let dj=-r;dj<=r;dj++){if(r&&Math.max(Math.abs(di),Math.abs(dj))!==r)continue;const a=i+di,b=j+dj;if(!cellOk(a,b))continue;const [px,pz]=gc(a,b),d=Math.hypot(x-px,z-pz);if(d<bd&&(!requireLOS||losOk(x,z,px,pz))){bd=d;best=[a,b]}}if(best)return best}return null}
function findPath(sx,sz,tx,tz){
 const region=navRegion(sx,sz);if(!region||region!==navRegion(tx,tz)||!walkable(sx,sz))return null;
 const dest=navNearest(tx,tz,8);if(!dest)return null;[tx,tz]=dest;
 if(losOk(sx,sz,tx,tz))return[[tx,tz]];
 const start=navCellFor(sx,sz),end=navCellFor(tx,tz);if(!start||!end)return null;
 const [si,sj]=start,[ti,tj]=end,sk=navKey(si,sj),tk=navKey(ti,tj);
 const open=new NavHeap(),g=new Map([[sk,0]]),from=new Map(),closed=new Set();
 const heuristic=(i,j)=>Math.hypot(i-ti,j-tj);open.push([heuristic(si,sj),si,sj,0]);let count=0;
 while(open.length&&count<28000){
  const [,ci,cj,cg]=open.pop(),ck=navKey(ci,cj);if(closed.has(ck)||cg!==g.get(ck))continue;closed.add(ck);count++;
  if(ck===tk){const raw=[[tx,tz]];let k=tk;while(k){const [i,j]=navOf(k);raw.push(gc(i,j));if(k===sk)break;k=from.get(k)}raw.reverse();
   const out=[];let ax=sx,az=sz,i=0;while(i<raw.length){let b=Math.min(raw.length-1,i+36);while(b>=i&&!losOk(ax,az,...raw[b]))b--;if(b<i)return null;const p=raw[b];if(Math.hypot(p[0]-ax,p[1]-az)>.05)out.push(p);[ax,az]=p;i=b+1}return out.length?out:[[tx,tz]]}
  const [cx,cz]=gc(ci,cj);
  for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){if(!di&&!dj)continue;const ni=ci+di,nj=cj+dj,nk=navKey(ni,nj);if(closed.has(nk)||!cellOk(ni,nj))continue;
   if(di&&dj&&(!cellOk(ci+di,cj)||!cellOk(ci,cj+dj)))continue;const [nx,nz]=gc(ni,nj),ek=ck*9+(di+1)*3+dj+1;let ok=WEDGE.get(ek);if(ok===undefined){ok=losOk(cx,cz,nx,nz);if(WEDGE.size>400000)WEDGE.clear();WEDGE.set(ek,ok)}if(!ok)continue;
   const ng=cg+(di&&dj?Math.SQRT2:1);if(ng<(g.get(nk)??Infinity)){g.set(nk,ng);from.set(nk,ck);open.push([ng+heuristic(ni,nj),ni,nj,ng])}
  }
 }return null;
}
function navNpcPath(sx,sz,n){if(Math.hypot(sx-n.x,sz-n.z)<3.2)return [[sx,sz]];const angle=Math.atan2(sx-n.x,sz-n.z),c=[];
 for(let i=0;i<12;i++){const a=angle+i*Math.PI/6,x=n.x+Math.sin(a)*2.2,z=n.z+Math.cos(a)*2.2;if(walkable(x,z))c.push([x,z])}
 c.sort((a,b)=>Math.hypot(a[0]-sx,a[1]-sz)-Math.hypot(b[0]-sx,b[1]-sz));
 // Do not perform 12 full long-distance searches; try three nearest approaches.
 for(const p of c.slice(0,3)){const route=findPath(sx,sz,...p);if(route)return route}return null;
}
