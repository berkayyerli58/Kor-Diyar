import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../shell.html',import.meta.url),'utf8');
const css=html.split('/* 188 ·')[1].split('</style>')[0];
test('Görev kartı · mini harita ile aynı aile, doğal başlık ve gölgeli zemin',()=>{
 assert.match(css,/\.k-track\.k-tut,body #qtrack\{[^}]*linear-gradient\(90deg,transparent[^}]*border:0[^}]*KSans/);
 assert.match(css,/\.k-tt,[^}]*text-transform:none!important/);
 for(const c of ['#ffd277','#a8c6eb','#f4f0e5','#78dde8'])assert.ok(css.includes(c))
});
test('Görev yönlendirmesi · fare ve klavye ile erişilebilir kalır',()=>{
 assert.match(css,/\[data-hunt-walk\]\{[^}]*pointer-events:auto/);
 assert.match(css,/\[data-hunt-walk\]:is\(:hover,:focus-visible\)/);
 assert.doesNotMatch(css,/display:\s*none|visibility:\s*hidden/)
});
