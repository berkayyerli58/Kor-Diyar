import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../shell.html',import.meta.url),'utf8');
const css=html.split('/* 189 ·')[1].split('</style>')[0];
test('Görev kartı · kompakt siyah dikdörtgen ve tek yazı rengi',()=>{
 assert.match(css,/\.k-track\.k-tut,body #qtrack\{[^}]*width:184px[^}]*background:#000!important[^}]*border:0[^}]*border-radius:0[^}]*KSans/);
 assert.match(css,/\.k-tt,[^}]*text-transform:none!important/);
 assert.match(css,/--kd-quest-ink:#f4f0e5/);
 assert.doesNotMatch(css,/gradient\(|text-shadow:(?!none)/);
 const colors=[...css.matchAll(/\bcolor:([^;}]+)/g)].map(m=>m[1].trim());
 assert.ok(colors.length>=5&&colors.every(c=>['inherit','var(--kd-quest-ink)!important'].includes(c)))
});
test('Görev yönlendirmesi · fare ve klavye ile erişilebilir kalır',()=>{
 assert.match(css,/\[data-hunt-walk\]\{[^}]*pointer-events:auto/);
 assert.match(css,/\[data-hunt-walk\]:is\(:hover,:focus-visible\)/);
 assert.match(css,/min-height:28px/);
 assert.match(css,/:focus-visible\{outline:1px solid currentColor/);
 assert.doesNotMatch(css,/display:\s*none|visibility:\s*hidden/)
});
