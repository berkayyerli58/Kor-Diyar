import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const oku=f=>fs.readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
const L=new Function(oku('sakura_layout.js')+oku('ayaz_layout.js')+';return{AYW,AY_ZONES,AY_ROAD_LINES,AY_BRIDGES,AY_ARENAS}')();
test('Ayaz Dağları: on bölge, 45–60 kesintisiz, hepsi yola bağlı ve harita içinde',()=>{
 assert.equal(L.AY_ZONES.length,10);const S=new Set();for(const z of L.AY_ZONES){for(let v=z.min;v<=z.max;v++)S.add(v);assert.ok(Math.max(Math.abs(z.x),Math.abs(z.z))+60<L.AYW.walk);assert.ok(L.AY_ROAD_LINES.some(r=>r.line.some(p=>Math.hypot(p[0]-z.x,p[1]-z.z)<z.r*.3)),z.name)}
 for(let v=45;v<=60;v++)assert.ok(S.has(v),v);assert.ok(L.AY_BRIDGES.length>=4);for(const a of L.AY_ARENAS){const z=L.AY_ZONES.find(q=>q.id===a[0]);assert.ok(Math.hypot(a[3]-z.x,a[4]-z.z)<z.r,a[1])}});
