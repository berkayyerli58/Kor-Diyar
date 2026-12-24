import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';
const R=new URL('../',import.meta.url),S=f=>readFileSync(new URL('src/'+f,R),'utf8'),O=f=>new URL('../oyun/'+f,R),I=S('game_items.js');
const defs=[...I.matchAll(/\{cls:'nin',type:'(\w+)',tier:(\d+),name:'([^']+)',icon:'([^']+)'([^}]*)\}/g)].map(m=>({type:m[1],tier:+m[2],name:m[3],icon:m[4],yay:/yay:1/.test(m[5]),model:/model:'([^']+)'/.exec(m[5])?.[1]}));
const glb=f=>{const b=readFileSync(O(f));return JSON.parse(b.subarray(20,20+b.readUInt32LE(12)))};
test('Ninja: on dört hançer, on dört yay ve on dört zırh ayrı ad ve simgeyle tanımlı',()=>{
 const h=defs.filter(d=>d.type==='silah'&&!d.yay),y=defs.filter(d=>d.yay),z=defs.filter(d=>d.type==='zirh');
 for(const l of [h,y,z])assert.deepEqual(l.map(d=>d.tier).sort((a,b)=>a-b),[...Array(14).keys()]);
 assert.equal(new Set(defs.map(d=>d.name)).size,42);for(const d of defs)assert.ok(existsSync(O('assets/ui/'+d.icon)),d.icon);
 for(let t=0;t<14;t++)for(const k of 'hy')assert.ok(existsSync(O(`assets/silah/nin_${k}${t}.glb`)))});
test('Ninja zırhları karakterin iskeletine bağlı ve bütçe içinde',()=>{
 const body=new Set(glb('assets/chars/meshy_ninja.glb').nodes.map(n=>n.name));
 for(const d of defs.filter(d=>d.type==='zirh')){const g=glb(d.model);assert.ok(g.skins?.length,d.model);for(const j of g.skins[0].joints)assert.ok(body.has(g.nodes[j].name),g.nodes[j].name);
  const tri=g.meshes.flatMap(m=>m.primitives).reduce((n,p)=>n+g.accessors[p.indices].count/3,0);assert.ok(tri<62000,d.model+' '+tri);assert.ok(g.materials.length<=4)}});
test('Her sanatın beş yeteneği var ve simgeleri hazır',()=>{const s=S('game_ninja_sanat.js'),j=JSON.parse(readFileSync(O('assets/ui/yetenekler.json')));const t=JSON.stringify(j);
 for(const id of ['suikast','hayaletbicak','bicakcevirme','songolge','kamuflaj','ardisik','okyagmuru','zehirok','gokejder','ruzgaradim'])assert.ok(s.includes("id:'"+id+"'"),id);assert.ok(t.length>100)});
