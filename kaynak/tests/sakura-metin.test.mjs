import './denge-ortak.cjs';
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const oku=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('metin canı oyunda ve odada aynı; anahtarlar odada tanınır',()=>{const o=oku('../oyun/sohbet.js'),m=oku('src/sakura_metin.js');assert.match(m,/skMetinHp=l=>kdDengeTas\(kdDn\(\),l\)/);assert.match(o,/kdTasCan\(ms\)/);assert.match(o,/\^kg_skm/);assert.match(o,/_\[0-9\]\{1,4\}\$/)});
test('Sakura yaratıkları patron dışında kendiliğinden saldırmaz, metin de vurulmadan saldırmaz',()=>{assert.match(oku('src/game_sakura.js'),/passive:!T\.patron/);assert.match(oku('base_pre.js'),/!u\.skm\|\|e\.hp<e\.maxhp/)});
test('iskelet kaldırıldı',()=>{assert.ok(!/'kemik'/.test(oku('src/sakura_town.js')+oku('src/sakura_build.js')))});
