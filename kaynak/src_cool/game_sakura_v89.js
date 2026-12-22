// Gülçan: local east/north relief, road network and crossings.
const SK_BR=[-39,3,51];
const skRiver=x=>5*Math.sin(x*.061)+2*Math.sin(.123*x);
const skHouses=[ // x,z,width,depth,heading,storeys
 [-16,18,8,6,.52,2],[16,16,9,6,-.62,1],[23,29,7,6,-1.35,2],[-22,34,10,6,2.5,1],
 [-41,29,8,6,.9,1],[39,18,8,6,-.8,1],[-25,-21,9,6,.5,2],[25,-15,8,6,-.8,1],
 [35,-32,10,6,-.45,2],[-54,-28,8,6,1,1],[-6,-51,12,10,.12,4],[64,-18,7,6,-.5,1],
 [-66,26,7,5,1,1],[8,55,9,6,2.8,1]
];
const skRoutes=[
 [[0,24],[3,12],[3,-11],[6,-22],[-4,-33],[-6,-44]],
 [[0,24],[-14,26],[-31,20],[-39,10],[-39,-16],[-33,-31],[-17,-37],[-4,-33]],
 [[0,24],[13,23],[30,29],[48,19],[51,11],[51,-12],[46,-26],[27,-23],[6,-22]],
 [[-39,10],[-58,16],[-80,38],[-65,66],[-33,78],[-9,55],[0,24]],
 [[30,29],[39,49],[69,58],[84,30],[72,12],[51,11]],
 [[-33,-31],[-55,-48],[-50,-69],[-16,-83],[20,-70],[46,-49],[46,-26]]
];
const skRoad=(x,z)=>{
 let d=100;
 for(const r of skRoutes)for(let i=1;i<r.length;i++)d=Math.min(d,segDist(x,z,r[i-1],r[i]));
 return d
};
function skHill(x,z){
 const r=Math.hypot(x,z),n=fbm(x*.031+9,z*.033,4);
 return 2+sm((Math.abs(z)-9)/61)*(z<0?15:7)+(n-.45)*sm((r-10)/75)*22+
 sm((r-90)/78)*(33+72*fbm(x*.026,z*.026,4)+14*Math.sin(8*Math.atan2(z,x)))+
 3.7*Math.sin(x*.087+z*.036)*sm((r-16)/50)
}
function skBase(x,z){
 const bank=Math.abs(z-skRiver(x));
 let h=lerp(-1.7,skHill(x,z),sm((bank-2.6)/5.7));
 for(const [a,b,w,d] of skHouses){
  if(Math.abs(x-a)>13||Math.abs(z-b)>13)continue;
  const t=Math.hypot(x-a,z-b)-Math.hypot(w,d)*.5;
  if(t<4)h=lerp(skHill(a,b),h,sm(t/4))
 }
 h=lerp(2,h,sm((Math.hypot(x,z-24)-9)/6));
 for(const a of SK_BR){
  const u=Math.abs(z-skRiver(a));
  if(u<16)h=lerp(h,lerp(-1.7,2,sm((u-3)/5)),(1-sm((Math.abs(x-a)-3)/4))*(1-sm((u-9)/7)))
 }
 return h
}
const skDeck=u=>2+1.65*(1-u*u/81);
let skGrid=null;
function skGround(x,z){
 // Same diagonal as PlaneGeometry. Match feet to the actual triangles.
 if(skGrid&&Math.max(Math.abs(x),Math.abs(z))<175){
  const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,p=(j+176)*353+i+176;
  const a=skGrid[p],b=skGrid[p+1],c=skGrid[p+353],d=skGrid[p+354];
  return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)
 }
 return skBase(x,z)
}
function skHeight(x,z){
 for(const a of SK_BR)if(Math.abs(x-a)<2.55&&Math.abs(z-skRiver(a))<=9)return skDeck(z-skRiver(a));
 return skGround(x,z)
}
const skTrunks=[],skCells=new Map();
function skPlant(x,z,r){
 const tree=[x,z,r];skTrunks.push(tree);
 for(let i=Math.floor((x-r)/8);i<=Math.floor((x+r)/8);i++)for(let j=Math.floor((z-r)/8);j<=Math.floor((z+r)/8);j++){
  const id=i*100+j;if(!skCells.has(id))skCells.set(id,[]);skCells.get(id).push(tree)
 }
}
const skGates=[[4,-14],[-4,-33],[-6,-41]];
function sakuraWalk(x,z){
 if(Math.hypot(x,z)>118)return false;
 for(const a of SK_BR)if(Math.abs(x-a)<2.95&&Math.abs(z-skRiver(a))<=9)return Math.abs(x-a)<2.12;
 if(Math.abs(z-skRiver(x))<6.2||skGround(x,z)<.55)return false;
 for(const [a,b,w,d,t] of skHouses){
  const u=x-a,v=z-b,c=Math.cos(t),s=Math.sin(t);
  if(Math.abs(u*c-v*s)<w/2+.7&&Math.abs(u*s+v*c)<d/2+.7)return false
 }
 for(const [a,b] of skGates)if(Math.hypot(Math.abs(x-a)-3,z-b)<.55)return false;
 for(const [a,b,r] of skCells.get(Math.floor(x/8)*100+Math.floor(z/8))||[])if((x-a)**2+(z-b)**2<r*r)return false;
 return Math.hypot(skGround(x+1,z)-skGround(x-1,z),skGround(x,z+1)-skGround(x,z-1))<2.65
}
function skTerrain(){
 const g=new THREE.PlaneGeometry(352,352,352,352).rotateX(-Math.PI/2),p=g.attributes.position;
 skGrid=new Float32Array(p.count);
 const wa=new Float32Array(p.count*4),wb=new Float32Array(p.count*4);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),y=skBase(x,z);
  p.setY(i,y);skGrid[i]=y;
  const n=vnoise(x*.31,z*.31),r=Math.hypot(x,z),bank=Math.abs(z-skRiver(x)),
   street=r<104?1-sm((skRoad(x,z)+n*.95-1.42)/1.8):0,
   plaza=1-sm((Math.hypot(x,z-24)-7+n)/2),
   stone=sm((r-93)/42),mud=1-sm((bank-4)/4);
  wa.set([.83*(1-stone),.5*vnoise(x*.08,z*.08),street*4,stone*5],i*4);
  wb.set([0,plaza*12+street*sm((55-r)/30)*3,mud*3,0],i*4)
 }
 g.computeVertexNormals();
 g.setAttribute('sw0',new THREE.BufferAttribute(wa,4));g.setAttribute('sw1',new THREE.BufferAttribute(wb,4));
 return g
}
// Batch repeated objects by geometry and finish. Keep the settlement dormant until first travel.
function buildSakura(){
 const root=new THREE.Group();root.position.x=1300;
 let seed=72103;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const mesh=(g,m)=>{const obj=new THREE.Mesh(g,m);root.add(obj);obj.receiveShadow=true;return obj};
 mesh(skTerrain(),sakuraSoil);
 const batches=new Map(),tmp=new THREE.Object3D(),cube=new THREE.BoxGeometry(),pole=new THREE.CylinderGeometry(.78,1,1,8),rock=new THREE.DodecahedronGeometry(1,0);
 function put(g,m,x,y,z,w,h,d,ry=0,rx=0,rz=0,color=null){
  const key=g.uuid+m.uuid;if(!batches.has(key))batches.set(key,{g,m,matrices:[],colors:[]});
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.updateMatrix();
  const b=batches.get(key);b.matrices.push(tmp.matrix.clone());if(color)b.colors.push(color)
 }
 const solid=(color,opt={})=>reg(new THREE.MeshStandardMaterial({color,...opt}));
 const wood=solid(0x825143,{map:tex('medieval_wood','diff',1,true)}),red=solid(0x992f21),gold=solid(0xe6ad55,{metalness:.56,roughness:.34}),
 tile=solid(0x688484,{map:tex('grey_roof_tiles','diff',1,true),side:THREE.DoubleSide}),
 ivory=solid(0xffe6c5,{map:tex('clay_plaster','diff',1,true)}),stone=solid(0xbab8af,{map:tex('japanese_stone_wall','diff',1,true)}),
 lamp=solid(0xffbb68,{emissive:0xff721d,emissiveIntensity:1.55}),paper=solid(0xf9d8aa,{emissive:0xd98642,emissiveIntensity:.32});
 const lantern=(x,y,z)=>{
  put(pole,lamp,x,y,z,.24,.63,.24);
  for(const a of [-.34,.34])put(cube,wood,x,y+a,z,.51,.08,.51)
 };
 const roof=new THREE.PlaneGeometry(2,2,20,20).rotateX(-Math.PI/2);
 for(let i=0;i<roof.attributes.position.count;i++){
  const p=roof.attributes.position,x=Math.abs(p.getX(i)),z=Math.abs(p.getZ(i));
  p.setY(i,(1-Math.max(z,x*.85))**2+.32*(x*z)**3);
  roof.attributes.uv.setXY(i,p.getX(i)*2,p.getZ(i)*2)
 }
 roof.computeVertexNormals();
 for(const [x,z,width,depth,t,levels] of skHouses){
  const y=skGround(x,z),C=Math.cos(t),S=Math.sin(t);
  const box=(mat,u,v,b,w,h,d)=>put(cube,mat,x+u*C+b*S,y+v,z-u*S+b*C,w,h,d,t);
  box(stone,0,-.47,0,width+.65,1.8,depth+.65);
  COL.push({x:1300+x,z,hw:width/2+.4,hd:depth/2+.4,ry:t,ch:levels*3.6+2});
  for(let j=0;j<levels;j++){
   const w=width-j*1.35,d=depth-j*1.25,b=.4+j*3.55,m=levels>2?red:wood;
   box(ivory,0,b+1.49,0,w,3,d);
   for(const a of [-1,1]){
    box(m,0,b+.14,a*d/2,w+.4,.25,.26);
    box(m,0,b+2.78,a*d/2,w+.5,.28,.32);
    box(m,a*w/2,b+2.78,0,.27,.28,d);
    for(let k=-2;k<=2;k++)box(m,w*k/4,b+1.5,a*d/2,.21,3,.27);
    box(paper,a*w*.32,b+1.52,d/2+.05,w*.25,1.48,.09);
    for(let k=-3;k<=3;k++)box(wood,a*w*.32+k*w*.04,b+1.52,d/2+.12,.055,1.6,.06);
    for(const h of [.77,1.5,2.26])box(wood,a*w*.32,b+h,d/2+.13,w*.27,.07,.08);
    const u=a*w*.39,v=d/2+.53;
    lantern(x+C*u+S*v,y+b+2.31,z-S*u+C*v)
   }
   box(wood,0,b+1.2,d/2+.05,1.5,2.4,.18);
   box(gold,.39,b+1.22,d/2+.16,.12,.12,.1);
   put(roof,tile,x,y+b+2.95,z,w/2+1.33,2.15,d/2+1.33,t);
   box(m,0,b+2.92,0,w+.9,.18,d+.9)
  }
  if(levels>2)put(pole,gold,x,y+levels*3.55+3,z,.19,4,.19)
 }
 for(const [x,z] of skGates){
  const y=skGround(x,z);
  for(const s of [-1,1]){
   put(pole,red,x+s*3,y+2,z,.28,6,.28);
   put(pole,stone,x+s*3,skGround(x+s*3,z),z,.39,1.3,.39);
   lantern(x+s*2.45,y+3.22,z)
  }
  put(cube,red,x,y+3.87,z,7.4,.28,.3);put(cube,red,x,y+4.85,z,8,.34,.45);
  put(cube,wood,x,y+5.1,z,9,.22,.67);put(cube,gold,x,y+4.4,z,.61,.96,.5)
 }
 for(const x of SK_BR){
  const z=skRiver(x);
  for(let i=-18;i<18;i++){
   const u=(i+.5)*.5,h=skDeck(u),t=Math.atan(3.3*u/81);
   put(cube,wood,x,h-.145,z+u,5.2,.29,.54,0,t);
   for(const s of [-1,1]){
    for(const a of [-.31,.5,1])put(cube,red,x+s*2.46,h+a,z+u,.18,a<0?.5:.12,.56,0,t);
    if(i%3===0){put(cube,red,x+s*2.46,h+.38,z+u,.21,1.63,.21);put(pole,gold,x+s*2.46,h+1.22,z+u,.16,.13,.16)}
   }
  }
 }
 const ring=new THREE.TorusGeometry(1,.025,6,64);
 for(const r of [2.25,6.6])put(ring,gold,0,2.013,24,r,r,.55,0,Math.PI/2);
 for(let i=0;i<5;i++){const a=i*Math.PI*.4;put(ring,gold,Math.sin(a),2.02,24+Math.cos(a),.51,1,.6,a,Math.PI/2)}
 // Broken sprays of blossom on crooked branches. One cutout texture for the grove.
 const cv=document.createElement('canvas');cv.width=cv.height=256;
 const ctx=cv.getContext('2d');
 for(let i=0;i<95;i++){
  const t=rnd()*6.28,r=Math.sqrt(rnd())*101,x=128+Math.cos(t)*r,y=128+Math.sin(t)*r;
  for(let j=0;j<35;j++){
   const v=135+Math.floor(rnd()*120);
   ctx.fillStyle='rgb('+v+','+v+','+v+')';
   ctx.beginPath();ctx.arc(x+35*rnd()-17,y+33*rnd()-16,1+5*rnd(),0,Math.PI*2);ctx.fill()
  }
 }
 const leaves=solid(0xffffff,{map:new THREE.CanvasTexture(cv),alphaTest:.43,side:THREE.DoubleSide,roughness:1});
 const spray=new THREE.PlaneGeometry(1,1),moss=solid(0xa19986,{map:tex('mossy_rock','diff',1,true)});
 function tree(x,z,k,pink){
  const y=skGround(x,z),s=rnd()>.5?1:-1;
  skPlant(x,z,.38*k+.21);
  put(pole,wood,x+s*.21*k,y+1.49*k,z,.39*k,3.82*k,.37*k,0,0,-s*.14);
  const tint=new THREE.Color(pink?(rnd()<.5?0xffaec2:0xffd3dc):(rnd()<.5?0x769655:0x3b634c));
  for(let j=0;j<6;j++){
   const a=j*2.4+x,r=(1+rnd())*k,h=y+(3.85+j*.39)*k,dx=Math.sin(a)*r,dz=Math.cos(a)*r;
   const rise=h-y-2.84*k;
   put(pole,wood,x+s*.42*k+dx*.5,h-rise*.5,z+dz*.5,.12*k,Math.hypot(r,rise)+.2,.13*k,a,Math.atan2(r,rise));
   for(let m=0;m<4;m++)put(spray,leaves,x+s*.42*k+dx+(rnd()-.5)*k,h+rnd()*.5*k,z+dz+(rnd()-.5)*k,3.35*k,2.15*k,1,a+m*1.79,(rnd()-.5)*2,.8*rnd()-.4,tint.clone().multiplyScalar(.6+.6*rnd()))
  }
 }
 tree(-8,20,1.68,true);tree(10,30,1.17,true);
 for(let i=0;i<650;i++){
  const x=(rnd()-.5)*276,z=(rnd()-.5)*276,r=Math.hypot(x,z);
  if(r>145||Math.hypot(x,z-24)<13||Math.abs(z-skRiver(x))<8||skRoad(x,z)<4||
     skHouses.some(([a,b,w])=>Math.hypot(a-x,b-z)<w*.8+2)||skTrunks.some(([a,b])=>Math.hypot(a-x,b-z)<5))continue;
  tree(x,z,.63+rnd()*.91,r<64?rnd()<.83:rnd()<.23)
 }
 for(let i=0;i<270;i++){
  const x=(rnd()-.5)*235,z=skRiver(x)+(rnd()<.5?-1:1)*(2+rnd()*3.3),r=.33+rnd()*.86;
  if(SK_BR.every(a=>Math.abs(x-a)>4))put(rock,moss,x,Math.max(-.5,skGround(x,z)),z,r,r*rnd()+.35,r*.79,x,.32)
 }
 for(const {g,m,matrices,colors} of batches.values()){
  const obj=new THREE.InstancedMesh(g,m,matrices.length);
  matrices.forEach((mat,i)=>{obj.setMatrixAt(i,mat);if(colors[i])obj.setColorAt(i,colors[i])});
  obj.receiveShadow=true;obj.castShadow=m!==lamp;root.add(obj)
 }
 const flow=new THREE.PlaneGeometry(304,15,304,10).rotateX(-Math.PI/2),p=flow.attributes.position;
 for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+skRiver(p.getX(i)));
 mesh(flow,solid(0x3b9f9e,{transparent:true,opacity:.83,roughness:.21,metalness:.25}));
 const petals=new THREE.BufferGeometry(),pos=new Float32Array(720*3);
 for(let i=0;i<pos.length;i+=3){pos[i]=(rnd()-.5)*110;pos[i+2]=(rnd()-.5)*100;pos[i+1]=skGround(pos[i],pos[i+2])+rnd()*10}
 petals.setAttribute('position',new THREE.BufferAttribute(pos,3));
 root.add(new THREE.Points(petals,new THREE.PointsMaterial({size:.078,color:0xffc1d5})));
 root.userData.wind=(dt,t)=>{
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,.04*Math.sin(x*1.6-t*2+z)+.036*Math.sin(z*3+t+x))}
  p.needsUpdate=true;flow.computeVertexNormals();
  for(let i=0;i<pos.length;i+=3){
   pos[i]+=dt*(.42+.66*Math.sin(t+i));pos[i+1]-=dt*(.58+.2*Math.cos(i+t));
   if(pos[i+1]<skGround(pos[i],pos[i+2])){pos[i]=((pos[i]+54)%110+110)%110-55;pos[i+1]=skGround(pos[i],pos[i+2])+8}
  }
  petals.attributes.position.needsUpdate=true
 };
 scene.add(root);navReset();return root
}
// Travel and regional UI
let skRoot=null;
const skHere=()=>navRegion(P.x,P.z)==='sakura';
function sakuraMenu(){
 if(!started||dead||DGS.on||PAUSED_LD)return;
 NPC_OPEN=null;openSys('sakura');
 const canvas=$('#sysBd canvas[data-sk-map]');if(canvas)skMap(canvas.getContext('2d'),canvas.width)
}
function sakuraPanel(){
 return skHere()?'<h4>Sakura · Gülçan</h4><canvas width="340" height="340" data-sk-map style="width:100%;max-width:340px;display:block;margin:auto"></canvas><p class="note">Kuzeyde Çan Tapınağı, güneyde Gülçan Meydanı. Üç köprü iki yakayı birbirine bağlar.</p><button class="mb" data-sk-trip>Yelkor’a dön</button>':
 '<h4>Sakura İmparatorluğu</h4><p>Gülçan Meydanı’na ışınlan. Kırmızı köprüleri geç, çiçekli yamaçlardan Çan Tapınağı’na çık.</p><p class="note">Güvenli köyden ücretsiz geçiş · Dönüş için T</p><button class="mb" data-sk-trip>Gülçan’a ışınlan</button>'
}
function sakuraTravel(x,z,name){
 if(!started||dead||DGS.on||PAUSED_LD||!walkable(x,z))return false;
 if(x===1300&&!skRoot)skRoot=buildSakura();
 cancelCmd();setTarget(null);dash=null;NPC_OPEN=null;closeAll();
 P.x=x;P.z=z;P.y=gY(x,z);me.obj.position.set(x,P.y,z);
 if(skHere()){yaw=0;face=Math.PI;pitch=.36;dist=distT=15}
 if(skRoot)skRoot.visible=skHere();
 ringFx(x,P.y+.2,z,4,0xffb4ca,.9);log(name+(skHere()?' · T ile Yelkor’a dön':'') ,'#ffd7aa');
 return true
}
document.addEventListener('click',e=>{
 if(e.target.closest('[data-sakura-menu]'))return sakuraMenu();
 if(!e.target.closest('[data-sk-trip]')||sysKind!=='sakura')return;
 if(!inSafe()){log('Ücretsiz geçiş için Yelkor köyüne dön.','#ffbd84');return}
 if(sakuraTravel(...(skHere()?[SPAWN.x,SPAWN.z,'Yelkor · Kızıl Hisar']:[1300,24,'Sakura · Gülçan'])))save()
});
function skMap(c,w){
 const mini=w===180,s=mini?1.28:w/252,x0=mini?P.x-1300:0,z0=mini?P.z:0;
 c.save();c.clearRect(0,0,w,w);c.translate(w/2,w/2);
 if(mini){c.beginPath();c.arc(0,0,90,0,7);c.clip()}
 c.fillStyle='#443e36';c.fillRect(-w/2,-w/2,w,w);c.scale(s,s);c.translate(-x0,-z0);
 for(let i=118;i>0;i-=25){c.fillStyle=['#88805c','#94835c','#806f4c','#686349','#575540'][Math.floor(i/25)];c.beginPath();c.arc(0,0,i,0,7);c.fill()}
 const line=(pts,color,d)=>{c.beginPath();for(const [x,z] of pts)c.lineTo(x,z);c.lineWidth=d;c.strokeStyle=color;c.stroke()};
 for(const r of skRoutes)line(r,'#ddc396',3);
 line(Array.from({length:125},(_,i)=>[i*2-124,skRiver(i*2-124)]),'#529da5',10);
 for(const x of SK_BR)line([[x,skRiver(x)-9],[x,skRiver(x)+9]],'#a93f2a',5);
 for(const [x,z,a,b,t] of skHouses){c.save();c.translate(x,z);c.rotate(-t);c.fillStyle='#442b23';c.fillRect(-a/2,-b/2,a,b);c.restore()}
 if(!mini){c.fillStyle='#fff1cf';c.textAlign='center';c.font='bold 11px Georgia';c.fillText('Çan Tapınağı',-6,-61);c.fillText('Gülçan',0,40)}
 c.restore();atlasArrow(c,w/2+(P.x-1300-x0)*s,w/2+(P.z-z0)*s,face)
}
{
 const oldH=H,oldZone=zoneName,oldMini=drawMini,oldUpdate=update;
 H=function(x,z){return Math.abs(x-1300)<175&&Math.abs(z)<175?skHeight(x-1300,z):oldH(x,z)};
 zoneName=function(){return skHere()?'Sakura · '+(P.z<-32?'Çan Tapınağı':P.z<9?'Üç Köprü':'Gülçan'):oldZone()};
 drawMini=function(){if(skHere())skMap(mm,180);else oldMini()};
 update=function(dt){
  oldUpdate(dt);
  if(started&&skHere()){
   if(!skRoot)skRoot=buildSakura();
   skRoot.visible=true;skRoot.userData.wind(dt,now)
  }else if(skRoot)skRoot.visible=false
 }
}
// Residents use the village animation and interaction pipeline.
{
 const previous=buildNpcs;
 buildNpcs=function(){
  if(!NPCS.some(n=>n.id==='sk_mina')){
   NPC_ROLES.sk_mina={...NPC_ROLES.seyis0,cloth:'#993e54',trim:'#ead0a8'};
   NPC_ROLES.sk_ren={...NPC_ROLES.muhtar,cloth:'#31405a',trim:'#b69047'};
   NPC_ROLES.sk_aki={...NPC_ROLES.terbiye,cloth:'#47786f'};
   NPCS.push(
    {id:'sk_mina',n:'Kayıkçı Mina',r:'Yelkor’a dönüş',x:1304,z:22,f:-1.2,open:sakuraMenu},
    {id:'sk_ren',n:'Çan Bekçisi Ren',r:'Tapınak',x:1296,z:-43,f:.1,open:()=>log('Ren · Batı patikasını izle. Sırtı aştığında üç köprüyü de göreceksin.','#ffd1b2')},
    {id:'sk_aki',n:'Çaycı Aki',r:'Doğu yamacı',x:1335,z:21,f:-1,open:()=>log('Aki · Kirazlar dökülürken doğu köprüsünden geç. Dere seni tapınak yoluna çıkarır.','#ffd1b2')}
   )
  }
  previous()
 }
}
