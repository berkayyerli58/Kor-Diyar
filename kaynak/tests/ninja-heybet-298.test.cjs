const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const N=fs.readFileSync(path.join(__dirname,'../src/game_ninja.js'),'utf8'),kes=(a,b)=>{const i=N.indexOf(a),j=N.indexOf(b,i);assert.ok(i>=0&&j>i,a);return N.slice(i,j)};
test('kostüm bıçağı enine ve kalınlığına büyür, kabzası değişmez; yayın kiriş ucu yerinde ölçeklenir',async()=>{
 const THREE=await import('three'),uc=.6,f=Function('THREE','KD_KOSTUM_NO','KD_NIN_UC',kes('const KD_YAY_BOY=','function kdYayBuyut')+'return {h:kdHeybet,k:kdYayK}')(THREE,new Map([[150,{id:'x',meta:[.84,.16,.7]}],[171,{id:'y'}]]),{171:[.18,uc]});
 const kur=(w,y0,y1,z)=>{const g=new THREE.BoxGeometry(w,y1-y0,z,1,60,1).translate(0,(y0+y1)/2,0),m=new THREE.Mesh(g),G=new THREE.Group();G.add(m);return [G,m]},en=(m,a,b,e='X')=>{const p=m.geometry.attributes.position;let k=0;for(let i=0;i<p.count;i++)if(p.getY(i)>=a&&p.getY(i)<=b)k=Math.max(k,Math.abs(p['get'+e](i))*2);return k};
 let [G,m]=kur(.07,-.13,.70,.03);f.h(G,150,false);assert.ok(en(m,.35,.5)>.12);assert.ok(Math.abs(en(m,-.13,.04)-.07)<.004);assert.ok(en(m,.35,.5,'Z')>.045);m.geometry.computeBoundingBox();assert.ok(m.geometry.boundingBox.max.y<.66);
 let [D,d]=kur(.16,-.13,.70,.03);f.h(D,150,false);assert.ok(en(d,.35,.5)/.16<1.25,'zaten geniş olan az büyür');
 [G,m]=kur(.10,-.75,.75,.05);f.h(G,171,true);assert.ok(en(m,.3,.6)>.17);assert.ok(Math.abs(en(m,-.06,.06)-.10)<.004);m.geometry.computeBoundingBox();assert.ok(Math.abs(m.geometry.boundingBox.max.y-.75*f.k(171)/1.17)<1e-3);assert.equal(f.k(3),1.17)});
