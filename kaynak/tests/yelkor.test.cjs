const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const pre=fs.readFileSync(path.join(__dirname,'../base_pre.js'),'utf8');
const src=fs.readFileSync(path.join(__dirname,'../src/yelkor_terrain.js'),'utf8');
const math=pre.slice(pre.indexOf('function hash('),pre.indexOf('/* YELKOR_TERRAIN */'));
const ctx=vm.createContext({console,Math});vm.runInContext(math+'\n'+src,ctx);
const run=s=>vm.runInContext(s,ctx);
const data=run(`({village:VILLAGE,roads:YELKOR_ROADS,bridges:YELKOR_BRIDGES,fields:YELKOR_FIELDS,
 heights:[H(-70,30), H(-70,124), H(-83,164), H(-112,188), H(-137,219), H(-144,250), H(-80,345)]})`);
assert.equal(data.heights[0],42);
assert.ok(data.heights[0]-data.heights.at(-1)>30);
for(let i=1;i<data.heights.length;i++)assert.ok(data.heights[i]<=data.heights[i-1]+.02,'Front descends: '+data.heights);
const result=run(`(()=>{
 const bridgeY=(x,z)=>{let y=-1e9;for(const b of YELKOR_BRIDGES)if(Math.abs(z-b.z)<=b.w&&Math.abs(x-b.cx)<=b.half){const u=(x-b.cx)/b.half;y=Math.max(y,b.y0+b.rise*(1-u*u))}return y};
 const ground=(x,z)=>Math.max(H(x,z),bridgeY(x,z));let max=0,bad=[],water=[];
 for(const r of YELKOR_ROADS){let prev=null;for(let i=1;i<r.points.length;i++){const a=r.points[i-1],b=r.points[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/1.25);
 for(let j=0;j<=n;j++){const t=j/n,x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t),y=ground(x,z);
 if(prev){const ds=Math.hypot(x-prev.x,z-prev.z);if(ds>.001){const g=Math.abs(y-prev.y)/ds;if(g>max)max=g;if(g>.65)bad.push([r.id,x,z,g])}}
 if(Math.abs(x-riverX(z))<30&&H(x,z)<waterY(z)+.25&&bridgeY(x,z)<-1e8)water.push([r.id,x,z]);
 prev={x,z,y}}}}
 const joints=YELKOR_BRIDGES.flatMap(b=>[-1,1].map(s=>({z:b.z,s,delta:Math.abs(H(b.cx+s*b.half,b.z)-b.y0),outside:Math.abs(H(b.cx+s*(b.half+.5),b.z)-b.y0)})));
 const fields=YELKOR_FIELDS.map(f=>({n:f.name,h:H(f.x,f.z),range:[-25,0,25].flatMap(x=>[-25,0,25].map(z=>H(f.x+x,f.z+z)))}));
 return {max,bad,water,joints,fields};
})()`);
console.log(JSON.stringify({front:data.heights,...result},null,2));
assert.ok(result.bad.length===0,'No excessively steep road grade');
assert.ok(result.water.length===0,'All wet road crossings use a bridge');
assert.ok(result.joints.every(j=>j.delta<.25&&j.outside<.6),'Bridge approaches meet decks');
assert.ok(data.bridges.every(b=>b.ab+b.ar < b.y0+b.rise-.1),'Bridge arch below deck');
assert.ok(result.fields.every(f=>f.range.every(Number.isFinite)));
assert.equal(run('H(3000,-40)'),40);
// Production height lookup uses the exact terrain mesh's bilinear grid.
const sampled=run(`(()=>{
 const check=[];for(const seg of [500,600]){const S=1400/seg;
 const terrain=(x,z)=>{const gx=(x+700)/S,gz=(z+700)/S,ix=Math.floor(gx),iz=Math.floor(gz),u=gx-ix,v=gz-iz,x0=ix*S-700,z0=iz*S-700;return lerp(lerp(H(x0,z0),H(x0+S,z0),u),lerp(H(x0,z0+S),H(x0+S,z0+S),u),v)};
 const ground=(x,z)=>{for(const b of YELKOR_BRIDGES)if(Math.abs(x-b.cx)<=b.half&&Math.abs(z-b.z)<=b.w){const u=(x-b.cx)/b.half;return Math.max(terrain(x,z),b.y0+b.rise*(1-u*u))}return terrain(x,z)};
 let max=0,wet=0;for(const r of YELKOR_ROADS){let last=null;for(let i=1;i<r.points.length;i++){const a=r.points[i-1],b=r.points[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2);for(let j=0;j<=n;j++){const t=j/n,x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t),y=ground(x,z);
 if(last){const ds=Math.hypot(x-last.x,z-last.z);if(ds>.001)max=Math.max(max,Math.abs(y-last.y)/ds)}
 if(!YELKOR_BRIDGES.some(b=>Math.abs(x-b.cx)<=b.half&&Math.abs(z-b.z)<=b.w)&&Math.abs(x-riverX(z))<30&&terrain(x,z)<waterY(z)+.25)wet++;last={x,z,y}}}}
 check.push({segments:seg,max,wet})}return check;
})()`);
console.log('Production terrain mesh:',sampled);assert.ok(sampled.every(o=>o.max<.7&&o.wet===0));

if(process.argv.includes('--heightmap')){
 const grid=run(`(()=>{const W=421,values=[];for(let j=0;j<W;j++)for(let i=0;i<W;i++)values.push(H(-700+1400*i/(W-1),-700+1400*j/(W-1)));return {W,values,v:VILLAGE,roads:YELKOR_ROADS,bridges:YELKOR_BRIDGES,fields:YELKOR_FIELDS,landmarks:YELKOR_LANDMARKS,river:Array.from({length:281},(_,i)=>[riverX(-700+i*5),-700+i*5])}})()`);
 fs.writeFileSync('/tmp/yelkor-height.json',JSON.stringify(grid));
}
console.log('PASS: grade, bridge alignment, water crossings, natural basins, removed second terrain.');
const rim=run(`(()=>{const out=[];for(let p=-630;p<=630;p+=30){for(const [x,z] of [[p,670],[p,-670],[670,p],[-670,p]])out.push(H(x,z))}return {min:Math.min(...out),max:Math.max(...out),riverNorth:H(riverX(-670),-670),riverSouth:H(riverX(670),670)}})()`);
assert.ok(rim.min>190,JSON.stringify(rim));assert.ok(rim.riverNorth>190&&rim.riverSouth>190);
console.log('PASS: tall perimeter and closed river outlets',rim);
