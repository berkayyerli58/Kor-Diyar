import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const oku=p=>fs.readFileSync(new URL('../src/'+p,import.meta.url),'utf8');
test('Rün Halkası yalnız korur, çevreye hasar vermez',()=>{
 const k=oku('game_kara.js'),bas=k.indexOf('function kdRunHalka('),son=k.indexOf('window.__kure');
 assert.ok(bas>0&&son>bas);assert.doesNotMatch(k.slice(bas,son),/skHit|hurtEnt|inR\(/);
 const s=oku('game_spec.js').match(/\{id:'runhalka'[^}]*\}/)[0];assert.doesNotMatch(s,/mult|radius/);assert.match(s,/t:'guardRing',v:3/)});
test('koruma ve güçlendirme yetenekleri hasar çarpanı taşımaz',()=>{
 for(const m of oku('game_spec.js').matchAll(/\{id:'[^']+',n:'[^']+',t:'(?:guardRing|blessing|weaponAura)'[^}]*\}/g))assert.doesNotMatch(m[0],/mult:/)});
